import React, { useRef } from 'react';
import {
  ArrowLeftRight,
  Frame,
  Image as ImageIcon,
  Link2,
  Mail,
  Palette,
  QrCode,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Upload,
  UserSquare2,
  Wifi,
} from 'lucide-react';
import {
  BUILT_IN_BADGE_ICONS,
  CONTENT_TYPES,
  DESIGN_PRESETS,
  EYE_INNER_STYLES,
  EYE_OUTER_STYLES,
  FRAME_STYLES,
  MODULE_STYLES,
} from '../utils/qrFormatter';

const STUDIO_TABS = [
  { id: 'content', label: 'Content', icon: QrCode },
  { id: 'design', label: 'Design', icon: Shapes },
  { id: 'colors', label: 'Colors', icon: Palette },
  { id: 'logo', label: 'Logo', icon: ImageIcon },
  { id: 'frame', label: 'Frame', icon: Frame },
];

const CONTENT_ICONS = {
  url: Link2,
  text: Type,
  wifi: Wifi,
  vcard: UserSquare2,
  email: Mail,
};

function ColorControl({ label, value, onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className="color-box">
        <input
          type="color"
          className="color-input"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
        />
        <input
          type="text"
          className="color-hex"
          value={value}
          maxLength={7}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

function ModulePreviewIcon({ kind }) {
  switch (kind) {
    case 'dots':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="6" cy="6" r="3" />
          <circle cx="18" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="18" r="3" />
        </svg>
      );
    case 'rounded':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <rect x="3" y="3" width="8" height="8" rx="2.5" />
          <rect x="13" y="3" width="8" height="8" rx="2.5" />
          <rect x="3" y="13" width="8" height="8" rx="2.5" />
          <rect x="13" y="13" width="8" height="8" rx="2.5" />
        </svg>
      );
    case 'liquid':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4h-4v4a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7z" />
        </svg>
      );
    case 'classy':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 7a4 4 0 0 1 4-4h4v4a4 4 0 0 1-4 4H3V7z" />
          <path d="M13 17a4 4 0 0 1 4-4h4v4a4 4 0 0 1-4 4h-4v-4z" />
          <path d="M13 7a4 4 0 0 1 4-4h4v4a4 4 0 0 1-4 4h-4V7z" />
        </svg>
      );
    case 'diamond':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="7,3 11,7 7,11 3,7" />
          <polygon points="17,3 21,7 17,11 13,7" />
          <polygon points="7,13 11,17 7,21 3,17" />
          <polygon points="17,13 21,17 17,21 13,17" />
        </svg>
      );
    case 'square':
    default:
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <rect x="3" y="3" width="8" height="8" />
          <rect x="13" y="3" width="8" height="8" />
          <rect x="3" y="13" width="8" height="8" />
          <rect x="13" y="13" width="8" height="8" />
        </svg>
      );
  }
}

export default function ControlsPanel({
  activeTab,
  onTabChange,
  content,
  onUpdateContent,
  payload,
  style,
  onUpdateStyle,
  activePresetId,
  onApplyPreset,
  logo,
  onUpdateLogo,
}) {
  const fileInputRef = useRef(null);
  const payloadBytes = new TextEncoder().encode(payload).length;

  const handleImageUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUpdateLogo({
        mode: 'image',
        imageDataUrl: String(reader.result || ''),
        imageName: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="panel">
      <div className="nav-tabs" role="tablist">
        {STUDIO_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="panel-body">
        {activeTab === 'content' && (
          <>
            <div className="section-block">
              <div className="section-header">
                <span className="section-label">Content Type</span>
                <span className="hint-text mono">{payloadBytes} bytes</span>
              </div>
              <div className="pill-group">
                {CONTENT_TYPES.map((ct) => {
                  const Icon = CONTENT_ICONS[ct.id];
                  return (
                    <button
                      key={ct.id}
                      type="button"
                      className={`pill-btn ${content.type === ct.id ? 'active' : ''}`}
                      onClick={() => onUpdateContent({ type: ct.id })}
                    >
                      <Icon size={14} />
                      <span>{ct.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {content.type === 'url' && (
              <div className="section-block">
                <div className="field">
                  <label htmlFor="qr-url-input">Destination URL</label>
                  <input
                    id="qr-url-input"
                    type="url"
                    className="input"
                    placeholder="https://your-site.com/launch"
                    value={content.url}
                    onChange={(e) => onUpdateContent({ url: e.target.value })}
                  />
                </div>
                <div className="pill-group">
                  <button
                    type="button"
                    className="pill-btn"
                    style={{ fontSize: '12px', padding: '5px 10px' }}
                    onClick={() => onUpdateContent({ url: 'https://github.com' })}
                  >
                    <Sparkles size={12} /> GitHub
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    style={{ fontSize: '12px', padding: '5px 10px' }}
                    onClick={() => onUpdateContent({ url: 'https://pixqr.vercel.app/menu' })}
                  >
                    <Sparkles size={12} /> Menu Link
                  </button>
                </div>
              </div>
            )}

            {content.type === 'text' && (
              <div className="section-block">
                <div className="field">
                  <label htmlFor="qr-text-input">Text or Message</label>
                  <textarea
                    id="qr-text-input"
                    className="textarea"
                    placeholder="Enter any text, quote, coupon code, or note..."
                    value={content.text}
                    onChange={(e) => onUpdateContent({ text: e.target.value })}
                  />
                </div>
              </div>
            )}

            {content.type === 'wifi' && (
              <div className="section-block">
                <div className="field-grid">
                  <div className="field">
                    <label htmlFor="wifi-ssid">Network Name (SSID)</label>
                    <input
                      id="wifi-ssid"
                      className="input"
                      placeholder="Studio Guest Wi-Fi"
                      value={content.wifiSsid}
                      onChange={(e) => onUpdateContent({ wifiSsid: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="wifi-enc">Security</label>
                    <select
                      id="wifi-enc"
                      className="select"
                      value={content.wifiEncryption}
                      onChange={(e) => onUpdateContent({ wifiEncryption: e.target.value })}
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">Open (No Password)</option>
                    </select>
                  </div>
                </div>
                {content.wifiEncryption !== 'nopass' && (
                  <div className="field">
                    <label htmlFor="wifi-pass">Password</label>
                    <input
                      id="wifi-pass"
                      className="input mono"
                      placeholder="Enter Wi-Fi password"
                      value={content.wifiPassword}
                      onChange={(e) => onUpdateContent({ wifiPassword: e.target.value })}
                    />
                  </div>
                )}
                <div className="toggle-row">
                  <span className="toggle-title">Hidden SSID Network</span>
                  <button
                    type="button"
                    aria-label="Toggle hidden network"
                    className={`switch ${content.wifiHidden ? 'on' : ''}`}
                    onClick={() => onUpdateContent({ wifiHidden: !content.wifiHidden })}
                  />
                </div>
              </div>
            )}

            {content.type === 'vcard' && (
              <div className="section-block">
                <div className="field-grid">
                  <div className="field">
                    <label>First Name</label>
                    <input
                      className="input"
                      placeholder="Alex"
                      value={content.vcardFirst}
                      onChange={(e) => onUpdateContent({ vcardFirst: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Last Name</label>
                    <input
                      className="input"
                      placeholder="Rivera"
                      value={content.vcardLast}
                      onChange={(e) => onUpdateContent({ vcardLast: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Phone</label>
                    <input
                      className="input"
                      placeholder="+1 555 234 5678"
                      value={content.vcardPhone}
                      onChange={(e) => onUpdateContent({ vcardPhone: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Email</label>
                    <input
                      className="input"
                      placeholder="alex@studio.co"
                      value={content.vcardEmail}
                      onChange={(e) => onUpdateContent({ vcardEmail: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Company / Studio</label>
                    <input
                      className="input"
                      placeholder="Northlight Design"
                      value={content.vcardOrg}
                      onChange={(e) => onUpdateContent({ vcardOrg: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Role / Title</label>
                    <input
                      className="input"
                      placeholder="Creative Director"
                      value={content.vcardTitle}
                      onChange={(e) => onUpdateContent({ vcardTitle: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Website</label>
                  <input
                    className="input"
                    placeholder="https://northlight.design"
                    value={content.vcardUrl}
                    onChange={(e) => onUpdateContent({ vcardUrl: e.target.value })}
                  />
                </div>
              </div>
            )}

            {content.type === 'email' && (
              <div className="section-block">
                <div className="field">
                  <label>Recipient Email</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="hello@example.com"
                    value={content.emailTo}
                    onChange={(e) => onUpdateContent({ emailTo: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Subject</label>
                  <input
                    className="input"
                    placeholder="Quick hello"
                    value={content.emailSubject}
                    onChange={(e) => onUpdateContent({ emailSubject: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Message Body</label>
                  <textarea
                    className="textarea"
                    placeholder="Optional pre-filled email body..."
                    value={content.emailBody}
                    onChange={(e) => onUpdateContent({ emailBody: e.target.value })}
                  />
                </div>
              </div>
            )}

            {payload && (
              <div className="section-block">
                <span className="section-label">Encoded Payload</span>
                <div
                  className="input mono"
                  style={{
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    wordBreak: 'break-all',
                    maxHeight: '80px',
                    overflowY: 'auto',
                  }}
                >
                  {payload}
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'design' && (
          <>
            <div className="section-block">
              <div className="section-header">
                <span className="section-label">Designer Presets</span>
                <span className="hint-text">One-click style</span>
              </div>
              <div className="preset-grid">
                {DESIGN_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`preset-card ${activePresetId === preset.id ? 'active' : ''}`}
                    onClick={() => onApplyPreset(preset)}
                  >
                    <div className="swatch-row">
                      {preset.swatch.map((hex) => (
                        <span key={hex} className="swatch-dot" style={{ background: hex }} />
                      ))}
                    </div>
                    <div>
                      <div className="preset-name">{preset.name}</div>
                      <div className="preset-tag">{preset.tag}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="section-block">
              <span className="section-label">Module Pattern</span>
              <div className="option-grid">
                {MODULE_STYLES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`option-tile ${style.moduleStyle === m.id ? 'active' : ''}`}
                    onClick={() => onUpdateStyle({ moduleStyle: m.id })}
                  >
                    <ModulePreviewIcon kind={m.id} />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="section-block">
              <span className="section-label">Corner Eye Frame</span>
              <div className="option-grid-5">
                {EYE_OUTER_STYLES.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    className={`option-tile ${style.eyeOuterStyle === e.id ? 'active' : ''}`}
                    onClick={() => onUpdateStyle({ eyeOuterStyle: e.id })}
                  >
                    <span>{e.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="section-block">
              <span className="section-label">Corner Eye Center</span>
              <div className="option-grid-5">
                {EYE_INNER_STYLES.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    className={`option-tile ${style.eyeInnerStyle === e.id ? 'active' : ''}`}
                    onClick={() => onUpdateStyle({ eyeInnerStyle: e.id })}
                  >
                    <span>{e.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field-grid">
              <div className="section-block">
                <span className="section-label">Error Correction</span>
                <div className="pill-group">
                  {['L', 'M', 'Q', 'H'].map((ec) => (
                    <button
                      key={ec}
                      type="button"
                      className={`pill-btn ${style.errorCorrection === ec ? 'active' : ''}`}
                      onClick={() => onUpdateStyle({ errorCorrection: ec })}
                    >
                      {ec}
                    </button>
                  ))}
                </div>
              </div>

              <div className="section-block">
                <div className="section-header">
                  <span className="section-label">Quiet Margin</span>
                  <span className="hint-text mono">{style.margin} mod</span>
                </div>
                <div className="slider-row">
                  <input
                    type="range"
                    min="0"
                    max="8"
                    step="1"
                    className="range-input"
                    value={style.margin}
                    onChange={(e) => onUpdateStyle({ margin: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'colors' && (
          <>
            <div className="section-block">
              <div className="section-header">
                <span className="section-label">Foreground Fill</span>
                <div className="pill-group" style={{ gap: '4px' }}>
                  {['solid', 'linear', 'radial'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className={`pill-btn ${style.fgMode === mode ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: '12px', textTransform: 'capitalize' }}
                      onClick={() => onUpdateStyle({ fgMode: mode })}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="color-row">
                <ColorControl
                  label={style.fgMode === 'solid' ? 'Module Color' : 'Gradient Start'}
                  value={style.fgColor1}
                  onChange={(v) => onUpdateStyle({ fgColor1: v })}
                />
                {style.fgMode !== 'solid' && (
                  <ColorControl
                    label="Gradient End"
                    value={style.fgColor2}
                    onChange={(v) => onUpdateStyle({ fgColor2: v })}
                  />
                )}
              </div>

              {style.fgMode === 'linear' && (
                <div className="field">
                  <div className="section-header">
                    <label>Gradient Angle</label>
                    <button
                      type="button"
                      className="pill-btn"
                      style={{ padding: '3px 9px', fontSize: '11px' }}
                      onClick={() =>
                        onUpdateStyle({ fgColor1: style.fgColor2, fgColor2: style.fgColor1 })
                      }
                    >
                      <ArrowLeftRight size={11} /> Swap
                    </button>
                  </div>
                  <div className="slider-row">
                    <input
                      type="range"
                      min="0"
                      max="360"
                      step="5"
                      className="range-input"
                      value={style.fgAngle}
                      onChange={(e) => onUpdateStyle({ fgAngle: Number(e.target.value) })}
                    />
                    <span className="range-value">{style.fgAngle}°</span>
                  </div>
                </div>
              )}
            </div>

            <div className="section-block">
              <div className="section-header">
                <span className="section-label">Background</span>
              </div>
              <div className="toggle-row">
                <span className="toggle-title">Transparent Background</span>
                <button
                  type="button"
                  aria-label="Toggle transparent background"
                  className={`switch ${style.bgTransparent ? 'on' : ''}`}
                  onClick={() => onUpdateStyle({ bgTransparent: !style.bgTransparent })}
                />
              </div>

              {!style.bgTransparent && (
                <>
                  <div className="pill-group">
                    {['solid', 'linear', 'radial'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        className={`pill-btn ${style.bgMode === mode ? 'active' : ''}`}
                        style={{ padding: '5px 11px', fontSize: '12px', textTransform: 'capitalize' }}
                        onClick={() => onUpdateStyle({ bgMode: mode })}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                  <div className="color-row">
                    <ColorControl
                      label={style.bgMode === 'solid' ? 'Canvas Color' : 'Canvas Start'}
                      value={style.bgColor1}
                      onChange={(v) => onUpdateStyle({ bgColor1: v })}
                    />
                    {style.bgMode !== 'solid' && (
                      <ColorControl
                        label="Canvas End"
                        value={style.bgColor2}
                        onChange={(v) => onUpdateStyle({ bgColor2: v })}
                      />
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="section-block">
              <div className="toggle-row">
                <span className="toggle-title">Custom Corner Eye Colors</span>
                <button
                  type="button"
                  aria-label="Toggle custom corner eye colors"
                  className={`switch ${style.customEyeColor ? 'on' : ''}`}
                  onClick={() => onUpdateStyle({ customEyeColor: !style.customEyeColor })}
                />
              </div>
              {style.customEyeColor && (
                <div className="color-row">
                  <ColorControl
                    label="Eye Frame"
                    value={style.eyeOuterColor}
                    onChange={(v) => onUpdateStyle({ eyeOuterColor: v })}
                  />
                  <ColorControl
                    label="Eye Center"
                    value={style.eyeInnerColor}
                    onChange={(v) => onUpdateStyle({ eyeInnerColor: v })}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'logo' && (
          <>
            <div className="section-block">
              <span className="section-label">Center Badge Mode</span>
              <div className="pill-group">
                {[
                  { id: 'none', label: 'None' },
                  { id: 'image', label: 'Upload Image' },
                  { id: 'icon', label: 'Icon / Emoji' },
                  { id: 'monogram', label: 'Monogram' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`pill-btn ${logo.mode === m.id ? 'active' : ''}`}
                    onClick={() => {
                      const next = { mode: m.id };
                      if (m.id === 'icon' && !logo.iconGlyph) next.iconGlyph = '✦';
                      onUpdateLogo(next);
                      if (m.id !== 'none' && (style.errorCorrection === 'L' || style.errorCorrection === 'M')) {
                        onUpdateStyle({ errorCorrection: 'H' });
                      }
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {logo.mode === 'image' && (
              <div className="section-block">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  style={{ display: 'none' }}
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                />
                <div
                  className="dropzone"
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleImageUpload(e.dataTransfer.files?.[0]);
                  }}
                >
                  <Upload size={22} />
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>
                    {logo.imageName ? `Loaded: ${logo.imageName}` : 'Click or drop a logo image'}
                  </div>
                  <div className="hint-text">PNG, SVG, JPG, or WebP</div>
                </div>

                {logo.imageDataUrl && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onUpdateLogo({ mode: 'none', imageDataUrl: '', imageName: '' })}
                  >
                    <Trash2 size={14} /> Remove Uploaded Logo
                  </button>
                )}
              </div>
            )}

            {logo.mode === 'icon' && (
              <div className="section-block">
                <span className="section-label">Choose Symbol</span>
                <div className="option-grid-5">
                  {BUILT_IN_BADGE_ICONS.filter((i) => i.id !== 'none').map((ic) => (
                    <button
                      key={ic.id}
                      type="button"
                      className={`option-tile ${logo.iconGlyph === ic.glyph ? 'active' : ''}`}
                      onClick={() => onUpdateLogo({ iconGlyph: ic.glyph })}
                    >
                      <span style={{ fontSize: '20px', lineHeight: 1 }}>{ic.glyph}</span>
                      <span>{ic.label}</span>
                    </button>
                  ))}
                </div>
                <div className="field-grid">
                  <div className="field">
                    <label>Custom Emoji or Symbol</label>
                    <input
                      className="input"
                      maxLength={4}
                      value={logo.iconGlyph}
                      onChange={(e) => onUpdateLogo({ iconGlyph: e.target.value })}
                    />
                  </div>
                  <ColorControl
                    label="Symbol Color"
                    value={logo.glyphColor}
                    onChange={(v) => onUpdateLogo({ glyphColor: v })}
                  />
                </div>
              </div>
            )}

            {logo.mode === 'monogram' && (
              <div className="section-block">
                <div className="field">
                  <label>Monogram Letters (1–3 chars)</label>
                  <input
                    className="input mono"
                    maxLength={3}
                    placeholder="QR"
                    value={logo.monogram}
                    onChange={(e) => onUpdateLogo({ monogram: e.target.value })}
                  />
                </div>
                <div className="color-row">
                  <ColorControl
                    label="Badge Background"
                    value={logo.monogramBg}
                    onChange={(v) => onUpdateLogo({ monogramBg: v })}
                  />
                  <ColorControl
                    label="Text Color"
                    value={logo.monogramColor}
                    onChange={(v) => onUpdateLogo({ monogramColor: v })}
                  />
                </div>
              </div>
            )}

            {logo.mode !== 'none' && (
              <>
                <div className="section-block">
                  <span className="section-label">Cutout Shape</span>
                  <div className="pill-group">
                    {[
                      { id: 'rounded', label: 'Rounded Square' },
                      { id: 'circle', label: 'Circle' },
                      { id: 'square', label: 'Square' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`pill-btn ${logo.shape === s.id ? 'active' : ''}`}
                        onClick={() => onUpdateLogo({ shape: s.id })}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="section-block">
                  <div className="section-header">
                    <span className="section-label">Logo Size</span>
                    <span className="hint-text mono">{logo.sizePct}%</span>
                  </div>
                  <div className="slider-row">
                    <input
                      type="range"
                      min="12"
                      max="28"
                      step="1"
                      className="range-input"
                      value={logo.sizePct}
                      onChange={(e) => onUpdateLogo({ sizePct: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {activeTab === 'frame' && (
          <>
            <div className="section-block">
              <span className="section-label">Frame Style</span>
              <div className="option-grid">
                {FRAME_STYLES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`option-tile ${style.frameStyle === f.id ? 'active' : ''}`}
                    onClick={() => onUpdateStyle({ frameStyle: f.id })}
                  >
                    <span>{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {style.frameStyle !== 'none' && (
              <>
                <div className="section-block">
                  <div className="field">
                    <label>Call-to-Action Label</label>
                    <input
                      className="input"
                      maxLength={24}
                      placeholder="SCAN ME"
                      value={style.frameText}
                      onChange={(e) => onUpdateStyle({ frameText: e.target.value })}
                    />
                  </div>
                  <div className="pill-group">
                    {['SCAN ME', 'JOIN WI-FI', 'OPEN LINK', 'SAVE CONTACT', 'MENU'].map((txt) => (
                      <button
                        key={txt}
                        type="button"
                        className="pill-btn"
                        style={{ fontSize: '11px', padding: '4px 10px' }}
                        onClick={() => onUpdateStyle({ frameText: txt })}
                      >
                        {txt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="color-row">
                  <ColorControl
                    label="Frame Accent"
                    value={style.frameColor}
                    onChange={(v) => onUpdateStyle({ frameColor: v })}
                  />
                  <ColorControl
                    label="Label Text"
                    value={style.frameTextColor}
                    onChange={(v) => onUpdateStyle({ frameTextColor: v })}
                  />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
