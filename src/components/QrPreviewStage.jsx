import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Grid3X3,
  Link2,
  Moon,
  ShieldAlert,
  Sun,
  Trash2,
} from 'lucide-react';

export default function QrPreviewStage({
  svgString,
  matrix,
  scannability,
  style,
  exportSize,
  onChangeExportSize,
  onDownloadSvg,
  onDownloadPng,
  onCopyPng,
  onCopySvg,
  onAutoBoostEc,
  cloudEnabled,
  cloudTitle,
  onChangeCloudTitle,
  isDynamic,
  onToggleDynamic,
  editingCloudItem,
  onClearEditingCloud,
  onSaveToCloud,
  cloudSaving,
  cloudError,
  cloudItems,
  cloudLoading,
  onLoadCloudItem,
  onDeleteCloudItem,
}) {
  const [backdrop, setBackdrop] = useState('light');
  const [copiedState, setCopiedState] = useState(null);

  const handleCopy = async (kind, fn) => {
    const ok = await fn();
    if (ok) {
      setCopiedState(kind);
      setTimeout(() => setCopiedState(null), 1800);
    }
  };

  const surfaceClass = style.bgTransparent
    ? 'surface-checker'
    : backdrop === 'dark'
      ? 'surface-dark'
      : 'surface-light';

  return (
    <div className="stage-sticky">
      <div className="stage-card">
        <div className="stage-toolbar">
          <div className="stage-meta">
            <span className="badge mono">v{matrix.version}</span>
            <span className="badge mono">
              {matrix.size}×{matrix.size}
            </span>
            <span className="badge">EC: {style.errorCorrection}</span>
            {editingCloudItem?.is_dynamic && (
              <span className="badge badge-brand">
                <Activity size={11} /> Dynamic · {editingCloudItem.scanCount} scans
              </span>
            )}
            {matrix.isPlaceholder && <span className="badge">Sample Preview</span>}
          </div>

          <div className="pill-group" style={{ gap: '4px' }}>
            <button
              type="button"
              className={`pill-btn ${backdrop === 'light' && !style.bgTransparent ? 'active' : ''}`}
              style={{ padding: '5px 9px', fontSize: '11px' }}
              onClick={() => setBackdrop('light')}
              title="Light canvas backdrop"
            >
              <Sun size={12} />
            </button>
            <button
              type="button"
              className={`pill-btn ${backdrop === 'dark' && !style.bgTransparent ? 'active' : ''}`}
              style={{ padding: '5px 9px', fontSize: '11px' }}
              onClick={() => setBackdrop('dark')}
              title="Dark canvas backdrop"
            >
              <Moon size={12} />
            </button>
            {style.bgTransparent && (
              <span className="badge" title="Transparent checkerboard">
                <Grid3X3 size={11} /> Alpha
              </span>
            )}
          </div>
        </div>

        <div className={`stage-canvas-wrap ${surfaceClass}`}>
          <div
            className="qr-preview-box"
            aria-label="Live QR code preview"
            dangerouslySetInnerHTML={{ __html: svgString }}
          />
        </div>

        <div className={`scannability-bar ${scannability.status}`}>
          <div className="scannability-left">
            {scannability.status === 'good' && <CheckCircle2 size={16} />}
            {scannability.status === 'warn' && <AlertTriangle size={16} />}
            {scannability.status === 'danger' && <ShieldAlert size={16} />}
            <span>{scannability.message}</span>
          </div>
          {scannability.message.includes('Error Correction') && (
            <button type="button" className="inline-fix-btn" onClick={onAutoBoostEc}>
              Set EC to H
            </button>
          )}
        </div>
      </div>

      <div className="export-card">
        <div className="section-header">
          <span className="section-label">Export &amp; Cloud Sync</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="hint-text">PNG Size</span>
            <select
              className="select"
              style={{ width: 'auto', padding: '5px 10px', fontSize: '12px' }}
              value={exportSize}
              onChange={(e) => onChangeExportSize(Number(e.target.value))}
            >
              <option value={512}>512 px</option>
              <option value={1024}>1024 px</option>
              <option value={2048}>2048 px</option>
              <option value={4096}>4096 px</option>
            </select>
          </div>
        </div>

        <div className="export-primary-row">
          <button type="button" className="btn-primary" onClick={onDownloadPng}>
            <Download size={16} />
            Download PNG
          </button>
          <button type="button" className="btn-primary" onClick={onDownloadSvg}>
            <FileCode2 size={16} />
            Download SVG
          </button>
        </div>

        <div className="export-secondary-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleCopy('png', onCopyPng)}
          >
            {copiedState === 'png' ? <Check size={15} /> : <Copy size={15} />}
            {copiedState === 'png' ? 'Copied PNG' : 'Copy Image'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleCopy('svg', onCopySvg)}
          >
            {copiedState === 'svg' ? <Check size={15} /> : <FileCode2 size={15} />}
            {copiedState === 'svg' ? 'Copied SVG' : 'Copy SVG'}
          </button>
        </div>

        {cloudEnabled && (
          <div className="cloud-save-box">
            <div className="field">
              <div className="section-header">
                <label htmlFor="cloud-title-input" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Cloud size={13} /> Save to Supabase Cloud
                </label>
                {editingCloudItem && (
                  <button
                    type="button"
                    className="pill-btn"
                    style={{ padding: '2px 8px', fontSize: 11 }}
                    onClick={onClearEditingCloud}
                  >
                    New Copy
                  </button>
                )}
              </div>
              <input
                id="cloud-title-input"
                className="input"
                placeholder="Label (e.g. Portfolio Link, Guest Wi-Fi)"
                value={cloudTitle}
                onChange={(e) => onChangeCloudTitle(e.target.value)}
              />
            </div>

            <div className="toggle-row">
              <div>
                <div className="toggle-title">Dynamic Tracked Short Link</div>
                <div className="hint-text">
                  Tracks scan counts &amp; lets you edit the destination URL anytime
                </div>
              </div>
              <button
                type="button"
                aria-label="Toggle dynamic short link"
                className={`switch ${isDynamic ? 'on' : ''}`}
                onClick={onToggleDynamic}
              />
            </div>

            {cloudError && (
              <div className="scannability-bar danger" style={{ margin: 0 }}>
                <span>{cloudError}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1 }}
                disabled={cloudSaving}
                onClick={() => onSaveToCloud(Boolean(editingCloudItem))}
              >
                <CloudUpload size={15} />
                {cloudSaving
                  ? 'Saving...'
                  : editingCloudItem
                    ? 'Update Cloud QR'
                    : 'Save to Cloud'}
              </button>
              {editingCloudItem && (
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={cloudSaving}
                  onClick={() => onSaveToCloud(false)}
                >
                  Save as New
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {cloudEnabled && (
        <div className="history-card">
          <div className="section-header">
            <span className="section-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Cloud size={13} /> Cloud Library ({cloudItems.length})
            </span>
            {cloudLoading && <span className="hint-text">Syncing...</span>}
          </div>

          {cloudItems.length === 0 && !cloudLoading ? (
            <div className="hint-text">
              Save any QR code above to store it in Supabase, track scans, and share short links.
            </div>
          ) : (
            <div className="cloud-list">
              {cloudItems.map((item) => {
                const shareUrl = `${window.location.origin}/s/${item.slug}${item.is_dynamic ? '' : '?view=1'}`;
                const isEditing = editingCloudItem?.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`cloud-item ${isEditing ? 'active' : ''}`}
                  >
                    <button
                      type="button"
                      className="cloud-item-main"
                      onClick={() => onLoadCloudItem(item)}
                    >
                      <div className="swatch-row">
                        <span
                          className="swatch-dot"
                          style={{ background: item.style?.fgColor1 || '#111', width: 12, height: 12 }}
                        />
                        <span
                          className="swatch-dot"
                          style={{ background: item.style?.bgColor1 || '#fff', width: 12, height: 12 }}
                        />
                        <span className="badge mono" style={{ padding: '2px 6px', fontSize: 10 }}>
                          /s/{item.slug}
                        </span>
                        {item.is_dynamic && (
                          <span className="badge badge-brand" style={{ padding: '2px 6px', fontSize: 10 }}>
                            {item.scanCount ?? 0} scans
                          </span>
                        )}
                      </div>
                      <span className="history-title">{item.title}</span>
                      <span className="history-sub">
                        {item.content_type?.toUpperCase()} · {item.style?.moduleStyle}
                      </span>
                    </button>

                    <div className="cloud-item-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ padding: '6px 8px' }}
                        title="Copy share link"
                        onClick={() =>
                          handleCopy(`share-${item.id}`, async () => {
                            await navigator.clipboard.writeText(shareUrl);
                            return true;
                          })
                        }
                      >
                        {copiedState === `share-${item.id}` ? <Check size={13} /> : <Link2 size={13} />}
                      </button>
                      <a
                        href={`${shareUrl}${shareUrl.includes('?') ? '&' : '?'}view=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-btn"
                        style={{ padding: '6px 8px', textDecoration: 'none' }}
                        title="Open share page"
                      >
                        <ExternalLink size={13} />
                      </a>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ padding: '6px 8px', color: 'var(--danger)' }}
                        title="Delete from cloud"
                        onClick={() => onDeleteCloudItem(item.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
