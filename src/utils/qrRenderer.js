import QRCode from 'qrcode';

/**
 * Generates raw QR matrix data from a payload string.
 */
export function createQrMatrix(payload, errorCorrectionLevel = 'M') {
  const safePayload = payload && payload.length > 0 ? payload : 'https://pixqr.vercel.app';
  const qr = QRCode.create(safePayload, {
    errorCorrectionLevel,
  });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const grid = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => Boolean(data[r * size + c])),
  );
  return {
    size,
    version: qr.version,
    grid,
    isPlaceholder: !payload || payload.length === 0,
  };
}

function isFinderModule(r, c, size) {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= size - 7;
  const inBottomLeft = r >= size - 7 && c < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

/**
 * Builds an SVG path string for a rectangle with independent corner radii [tl, tr, br, bl].
 */
function roundedRectPath(x, y, w, h, [tl, tr, br, bl]) {
  const clamp = (val) => Math.max(0, Math.min(val, Math.min(w, h) / 2));
  const rTL = clamp(tl);
  const rTR = clamp(tr);
  const rBR = clamp(br);
  const rBL = clamp(bl);

  return [
    `M${(x + rTL).toFixed(3)} ${y.toFixed(3)}`,
    `H${(x + w - rTR).toFixed(3)}`,
    rTR > 0 ? `A${rTR.toFixed(3)} ${rTR.toFixed(3)} 0 0 1 ${(x + w).toFixed(3)} ${(y + rTR).toFixed(3)}` : '',
    `V${(y + h - rBR).toFixed(3)}`,
    rBR > 0 ? `A${rBR.toFixed(3)} ${rBR.toFixed(3)} 0 0 1 ${(x + w - rBR).toFixed(3)} ${(y + h).toFixed(3)}` : '',
    `H${(x + rBL).toFixed(3)}`,
    rBL > 0 ? `A${rBL.toFixed(3)} ${rBL.toFixed(3)} 0 0 1 ${x.toFixed(3)} ${(y + h - rBL).toFixed(3)}` : '',
    `V${(y + rTL).toFixed(3)}`,
    rTL > 0 ? `A${rTL.toFixed(3)} ${rTL.toFixed(3)} 0 0 1 ${(x + rTL).toFixed(3)} ${y.toFixed(3)}` : '',
    'Z',
  ]
    .filter(Boolean)
    .join(' ');
}

function getEyeCornerRadii(style, size, isOuter) {
  switch (style) {
    case 'circle':
      return [size / 2, size / 2, size / 2, size / 2];
    case 'squircle': {
      const r = isOuter ? size * 0.34 : size * 0.36;
      return [r, r, r, r];
    }
    case 'rounded': {
      const r = isOuter ? size * 0.2 : size * 0.24;
      return [r, r, r, r];
    }
    case 'leaf': {
      const r = isOuter ? size * 0.38 : size * 0.42;
      return [r, 0, r, 0];
    }
    case 'square':
    default:
      return [0, 0, 0, 0];
  }
}

function buildFinderOuterPath(x, y, style) {
  const outer = roundedRectPath(x, y, 7, 7, getEyeCornerRadii(style, 7, true));
  const innerRadii = getEyeCornerRadii(style, 5, true).map((v) => Math.max(0, v - 0.55));
  const inner = roundedRectPath(x + 1, y + 1, 5, 5, innerRadii);
  return `${outer} ${inner}`;
}

function buildFinderInnerPath(x, y, style) {
  return roundedRectPath(x + 2, y + 2, 3, 3, getEyeCornerRadii(style, 3, false));
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildGradientDef(id, mode, color1, color2, angleDeg = 135) {
  if (mode === 'radial') {
    return `<radialGradient id="${id}" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="${escapeXml(color1)}" />
      <stop offset="100%" stop-color="${escapeXml(color2)}" />
    </radialGradient>`;
  }
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const x1 = 50 - Math.cos(rad) * 50;
  const y1 = 50 - Math.sin(rad) * 50;
  const x2 = 50 + Math.cos(rad) * 50;
  const y2 = 50 + Math.sin(rad) * 50;
  return `<linearGradient id="${id}" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%">
    <stop offset="0%" stop-color="${escapeXml(color1)}" />
    <stop offset="100%" stop-color="${escapeXml(color2)}" />
  </linearGradient>`;
}

/**
 * Checks whether a module coordinate falls inside the center logo cutout area.
 */
function isInsideLogoCutout(r, c, size, hasLogo, logoSizePct, logoShape) {
  if (!hasLogo) return false;
  const half = (size * (logoSizePct / 100)) / 2 + 0.65;
  const center = size / 2;
  const dx = Math.abs(c + 0.5 - center);
  const dy = Math.abs(r + 0.5 - center);
  if (logoShape === 'circle') {
    return Math.hypot(dx, dy) <= half;
  }
  return dx <= half && dy <= half;
}

/**
 * Builds the SVG path string for all non-finder data modules.
 */
function buildDataModulesPath(grid, size, style, hasLogo, logoSizePct, logoShape) {
  const parts = [];
  const active = (r, c) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return false;
    if (isFinderModule(r, c, size)) return false;
    if (isInsideLogoCutout(r, c, size, hasLogo, logoSizePct, logoShape)) return false;
    return grid[r][c];
  };

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!active(r, c)) continue;

      switch (style) {
        case 'dots': {
          const cx = c + 0.5;
          const cy = r + 0.5;
          const rad = 0.42;
          parts.push(
            `M${(cx - rad).toFixed(3)} ${cy.toFixed(3)} A${rad} ${rad} 0 1 0 ${(cx + rad).toFixed(3)} ${cy.toFixed(3)} A${rad} ${rad} 0 1 0 ${(cx - rad).toFixed(3)} ${cy.toFixed(3)} Z`,
          );
          break;
        }
        case 'rounded': {
          parts.push(roundedRectPath(c + 0.07, r + 0.07, 0.86, 0.86, [0.24, 0.24, 0.24, 0.24]));
          break;
        }
        case 'classy': {
          parts.push(roundedRectPath(c + 0.03, r + 0.03, 0.94, 0.94, [0.42, 0, 0.42, 0]));
          break;
        }
        case 'diamond': {
          const cx = c + 0.5;
          const cy = r + 0.5;
          const d = 0.46;
          parts.push(
            `M${cx.toFixed(3)} ${(cy - d).toFixed(3)} L${(cx + d).toFixed(3)} ${cy.toFixed(3)} L${cx.toFixed(3)} ${(cy + d).toFixed(3)} L${(cx - d).toFixed(3)} ${cy.toFixed(3)} Z`,
          );
          break;
        }
        case 'liquid': {
          const top = active(r - 1, c);
          const right = active(r, c + 1);
          const bottom = active(r + 1, c);
          const left = active(r, c - 1);
          const rad = 0.44;
          const tl = !top && !left ? rad : 0;
          const tr = !top && !right ? rad : 0;
          const br = !bottom && !right ? rad : 0;
          const bl = !bottom && !left ? rad : 0;
          // Slight bleed when connected to avoid subpixel gaps
          const x = c - (left ? 0.01 : -0.02);
          const y = r - (top ? 0.01 : -0.02);
          const w = 1 + (left ? 0.01 : -0.02) + (right ? 0.01 : -0.02);
          const h = 1 + (top ? 0.01 : -0.02) + (bottom ? 0.01 : -0.02);
          parts.push(roundedRectPath(x, y, w, h, [tl, tr, br, bl]));
          break;
        }
        case 'square':
        default: {
          parts.push(`M${c} ${r} H${c + 1.01} V${r + 1.01} H${c} Z`);
          break;
        }
      }
    }
  }

  return parts.join(' ');
}

/**
 * Generates a self-contained SVG string for the styled QR code (including optional logo and frame).
 */
export function buildQrSvgString({ matrix, style, logo }) {
  const { size, grid } = matrix;
  const margin = Number(style.margin ?? 3);
  const qrBoxSize = size + margin * 2;

  const hasLogo =
    logo.mode === 'image'
      ? Boolean(logo.imageDataUrl)
      : logo.mode === 'icon'
        ? Boolean(logo.iconGlyph)
        : logo.mode === 'monogram'
          ? Boolean((logo.monogram || '').trim())
          : false;

  const logoSizePct = Number(logo.sizePct ?? 20);
  const logoShape = logo.shape || 'rounded';

  const defs = [];
  const fgFill =
    style.fgMode === 'solid'
      ? style.fgColor1
      : (() => {
          defs.push(buildGradientDef('qr-fg-grad', style.fgMode, style.fgColor1, style.fgColor2, style.fgAngle));
          return 'url(#qr-fg-grad)';
        })();

  const bgFill = style.bgTransparent
    ? 'none'
    : style.bgMode === 'solid'
      ? style.bgColor1
      : (() => {
          defs.push(buildGradientDef('qr-bg-grad', style.bgMode, style.bgColor1, style.bgColor2, style.fgAngle));
          return 'url(#qr-bg-grad)';
        })();

  const eyeOuterFill = style.customEyeColor ? style.eyeOuterColor : fgFill;
  const eyeInnerFill = style.customEyeColor ? style.eyeInnerColor : fgFill;

  const finderCoords = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ];

  const finderOuterPaths = finderCoords
    .map(([x, y]) => buildFinderOuterPath(x, y, style.eyeOuterStyle))
    .join(' ');
  const finderInnerPaths = finderCoords
    .map(([x, y]) => buildFinderInnerPath(x, y, style.eyeInnerStyle))
    .join(' ');

  const dataPath = buildDataModulesPath(
    grid,
    size,
    style.moduleStyle,
    hasLogo,
    logoSizePct,
    logoShape,
  );

  // Center logo SVG layer inside QR module coordinates
  let logoLayer = '';
  if (hasLogo) {
    const logoBoxSize = size * (logoSizePct / 100);
    const logoHalf = logoBoxSize / 2;
    const center = size / 2;
    const plateBg = style.bgTransparent ? '#FFFFFF' : style.bgColor1;
    const plateSize = logoBoxSize + 0.7;
    const plateHalf = plateSize / 2;

    if (logoShape === 'circle') {
      logoLayer += `<circle cx="${center}" cy="${center}" r="${plateHalf.toFixed(3)}" fill="${escapeXml(plateBg)}" />`;
    } else if (logoShape === 'rounded') {
      const r = plateSize * 0.24;
      logoLayer += `<rect x="${(center - plateHalf).toFixed(3)}" y="${(center - plateHalf).toFixed(3)}" width="${plateSize.toFixed(3)}" height="${plateSize.toFixed(3)}" rx="${r.toFixed(3)}" fill="${escapeXml(plateBg)}" />`;
    }

    if (logo.mode === 'image' && logo.imageDataUrl) {
      const clipId = 'qr-logo-clip';
      if (logoShape === 'circle') {
        defs.push(`<clipPath id="${clipId}"><circle cx="${center}" cy="${center}" r="${logoHalf.toFixed(3)}" /></clipPath>`);
      } else {
        const cr = logoShape === 'rounded' ? logoBoxSize * 0.22 : 0;
        defs.push(
          `<clipPath id="${clipId}"><rect x="${(center - logoHalf).toFixed(3)}" y="${(center - logoHalf).toFixed(3)}" width="${logoBoxSize.toFixed(3)}" height="${logoBoxSize.toFixed(3)}" rx="${cr.toFixed(3)}" /></clipPath>`,
        );
      }
      logoLayer += `<image href="${escapeXml(logo.imageDataUrl)}" x="${(center - logoHalf).toFixed(3)}" y="${(center - logoHalf).toFixed(3)}" width="${logoBoxSize.toFixed(3)}" height="${logoBoxSize.toFixed(3)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})" />`;
    } else if (logo.mode === 'icon' && logo.iconGlyph) {
      const fontSize = logoBoxSize * 0.72;
      logoLayer += `<text x="${center}" y="${center}" text-anchor="middle" dominant-baseline="central" font-size="${fontSize.toFixed(3)}" fill="${escapeXml(logo.glyphColor || style.fgColor1)}" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, Inter, sans-serif">${escapeXml(logo.iconGlyph)}</text>`;
    } else if (logo.mode === 'monogram' && logo.monogram) {
      const text = logo.monogram.trim().slice(0, 3).toUpperCase();
      const fontSize = text.length === 1 ? logoBoxSize * 0.62 : text.length === 2 ? logoBoxSize * 0.46 : logoBoxSize * 0.36;
      logoLayer += `<rect x="${(center - logoHalf).toFixed(3)}" y="${(center - logoHalf).toFixed(3)}" width="${logoBoxSize.toFixed(3)}" height="${logoBoxSize.toFixed(3)}" rx="${(logoShape === 'circle' ? logoHalf : logoBoxSize * 0.22).toFixed(3)}" fill="${escapeXml(logo.monogramBg || style.fgColor1)}" />`;
      logoLayer += `<text x="${center}" y="${center}" text-anchor="middle" dominant-baseline="central" font-weight="700" letter-spacing="0.04em" font-size="${fontSize.toFixed(3)}" fill="${escapeXml(logo.monogramColor || '#FFFFFF')}" font-family="Inter, system-ui, sans-serif">${escapeXml(text)}</text>`;
    }
  }

  // Build QR core group scaled into a standard 1000x1000 unit canvas
  const coreSize = 1000;
  const scale = coreSize / qrBoxSize;
  const translate = margin * scale;

  const qrContentGroup = `
    ${bgFill !== 'none' ? `<rect x="0" y="0" width="${coreSize}" height="${coreSize}" rx="${style.frameStyle !== 'none' ? 42 : 0}" fill="${bgFill}" />` : ''}
    <g transform="translate(${translate.toFixed(3)}, ${translate.toFixed(3)}) scale(${scale.toFixed(5)})">
      <path d="${finderOuterPaths}" fill="${eyeOuterFill}" fill-rule="evenodd" />
      <path d="${finderInnerPaths}" fill="${eyeInnerFill}" />
      <path d="${dataPath}" fill="${fgFill}" />
      ${logoLayer}
    </g>
  `;

  const frameStyle = style.frameStyle || 'none';
  const frameLabel = escapeXml((style.frameText || 'SCAN ME').trim() || 'SCAN ME');
  const frameColor = escapeXml(style.frameColor || '#111827');
  const frameTextColor = escapeXml(style.frameTextColor || '#FFFFFF');

  if (frameStyle === 'none') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${coreSize} ${coreSize}" width="${coreSize}" height="${coreSize}">
      <defs>${defs.join('\n')}</defs>
      ${qrContentGroup}
    </svg>`;
  }

  // Frame layout wrappers around the 1000x1000 QR block
  const pad = 64;
  const totalW = coreSize + pad * 2;
  const footerH = 156;
  const totalH = coreSize + pad * 2 + footerH;

  let frameChrome = '';
  if (frameStyle === 'pill') {
    frameChrome = `
      <g transform="translate(${pad}, ${pad})">${qrContentGroup}</g>
      <rect x="${totalW / 2 - 260}" y="${coreSize + pad + 32}" width="520" height="96" rx="48" fill="${frameColor}" />
      <text x="${totalW / 2}" y="${coreSize + pad + 82}" text-anchor="middle" dominant-baseline="central" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="42" letter-spacing="0.14em" fill="${frameTextColor}">${frameLabel}</text>
    `;
  } else if (frameStyle === 'polaroid') {
    frameChrome = `
      <rect x="8" y="8" width="${totalW - 16}" height="${totalH - 16}" rx="64" fill="${frameColor}" />
      <g transform="translate(${pad}, ${pad})">${qrContentGroup}</g>
      <text x="${totalW / 2}" y="${coreSize + pad + 86}" text-anchor="middle" dominant-baseline="central" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="46" letter-spacing="0.16em" fill="${frameTextColor}">${frameLabel}</text>
    `;
  } else if (frameStyle === 'ticket') {
    frameChrome = `
      <rect x="20" y="20" width="${totalW - 40}" height="${totalH - 40}" rx="56" fill="none" stroke="${frameColor}" stroke-width="18" />
      <g transform="translate(${pad}, ${pad})">${qrContentGroup}</g>
      <rect x="${pad + 120}" y="${coreSize + pad + 26}" width="${coreSize - 240}" height="100" rx="28" fill="${frameColor}" />
      <text x="${totalW / 2}" y="${coreSize + pad + 78}" text-anchor="middle" dominant-baseline="central" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="42" letter-spacing="0.14em" fill="${frameTextColor}">${frameLabel}</text>
    `;
  } else if (frameStyle === 'glow') {
    defs.push(`
      <filter id="qr-neon-glow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="16" flood-color="${frameColor}" flood-opacity="0.7" />
      </filter>
    `);
    frameChrome = `
      <rect x="28" y="28" width="${totalW - 56}" height="${totalH - 56}" rx="64" fill="${style.bgTransparent ? '#0B1020' : escapeXml(style.bgColor1)}" stroke="${frameColor}" stroke-width="12" filter="url(#qr-neon-glow)" />
      <g transform="translate(${pad}, ${pad})">${qrContentGroup}</g>
      <rect x="${totalW / 2 - 270}" y="${coreSize + pad + 28}" width="540" height="96" rx="48" fill="${frameColor}" />
      <text x="${totalW / 2}" y="${coreSize + pad + 78}" text-anchor="middle" dominant-baseline="central" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="42" letter-spacing="0.15em" fill="${frameTextColor}">${frameLabel}</text>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}">
    <defs>${defs.join('\n')}</defs>
    ${frameChrome}
  </svg>`;
}

/**
 * Renders an SVG string to a PNG Blob at the requested pixel width.
 */
export async function svgStringToPngBlob(svgString, targetWidth = 1024) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svgEl = doc.documentElement;
  const viewBox = (svgEl.getAttribute('viewBox') || '0 0 1000 1000').split(/\s+/).map(Number);
  const vbWidth = viewBox[2] || 1000;
  const vbHeight = viewBox[3] || 1000;
  const aspect = vbHeight / vbWidth;
  const targetHeight = Math.round(targetWidth * aspect);

  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG image'));
      }, 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
