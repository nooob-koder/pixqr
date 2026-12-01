import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Moon, QrCode, RotateCcw, Shuffle, Sun } from 'lucide-react';
import ControlsPanel from './components/ControlsPanel';
import QrPreviewStage from './components/QrPreviewStage';
import SharedQrView from './components/SharedQrView';
import {
  deleteQrCodeFromCloud,
  fetchMyQrCodes,
  isSupabaseConfigured,
  saveQrCodeToCloud,
} from './lib/supabaseClient';
import {
  buildQrPayload,
  DESIGN_PRESETS,
  getScannabilityReport,
} from './utils/qrFormatter';
import { buildQrSvgString, createQrMatrix, svgStringToPngBlob } from './utils/qrRenderer';

const DEFAULT_CONTENT = {
  type: 'url',
  url: 'https://qrcraft.studio',
  text: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  vcardFirst: '',
  vcardLast: '',
  vcardPhone: '',
  vcardEmail: '',
  vcardOrg: '',
  vcardTitle: '',
  vcardUrl: '',
  emailTo: '',
  emailSubject: '',
  emailBody: '',
};

const DEFAULT_STYLE = {
  ...DESIGN_PRESETS[0].style,
  errorCorrection: 'M',
  margin: 3,
  frameText: 'SCAN ME',
};

const DEFAULT_LOGO = {
  mode: 'none',
  imageDataUrl: '',
  imageName: '',
  iconGlyph: '✦',
  glyphColor: '#111827',
  monogram: 'QR',
  monogramBg: '#111827',
  monogramColor: '#FFFFFF',
  shape: 'rounded',
  sizePct: 20,
};

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getSharedSlugFromLocation() {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/^\/s\/([a-zA-Z0-9_-]{4,32})\/?$/);
  return match ? match[1] : null;
}

export default function App() {
  const [sharedSlug, setSharedSlug] = useState(getSharedSlugFromLocation);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const [activeTab, setActiveTab] = useState('content');
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [style, setStyle] = useState(DEFAULT_STYLE);
  const [logo, setLogo] = useState(DEFAULT_LOGO);
  const [activePresetId, setActivePresetId] = useState(DESIGN_PRESETS[0].id);
  const [exportSize, setExportSize] = useState(1024);

  const [cloudTitle, setCloudTitle] = useState('');
  const [isDynamic, setIsDynamic] = useState(false);
  const [editingCloudItem, setEditingCloudItem] = useState(null);
  const [cloudItems, setCloudItems] = useState([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudSaving, setCloudSaving] = useState(false);
  const [cloudError, setCloudError] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onPopState = () => setSharedSlug(getSharedSlugFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshCloudLibrary = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setCloudLoading(true);
    try {
      const rows = await fetchMyQrCodes();
      setCloudItems(rows);
    } catch (err) {
      setCloudError(err?.message || 'Failed to sync Supabase library.');
    } finally {
      setCloudLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sharedSlug) refreshCloudLibrary();
  }, [sharedSlug, refreshCloudLibrary]);

  const payload = useMemo(() => buildQrPayload(content), [content]);

  const encodedQrValue = useMemo(() => {
    if (editingCloudItem && isDynamic && editingCloudItem.slug && typeof window !== 'undefined') {
      return `${window.location.origin}/s/${editingCloudItem.slug}`;
    }
    return payload;
  }, [editingCloudItem, isDynamic, payload]);

  const qrResult = useMemo(() => {
    try {
      return {
        matrix: createQrMatrix(encodedQrValue, style.errorCorrection),
        error: null,
      };
    } catch (err) {
      return {
        matrix: createQrMatrix('https://qrcraft.studio', 'L'),
        error: err?.message || 'Payload exceeds maximum QR code capacity.',
      };
    }
  }, [encodedQrValue, style.errorCorrection]);

  const hasLogo =
    logo.mode === 'image'
      ? Boolean(logo.imageDataUrl)
      : logo.mode === 'icon'
        ? Boolean(logo.iconGlyph)
        : logo.mode === 'monogram'
          ? Boolean((logo.monogram || '').trim())
          : false;

  const svgString = useMemo(
    () => buildQrSvgString({ matrix: qrResult.matrix, style, logo }),
    [qrResult.matrix, style, logo],
  );

  const scannability = useMemo(() => {
    if (qrResult.error) {
      return { status: 'danger', ratio: null, message: qrResult.error };
    }
    return getScannabilityReport(style, hasLogo);
  }, [qrResult.error, style, hasLogo]);

  const updateContent = (patch) => setContent((prev) => ({ ...prev, ...patch }));

  const updateStyle = (patch) => {
    setActivePresetId(null);
    setStyle((prev) => ({ ...prev, ...patch }));
  };

  const updateLogo = (patch) => setLogo((prev) => ({ ...prev, ...patch }));

  const applyPreset = (preset) => {
    setActivePresetId(preset.id);
    setStyle((prev) => ({
      ...prev,
      ...preset.style,
    }));
    setLogo((prev) => ({
      ...prev,
      glyphColor: preset.style.fgColor1,
      monogramBg: preset.style.fgColor1,
    }));
  };

  const handleRandomizeLook = () => {
    const others = DESIGN_PRESETS.filter((p) => p.id !== activePresetId);
    const pick = others[Math.floor(Math.random() * others.length)] || DESIGN_PRESETS[0];
    applyPreset(pick);
  };

  const handleReset = () => {
    setContent(DEFAULT_CONTENT);
    setStyle(DEFAULT_STYLE);
    setLogo(DEFAULT_LOGO);
    setActivePresetId(DESIGN_PRESETS[0].id);
    setEditingCloudItem(null);
    setCloudTitle('');
    setIsDynamic(false);
    setCloudError(null);
  };

  const handleSaveToCloud = async (updateExisting) => {
    if (!payload) {
      setCloudError('Enter a URL, text, Wi-Fi, contact, or email before saving.');
      return;
    }
    setCloudError(null);
    setCloudSaving(true);
    try {
      const saved = await saveQrCodeToCloud({
        editingId: updateExisting ? editingCloudItem?.id : null,
        title: cloudTitle || payload,
        contentType: content.type,
        payload,
        content,
        style,
        logo,
        isDynamic,
        isPublic: true,
      });
      setEditingCloudItem(saved);
      setCloudTitle(saved.title);
      setCloudItems((prev) => {
        const filtered = prev.filter((item) => item.id !== saved.id);
        return [saved, ...filtered];
      });
    } catch (err) {
      setCloudError(err?.message || 'Could not save to Supabase.');
    } finally {
      setCloudSaving(false);
    }
  };

  const handleLoadCloudItem = (item) => {
    setContent({ ...DEFAULT_CONTENT, ...(item.content || {}), type: item.content_type || 'url' });
    setStyle({ ...DEFAULT_STYLE, ...(item.style || {}) });
    setLogo({ ...DEFAULT_LOGO, ...(item.logo || {}) });
    setEditingCloudItem(item);
    setCloudTitle(item.title || '');
    setIsDynamic(Boolean(item.is_dynamic));
    setActivePresetId(null);
    setCloudError(null);
  };

  const handleDeleteCloudItem = async (id) => {
    try {
      await deleteQrCodeFromCloud(id);
      setCloudItems((prev) => prev.filter((item) => item.id !== id));
      if (editingCloudItem?.id === id) {
        setEditingCloudItem(null);
      }
    } catch (err) {
      setCloudError(err?.message || 'Could not delete QR code.');
    }
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    triggerBlobDownload(blob, `qrcraft-${content.type}-${Date.now()}.svg`);
  };

  const handleDownloadPng = async () => {
    const blob = await svgStringToPngBlob(svgString, exportSize);
    triggerBlobDownload(blob, `qrcraft-${content.type}-${exportSize}px.png`);
  };

  const handleCopyPng = async () => {
    try {
      const blob = await svgStringToPngBlob(svgString, exportSize);
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(svgString);
      return true;
    } catch {
      return false;
    }
  };

  if (sharedSlug) {
    return (
      <SharedQrView
        slug={sharedSlug}
        onExitToStudio={() => {
          window.history.pushState({}, '', '/');
          setSharedSlug(null);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">
              <QrCode size={20} />
            </div>
            <div className="brand-title">
              <h1>QRCraft Studio</h1>
              <span className="brand-subtitle">Designer QR Generator</span>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={handleRandomizeLook}
              title="Surprise Look"
              aria-label="Surprise Look"
            >
              <Shuffle size={15} />
              <span>Surprise Look</span>
            </button>
            <button type="button" className="icon-btn" onClick={handleReset} title="Reset studio">
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle studio theme"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>
      </header>

      <main className="workspace">
        <ControlsPanel
          activeTab={activeTab}
          onTabChange={setActiveTab}
          content={content}
          onUpdateContent={updateContent}
          payload={payload}
          style={style}
          onUpdateStyle={updateStyle}
          activePresetId={activePresetId}
          onApplyPreset={applyPreset}
          logo={logo}
          onUpdateLogo={updateLogo}
        />

        <QrPreviewStage
          svgString={svgString}
          matrix={qrResult.matrix}
          scannability={scannability}
          style={style}
          exportSize={exportSize}
          onChangeExportSize={setExportSize}
          onDownloadSvg={handleDownloadSvg}
          onDownloadPng={handleDownloadPng}
          onCopyPng={handleCopyPng}
          onCopySvg={handleCopySvg}
          onAutoBoostEc={() => updateStyle({ errorCorrection: 'H' })}
          cloudEnabled={isSupabaseConfigured}
          cloudTitle={cloudTitle}
          onChangeCloudTitle={setCloudTitle}
          isDynamic={isDynamic}
          onToggleDynamic={() => setIsDynamic((d) => !d)}
          editingCloudItem={editingCloudItem}
          onClearEditingCloud={() => setEditingCloudItem(null)}
          onSaveToCloud={handleSaveToCloud}
          cloudSaving={cloudSaving}
          cloudError={cloudError}
          cloudItems={cloudItems}
          cloudLoading={cloudLoading}
          onLoadCloudItem={handleLoadCloudItem}
          onDeleteCloudItem={handleDeleteCloudItem}
        />
      </main>
    </div>
  );
}
