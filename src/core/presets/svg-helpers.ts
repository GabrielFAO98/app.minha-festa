import { adjustColorBrightness } from '../modular-svg-generator';



export function svgToDataUrl(svgString) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

export function generatePlushRugSVG(colorHex: string = '#ffffff'): string {
  const normalized = (colorHex || '#ffffff').trim().toLowerCase();
  const isWhite = normalized === '#ffffff' || normalized === '#fff';

  const stop0 = isWhite ? '#ffffff' : adjustColorBrightness(normalized, 0.28);
  const stop1 = isWhite ? '#f8fafc' : normalized;
  const stop2 = isWhite ? '#f1f5f9' : adjustColorBrightness(normalized, -0.08);
  const stop3 = isWhite ? '#cbd5e1' : adjustColorBrightness(normalized, -0.22);
  const outerStroke = isWhite ? '#e2e8f0' : adjustColorBrightness(normalized, -0.18);
  const innerStroke = isWhite ? '#ffffff' : adjustColorBrightness(normalized, 0.36);
  const innerOpacity = isWhite ? '0.7' : '0.45';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200" width="600" height="200">
  <defs>
    <radialGradient id="plushGrad" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="${stop0}"/>
      <stop offset="65%" stop-color="${stop1}"/>
      <stop offset="88%" stop-color="${stop2}"/>
      <stop offset="100%" stop-color="${stop3}"/>
    </radialGradient>
    <filter id="furEdge" x="-10%" y="-15%" width="120%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency="0.14 0.25" numOctaves="3" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="rugShadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.14"/>
    </filter>
  </defs>
  <g filter="url(#rugShadow)">
    <ellipse cx="300" cy="100" rx="276" ry="76" fill="url(#plushGrad)" stroke="${outerStroke}" stroke-width="2" filter="url(#furEdge)"/>
    <ellipse cx="300" cy="96" rx="255" ry="64" fill="none" stroke="${innerStroke}" stroke-width="3" stroke-opacity="${innerOpacity}" filter="url(#furEdge)"/>
  </g>
</svg>`;
}

export function generateOrganicBeanTableSVG(
  tabletopColor: string = '#FAF8F5',
  cylinderColor?: string,
  type: string = 'table_organic_bean'
): string {
  const topDark = adjustColorBrightness(tabletopColor, -0.08);
  const topRimDark = adjustColorBrightness(tabletopColor, -0.18);

  const cylC = cylinderColor || '#FFFFFF';
  const cylSide = adjustColorBrightness(cylC, -0.10);
  const cylRight = adjustColorBrightness(cylC, -0.12);

  const vHeight = type === 'table_organic_bean_g' ? 300 : (type === 'table_organic_bean_m' ? 250 : 200);
  const cylBottom = vHeight - 12;
  const shadowY = cylBottom + 1;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${vHeight}" width="320" height="${vHeight}">
  <defs>
    <!-- Gradiente Fosco do Cilindro Base (Sem Brilho Especular) -->
    <linearGradient id="beanCylGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${cylSide}"/>
      <stop offset="28%" stop-color="${cylC}"/>
      <stop offset="68%" stop-color="${cylC}"/>
      <stop offset="100%" stop-color="${cylRight}"/>
    </linearGradient>

    <!-- Gradiente Fosco da Face Superior do Tampo Feijão -->
    <linearGradient id="beanTopSurfaceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${tabletopColor}"/>
      <stop offset="78%" stop-color="${tabletopColor}"/>
      <stop offset="100%" stop-color="${topDark}"/>
    </linearGradient>

    <!-- Gradiente da Borda Chanfrada do Tampo Feijão -->
    <linearGradient id="beanRimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${topDark}"/>
      <stop offset="100%" stop-color="${topRimDark}"/>
    </linearGradient>

    <!-- Sombra Bastante Sutil sob o Tampo no Cilindro -->
    <linearGradient id="beanTopUnderShadow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(15, 23, 42, 0.11)"/>
      <stop offset="65%" stop-color="rgba(15, 23, 42, 0.03)"/>
      <stop offset="100%" stop-color="rgba(15, 23, 42, 0)"/>
    </linearGradient>

    <filter id="beanFloorBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4"/>
    </filter>
    <filter id="beanTableDropShadow" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
  </defs>

  <!-- 1. Sombra Bastante Sutil no Piso -->
  <ellipse cx="160" cy="${shadowY}" rx="64" ry="9" fill="#0f172a" opacity="0.06" filter="url(#beanFloorBlur)"/>

  <!-- 2. Cilindro Base Fosco (Coluna Cilíndrica: x=105 a 215, y=55 a ${cylBottom}) -->
  <g id="bean-cylinder-base">
    <path d="M 105 55 L 105 ${cylBottom} A 55 12 0 0 0 215 ${cylBottom} L 215 55 Z" fill="url(#beanCylGrad)"/>
    <ellipse cx="160" cy="${cylBottom}" rx="55" ry="12" fill="url(#beanCylGrad)"/>
    <!-- Sombra Discreta de Oclusão sob o Tampo Feijão -->
    <rect x="105" y="55" width="110" height="22" fill="url(#beanTopUnderShadow)"/>
  </g>

  <!-- 3. Tampo Orgânico Curvilíneo Feijão Fosco -->
  <g id="bean-tabletop" filter="url(#beanTableDropShadow)">
    <!-- Borda Lateral Chanfrada (Espessura 11px) -->
    <path d="M 45 56 C 45 34, 105 22, 160 25 C 215 28, 275 36, 275 57 L 275 67 C 275 87, 225 94, 175 87 C 150 83, 125 83, 105 86 C 60 91, 45 78, 45 66 Z" fill="url(#beanRimGrad)" stroke="${topRimDark}" stroke-width="0.7"/>
    <!-- Superfície Superior Fosca -->
    <path d="M 45 55 C 45 33, 105 21, 160 24 C 215 27, 275 35, 275 56 C 275 76, 225 83, 175 76 C 150 72, 125 72, 105 75 C 60 80, 45 67, 45 55 Z" fill="url(#beanTopSurfaceGrad)" stroke="${topDark}" stroke-width="0.9"/>
  </g>
</svg>`;
}

export function generateOrganicBeanTabletopOnlySVG(
  tabletopColor: string = '#FAF8F5',
  type: string = 'table_organic_bean'
): string {
  const topDark = adjustColorBrightness(tabletopColor, -0.08);
  const topRimDark = adjustColorBrightness(tabletopColor, -0.18);

  const vHeight = type === 'table_organic_bean_g' ? 300 : (type === 'table_organic_bean_m' ? 250 : 200);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${vHeight}" width="320" height="${vHeight}">
  <defs>
    <linearGradient id="beanTopOnlySurfaceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${tabletopColor}"/>
      <stop offset="78%" stop-color="${tabletopColor}"/>
      <stop offset="100%" stop-color="${topDark}"/>
    </linearGradient>

    <linearGradient id="beanTopOnlyRimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${topDark}"/>
      <stop offset="100%" stop-color="${topRimDark}"/>
    </linearGradient>

    <filter id="beanTopOnlyDropShadow" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
  </defs>

  <g id="bean-tabletop-only" filter="url(#beanTopOnlyDropShadow)">
    <path d="M 45 56 C 45 34, 105 22, 160 25 C 215 28, 275 36, 275 57 L 275 67 C 275 87, 225 94, 175 87 C 150 83, 125 83, 105 86 C 60 91, 45 78, 45 66 Z" fill="url(#beanTopOnlyRimGrad)" stroke="${topRimDark}" stroke-width="0.7"/>
    <path d="M 45 55 C 45 33, 105 21, 160 24 C 215 27, 275 35, 275 56 C 275 76, 225 83, 175 76 C 150 72, 125 72, 105 75 C 60 80, 45 67, 45 55 Z" fill="url(#beanTopOnlySurfaceGrad)" stroke="${topDark}" stroke-width="0.9"/>
  </g>
</svg>`;
}

function buildSkirtHemPath(yTop: number): string {
  let path = `M 22 ${yTop} L 298 ${yTop} L 296 182 `;
  for (let i = 33; i >= 0; i--) {
    const px = 24 + i * 8;
    path += `Q ${px + 4} 185, ${px} 182 `;
  }
  path += `L 22 182 Z`;
  return path;
}

function buildSkirtPleatsSVG(yTop: number): string {
  let pleatsSvg = '';
  const pleatHeight = 184 - yTop;
  for (let i = 0; i < 34; i++) {
    const px = 24 + i * 8;
    const isEven = i % 2 === 0;
    pleatsSvg += `
      <rect x="${px}" y="${yTop}" width="4" height="${pleatHeight}" fill="#ffffff" opacity="${isEven ? 0.14 : 0.06}"/>
      <rect x="${px + 4}" y="${yTop}" width="4" height="${pleatHeight}" fill="#000000" opacity="${isEven ? 0.08 : 0.16}"/>
      <line x1="${px}" y1="${yTop}" x2="${px}" y2="183" stroke="rgba(0,0,0,0.14)" stroke-width="0.8"/>
      <line x1="${px + 4}" y1="${yTop}" x2="${px + 4}" y2="183" stroke="rgba(255,255,255,0.22)" stroke-width="0.6"/>
    `;
  }
  return pleatsSvg;
}

export function generateSkirtTableSVG(
  type: 'table_skirt_scallop' | 'table_skirt_straight' | string = 'table_skirt_scallop',
  options: {
    topColor?: string | null;
    bottomColor?: string | null;
  } = {}
): string {
  const isScallop = type === 'table_skirt_scallop';
  const defaultTop = isScallop ? '#f472b6' : '#facc15';
  const defaultBottom = isScallop ? '#f472b6' : '#facc15';

  const topColor = options.topColor || null;
  const bottomColor = options.bottomColor || null;

  const topC = topColor || defaultTop;
  const bottomC = bottomColor || defaultBottom;

  const topBorderDark = adjustColorBrightness(topC, -0.22);
  const bottomBorderDark = adjustColorBrightness(bottomC, -0.25);

  if (isScallop) {
    const isTopPattern = !topColor;
    const topFill = isTopPattern ? 'url(#topGinghamPink)' : topC;
    const bottomFill = bottomC;

    let scallopPath = 'M 20 56 L 20 95 ';
    let scallopBorder = 'M 20 95 ';
    for (let i = 0; i < 7; i++) {
      const x1 = 20 + i * 40;
      const x2 = x1 + 40;
      scallopPath += `C ${x1 + 10} 110, ${x2 - 10} 110, ${x2} 95 `;
      scallopBorder += `C ${x1 + 10} 110, ${x2 - 10} 110, ${x2} 95 `;
    }
    scallopPath += 'L 300 56 Z';

    const skirtPath = buildSkirtHemPath(56);
    const pleatsSvg = buildSkirtPleatsSVG(56);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <defs>
    <filter id="scallopDropShadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
    <pattern id="topGinghamPink" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#ffffff"/>
      <rect x="0" y="0" width="6" height="12" fill="${topC}" fill-opacity="0.45"/>
      <rect x="0" y="0" width="12" height="6" fill="${topC}" fill-opacity="0.45"/>
    </pattern>
    <linearGradient id="scallopOverlayShadow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(0,0,0,0)"/>
      <stop offset="80%" stop-color="rgba(0,0,0,0.02)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.2)"/>
    </linearGradient>
    <linearGradient id="topSurfaceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.32)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.05)"/>
    </linearGradient>
    <linearGradient id="skirtDropShadow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(0,0,0,0.35)"/>
      <stop offset="18%" stop-color="rgba(0,0,0,0.10)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
    </linearGradient>
  </defs>

  <!-- SAIA PLISSADA INFERIOR (sem sombra na base) -->
  <g filter="url(#scallopDropShadow)">
    <rect x="22" y="56" width="276" height="126" fill="${bottomFill}"/>
    <path d="${skirtPath}" fill="${bottomFill}"/>
    ${pleatsSvg}
    <rect x="20" y="56" width="280" height="65" fill="url(#skirtDropShadow)"/>
  </g>

  <!-- SOBREPOSIÇÃO ONDULADA (FESTONÊ) -->
  <g filter="url(#scallopDropShadow)">
    <path d="M 44 30 L 20 56 L 20 95 C 26 102, 38 98, 44 80 Z" fill="${topFill}"/>
    <path d="M 44 30 L 20 56 L 20 95 C 26 102, 38 98, 44 80 Z" fill="rgba(0,0,0,0.12)"/>
    <path d="M 276 30 L 300 56 L 300 95 C 294 102, 282 98, 276 80 Z" fill="${topFill}"/>
    <path d="M 276 30 L 300 56 L 300 95 C 294 102, 282 98, 276 80 Z" fill="rgba(0,0,0,0.18)"/>
    <path d="${scallopPath}" fill="${topFill}"/>
    <path d="${scallopPath}" fill="url(#scallopOverlayShadow)"/>
    <path d="${scallopBorder}" fill="none" stroke="${topBorderDark}" stroke-width="4.8" stroke-linecap="round"/>
    <path d="${scallopBorder}" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M 46 30 L 274 30 L 298 56 L 22 56 Z" fill="${topFill}"/>
    <path d="M 46 30 L 274 30 L 298 56 L 22 56 Z" fill="url(#topSurfaceGrad)"/>
    <line x1="22" y1="56" x2="298" y2="56" stroke="rgba(255,255,255,0.7)" stroke-width="1"/>
    <line x1="46" y1="30" x2="274" y2="30" stroke="rgba(0,0,0,0.1)" stroke-width="0.8"/>
  </g>
</svg>`;
  } else {
    // STRAIGHT
    const isBottomPattern = !bottomColor;
    const topFill = topC;
    const bottomFill = isBottomPattern ? 'url(#bottomGinghamYellow)' : bottomC;

    const skirtPath = buildSkirtHemPath(68);
    const pleatsSvg = buildSkirtPleatsSVG(68);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <defs>
    <filter id="straightDropShadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
    <pattern id="bottomGinghamYellow" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#ffffff"/>
      <rect x="0" y="0" width="6" height="12" fill="${bottomC}" fill-opacity="0.48"/>
      <rect x="0" y="0" width="12" height="6" fill="${bottomC}" fill-opacity="0.48"/>
    </pattern>
    <linearGradient id="topSurfaceGradY" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.38)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.06)"/>
    </linearGradient>
    <linearGradient id="topBandGradY" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.2)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.12)"/>
    </linearGradient>
    <linearGradient id="skirtTopShadowY" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(0,0,0,0.3)"/>
      <stop offset="25%" stop-color="rgba(0,0,0,0.08)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
    </linearGradient>
  </defs>

  <!-- SAIA PLISSADA LONGA INFERIOR (sem sombra na base) -->
  <g filter="url(#straightDropShadow)">
    <rect x="22" y="68" width="276" height="114" fill="${bottomFill}"/>
    <path d="${skirtPath}" fill="${bottomFill}"/>
    ${pleatsSvg}
    <rect x="20" y="68" width="280" height="30" fill="url(#skirtTopShadowY)"/>
  </g>

  <!-- TAMPO E FAIXA SUPERIOR RETA -->
  <g filter="url(#straightDropShadow)">
    <path d="M 44 30 L 20 56 L 20 68 L 44 42 Z" fill="${topFill}"/>
    <path d="M 44 30 L 20 56 L 20 68 L 44 42 Z" fill="rgba(0,0,0,0.12)"/>
    <path d="M 276 30 L 300 56 L 300 68 L 276 42 Z" fill="${topFill}"/>
    <path d="M 276 30 L 300 56 L 300 68 L 276 42 Z" fill="rgba(0,0,0,0.18)"/>
    <rect x="20" y="56" width="280" height="12" fill="${topFill}"/>
    <rect x="20" y="56" width="280" height="12" fill="url(#topBandGradY)"/>
    <line x1="20" y1="68" x2="300" y2="68" stroke="${bottomBorderDark}" stroke-width="1.2"/>
    <path d="M 46 30 L 274 30 L 298 56 L 22 56 Z" fill="${topFill}"/>
    <path d="M 46 30 L 274 30 L 298 56 L 22 56 Z" fill="url(#topSurfaceGradY)"/>
    <line x1="22" y1="56" x2="298" y2="56" stroke="rgba(255,255,255,0.7)" stroke-width="1"/>
    <line x1="46" y1="30" x2="274" y2="30" stroke="rgba(0,0,0,0.1)" stroke-width="0.8"/>
  </g>
</svg>`;
  }
}

export function generateSkirtTablePartSVG(
  type: 'table_skirt_scallop' | 'table_skirt_straight' | string,
  part: 'top' | 'bottom',
  color: string | null = null
): string {
  const isScallop = type === 'table_skirt_scallop';
  const defaultTop = isScallop ? '#f472b6' : '#facc15';
  const defaultBottom = isScallop ? '#f472b6' : '#facc15';
  const c = color || (part === 'top' ? defaultTop : defaultBottom);
  const borderDark = adjustColorBrightness(c, -0.22);

  if (part === 'top') {
    if (isScallop) {
      const isPattern = !color;
      const fill = isPattern ? 'url(#partTopGinghamPink)' : c;
      let scallopPath = 'M 20 56 L 20 95 ';
      let scallopBorder = 'M 20 95 ';
      for (let i = 0; i < 7; i++) {
        const x1 = 20 + i * 40;
        const x2 = x1 + 40;
        scallopPath += `C ${x1 + 10} 110, ${x2 - 10} 110, ${x2} 95 `;
        scallopBorder += `C ${x1 + 10} 110, ${x2 - 10} 110, ${x2} 95 `;
      }
      scallopPath += 'L 300 56 Z';

      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <defs>
    <filter id="partTopDropShadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
    <pattern id="partTopGinghamPink" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#ffffff"/>
      <rect x="0" y="0" width="6" height="12" fill="${c}" fill-opacity="0.45"/>
      <rect x="0" y="0" width="12" height="6" fill="${c}" fill-opacity="0.45"/>
    </pattern>
    <linearGradient id="scallopOverlayShadowPart" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(0,0,0,0)"/>
      <stop offset="80%" stop-color="rgba(0,0,0,0.02)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.2)"/>
    </linearGradient>
    <linearGradient id="topSurfaceGradPart" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.32)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.05)"/>
    </linearGradient>
  </defs>
  <g filter="url(#partTopDropShadow)">
    <path d="M 44 30 L 20 56 L 20 95 C 26 102, 38 98, 44 80 Z" fill="${fill}"/>
    <path d="M 44 30 L 20 56 L 20 95 C 26 102, 38 98, 44 80 Z" fill="rgba(0,0,0,0.12)"/>
    <path d="M 276 30 L 300 56 L 300 95 C 294 102, 282 98, 276 80 Z" fill="${fill}"/>
    <path d="M 276 30 L 300 56 L 300 95 C 294 102, 282 98, 276 80 Z" fill="rgba(0,0,0,0.18)"/>
    <path d="${scallopPath}" fill="${fill}"/>
    <path d="${scallopPath}" fill="url(#scallopOverlayShadowPart)"/>
    <path d="${scallopBorder}" fill="none" stroke="${borderDark}" stroke-width="4.8" stroke-linecap="round"/>
    <path d="${scallopBorder}" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M 46 30 L 274 30 L 298 56 L 22 56 Z" fill="${fill}"/>
    <path d="M 46 30 L 274 30 L 298 56 L 22 56 Z" fill="url(#topSurfaceGradPart)"/>
    <line x1="22" y1="56" x2="298" y2="56" stroke="rgba(255,255,255,0.7)" stroke-width="1"/>
    <line x1="46" y1="30" x2="274" y2="30" stroke="rgba(0,0,0,0.1)" stroke-width="0.8"/>
  </g>
</svg>`;
    } else {
      // STRAIGHT TOP
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <defs>
    <filter id="partTopDropShadowS" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
    <linearGradient id="topSurfaceGradYS" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.38)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.06)"/>
    </linearGradient>
    <linearGradient id="topBandGradYS" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.2)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.12)"/>
    </linearGradient>
  </defs>
  <g filter="url(#partTopDropShadowS)">
    <path d="M 44 30 L 20 56 L 20 68 L 44 42 Z" fill="${c}"/>
    <path d="M 44 30 L 20 56 L 20 68 L 44 42 Z" fill="rgba(0,0,0,0.12)"/>
    <path d="M 276 30 L 300 56 L 300 68 L 276 42 Z" fill="${c}"/>
    <path d="M 276 30 L 300 56 L 300 68 L 276 42 Z" fill="rgba(0,0,0,0.18)"/>
    <rect x="20" y="56" width="280" height="12" fill="${c}"/>
    <rect x="20" y="56" width="280" height="12" fill="url(#topBandGradYS)"/>
    <line x1="20" y1="68" x2="300" y2="68" stroke="${borderDark}" stroke-width="1.2"/>
    <path d="M 46 30 L 274 30 L 298 56 L 22 56 Z" fill="${c}"/>
    <path d="M 46 30 L 274 30 L 298 56 L 22 56 Z" fill="url(#topSurfaceGradYS)"/>
    <line x1="22" y1="56" x2="298" y2="56" stroke="rgba(255,255,255,0.7)" stroke-width="1"/>
    <line x1="46" y1="30" x2="274" y2="30" stroke="rgba(0,0,0,0.1)" stroke-width="0.8"/>
  </g>
</svg>`;
    }
  } else {
    // BOTTOM
    const yTop = isScallop ? 56 : 68;
    const isPattern = !color && !isScallop;
    const fill = isPattern ? 'url(#partBottomGinghamY)' : c;

    const skirtPath = buildSkirtHemPath(yTop);
    const pleatsSvg = buildSkirtPleatsSVG(yTop);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <defs>
    <filter id="partBottomDropShadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
    <pattern id="partBottomGinghamY" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#ffffff"/>
      <rect x="0" y="0" width="6" height="12" fill="${c}" fill-opacity="0.48"/>
      <rect x="0" y="0" width="12" height="6" fill="${c}" fill-opacity="0.48"/>
    </pattern>
    <linearGradient id="partSkirtShadow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(0,0,0,0.35)"/>
      <stop offset="20%" stop-color="rgba(0,0,0,0.08)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
    </linearGradient>
  </defs>
  <g filter="url(#partBottomDropShadow)">
    <rect x="22" y="${yTop}" width="276" height="${182 - yTop}" fill="${fill}"/>
    <path d="${skirtPath}" fill="${fill}"/>
    ${pleatsSvg}
    <rect x="20" y="${yTop}" width="280" height="${isScallop ? 65 : 30}" fill="url(#partSkirtShadow)"/>
  </g>
</svg>`;
  }
}

export function getMoinhoUrl(color: string = 'marrom'): string {
  const map: Record<string, string> = {
    marrom: '/items/moinho-mdf-marrom.png',
    branco: '/items/moinho-mdf-branco.png',
    bege: '/items/moinho-mdf-bege.png'
  };
  return map[color] || map.marrom;
}

export const generateMoinhoSVG = getMoinhoUrl;
