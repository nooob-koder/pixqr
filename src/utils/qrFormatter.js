/**
 * Formats structured user inputs into canonical QR code payload strings,
 * provides curated designer presets, and calculates contrast/scannability metrics.
 */

export const CONTENT_TYPES = [
  { id: 'url', label: 'URL', placeholder: 'https://example.com' },
  { id: 'text', label: 'Text', placeholder: 'Write any message, quote, or note...' },
  { id: 'wifi', label: 'Wi-Fi', placeholder: '' },
  { id: 'vcard', label: 'Contact', placeholder: '' },
  { id: 'email', label: 'Email', placeholder: '' },
];

function escapeWifiField(value) {
  return String(value ?? '').replace(/([\\;,:"])/g, '\\$1');
}

function escapeVCardField(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Builds the final string encoded into the QR code based on the active tab and state.
 */
export function buildQrPayload(contentState) {
  const { type } = contentState;

  switch (type) {
    case 'url': {
      const raw = (contentState.url || '').trim();
      if (!raw) return '';
      if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(raw)) return raw;
      return `https://${raw}`;
    }

    case 'text': {
      return contentState.text || '';
    }

    case 'wifi': {
      const ssid = (contentState.wifiSsid || '').trim();
      if (!ssid) return '';
      const auth = contentState.wifiEncryption || 'WPA';
      const pass = auth === 'nopass' ? '' : contentState.wifiPassword || '';
      const hidden = contentState.wifiHidden ? 'true' : 'false';
      return `WIFI:T:${auth};S:${escapeWifiField(ssid)};P:${escapeWifiField(pass)};H:${hidden};;`;
    }

    case 'vcard': {
      const first = (contentState.vcardFirst || '').trim();
      const last = (contentState.vcardLast || '').trim();
      const phone = (contentState.vcardPhone || '').trim();
      const email = (contentState.vcardEmail || '').trim();
      const org = (contentState.vcardOrg || '').trim();
      const title = (contentState.vcardTitle || '').trim();
      const site = (contentState.vcardUrl || '').trim();

      if (!first && !last && !phone && !email && !org && !site) return '';

      const fullName = [first, last].filter(Boolean).join(' ') || org || 'Contact';
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escapeVCardField(last)};${escapeVCardField(first)};;;`,
        `FN:${escapeVCardField(fullName)}`,
      ];
      if (org) lines.push(`ORG:${escapeVCardField(org)}`);
      if (title) lines.push(`TITLE:${escapeVCardField(title)}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
      if (email) lines.push(`EMAIL:${email}`);
      if (site) lines.push(`URL:${site}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }

    case 'email': {
      const to = (contentState.emailTo || '').trim();
      const subject = (contentState.emailSubject || '').trim();
      const body = (contentState.emailBody || '').trim();
      if (!to && !subject && !body) return '';
      const params = new URLSearchParams();
      if (subject) params.set('subject', subject);
      if (body) params.set('body', body);
      const query = params.toString();
      return `mailto:${to}${query ? `?${query}` : ''}`;
    }

    default:
      return '';
  }
}

export const MODULE_STYLES = [
  { id: 'liquid', label: 'Liquid' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'dots', label: 'Dots' },
  { id: 'classy', label: 'Classy' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'square', label: 'Classic' },
];

export const EYE_OUTER_STYLES = [
  { id: 'squircle', label: 'Squircle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'square', label: 'Square' },
];

export const EYE_INNER_STYLES = [
  { id: 'squircle', label: 'Squircle' },
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'square', label: 'Square' },
];

export const FRAME_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'pill', label: 'Clean Pill' },
  { id: 'polaroid', label: 'Studio Card' },
  { id: 'ticket', label: 'Modern Frame' },
  { id: 'glow', label: 'Neon Badge' },
];

export const DESIGN_PRESETS = [
  {
    id: 'obsidian',
    name: 'Obsidian Ink',
    tag: 'Editorial',
    swatch: ['#111827', '#FBFBF9'],
    style: {
      moduleStyle: 'liquid',
      eyeOuterStyle: 'squircle',
      eyeInnerStyle: 'circle',
      fgMode: 'solid',
      fgColor1: '#111827',
      fgColor2: '#374151',
      fgAngle: 135,
      bgTransparent: false,
      bgMode: 'solid',
      bgColor1: '#FBFBF9',
      bgColor2: '#F3F4F6',
      customEyeColor: false,
      eyeOuterColor: '#111827',
      eyeInnerColor: '#111827',
      frameStyle: 'polaroid',
      frameColor: '#111827',
      frameTextColor: '#FFFFFF',
    },
  },
  {
    id: 'midnight-neon',
    name: 'Midnight Aurora',
    tag: 'Gradient',
    swatch: ['#38BDF8', '#818CF8', '#090D16'],
    style: {
      moduleStyle: 'dots',
      eyeOuterStyle: 'circle',
      eyeInnerStyle: 'circle',
      fgMode: 'linear',
      fgColor1: '#38BDF8',
      fgColor2: '#A855F7',
      fgAngle: 135,
      bgTransparent: false,
      bgMode: 'solid',
      bgColor1: '#0B1020',
      bgColor2: '#111827',
      customEyeColor: true,
      eyeOuterColor: '#38BDF8',
      eyeInnerColor: '#E879F9',
      frameStyle: 'glow',
      frameColor: '#38BDF8',
      frameTextColor: '#0B1020',
    },
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    tag: 'Vibrant',
    swatch: ['#F97316', '#E11D48', '#FFFBF7'],
    style: {
      moduleStyle: 'rounded',
      eyeOuterStyle: 'leaf',
      eyeInnerStyle: 'leaf',
      fgMode: 'linear',
      fgColor1: '#EA580C',
      fgColor2: '#DB2777',
      fgAngle: 125,
      bgTransparent: false,
      bgMode: 'solid',
      bgColor1: '#FFFBF7',
      bgColor2: '#FFF1F2',
      customEyeColor: true,
      eyeOuterColor: '#9D174D',
      eyeInnerColor: '#EA580C',
      frameStyle: 'pill',
      frameColor: '#DB2777',
      frameTextColor: '#FFFFFF',
    },
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    tag: 'Organic',
    swatch: ['#14532D', '#0D9488', '#F4F7F2'],
    style: {
      moduleStyle: 'classy',
      eyeOuterStyle: 'leaf',
      eyeInnerStyle: 'circle',
      fgMode: 'linear',
      fgColor1: '#14532D',
      fgColor2: '#0F766E',
      fgAngle: 150,
      bgTransparent: false,
      bgMode: 'solid',
      bgColor1: '#F4F7F2',
      bgColor2: '#ECFDF5',
      customEyeColor: true,
      eyeOuterColor: '#14532D',
      eyeInnerColor: '#0D9488',
      frameStyle: 'ticket',
      frameColor: '#14532D',
      frameTextColor: '#F4F7F2',
    },
  },
  {
    id: 'royal-gold',
    name: 'Noir & Champagne',
    tag: 'Luxury',
    swatch: ['#F59E0B', '#FDE68A', '#141417'],
    style: {
      moduleStyle: 'diamond',
      eyeOuterStyle: 'squircle',
      eyeInnerStyle: 'squircle',
      fgMode: 'linear',
      fgColor1: '#FBBF24',
      fgColor2: '#FDE68A',
      fgAngle: 45,
      bgTransparent: false,
      bgMode: 'solid',
      bgColor1: '#141417',
      bgColor2: '#1F1F24',
      customEyeColor: true,
      eyeOuterColor: '#F59E0B',
      eyeInnerColor: '#FEF3C7',
      frameStyle: 'ticket',
      frameColor: '#FBBF24',
      frameTextColor: '#141417',
    },
  },
  {
    id: 'cobalt-swiss',
    name: 'Swiss Cobalt',
    tag: 'Minimal',
    swatch: ['#1D4ED8', '#FFFFFF'],
    style: {
      moduleStyle: 'square',
      eyeOuterStyle: 'square',
      eyeInnerStyle: 'square',
      fgMode: 'solid',
      fgColor1: '#1E3A8A',
      fgColor2: '#2563EB',
      fgAngle: 135,
      bgTransparent: false,
      bgMode: 'solid',
      bgColor1: '#FFFFFF',
      bgColor2: '#EFF6FF',
      customEyeColor: true,
      eyeOuterColor: '#1D4ED8',
      eyeInnerColor: '#1E3A8A',
      frameStyle: 'none',
      frameColor: '#1D4ED8',
      frameTextColor: '#FFFFFF',
    },
  },
];

export const BUILT_IN_BADGE_ICONS = [
  { id: 'none', label: 'None', glyph: '' },
  { id: 'spark', label: 'Spark', glyph: '✦' },
  { id: 'link', label: 'Link', glyph: '🔗' },
  { id: 'wifi', label: 'Wi-Fi', glyph: '📶' },
  { id: 'heart', label: 'Heart', glyph: '♥' },
  { id: 'star', label: 'Star', glyph: '★' },
  { id: 'coffee', label: 'Cafe', glyph: '☕' },
  { id: 'bolt', label: 'Bolt', glyph: '⚡' },
  { id: 'globe', label: 'Globe', glyph: '🌐' },
];

function hexToRgb(hex) {
  const clean = (hex || '#000000').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0, g: 0, b: 0 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Computes WCAG contrast ratio between two hex colors (1 to 21).
 */
export function getContrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const bright = Math.max(lumA, lumB);
  const dark = Math.min(lumA, lumB);
  return (bright + 0.05) / (dark + 0.05);
}

/**
 * Evaluates contrast and design settings to provide a helpful scannability status.
 */
export function getScannabilityReport(style, hasLogo) {
  if (style.bgTransparent) {
    return {
      status: 'warn',
      ratio: null,
      message: 'Transparent background: ensure the surface behind the QR provides high contrast.',
    };
  }

  const fgLum = relativeLuminance(hexToRgb(style.fgColor1));
  const bgLum = relativeLuminance(hexToRgb(style.bgColor1));
  const ratio1 = getContrastRatio(style.fgColor1, style.bgColor1);
  const ratio2 =
    style.fgMode !== 'solid' ? getContrastRatio(style.fgColor2, style.bgColor1) : ratio1;
  const minRatio = Math.min(ratio1, ratio2);

  if (minRatio < 3.0) {
    return {
      status: 'danger',
      ratio: minRatio,
      message: `Low contrast (${minRatio.toFixed(1)}:1). Cameras may struggle to detect modules.`,
    };
  }

  if (hasLogo && (style.errorCorrection === 'L' || style.errorCorrection === 'M')) {
    return {
      status: 'warn',
      ratio: minRatio,
      message: 'Logo enabled: switch Error Correction to Q (25%) or H (30%) for best reliability.',
    };
  }

  if (fgLum > bgLum && minRatio < 5.5) {
    return {
      status: 'warn',
      ratio: minRatio,
      message: `Inverted colors (${minRatio.toFixed(1)}:1). Increase brightness contrast for older scanners.`,
    };
  }

  return {
    status: 'good',
    ratio: minRatio,
    message: `Excellent scannability (${minRatio.toFixed(1)}:1 contrast).`,
  };
}
