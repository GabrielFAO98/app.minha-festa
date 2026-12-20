import { generatePlushRugSVG } from './svg-helpers';



export const SVG_RUG_BOHO_SISAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="260" height="260">
  <defs>
    <radialGradient id="sisalBaseGrad" cx="48%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#fef3c7"/>
      <stop offset="35%" stop-color="#fde68a"/>
      <stop offset="70%" stop-color="#d97706"/>
      <stop offset="92%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#78350f"/>
    </radialGradient>
    <filter id="sisalDrop" x="-12%" y="-12%" width="124%" height="124%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#451a03" flood-opacity="0.25"/>
    </filter>
  </defs>

  <g filter="url(#sisalDrop)">
    <!-- Coroa Externa de Franjas Boho de Algodão Cru (72 Franjas Radiais) -->
    <line x1="246.0" y1="130.0" x2="257.0" y2="130.0" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="245.6" y1="140.1" x2="256.5" y2="141.1" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="244.2" y1="150.1" x2="255.1" y2="152.1" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="242.0" y1="160.0" x2="252.7" y2="162.9" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="239.0" y1="169.7" x2="249.3" y2="173.4" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="235.1" y1="179.0" x2="245.1" y2="183.7" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="230.5" y1="188.0" x2="240.0" y2="193.5" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="225.0" y1="196.5" x2="234.0" y2="202.8" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="218.9" y1="204.6" x2="227.3" y2="211.6" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="212.0" y1="212.0" x2="219.8" y2="219.8" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="204.6" y1="218.9" x2="211.6" y2="227.3" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="196.5" y1="225.0" x2="202.8" y2="234.0" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="188.0" y1="230.5" x2="193.5" y2="240.0" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="179.0" y1="235.1" x2="183.7" y2="245.1" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="169.7" y1="239.0" x2="173.4" y2="249.3" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="160.0" y1="242.0" x2="162.9" y2="252.7" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="150.1" y1="244.2" x2="152.1" y2="255.1" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="140.1" y1="245.6" x2="141.1" y2="256.5" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="130.0" y1="246.0" x2="130.0" y2="257.0" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="119.9" y1="245.6" x2="118.9" y2="256.5" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="109.9" y1="244.2" x2="107.9" y2="255.1" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="100.0" y1="242.0" x2="97.1" y2="252.7" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="90.3" y1="239.0" x2="86.6" y2="249.3" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="81.0" y1="235.1" x2="76.3" y2="245.1" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="72.0" y1="230.5" x2="66.5" y2="240.0" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="63.5" y1="225.0" x2="57.2" y2="234.0" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="55.4" y1="218.9" x2="48.4" y2="227.3" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="48.0" y1="212.0" x2="40.2" y2="219.8" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="41.1" y1="204.6" x2="32.7" y2="211.6" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="35.0" y1="196.5" x2="26.0" y2="202.8" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="29.5" y1="188.0" x2="20.0" y2="193.5" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="24.9" y1="179.0" x2="14.9" y2="183.7" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="21.0" y1="169.7" x2="10.7" y2="173.4" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="18.0" y1="160.0" x2="7.3" y2="162.9" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="15.8" y1="150.1" x2="4.9" y2="152.1" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="14.4" y1="140.1" x2="3.5" y2="141.1" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="14.0" y1="130.0" x2="3.0" y2="130.0" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="14.4" y1="119.9" x2="3.5" y2="118.9" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="15.8" y1="109.9" x2="4.9" y2="107.9" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="18.0" y1="100.0" x2="7.3" y2="97.1" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="21.0" y1="90.3" x2="10.7" y2="86.6" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="24.9" y1="81.0" x2="14.9" y2="76.3" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="29.5" y1="72.0" x2="20.0" y2="66.5" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="35.0" y1="63.5" x2="26.0" y2="57.2" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="41.1" y1="55.4" x2="32.7" y2="48.4" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="48.0" y1="48.0" x2="40.2" y2="40.2" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="55.4" y1="41.1" x2="48.4" y2="32.7" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="63.5" y1="35.0" x2="57.2" y2="26.0" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="72.0" y1="29.5" x2="66.5" y2="20.0" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="81.0" y1="24.9" x2="76.3" y2="14.9" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="90.3" y1="21.0" x2="86.6" y2="10.7" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="100.0" y1="18.0" x2="97.1" y2="7.3" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="109.9" y1="15.8" x2="107.9" y2="4.9" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="119.9" y1="14.4" x2="118.9" y2="3.5" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="130.0" y1="14.0" x2="130.0" y2="3.0" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="140.1" y1="14.4" x2="141.1" y2="3.5" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="150.1" y1="15.8" x2="152.1" y2="4.9" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="160.0" y1="18.0" x2="162.9" y2="7.3" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="169.7" y1="21.0" x2="173.4" y2="10.7" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="179.0" y1="24.9" x2="183.7" y2="14.9" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="188.0" y1="29.5" x2="193.5" y2="20.0" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="196.5" y1="35.0" x2="202.8" y2="26.0" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="204.6" y1="41.1" x2="211.6" y2="32.7" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="212.0" y1="48.0" x2="219.8" y2="40.2" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="218.9" y1="55.4" x2="227.3" y2="48.4" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="225.0" y1="63.5" x2="234.0" y2="57.2" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="230.5" y1="72.0" x2="240.0" y2="66.5" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="235.1" y1="81.0" x2="245.1" y2="76.3" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="239.0" y1="90.3" x2="249.3" y2="86.6" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="242.0" y1="100.0" x2="252.7" y2="97.1" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/><line x1="244.2" y1="109.9" x2="255.1" y2="107.9" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><line x1="245.6" y1="119.9" x2="256.5" y2="118.9" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/>

    <!-- Disco Principal de Juta/Sisal Trançado -->
    <circle cx="130" cy="130" r="117" fill="url(#sisalBaseGrad)" stroke="#78350f" stroke-width="2"/>

    <!-- Anéis Concêntricos de Corda Trançada (Efeito Espiral de Fibra Natural) -->
    
      <circle cx="130" cy="130" r="110" fill="none" stroke="#78350f" stroke-width="3.2" stroke-dasharray="7,3" opacity="0.65"/>
    
      <circle cx="130" cy="130" r="101" fill="none" stroke="#fef3c7" stroke-width="2.2" stroke-dasharray="5,4" opacity="0.55"/>
    
      <circle cx="130" cy="130" r="92" fill="none" stroke="#78350f" stroke-width="2.2" stroke-dasharray="7,3" opacity="0.65"/>
    
      <circle cx="130" cy="130" r="83" fill="none" stroke="#fef3c7" stroke-width="3.2" stroke-dasharray="5,4" opacity="0.55"/>
    
      <circle cx="130" cy="130" r="74" fill="none" stroke="#78350f" stroke-width="2.2" stroke-dasharray="7,3" opacity="0.65"/>
    
      <circle cx="130" cy="130" r="65" fill="none" stroke="#fef3c7" stroke-width="2.2" stroke-dasharray="5,4" opacity="0.55"/>
    
      <circle cx="130" cy="130" r="56" fill="none" stroke="#78350f" stroke-width="3.2" stroke-dasharray="7,3" opacity="0.65"/>
    
      <circle cx="130" cy="130" r="47" fill="none" stroke="#fef3c7" stroke-width="2.2" stroke-dasharray="5,4" opacity="0.55"/>
    
      <circle cx="130" cy="130" r="38" fill="none" stroke="#78350f" stroke-width="2.2" stroke-dasharray="7,3" opacity="0.65"/>
    
      <circle cx="130" cy="130" r="29" fill="none" stroke="#fef3c7" stroke-width="3.2" stroke-dasharray="5,4" opacity="0.55"/>
    
      <circle cx="130" cy="130" r="20" fill="none" stroke="#78350f" stroke-width="2.2" stroke-dasharray="7,3" opacity="0.65"/>
    
      <circle cx="130" cy="130" r="11" fill="none" stroke="#fef3c7" stroke-width="2.2" stroke-dasharray="5,4" opacity="0.55"/>
    
    <circle cx="130" cy="130" r="5" fill="#78350f"/>
  </g>
</svg>`;

export const SVG_SWEET_TOWER_3TIER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 200" width="160" height="200">
  <defs>
    <radialGradient id="porcelainPlate3D" cx="45%" cy="38%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="70%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>
    <linearGradient id="imperialGoldSpindle" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="35%" stop-color="#eab308"/>
      <stop offset="55%" stop-color="#fef08a"/>
      <stop offset="80%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <filter id="towerDrop" x="-18%" y="-15%" width="136%" height="135%">
      <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <ellipse cx="80" cy="188" rx="58" ry="8" fill="#0f172a" opacity="0.26"/>

  <g filter="url(#towerDrop)">
    <!-- Base Pedestal Inferior -->
    <path d="M 68 172 L 56 185 A 24 5 0 0 0 104 185 L 92 172 Z" fill="url(#imperialGoldSpindle)"/>

    <!-- PRATO 1 (INFERIOR - MAIOR) -->
    <path d="M 14 162 C 14 176, 146 176, 146 162 Z" fill="#cbd5e1"/>
    <ellipse cx="80" cy="162" rx="66" ry="13" fill="url(#porcelainPlate3D)" stroke="url(#imperialGoldSpindle)" stroke-width="1.6"/>
    <!-- Docinhos no 1º Andar -->
    
      <ellipse cx="34" cy="158" rx="8" ry="5.5" fill="#f472b6" stroke="#ffffff" stroke-width="0.6"/>
    
      <ellipse cx="54" cy="158" rx="8" ry="5.5" fill="#fde047" stroke="#ffffff" stroke-width="0.6"/>
    
      <ellipse cx="76" cy="158" rx="8" ry="5.5" fill="#f472b6" stroke="#ffffff" stroke-width="0.6"/>
    
      <ellipse cx="98" cy="158" rx="8" ry="5.5" fill="#fde047" stroke="#ffffff" stroke-width="0.6"/>
    
      <ellipse cx="118" cy="158" rx="8" ry="5.5" fill="#f472b6" stroke="#ffffff" stroke-width="0.6"/>
    

    <!-- Haste Entre 1º e 2º Andar -->
    <rect x="76.5" y="112" width="7" height="48" rx="2" fill="url(#imperialGoldSpindle)"/>
    <ellipse cx="80" cy="136" rx="6" ry="2.5" fill="url(#imperialGoldSpindle)"/>

    <!-- PRATO 2 (MEIO - MÉDIO) -->
    <path d="M 28 110 C 28 122, 132 122, 132 110 Z" fill="#cbd5e1"/>
    <ellipse cx="80" cy="110" rx="52" ry="10.5" fill="url(#porcelainPlate3D)" stroke="url(#imperialGoldSpindle)" stroke-width="1.5"/>
    <!-- Docinhos no 2º Andar -->
    
      <ellipse cx="46" cy="106" rx="7.5" ry="5" fill="#78350f" stroke="#ffffff" stroke-width="0.6"/>
    
      <ellipse cx="66" cy="106" rx="7.5" ry="5" fill="#fbcfe8" stroke="#ffffff" stroke-width="0.6"/>
    
      <ellipse cx="90" cy="106" rx="7.5" ry="5" fill="#78350f" stroke="#ffffff" stroke-width="0.6"/>
    
      <ellipse cx="110" cy="106" rx="7.5" ry="5" fill="#fbcfe8" stroke="#ffffff" stroke-width="0.6"/>
    

    <!-- Haste Entre 2º e 3º Andar -->
    <rect x="77" y="62" width="6" height="46" rx="2" fill="url(#imperialGoldSpindle)"/>
    <ellipse cx="80" cy="85" rx="5.5" ry="2.2" fill="url(#imperialGoldSpindle)"/>

    <!-- PRATO 3 (TOPO - MENOR) -->
    <path d="M 42 60 C 42 70, 118 70, 118 60 Z" fill="#cbd5e1"/>
    <ellipse cx="80" cy="60" rx="38" ry="8.5" fill="url(#porcelainPlate3D)" stroke="url(#imperialGoldSpindle)" stroke-width="1.4"/>
    <!-- Docinhos no 3º Andar -->
    <ellipse cx="62" cy="57" rx="7" ry="4.5" fill="#f472b6" stroke="#ffffff" stroke-width="0.6"/>
    <ellipse cx="98" cy="57" rx="7" ry="4.5" fill="#fde047" stroke="#ffffff" stroke-width="0.6"/>

    <!-- Alça Imperial Coroa no Topo -->
    <rect x="77.5" y="34" width="5" height="26" rx="1.5" fill="url(#imperialGoldSpindle)"/>
    <circle cx="80" cy="23" r="10" fill="none" stroke="url(#imperialGoldSpindle)" stroke-width="3.2"/>
    <circle cx="80" cy="11" r="2.5" fill="#fef08a"/>
  </g>
</svg>`;

export const SVG_GIFT_BOX_LUXURY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 180" width="160" height="180">
  <defs>
    <linearGradient id="boxFrontGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#fff1f2"/>
      <stop offset="45%" stop-color="#fbcfe8"/>
      <stop offset="100%" stop-color="#f472b6"/>
    </linearGradient>
    <linearGradient id="boxSideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f472b6"/>
      <stop offset="100%" stop-color="#db2777"/>
    </linearGradient>
    <linearGradient id="ribbonGoldBox" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="35%" stop-color="#fef08a"/>
      <stop offset="75%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#854d0e"/>
    </linearGradient>
    <filter id="shadowGiftBox" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#0f172a" flood-opacity="0.2"/>
    </filter>
  </defs>

  <!-- Sombra no Piso -->
  <ellipse cx="80" cy="172" rx="55" ry="7" fill="#0f172a" opacity="0.25"/>

  <!-- Caixa em Perspectiva Isométrica -->
  <g filter="url(#shadowGiftBox)">
    <!-- Face Esquerda -->
    <polygon points="20,65 80,85 80,165 20,145" fill="url(#boxFrontGrad)" stroke="#db2777" stroke-width="1"/>
    <!-- Fita Dourada Face Esquerda -->
    <polygon points="46,74 54,77 54,157 46,154" fill="url(#ribbonGoldBox)"/>

    <!-- Face Direita -->
    <polygon points="80,85 140,65 140,145 80,165" fill="url(#boxSideGrad)" stroke="#be185d" stroke-width="1"/>
    <!-- Fita Dourada Face Direita -->
    <polygon points="106,77 114,74 114,154 106,157" fill="url(#ribbonGoldBox)"/>

    <!-- Face Superior (Tampa) -->
    <polygon points="80,45 140,65 80,85 20,65" fill="#fff1f2" stroke="#db2777" stroke-width="1.2"/>
    <!-- Fitas Cruzadas no Topo -->
    <polygon points="46,74 54,77 114,57 106,54" fill="url(#ribbonGoldBox)"/>
    <polygon points="76,46 84,44 84,84 76,86" fill="url(#ribbonGoldBox)"/>

    <!-- Laço Gigante de Cetim no Topo -->
    <g transform="translate(80, 48)">
      <path d="M 0 0 C -22 -18 -32 5 -4 2 Z" fill="url(#ribbonGoldBox)" stroke="#854d0e" stroke-width="0.8"/>
      <path d="M 0 0 C 22 -18 32 5 4 2 Z" fill="url(#ribbonGoldBox)" stroke="#854d0e" stroke-width="0.8"/>
      <path d="M 0 0 C -16 -28 0 -24 0 -2 Z" fill="url(#ribbonGoldBox)"/>
      <path d="M 0 0 C 16 -28 0 -24 0 -2 Z" fill="url(#ribbonGoldBox)"/>
      <!-- Nó Central do Laço -->
      <circle cx="0" cy="1" r="5" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
      <!-- Pontas Fluidas da Fita Caindo -->
      <path d="M -2 3 Q -15 20 -8 32 L -3 30 Q -10 18 2 5 Z" fill="url(#ribbonGoldBox)"/>
      <path d="M 2 3 Q 15 20 8 32 L 3 30 Q 10 18 -2 5 Z" fill="url(#ribbonGoldBox)"/>
    </g>
  </g>
</svg>`;

export const SVG_DISPLAY_NEON_OH_BABY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 130" width="260" height="130">
  <defs>
    <filter id="neonWideHaloOhBaby" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="7" result="blur1"/>
      <feGaussianBlur stdDeviation="3" result="blur2"/>
      <feMerge>
        <feMergeNode in="blur1"/>
        <feMergeNode in="blur2"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <linearGradient id="acrylicGlassOh" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.16"/>
    </linearGradient>
    <radialGradient id="screwChromeOh" cx="35%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="50%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </radialGradient>
  </defs>

  <rect x="10" y="12" width="240" height="106" rx="22" fill="url(#acrylicGlassOh)" stroke="rgba(255,255,255,0.55)" stroke-width="1.8"/>
  <rect x="13" y="15" width="234" height="100" rx="19" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
  <polygon points="40,14 78,14 32,116 14,116" fill="#ffffff" opacity="0.08"/>

  <circle cx="26" cy="28" r="4.8" fill="url(#screwChromeOh)" stroke="#475569" stroke-width="0.8"/>
  <circle cx="234" cy="28" r="4.8" fill="url(#screwChromeOh)" stroke="#475569" stroke-width="0.8"/>
  <circle cx="26" cy="102" r="4.8" fill="url(#screwChromeOh)" stroke="#475569" stroke-width="0.8"/>
  <circle cx="234" cy="102" r="4.8" fill="url(#screwChromeOh)" stroke="#475569" stroke-width="0.8"/>

  <g filter="url(#neonWideHaloOhBaby)">
    <text x="130" y="82" text-anchor="middle" font-family="'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', 'Apple Chancery', Georgia, cursive" font-size="54" font-style="italic" font-weight="bold" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linejoin="round">Oh Baby</text>
    <text x="130" y="82" text-anchor="middle" font-family="'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', 'Apple Chancery', Georgia, cursive" font-size="54" font-style="italic" font-weight="bold" fill="none" stroke="#fde047" stroke-width="4" stroke-linejoin="round">Oh Baby</text>
    <text x="130" y="82" text-anchor="middle" font-family="'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', 'Apple Chancery', Georgia, cursive" font-size="54" font-style="italic" font-weight="bold" fill="#ffffff">Oh Baby</text>
  </g>
</svg>`;

export const SVG_CAKE_FAKE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220" width="180" height="220">
  <defs>
    <linearGradient id="fondantPearl" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#cbd5e1"/>
      <stop offset="14%" stop-color="#f8fafc"/>
      <stop offset="38%" stop-color="#ffffff"/>
      <stop offset="68%" stop-color="#f8fafc"/>
      <stop offset="90%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <linearGradient id="cakeGoldMetal" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="30%" stop-color="#eab308"/>
      <stop offset="55%" stop-color="#fef08a"/>
      <stop offset="80%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
    <radialGradient id="sugarRosePink" cx="40%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#fff1f2"/>
      <stop offset="45%" stop-color="#fda4af"/>
      <stop offset="85%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </radialGradient>
    <radialGradient id="sugarRosePeach" cx="40%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="50%" stop-color="#fcd34d"/>
      <stop offset="90%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </radialGradient>
    <filter id="cakeShadow3D" x="-18%" y="-15%" width="136%" height="135%">
      <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Sombra na Mesa -->
  <ellipse cx="90" cy="210" rx="78" ry="9" fill="#0f172a" opacity="0.26"/>

  <!-- Base / Bandeja Dourada Imperial Lapidada -->
  <path d="M 14 198 L 14 205 A 76 11 0 0 0 166 205 L 166 198 Z" fill="url(#cakeGoldMetal)" stroke="#713f12" stroke-width="0.9"/>
  <ellipse cx="90" cy="198" rx="76" ry="11" fill="url(#cakeGoldMetal)" stroke="#854d0e" stroke-width="1"/>

  <!-- 1º ANDAR (BASE LARGA - FITA DE CETIM DOURADA + COLAR DE PÉROLAS) -->
  <g filter="url(#cakeShadow3D)">
    <path d="M 26 142 L 26 194 A 64 10 0 0 0 154 194 L 154 142 Z" fill="url(#fondantPearl)" stroke="#cbd5e1" stroke-width="1"/>
    <!-- Fita de Cetim Dourada na Base do 1º Andar -->
    <path d="M 26 186 L 26 194 A 64 10 0 0 0 154 194 L 154 186 A 64 10 0 0 1 26 186 Z" fill="url(#cakeGoldMetal)"/>
    <!-- Colar de Pérolas Comestíveis -->
    <circle cx="27.0" cy="186.0" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="28.0" cy="187.6" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="30.8" cy="189.2" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="35.4" cy="190.8" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="41.7" cy="192.1" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="49.5" cy="193.3" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="58.5" cy="194.2" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="68.5" cy="194.9" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="79.1" cy="195.4" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="90.0" cy="195.5" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="100.9" cy="195.4" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="111.5" cy="194.9" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="121.5" cy="194.2" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="130.5" cy="193.3" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="138.3" cy="192.1" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="144.6" cy="190.8" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="149.2" cy="189.2" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="152.0" cy="187.6" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/><circle cx="153.0" cy="186.0" r="2.2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.4"/>
    <ellipse cx="90" cy="142" rx="64" ry="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  </g>

  <!-- 2º ANDAR (MEIO - TEXTURA MATELASSÊ CAPITONÊ COM PÉROLAS DOURADAS) -->
  <g filter="url(#cakeShadow3D)">
    <path d="M 42 92 L 42 140 A 48 8 0 0 0 138 140 L 138 92 Z" fill="url(#fondantPearl)" stroke="#cbd5e1" stroke-width="1"/>
    <!-- Linhas Diagonais de Matelassê (Quilted Fondant) -->
    <g stroke="#cbd5e1" stroke-width="0.7" opacity="0.75">
      <line x1="48" y1="96" x2="72" y2="142"/>
      <line x1="68" y1="96" x2="92" y2="144"/>
      <line x1="88" y1="96" x2="112" y2="144"/>
      <line x1="108" y1="96" x2="132" y2="141"/>
      <line x1="72" y1="96" x2="48" y2="142"/>
      <line x1="92" y1="96" x2="68" y2="144"/>
      <line x1="112" y1="96" x2="88" y2="144"/>
      <line x1="132" y1="96" x2="108" y2="141"/>
    </g>
    <!-- Pérolas Douradas nos Cruzamentos do Matelassê -->
    <circle cx="60" cy="112" r="1.6" fill="#eab308"/><circle cx="60" cy="128" r="1.6" fill="#eab308"/><circle cx="80" cy="112" r="1.6" fill="#eab308"/><circle cx="80" cy="128" r="1.6" fill="#eab308"/><circle cx="100" cy="112" r="1.6" fill="#eab308"/><circle cx="100" cy="128" r="1.6" fill="#eab308"/><circle cx="120" cy="112" r="1.6" fill="#eab308"/><circle cx="120" cy="128" r="1.6" fill="#eab308"/>
    <circle cx="50" cy="120" r="1.6" fill="#eab308"/><circle cx="70" cy="120" r="1.6" fill="#eab308"/><circle cx="90" cy="120" r="1.6" fill="#eab308"/><circle cx="110" cy="120" r="1.6" fill="#eab308"/><circle cx="130" cy="120" r="1.6" fill="#eab308"/>
    <!-- Fita Dourada na Base do 2º Andar -->
    <path d="M 42 134 L 42 140 A 48 8 0 0 0 138 140 L 138 134 A 48 8 0 0 1 42 134 Z" fill="url(#cakeGoldMetal)"/>
    <ellipse cx="90" cy="92" rx="48" ry="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  </g>

  <!-- 3º ANDAR (TOPO - ACABAMENTO LISO PEROLADO COM DRIP DOURADO) -->
  <g filter="url(#cakeShadow3D)">
    <path d="M 58 48 L 58 90 A 32 6 0 0 0 122 90 L 122 48 Z" fill="url(#fondantPearl)" stroke="#cbd5e1" stroke-width="1"/>
    <path d="M 58 85 L 58 90 A 32 6 0 0 0 122 90 L 122 85 A 32 6 0 0 1 58 85 Z" fill="url(#cakeGoldMetal)"/>
    <ellipse cx="90" cy="48" rx="32" ry="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
    <!-- Calda Dourada (Gold Drip) no Topo -->
    <path d="M 58 48 Q 62 62 64 54 Q 68 68 72 52 Q 76 60 80 53 Q 85 70 89 53 Q 94 62 98 52 Q 103 66 107 52 Q 112 60 116 51 Q 120 62 122 48 A 32 6 0 0 1 58 48 Z" fill="url(#cakeGoldMetal)"/>
  </g>

  <!-- TOPO E CASCATA DE ROSAS ESCULPIDAS PÉTALA POR PÉTALA + ARCO DOURADO -->
  <!-- Arco Topper Dourado Fino -->
  <circle cx="90" cy="28" r="18" fill="none" stroke="url(#cakeGoldMetal)" stroke-width="1.6"/>
  <!-- Folhas Douradas Metálicas -->
  <path d="M 68 44 Q 56 36 62 28 Q 72 34 68 44 Z" fill="url(#cakeGoldMetal)"/>
  <path d="M 112 44 Q 124 36 118 28 Q 108 34 112 44 Z" fill="url(#cakeGoldMetal)"/>
  <!-- Rosa Esculpida Principal (Pétalas Curvas Orgânicas) -->
  <g transform="translate(90, 42)">
    <path d="M -12 2 C -14 -8, -4 -14, 0 -10 C 4 -14, 14 -8, 12 2 C 10 10, -10 10, -12 2 Z" fill="url(#sugarRosePink)"/>
    <path d="M -8 0 C -9 -6, 0 -9, 4 -5 C 8 -1, 4 6, -2 5 C -7 4, -7 2, -8 0 Z" fill="#fda4af" stroke="#fff1f2" stroke-width="0.6"/>
    <path d="M -4 -1 C -4 -4, 2 -4, 3 -1 C 4 2, -2 3, -4 -1 Z" fill="#fff1f2"/>
  </g>
  <!-- Rosa Lateral Esquerda Pêssego -->
  <g transform="translate(74, 46) scale(0.75)">
    <path d="M -11 2 C -13 -7, -3 -12, 0 -9 C 3 -12, 13 -7, 11 2 C 9 9, -9 9, -11 2 Z" fill="url(#sugarRosePeach)"/>
    <path d="M -6 0 C -7 -5, 2 -7, 4 -3 C 6 1, 2 5, -3 4 Z" fill="#fef3c7" stroke="#ffffff" stroke-width="0.6"/>
  </g>
  <!-- Rosa Lateral Direita Blush -->
  <g transform="translate(106, 46) scale(0.75)">
    <path d="M -11 2 C -13 -7, -3 -12, 0 -9 C 3 -12, 13 -7, 11 2 C 9 9, -9 9, -11 2 Z" fill="url(#sugarRosePink)"/>
    <path d="M -6 0 C -7 -5, 2 -7, 4 -3 C 6 1, 2 5, -3 4 Z" fill="#ffe4e6" stroke="#ffffff" stroke-width="0.6"/>
  </g>
  <!-- Rosa em Cascata no 2º Andar -->
  <g transform="translate(116, 92) scale(0.7)">
    <path d="M -11 2 C -13 -7, -3 -12, 0 -9 C 3 -12, 13 -7, 11 2 C 9 9, -9 9, -11 2 Z" fill="url(#sugarRosePink)"/>
    <path d="M -6 0 C -7 -5, 2 -7, 4 -3 C 6 1, 2 5, -3 4 Z" fill="#ffe4e6"/>
  </g>
</svg>`;

export const SVG_RUG_OVAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 120" width="280" height="120">
  <defs>
    <radialGradient id="rugOvalVelvet" cx="48%" cy="42%" r="55%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="85%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>
    <filter id="rugOvalDrop" x="-10%" y="-15%" width="120%" height="135%">
      <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>
  <!-- Espessura da Borda no Piso -->
  <ellipse cx="140" cy="62.5" rx="133" ry="53" fill="#94a3b8" filter="url(#rugOvalDrop)"/>
  <!-- Superfície do Tapete (rx=133, ry=53) -->
  <ellipse cx="140" cy="60" rx="133" ry="53" fill="url(#rugOvalVelvet)" stroke="#cbd5e1" stroke-width="1.5"/>
  <!-- Costura Overlock de Borda -->
  <ellipse cx="140" cy="60" rx="129.5" ry="50" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="4,2" opacity="0.9"/>
</svg>`;

export const SVG_TAPETE_PELUCIA_BRANCO = generatePlushRugSVG('#ffffff');

export const SVG_VASO_CILINDRICO_VIDRO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 300" width="180" height="300">
  <defs>
    <linearGradient id="glassBody" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.45"/>
      <stop offset="12%" stop-color="#ffffff" stop-opacity="0.65"/>
      <stop offset="28%" stop-color="#e2e8f0" stop-opacity="0.18"/>
      <stop offset="55%" stop-color="#f8fafc" stop-opacity="0.10"/>
      <stop offset="78%" stop-color="#cbd5e1" stop-opacity="0.22"/>
      <stop offset="90%" stop-color="#ffffff" stop-opacity="0.60"/>
      <stop offset="100%" stop-color="#64748b" stop-opacity="0.42"/>
    </linearGradient>
    <linearGradient id="glassSpecular" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="glassBase" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#64748b" stop-opacity="0.55"/>
      <stop offset="30%" stop-color="#e2e8f0" stop-opacity="0.50"/>
      <stop offset="70%" stop-color="#cbd5e1" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#475569" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <path d="M 30 30 L 30 264 A 60 15 0 0 0 150 264 L 150 30 Z" fill="url(#glassBody)" stroke="#94a3b8" stroke-width="1.2" stroke-opacity="0.65"/>
  <rect x="42" y="34" width="14" height="226" rx="4" fill="url(#glassSpecular)"/>
  <rect x="132" y="36" width="5" height="222" rx="2.5" fill="#ffffff" fill-opacity="0.55"/>
  <path d="M 30 248 A 60 15 0 0 0 150 248 L 150 264 A 60 15 0 0 1 30 264 Z" fill="url(#glassBase)"/>
  <ellipse cx="90" cy="248" rx="57" ry="13" fill="#ffffff" fill-opacity="0.22" stroke="#cbd5e1" stroke-width="0.9" stroke-opacity="0.65"/>
  <ellipse cx="90" cy="30" rx="60" ry="14" fill="#f1f5f9" fill-opacity="0.22" stroke="#94a3b8" stroke-width="1.8" stroke-opacity="0.75"/>
  <ellipse cx="90" cy="30" rx="57" ry="12" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.85"/>
</svg>`;

export const SVG_RUG_ROUND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="260" height="260">
  <defs>
    <radialGradient id="rugRoundVelvet" cx="45%" cy="40%" r="58%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="85%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>
    <filter id="rugRoundDrop" x="-12%" y="-12%" width="124%" height="124%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.2"/>
    </filter>
  </defs>
  <circle cx="130" cy="130" r="127" fill="url(#rugRoundVelvet)" stroke="#cbd5e1" stroke-width="2" filter="url(#rugRoundDrop)"/>
  <circle cx="130" cy="130" r="123.5" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.9"/>
  <circle cx="130" cy="130" r="120" fill="none" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="5,3" opacity="0.6"/>
</svg>`;

export const SVG_RUG_ROUND_FLAT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="260" height="260">
  <defs>
    <radialGradient id="rugRoundVelvet" cx="45%" cy="40%" r="58%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="85%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>
    <filter id="rugRoundDrop" x="-12%" y="-12%" width="124%" height="124%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.2"/>
    </filter>
  </defs>
  <circle cx="130" cy="130" r="127" fill="url(#rugRoundVelvet)" stroke="#cbd5e1" stroke-width="2" filter="url(#rugRoundDrop)"/>
  <circle cx="130" cy="130" r="123.5" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.9"/>
  <circle cx="130" cy="130" r="120" fill="none" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="5,3" opacity="0.6"/>
</svg>`;

export const SVG_RUG_RECT_3D = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 140" width="280" height="140">
  <defs>
    <linearGradient id="rugRect3DGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="35%" stop-color="#f8fafc"/>
      <stop offset="75%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f1f5f9"/>
    </linearGradient>
    <filter id="rugRect3DDrop" x="-10%" y="-15%" width="120%" height="135%">
      <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>
  <!-- Espessura Frontal da Lona/Tapete no Piso -->
  <polygon points="9,126 271,126 271,130 9,130" fill="#94a3b8" filter="url(#rugRect3DDrop)"/>
  <!-- Trapézio em Perspectiva de Piso (Exatamente alinhado à máscara rug_rect_3d) -->
  <polygon points="34,14 246,14 271,126 9,126" fill="url(#rugRect3DGrad)" stroke="#cbd5e1" stroke-width="1.5" filter="url(#rugRect3DDrop)"/>
  <!-- Costura Interna em Perspectiva -->
  <polygon points="37,18 243,18 266,122 14,122" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>
</svg>`;

export const SVG_RUG_ROUND_200 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="260" height="260">
  <defs>
    <radialGradient id="rugRoundVelvet" cx="45%" cy="40%" r="58%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="85%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>
    <filter id="rugRoundDrop" x="-12%" y="-12%" width="124%" height="124%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.2"/>
    </filter>
  </defs>
  <circle cx="130" cy="130" r="127" fill="url(#rugRoundVelvet)" stroke="#cbd5e1" stroke-width="2" filter="url(#rugRoundDrop)"/>
  <circle cx="130" cy="130" r="123.5" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.9"/>
  <circle cx="130" cy="130" r="120" fill="none" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="5,3" opacity="0.6"/>
</svg>`;

export const SVG_RUG_RECT_250x200 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 140" width="280" height="140">
  <defs>
    <linearGradient id="rugRect3DGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="35%" stop-color="#f8fafc"/>
      <stop offset="75%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f1f5f9"/>
    </linearGradient>
    <filter id="rugRect3DDrop" x="-10%" y="-15%" width="120%" height="135%">
      <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>
  <!-- Espessura Frontal da Lona/Tapete no Piso -->
  <polygon points="9,126 271,126 271,130 9,130" fill="#94a3b8" filter="url(#rugRect3DDrop)"/>
  <!-- Trapézio em Perspectiva de Piso (Exatamente alinhado à máscara rug_rect_3d) -->
  <polygon points="34,14 246,14 271,126 9,126" fill="url(#rugRect3DGrad)" stroke="#cbd5e1" stroke-width="1.5" filter="url(#rugRect3DDrop)"/>
  <!-- Costura Interna em Perspectiva -->
  <polygon points="37,18 243,18 266,122 14,122" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>
</svg>`;

export const SVG_LED_NEON_1 = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 220" width="140" height="220">
  <defs>
    <filter id="neonOneGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="7" result="wideBlur"/>
      <feMerge>
        <feMergeNode in="wideBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="neonOneCore" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2.5" result="coreBlur"/>
      <feMerge>
        <feMergeNode in="coreBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <radialGradient id="screwGrad" cx="35%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="60%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#334155"/>
    </radialGradient>
    <linearGradient id="neonBaseMetal" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="50%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>

  <!-- Sombra no Piso / Base -->
  <ellipse cx="70" cy="214" rx="46" ry="5.5" fill="#0f172a" opacity="0.3" filter="url(#neonOneCore)"/>

  <!-- Base de Apoio Metálica / Acrílico com Friso Dourado -->
  <rect x="24" y="202" width="92" height="12" rx="3.5" fill="url(#neonBaseMetal)" stroke="#ca8a04" stroke-width="1.5"/>
  <line x1="28" y1="204" x2="112" y2="204" stroke="#fef08a" stroke-width="0.8" opacity="0.6"/>

  <!-- Placa de Acrílico Cristal Silhuetada no Formato do Número 1 -->
  <path d="M 36 68 L 74 34 L 86 34 L 86 202 L 54 202 L 54 192 L 68 192 L 68 62 L 44 80 Z" 
        fill="rgba(255, 255, 255, 0.08)" stroke="rgba(255, 255, 255, 0.45)" stroke-width="2" stroke-linejoin="round"/>

  <!-- Parafusos Cromados de Fixação da Fita -->
  <circle cx="68" cy="46" r="3.2" fill="url(#screwGrad)" stroke="#1e293b" stroke-width="0.6"/>
  <circle cx="78" cy="120" r="3.2" fill="url(#screwGrad)" stroke="#1e293b" stroke-width="0.6"/>
  <circle cx="78" cy="180" r="3.2" fill="url(#screwGrad)" stroke="#1e293b" stroke-width="0.6"/>

  <!-- Fita Neon Número 1: 1. Glow Difuso Amplo Quente (3000K) -->
  <g filter="url(#neonOneGlow)" opacity="0.9">
    <path d="M 44 66 L 74 42 L 74 200 M 52 200 L 96 200" 
          fill="none" stroke="#f59e0b" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- Fita Neon: 2. Tubo de Silicone Flex Dourado -->
  <g filter="url(#neonOneCore)">
    <path d="M 44 66 L 74 42 L 74 200 M 52 200 L 96 200" 
          fill="none" stroke="#fde047" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- Fita Neon: 3. Filamento Central Emissivo Branco Quente -->
  <path d="M 44 66 L 74 42 L 74 200 M 52 200 L 96 200" 
        fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

export const SVG_CAKE_STAND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140" width="160" height="140">
  <defs>
    <radialGradient id="ceramicGlazeTop" cx="45%" cy="38%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="70%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>
    <linearGradient id="ceramicPedestal" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#cbd5e1"/>
      <stop offset="30%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <linearGradient id="goldRimStand" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#854d0e"/>
      <stop offset="50%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
    <filter id="standShadow" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <ellipse cx="80" cy="126" rx="44" ry="8" fill="#0f172a" opacity="0.25"/>

  <g filter="url(#standShadow)">
    <!-- Base Cônica Alargada -->
    <path d="M 68 92 C 66 108, 48 116, 40 122 A 40 8 0 0 0 120 122 C 112 116, 94 108, 92 92 Z" fill="url(#ceramicPedestal)" stroke="#94a3b8" stroke-width="1"/>
    <ellipse cx="80" cy="122" rx="40" ry="7.5" fill="none" stroke="url(#goldRimStand)" stroke-width="1.2"/>

    <!-- Coluna Central Torneada com Anel Imperial -->
    <path d="M 70 50 L 67 94 L 93 94 L 90 50 Z" fill="url(#ceramicPedestal)" stroke="#94a3b8" stroke-width="1"/>
    <ellipse cx="80" cy="74" rx="16" ry="5" fill="url(#ceramicPedestal)" stroke="#94a3b8" stroke-width="1"/>
    <ellipse cx="80" cy="74" rx="15" ry="4" fill="none" stroke="url(#goldRimStand)" stroke-width="1"/>

    <!-- Prato Superior com Saia Boleada Provençal -->
    <path d="M 10 42 C 10 56, 40 60, 80 60 C 120 60, 150 56, 150 42 Z" fill="url(#ceramicPedestal)" stroke="#94a3b8" stroke-width="1"/>
    <ellipse cx="80" cy="42" rx="70" ry="14" fill="url(#ceramicGlazeTop)" stroke="#cbd5e1" stroke-width="1.2"/>
    <ellipse cx="80" cy="42" rx="68" ry="12.5" fill="none" stroke="url(#goldRimStand)" stroke-width="1.4"/>
  </g>
</svg>`;

export const SVG_TRAY_RECT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" width="160" height="100">
  <defs>
    <linearGradient id="trayHighLaca" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="30%" stop-color="#ffffff"/>
      <stop offset="70%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="trayGoldFiligree" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#854d0e"/>
      <stop offset="45%" stop-color="#fef08a"/>
      <stop offset="80%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
    <radialGradient id="truffleChoc" cx="35%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#a16207"/>
      <stop offset="45%" stop-color="#451a03"/>
      <stop offset="100%" stop-color="#1c0a00"/>
    </radialGradient>
    <radialGradient id="trufflePink" cx="35%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="45%" stop-color="#f472b6"/>
      <stop offset="100%" stop-color="#9d174d"/>
    </radialGradient>
    <filter id="trayHighShadow" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Sombra na Mesa -->
  <ellipse cx="80" cy="88" rx="66" ry="6" fill="#0f172a" opacity="0.24"/>

  <g filter="url(#trayHighShadow)">
    <!-- Pés Curvos Provençais -->
    <path d="M 22 68 Q 18 82 26 86 L 34 86 Q 28 78 32 68 Z" fill="url(#trayGoldFiligree)"/>
    <path d="M 138 68 Q 142 82 134 86 L 126 86 Q 132 78 128 68 Z" fill="url(#trayGoldFiligree)"/>
    <path d="M 76 68 L 72 84 L 88 84 L 84 68 Z" fill="url(#trayGoldFiligree)"/>

    <!-- Prato Superior em Perspectiva 3D -->
    <polygon points="24,42 136,42 148,54 12,54" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>

    <!-- Docinhos Finos / Brigadeiros Gourmet em Forminhas de Flor na Bandeja -->
    
      <g transform="translate(34, 44)">
        <path d="M -9 4 Q -5 9 0 9 Q 5 9 9 4 L 7 -1 L -7 -1 Z" fill="#fef3c7" stroke="#eab308" stroke-width="0.5"/>
        <circle cx="0" cy="-1" r="6.5" fill="url(#truffleChoc)"/>
        <circle cx="-2" cy="-3" r="1.2" fill="#fef08a"/>
      </g>
    
      <g transform="translate(56, 44)">
        <path d="M -9 4 Q -5 9 0 9 Q 5 9 9 4 L 7 -1 L -7 -1 Z" fill="#fef3c7" stroke="#eab308" stroke-width="0.5"/>
        <circle cx="0" cy="-1" r="6.5" fill="url(#trufflePink)"/>
        <circle cx="-2" cy="-3" r="1.2" fill="#fef08a"/>
      </g>
    
      <g transform="translate(80, 44)">
        <path d="M -9 4 Q -5 9 0 9 Q 5 9 9 4 L 7 -1 L -7 -1 Z" fill="#fef3c7" stroke="#eab308" stroke-width="0.5"/>
        <circle cx="0" cy="-1" r="6.5" fill="url(#truffleChoc)"/>
        <circle cx="-2" cy="-3" r="1.2" fill="#fef08a"/>
      </g>
    
      <g transform="translate(104, 44)">
        <path d="M -9 4 Q -5 9 0 9 Q 5 9 9 4 L 7 -1 L -7 -1 Z" fill="#fef3c7" stroke="#eab308" stroke-width="0.5"/>
        <circle cx="0" cy="-1" r="6.5" fill="url(#trufflePink)"/>
        <circle cx="-2" cy="-3" r="1.2" fill="#fef08a"/>
      </g>
    
      <g transform="translate(126, 44)">
        <path d="M -9 4 Q -5 9 0 9 Q 5 9 9 4 L 7 -1 L -7 -1 Z" fill="#fef3c7" stroke="#eab308" stroke-width="0.5"/>
        <circle cx="0" cy="-1" r="6.5" fill="url(#truffleChoc)"/>
        <circle cx="-2" cy="-3" r="1.2" fill="#fef08a"/>
      </g>
    

    <!-- Galeria Frontal Vazada em Arabesco Dourado e Laca -->
    <rect x="12" y="54" width="136" height="16" rx="2" fill="url(#trayHighLaca)" stroke="url(#trayGoldFiligree)" stroke-width="1.4"/>
    <!-- Recortes Rendados Provençais na Lateral -->
    
      <ellipse cx="24" cy="62" rx="6" ry="3.5" fill="#94a3b8" stroke="url(#trayGoldFiligree)" stroke-width="0.9"/>
    
      <ellipse cx="42" cy="62" rx="6" ry="3.5" fill="#94a3b8" stroke="url(#trayGoldFiligree)" stroke-width="0.9"/>
    
      <ellipse cx="60" cy="62" rx="6" ry="3.5" fill="#94a3b8" stroke="url(#trayGoldFiligree)" stroke-width="0.9"/>
    
      <ellipse cx="80" cy="62" rx="6" ry="3.5" fill="#94a3b8" stroke="url(#trayGoldFiligree)" stroke-width="0.9"/>
    
      <ellipse cx="100" cy="62" rx="6" ry="3.5" fill="#94a3b8" stroke="url(#trayGoldFiligree)" stroke-width="0.9"/>
    
      <ellipse cx="118" cy="62" rx="6" ry="3.5" fill="#94a3b8" stroke="url(#trayGoldFiligree)" stroke-width="0.9"/>
    
      <ellipse cx="136" cy="62" rx="6" ry="3.5" fill="#94a3b8" stroke="url(#trayGoldFiligree)" stroke-width="0.9"/>
    
  </g>
</svg>`;

export const SVG_TRAY_LOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 80" width="160" height="80">
  <defs>
    <linearGradient id="mirrorSurface" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e0f2fe"/>
      <stop offset="35%" stop-color="#ffffff"/>
      <stop offset="60%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="goldGalleryTray" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="30%" stop-color="#eab308"/>
      <stop offset="55%" stop-color="#fef08a"/>
      <stop offset="85%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <filter id="trayLowDrop" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="3.5" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <ellipse cx="80" cy="62" rx="70" ry="12" fill="#0f172a" opacity="0.24"/>

  <g filter="url(#trayLowDrop)">
    <path d="M 12 44 L 12 56 A 68 13 0 0 0 148 56 L 148 44 Z" fill="url(#goldGalleryTray)" stroke="#713f12" stroke-width="0.9"/>
    <ellipse cx="80" cy="44" rx="68" ry="13" fill="url(#mirrorSurface)" stroke="url(#goldGalleryTray)" stroke-width="2"/>
    <!-- Reflexos de Espelho Cristal -->
    <polygon points="42,36 62,34 48,52 28,50" fill="#ffffff" opacity="0.75"/>
    <polygon points="72,34 82,34 68,54 58,53" fill="#ffffff" opacity="0.5"/>
  </g>
</svg>`;

export const SVG_DISPLAY_TEDDY_BALLOON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280" width="200" height="280">
  <defs>
    <radialGradient id="teddyFurMain" cx="42%" cy="35%" r="62%">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="40%" stop-color="#d97706"/>
      <stop offset="82%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#78350f"/>
    </radialGradient>
    <radialGradient id="teddyFurLight" cx="45%" cy="40%" r="58%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="50%" stop-color="#fef3c7"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </radialGradient>
    <radialGradient id="teddyBalloonBlue" cx="35%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="25%" stop-color="#bae6fd"/>
      <stop offset="65%" stop-color="#38bdf8"/>
      <stop offset="92%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#7dd3fc"/>
    </radialGradient>
    <linearGradient id="mdfWoodEdge" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#451a03"/>
      <stop offset="50%" stop-color="#92400e"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <!-- Filtro que cria automaticamente o Contorno Branco Die-Cut + Borda MDF 3D do Totem! -->
    <filter id="mdfDieCutTeddy" x="-20%" y="-15%" width="140%" height="135%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="4.5" result="dilatedWhite"/>
      <feFlood flood-color="#ffffff" result="whiteColor"/>
      <feComposite in="whiteColor" in2="dilatedWhite" operator="in" result="whiteStickerBorder"/>
      <feOffset in="dilatedWhite" dx="2.5" dy="3" result="mdfOffset"/>
      <feFlood flood-color="#78350f" result="mdfColor"/>
      <feComposite in="mdfColor" in2="mdfOffset" operator="in" result="mdf3DEdge"/>
      <feDropShadow in="mdf3DEdge" dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.25" result="finalShadow"/>
      <feMerge>
        <feMergeNode in="finalShadow"/>
        <feMergeNode in="mdf3DEdge"/>
        <feMergeNode in="whiteStickerBorder"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Sombra de Contato no Chão -->
  <ellipse cx="95" cy="268" rx="68" ry="8" fill="#0f172a" opacity="0.25"/>

  <!-- Sapatas de Encaixe em MDF na Base -->
  <polygon points="48,258 68,258 72,269 44,269" fill="url(#mdfWoodEdge)" stroke="#451a03" stroke-width="1"/>
  <polygon points="118,258 138,258 142,269 114,269" fill="url(#mdfWoodEdge)" stroke="#451a03" stroke-width="1"/>

  <!-- GRUPO COM RECORTE AUTOMÁTICO DIE-CUT MDF -->
  <g filter="url(#mdfDieCutTeddy)">
    <!-- Cordão do Balão -->
    <path d="M 145 104 Q 140 148 130 185" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>

    <!-- Balão Azul Pastel Flutuando -->
    <path d="M 145 16 C 174 16, 184 44, 176 72 C 170 94, 152 104, 148 108 L 142 108 C 138 104, 120 94, 114 72 C 106 44, 116 16, 145 16 Z" fill="url(#teddyBalloonBlue)"/>
    <ellipse cx="132" cy="42" rx="10" ry="16" transform="rotate(-25 132 42)" fill="#ffffff" opacity="0.55"/>
    <polygon points="142,108 148,108 150,113 140,113" fill="#0284c7"/>

    <!-- Orelhinhas Redondas Fofas -->
    <circle cx="52" cy="96" r="19" fill="url(#teddyFurMain)" stroke="#78350f" stroke-width="1"/>
    <circle cx="52" cy="96" r="11" fill="url(#teddyFurLight)"/>
    <circle cx="122" cy="96" r="19" fill="url(#teddyFurMain)" stroke="#78350f" stroke-width="1"/>
    <circle cx="122" cy="96" r="11" fill="url(#teddyFurLight)"/>

    <!-- Corpo Gordinho Sentado -->
    <ellipse cx="87" cy="204" rx="44" ry="48" fill="url(#teddyFurMain)" stroke="#78350f" stroke-width="1"/>
    <!-- Barriguinha Creme Aveludada com Costura Pontilhada -->
    <ellipse cx="87" cy="208" rx="28" ry="32" fill="url(#teddyFurLight)"/>
    <line x1="87" y1="184" x2="87" y2="232" stroke="#d97706" stroke-width="1" stroke-dasharray="3,3" opacity="0.6"/>

    <!-- Braço Esquerdo Apoiado -->
    <ellipse cx="46" cy="196" rx="14" ry="26" transform="rotate(22 46 196)" fill="url(#teddyFurMain)" stroke="#78350f" stroke-width="1"/>
    <!-- Braço Direito Erguido Segurando o Balão -->
    <ellipse cx="126" cy="186" rx="14" ry="25" transform="rotate(-32 126 186)" fill="url(#teddyFurMain)" stroke="#78350f" stroke-width="1"/>

    <!-- Perninhas Sentadas com Almofadinhas nas Patas -->
    <ellipse cx="54" cy="242" rx="22" ry="18" transform="rotate(-12 54 242)" fill="url(#teddyFurMain)" stroke="#78350f" stroke-width="1"/>
    <ellipse cx="52" cy="244" rx="12" ry="10" fill="url(#teddyFurLight)"/>
    <circle cx="46" cy="234" r="3.2" fill="#b45309"/><circle cx="53" cy="232" r="3.2" fill="#b45309"/><circle cx="60" cy="235" r="3.2" fill="#b45309"/>

    <ellipse cx="120" cy="242" rx="22" ry="18" transform="rotate(12 120 242)" fill="url(#teddyFurMain)" stroke="#78350f" stroke-width="1"/>
    <ellipse cx="122" cy="244" rx="12" ry="10" fill="url(#teddyFurLight)"/>
    <circle cx="114" cy="235" r="3.2" fill="#b45309"/><circle cx="121" cy="232" r="3.2" fill="#b45309"/><circle cx="128" cy="234" r="3.2" fill="#b45309"/>

    <!-- Cabeça Grande e Fofa do Ursinho -->
    <ellipse cx="87" cy="130" rx="44" ry="40" fill="url(#teddyFurMain)" stroke="#78350f" stroke-width="1"/>
    <!-- Costura de Pelúcia na Testa -->
    <path d="M 87 92 Q 86 106 87 118" fill="none" stroke="#78350f" stroke-width="1" stroke-dasharray="2.5,2.5" opacity="0.55"/>

    <!-- Bochechas Rosadas -->
    <ellipse cx="58" cy="140" rx="9" ry="5.5" fill="#fb7185" opacity="0.45"/>
    <ellipse cx="116" cy="140" rx="9" ry="5.5" fill="#fb7185" opacity="0.45"/>

    <!-- Olhinhos Pretos Vivos com Duplo Reflexo -->
    <circle cx="69" cy="124" r="5.5" fill="#0f172a"/>
    <circle cx="67.5" cy="122" r="2" fill="#ffffff"/>
    <circle cx="71" cy="126" r="1" fill="#ffffff"/>

    <circle cx="105" cy="124" r="5.5" fill="#0f172a"/>
    <circle cx="103.5" cy="122" r="2" fill="#ffffff"/>
    <circle cx="107" cy="126" r="1" fill="#ffffff"/>

    <!-- Focinho Creme 3D e Narizinho Aveludado -->
    <ellipse cx="87" cy="142" rx="18" ry="14" fill="url(#teddyFurLight)" stroke="#d97706" stroke-width="0.8"/>
    <path d="M 80 135 C 80 132, 94 132, 94 135 C 94 140, 89 143, 87 143 C 85 143, 80 140, 80 135 Z" fill="#451a03"/>
    <ellipse cx="85" cy="135" rx="3" ry="1.2" fill="#ffffff" opacity="0.5"/>
    <!-- Sorriso Delicado -->
    <path d="M 87 143 L 87 148 M 80 147 Q 87 152 94 147" fill="none" stroke="#451a03" stroke-width="1.6" stroke-linecap="round"/>

    <!-- Gravatinha Borboleta Azul Celeste no Pescoço -->
    <g transform="translate(87, 169)">
      <path d="M -2 0 L -18 -9 C -21 -4, -21 4, -18 9 Z" fill="#0284c7" stroke="#0369a1" stroke-width="0.8"/>
      <path d="M 2 0 L 18 -9 C 21 -4, 21 4, 18 9 Z" fill="#0284c7" stroke="#0369a1" stroke-width="0.8"/>
      <rect x="-4.5" y="-4.5" width="9" height="9" rx="2.5" fill="#38bdf8" stroke="#0369a1" stroke-width="0.8"/>
    </g>
  </g>
</svg>`;

export const SVG_FLOOR_DISPLAY = SVG_DISPLAY_TEDDY_BALLOON;

export const SVG_DISPLAY_SAFARI_LION = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="200" height="250">
  <defs>
    <radialGradient id="lionFurGold" cx="45%" cy="38%" r="58%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="45%" stop-color="#facc15"/>
      <stop offset="85%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </radialGradient>
    <radialGradient id="lionManeRich" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#fb923c"/>
      <stop offset="48%" stop-color="#c2410c"/>
      <stop offset="85%" stop-color="#9a3412"/>
      <stop offset="100%" stop-color="#431407"/>
    </radialGradient>
    <linearGradient id="monsteraLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4ade80"/>
      <stop offset="50%" stop-color="#15803d"/>
      <stop offset="100%" stop-color="#052e16"/>
    </linearGradient>
    <filter id="mdfDieCutLion" x="-20%" y="-15%" width="140%" height="135%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="4.5" result="dilatedWhite"/>
      <feFlood flood-color="#ffffff" result="whiteColor"/>
      <feComposite in="whiteColor" in2="dilatedWhite" operator="in" result="whiteStickerBorder"/>
      <feOffset in="dilatedWhite" dx="2.5" dy="3" result="mdfOffset"/>
      <feFlood flood-color="#78350f" result="mdfColor"/>
      <feComposite in="mdfColor" in2="mdfOffset" operator="in" result="mdf3DEdge"/>
      <feDropShadow in="mdf3DEdge" dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.25" result="finalShadow"/>
      <feMerge>
        <feMergeNode in="finalShadow"/>
        <feMergeNode in="mdf3DEdge"/>
        <feMergeNode in="whiteStickerBorder"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <ellipse cx="100" cy="238" rx="70" ry="8" fill="#0f172a" opacity="0.25"/>
  <!-- Sapatas MDF -->
  <polygon points="52,228 70,228 74,239 48,239" fill="#78350f" stroke="#451a03" stroke-width="1"/>
  <polygon points="130,228 148,228 152,239 126,239" fill="#78350f" stroke="#451a03" stroke-width="1"/>

  <g filter="url(#mdfDieCutLion)">
    <!-- Folhagens Tropicais Safari na Base -->
    <path d="M 48 220 C 16 212, 8 182, 26 168 C 44 156, 66 184, 58 220 Z" fill="url(#monsteraLeafGrad)"/>
    <line x1="52" y1="216" x2="24" y2="174" stroke="#86efac" stroke-width="1.2"/>
    <path d="M 152 220 C 184 212, 192 182, 174 168 C 156 156, 134 184, 142 220 Z" fill="url(#monsteraLeafGrad)"/>
    <line x1="148" y1="216" x2="176" y2="174" stroke="#86efac" stroke-width="1.2"/>

    <!-- Rabinho com Tufo Peludo -->
    <path d="M 134 205 C 162 202, 168 175, 156 162" fill="none" stroke="#eab308" stroke-width="6" stroke-linecap="round"/>
    <path d="M 156 162 C 148 152, 160 142, 168 152 C 174 160, 162 170, 156 162 Z" fill="url(#lionManeRich)"/>

    <!-- Corpo Sentado do Leãozinho -->
    <ellipse cx="100" cy="182" rx="38" ry="44" fill="url(#lionFurGold)" stroke="#ca8a04" stroke-width="1"/>
    <ellipse cx="100" cy="186" rx="22" ry="30" fill="#fef9c3"/>

    <!-- Patinhas Frontais e Traseiras -->
    <ellipse cx="66" cy="218" rx="16" ry="13" fill="url(#lionFurGold)" stroke="#ca8a04" stroke-width="1"/>
    <ellipse cx="134" cy="218" rx="16" ry="13" fill="url(#lionFurGold)" stroke="#ca8a04" stroke-width="1"/>
    <rect x="78" y="176" width="16" height="48" rx="8" fill="url(#lionFurGold)" stroke="#ca8a04" stroke-width="1"/>
    <rect x="106" y="176" width="16" height="48" rx="8" fill="url(#lionFurGold)" stroke="#ca8a04" stroke-width="1"/>
    <ellipse cx="86" cy="222" rx="11" ry="8" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8"/>
    <ellipse cx="114" cy="222" rx="11" ry="8" fill="#fef08a" stroke="#ca8a04" stroke-width="0.8"/>

    <!-- Juba Esculpida em 12 Ondas Volumétricas (Flor de Pelagem Real) -->
    <path d="M 100 36
             C 112 28, 128 34, 134 46
             C 148 44, 160 56, 158 70
             C 170 76, 174 92, 166 104
             C 174 116, 168 132, 154 138
             C 154 152, 140 162, 126 158
             C 118 168, 100 170, 100 164
             C 100 170, 82 168, 74 158
             C 60 162, 46 152, 46 138
             C 32 132, 26 116, 34 104
             C 26 92, 30 76, 42 70
             C 40 56, 52 44, 66 46
             C 72 34, 88 28, 100 36 Z"
          fill="url(#lionManeRich)" stroke="#7c2d12" stroke-width="1.2"/>

    <!-- Orelhinhas Redondas -->
    <circle cx="62" cy="64" r="13" fill="url(#lionFurGold)" stroke="#ca8a04" stroke-width="1"/>
    <circle cx="62" cy="64" r="7.5" fill="#fde68a"/>
    <circle cx="138" cy="64" r="13" fill="url(#lionFurGold)" stroke="#ca8a04" stroke-width="1"/>
    <circle cx="138" cy="64" r="7.5" fill="#fde68a"/>

    <!-- Rostinho Fofo do Leãozinho -->
    <ellipse cx="100" cy="102" rx="38" ry="34" fill="url(#lionFurGold)" stroke="#ca8a04" stroke-width="1"/>
    <ellipse cx="74" cy="110" rx="8" ry="4.5" fill="#fb7185" opacity="0.45"/>
    <ellipse cx="126" cy="110" rx="8" ry="4.5" fill="#fb7185" opacity="0.45"/>

    <!-- Olhos Expressivos -->
    <circle cx="82" cy="96" r="5" fill="#1e293b"/>
    <circle cx="80.5" cy="94" r="1.8" fill="#ffffff"/>
    <circle cx="118" cy="96" r="5" fill="#1e293b"/>
    <circle cx="116.5" cy="94" r="1.8" fill="#ffffff"/>

    <!-- Focinho Duplo e Nariz Rosa/Marrom -->
    <circle cx="93" cy="112" r="9" fill="#fef9c3"/>
    <circle cx="107" cy="112" r="9" fill="#fef9c3"/>
    <polygon points="93,104 107,104 100,112" fill="#9a3412"/>
    <path d="M 100 112 L 100 117 M 92 117 Q 100 122 108 117" fill="none" stroke="#7c2d12" stroke-width="1.5" stroke-linecap="round"/>

    <!-- Coroa Real Dourada no Topo da Juba -->
    <polygon points="84,40 88,20 95,30 100,16 105,30 112,20 116,40" fill="#fde047" stroke="#ca8a04" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="88" cy="19" r="2" fill="#ffffff"/><circle cx="100" cy="15" r="2.2" fill="#ffffff"/><circle cx="112" cy="19" r="2" fill="#ffffff"/>
  </g>
</svg>`;

export const SVG_DISPLAY_BUTTERFLY_3D = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="200" height="250">
  <defs>
    <filter id="bfShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="blur"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.2 0"/>
    </filter>
    <radialGradient id="wingGradBack" cx="40%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#fae8ff"/>
      <stop offset="50%" stop-color="#d8b4fe"/>
      <stop offset="100%" stop-color="#9333ea"/>
    </radialGradient>
    <radialGradient id="wingGradFront1" cx="30%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#fff1f2"/>
      <stop offset="35%" stop-color="#fbcfe8"/>
      <stop offset="75%" stop-color="#f472b6"/>
      <stop offset="100%" stop-color="#db2777"/>
    </radialGradient>
    <radialGradient id="wingGradFront2" cx="40%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#fdf4ff"/>
      <stop offset="45%" stop-color="#e879f9"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </radialGradient>
    <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="35%" stop-color="#facc15"/>
      <stop offset="70%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#854d0e"/>
    </linearGradient>
    <linearGradient id="pedestalGold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ca8a04"/>
      <stop offset="50%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#a16207"/>
    </linearGradient>
  </defs>

  <!-- Sombra no Piso -->
  <ellipse cx="100" cy="242" rx="45" ry="6" fill="#0f172a" opacity="0.22" filter="url(#bfShadow)"/>
  <ellipse cx="100" cy="242" rx="25" ry="3.5" fill="#0f172a" opacity="0.3"/>

  <!-- Pedestal Metálico Dourado de Apoio ao Piso -->
  <g id="pedestal">
    <ellipse cx="100" cy="240" rx="36" ry="6" fill="url(#pedestalGold)" stroke="#854d0e" stroke-width="1.2"/>
    <ellipse cx="100" cy="238.5" rx="33" ry="5" fill="#fef08a" opacity="0.6"/>
    <rect x="97.5" y="145" width="5" height="94" rx="2" fill="url(#pedestalGold)" stroke="#854d0e" stroke-width="0.8"/>
  </g>

  <!-- Asas Traseiras em Perspectiva -->
  <g opacity="0.85" transform="rotate(-6 100 110)">
    <path d="M 98 105 C 80 50 25 35 15 75 C 5 110 50 140 98 122 Z" fill="url(#wingGradBack)" stroke="url(#goldFoil)" stroke-width="1.5"/>
    <path d="M 98 120 C 75 140 25 155 30 185 C 35 210 75 185 98 135 Z" fill="url(#wingGradBack)" stroke="url(#goldFoil)" stroke-width="1.5"/>
  </g>

  <!-- Asas Principais 2.5D com Recortes de Alta Precisão e Foil Dourado -->
  <g id="frontWings">
    <path d="M 100 105 C 75 40 20 45 22 92 C 24 130 70 145 100 120 Z" fill="url(#wingGradFront1)" stroke="url(#goldFoil)" stroke-width="2"/>
    <path d="M 45 78 C 38 95 50 115 72 110 C 65 92 52 82 45 78 Z" fill="#ffffff" opacity="0.45"/>
    <path d="M 58 65 C 48 72 56 88 74 85 C 68 75 62 68 58 65 Z" fill="#ffffff" opacity="0.35"/>

    <path d="M 100 120 C 70 135 28 155 35 190 C 42 220 82 195 100 138 Z" fill="url(#wingGradFront2)" stroke="url(#goldFoil)" stroke-width="1.8"/>
    <ellipse cx="60" cy="178" rx="14" ry="9" transform="rotate(25 60 178)" fill="#ffffff" opacity="0.4"/>

    <path d="M 100 105 C 125 35 185 40 182 90 C 180 130 130 145 100 120 Z" fill="url(#wingGradFront1)" stroke="url(#goldFoil)" stroke-width="2"/>
    <path d="M 155 78 C 162 95 150 115 128 110 C 135 92 148 82 155 78 Z" fill="#ffffff" opacity="0.45"/>
    <path d="M 142 65 C 152 72 144 88 126 85 C 132 75 138 68 142 65 Z" fill="#ffffff" opacity="0.35"/>

    <path d="M 100 120 C 130 135 172 155 165 190 C 158 220 118 195 100 138 Z" fill="url(#wingGradFront2)" stroke="url(#goldFoil)" stroke-width="1.8"/>
    <ellipse cx="140" cy="178" rx="14" ry="9" transform="rotate(-25 140 178)" fill="#ffffff" opacity="0.4"/>

    <path d="M 100 112 Q 135 95 168 72" fill="none" stroke="url(#goldFoil)" stroke-width="2" stroke-linecap="round"/>
    <path d="M 100 112 Q 65 95 32 72" fill="none" stroke="url(#goldFoil)" stroke-width="2" stroke-linecap="round"/>
    <path d="M 100 124 Q 135 150 152 185" fill="none" stroke="url(#goldFoil)" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M 100 124 Q 65 150 48 185" fill="none" stroke="url(#goldFoil)" stroke-width="1.8" stroke-linecap="round"/>
  </g>

  <!-- Corpo da Borboleta em Contas Esculpidas Douradas e Pérola -->
  <g id="bodyPearl">
    <path d="M 100 80 Q 90 55 78 52 Q 74 58 84 64" fill="none" stroke="url(#goldFoil)" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="76" cy="52" r="2.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>

    <path d="M 100 80 Q 110 55 122 52 Q 126 58 116 64" fill="none" stroke="url(#goldFoil)" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="124" cy="52" r="2.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>

    <circle cx="100" cy="84" r="5.5" fill="#ffffff" stroke="url(#goldFoil)" stroke-width="1.5"/>
    <circle cx="98.5" cy="82.5" r="1.5" fill="#ffffff"/>

    <ellipse cx="100" cy="98" rx="4.5" ry="8" fill="#ffffff" stroke="url(#goldFoil)" stroke-width="1.5"/>

    <ellipse cx="100" cy="112" rx="4" ry="6" fill="#fef08a" stroke="url(#goldFoil)" stroke-width="1.2"/>
    <ellipse cx="100" cy="124" rx="3.5" ry="6" fill="#fef08a" stroke="url(#goldFoil)" stroke-width="1.2"/>
    <ellipse cx="100" cy="134" rx="2.5" ry="5" fill="#fef08a" stroke="url(#goldFoil)" stroke-width="1.2"/>
    <circle cx="100" cy="141" r="1.8" fill="#ca8a04"/>
  </g>
</svg>
`;

export const SVG_DISPLAY_NEON_PARABENS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 140" width="280" height="140">
  <defs>
    <filter id="neonWideHaloParabens" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="7" result="blur1"/>
      <feGaussianBlur stdDeviation="3" result="blur2"/>
      <feMerge>
        <feMergeNode in="blur1"/>
        <feMergeNode in="blur2"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <linearGradient id="acrylicGlassParabens" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="40%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="65%" stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03"/>
    </linearGradient>
    <radialGradient id="screwChromeP" cx="35%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="50%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </radialGradient>
  </defs>

  <!-- Placa Acrílico Cristal Recortada a Laser -->
  <rect x="10" y="14" width="260" height="112" rx="22" fill="url(#acrylicGlassParabens)" stroke="rgba(255,255,255,0.55)" stroke-width="1.8"/>
  <rect x="13" y="17" width="254" height="106" rx="19" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
  <!-- Reflexo Diagonal no Acrílico -->
  <polygon points="45,16 85,16 35,124 15,124" fill="#ffffff" opacity="0.08"/>

  <!-- 4 Espaçadores Cromados de Fixação -->
  <circle cx="28" cy="30" r="5" fill="url(#screwChromeP)" stroke="#475569" stroke-width="0.8"/>
  <circle cx="252" cy="30" r="5" fill="url(#screwChromeP)" stroke="#475569" stroke-width="0.8"/>
  <circle cx="28" cy="110" r="5" fill="url(#screwChromeP)" stroke="#475569" stroke-width="0.8"/>
  <circle cx="252" cy="110" r="5" fill="url(#screwChromeP)" stroke="#475569" stroke-width="0.8"/>

  <!-- Caligrafia Neon LED 'Parabéns' 100% Legível e Luminosa -->
  <g filter="url(#neonWideHaloParabens)">
    <text x="140" y="86" text-anchor="middle" font-family="'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', 'Apple Chancery', Georgia, cursive" font-size="56" font-style="italic" font-weight="bold" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linejoin="round">Parabéns</text>
    <text x="140" y="86" text-anchor="middle" font-family="'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', 'Apple Chancery', Georgia, cursive" font-size="56" font-style="italic" font-weight="bold" fill="none" stroke="#fde047" stroke-width="4" stroke-linejoin="round">Parabéns</text>
    <text x="140" y="86" text-anchor="middle" font-family="'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', 'Apple Chancery', Georgia, cursive" font-size="56" font-style="italic" font-weight="bold" fill="#ffffff">Parabéns</text>
  </g>
</svg>`;

export const SVG_DISPLAY_EASEL_WELCOME = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 320" width="180" height="320">
  <defs>
    <linearGradient id="easelPinusReal" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#92400e"/>
      <stop offset="40%" stop-color="#f59e0b"/>
      <stop offset="75%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <linearGradient id="welcomeBoardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#fffbeb"/>
      <stop offset="100%" stop-color="#fef3c7"/>
    </linearGradient>
    <filter id="welcomeDropShadow" x="-18%" y="-12%" width="136%" height="128%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.24"/>
    </filter>
  </defs>

  <ellipse cx="90" cy="308" rx="68" ry="7" fill="#0f172a" opacity="0.26"/>

  <g filter="url(#welcomeDropShadow)">
    <!-- Perna Traseira Central do Cavalete -->
    <polygon points="86,32 94,32 98,296 82,296" fill="#78350f"/>
    <!-- Pernas Frontais em A de Madeira Pinus -->
    <polygon points="84,22 93,22 36,306 26,306" fill="url(#easelPinusReal)" stroke="#78350f" stroke-width="0.8"/>
    <polygon points="87,22 96,22 154,306 144,306" fill="url(#easelPinusReal)" stroke="#78350f" stroke-width="0.8"/>
    <!-- Barra Horizontal de Apoio da Placa -->
    <rect x="24" y="206" width="132" height="10" rx="2" fill="url(#easelPinusReal)" stroke="#78350f" stroke-width="0.8"/>

    <!-- Placa Arqueada Acrílica / MDF Laqueado com Moldura Dourada -->
    <path d="M 34 210 L 34 96 A 56 56 0 0 1 146 96 L 146 210 Z" fill="url(#welcomeBoardGrad)" stroke="#ca8a04" stroke-width="2.5"/>
    <path d="M 39 205 L 39 96 A 51 51 0 0 1 141 96 L 141 205 Z" fill="none" stroke="#fde047" stroke-width="1"/>

    <!-- Caligrafia Elegante na Placa -->
    <text x="90" y="122" text-anchor="middle" font-family="'Brush Script MT', 'Segoe Script', Georgia, cursive" font-size="25" font-style="italic" font-weight="bold" fill="#92400e">Bem-vindos</text>
    <line x1="58" y1="134" x2="122" y2="134" stroke="#eab308" stroke-width="1"/>
    <text x="90" y="152" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.5" font-weight="bold" fill="#b45309">AO MEU MELHOR</text>
    <text x="90" y="168" text-anchor="middle" font-family="Georgia, serif" font-size="11" letter-spacing="2" font-weight="bold" fill="#92400e">DIA!</text>

    <!-- Arranjo Floral Orgânico no Canto Superior Esquerdo da Placa -->
    <g transform="translate(46, 62)">
      <path d="M 0 0 Q -24 -8 -30 -22 Q -14 -24 0 -6 Z" fill="#15803d"/>
      <path d="M 6 -4 Q 24 -22 38 -18 Q 28 -4 8 2 Z" fill="#16a34a"/>
      <path d="M -6 8 Q -22 24 -18 38 Q -4 28 2 10 Z" fill="#166534"/>
      <!-- Rosas Esculpidas -->
      <circle cx="0" cy="0" r="12" fill="#f43f5e"/>
      <path d="M -7 -2 C -8 -8, 2 -10, 6 -4 C 10 2, 2 9, -4 6 Z" fill="#fda4af" stroke="#fff1f2" stroke-width="0.7"/>
      <circle cx="16" cy="-6" r="9.5" fill="#fbbf24"/>
      <path d="M 11 -7 C 11 -12, 18 -12, 20 -7 C 22 -2, 15 2, 11 -7 Z" fill="#fef3c7"/>
      <circle cx="-6" cy="15" r="8.5" fill="#fb7185"/>
      <circle cx="-6" cy="15" r="4.5" fill="#ffe4e6"/>
    </g>
  </g>
</svg>`;

export const SVG_DISPLAY_ASTRONAUT_BABY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 250" width="180" height="250">
  <defs>
    <radialGradient id="astroVisorCosmic" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="22%" stop-color="#fef08a"/>
      <stop offset="55%" stop-color="#f59e0b"/>
      <stop offset="85%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </radialGradient>
    <linearGradient id="spaceSuit3D" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f1f5f9"/>
      <stop offset="85%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <radialGradient id="foilStarAstro" cx="38%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="40%" stop-color="#fde047"/>
      <stop offset="85%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#78350f"/>
    </radialGradient>
    <filter id="mdfDieCutAstro" x="-20%" y="-15%" width="140%" height="135%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="dilatedWhite"/>
      <feFlood flood-color="#ffffff" result="whiteColor"/>
      <feComposite in="whiteColor" in2="dilatedWhite" operator="in" result="whiteStickerBorder"/>
      <feOffset in="dilatedWhite" dx="2.5" dy="3" result="mdfOffset"/>
      <feFlood flood-color="#78350f" result="mdfColor"/>
      <feComposite in="mdfColor" in2="mdfOffset" operator="in" result="mdf3DEdge"/>
      <feDropShadow in="mdf3DEdge" dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.25" result="finalShadow"/>
      <feMerge>
        <feMergeNode in="finalShadow"/>
        <feMergeNode in="mdf3DEdge"/>
        <feMergeNode in="whiteStickerBorder"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <ellipse cx="90" cy="240" rx="64" ry="7.5" fill="#0f172a" opacity="0.25"/>
  <polygon points="48,231 66,231 70,241 44,241" fill="#78350f" stroke="#451a03" stroke-width="1"/>
  <polygon points="114,231 132,231 136,241 110,241" fill="#78350f" stroke="#451a03" stroke-width="1"/>

  <g filter="url(#mdfDieCutAstro)">
    <!-- Balão Estrela Foil Dourada -->
    <path d="M 142 46 Q 134 90 120 136" fill="none" stroke="#ca8a04" stroke-width="1.8"/>
    <path d="M 142 12 C 145 24, 148 26, 160 27 C 150 35, 151 38, 154 50 C 143 43, 141 43, 130 50 C 133 38, 134 35, 124 27 C 136 26, 139 24, 142 12 Z" fill="url(#foilStarAstro)" stroke="#a16207" stroke-width="1"/>

    <!-- Mochila Propulsora Traseira e Antena -->
    <rect x="48" y="110" width="84" height="52" rx="10" fill="#64748b" stroke="#334155" stroke-width="1.2"/>
    <line x1="60" y1="68" x2="60" y2="48" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
    <circle cx="60" cy="46" r="4" fill="#ef4444"/>

    <!-- Nuvem Cósmica na Base -->
    <circle cx="52" cy="222" r="15" fill="#e2e8f0"/>
    <circle cx="74" cy="216" r="19" fill="#f8fafc"/>
    <circle cx="106" cy="216" r="19" fill="#f8fafc"/>
    <circle cx="128" cy="222" r="15" fill="#e2e8f0"/>
    <circle cx="90" cy="222" r="18" fill="#ffffff"/>

    <!-- Traje Espacial Acolchoado com Pernas, Botas e Luvas -->
    <ellipse cx="90" cy="172" rx="32" ry="34" fill="url(#spaceSuit3D)" stroke="none"/>
    <!-- Cinto Espacial Metálico -->
    <rect x="60" y="184" width="60" height="7" rx="3" fill="#1e3a8a"/>
    <rect x="83" y="182" width="14" height="11" rx="2" fill="#eab308"/>

    <!-- Braços com Gomos Pressurizados -->
    <g transform="rotate(24 54 166)">
      <rect x="42" y="146" width="20" height="36" rx="10" fill="url(#spaceSuit3D)" stroke="#94a3b8" stroke-width="1"/>
      <line x1="43" y1="160" x2="61" y2="160" stroke="#3b82f6" stroke-width="2.5"/>
      <circle cx="52" cy="182" r="7.5" fill="#1e3a8a"/>
    </g>
    <g transform="rotate(-32 124 152)">
      <rect x="114" y="132" width="20" height="36" rx="10" fill="url(#spaceSuit3D)" stroke="#94a3b8" stroke-width="1"/>
      <line x1="115" y1="146" x2="133" y2="146" stroke="#3b82f6" stroke-width="2.5"/>
      <circle cx="124" cy="132" r="7.5" fill="#1e3a8a"/>
    </g>

    <!-- Botas Lunares Sentadas -->
    <ellipse cx="66" cy="212" rx="15" ry="11" fill="url(#spaceSuit3D)" stroke="#64748b" stroke-width="1.2"/>
    <path d="M 52 214 A 14 8 0 0 0 80 214" fill="none" stroke="#2563eb" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="114" cy="212" rx="15" ry="11" fill="url(#spaceSuit3D)" stroke="#64748b" stroke-width="1.2"/>
    <path d="M 100 214 A 14 8 0 0 0 128 214" fill="none" stroke="#2563eb" stroke-width="3.5" stroke-linecap="round"/>

    <!-- Painel Peitoral de Controle e Logo Espacial -->
    <rect x="73" y="154" width="34" height="22" rx="4" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.2"/>
    <circle cx="81" cy="162" r="2.8" fill="#38bdf8"/>
    <circle cx="90" cy="162" r="2.8" fill="#4ade80"/>
    <circle cx="99" cy="162" r="2.8" fill="#f43f5e"/>
    <line x1="79" y1="170" x2="101" y2="170" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>

    <!-- Capacete Esférico com Fones Laterais e Viseira Dourada Espelhada -->
    <rect x="42" y="94" width="96" height="22" rx="6" fill="#2563eb"/>
    <circle cx="90" cy="104" r="42" fill="url(#spaceSuit3D)" stroke="#94a3b8" stroke-width="1.5"/>
    <ellipse cx="90" cy="105" rx="32" ry="25" fill="url(#astroVisorCosmic)" stroke="#ca8a04" stroke-width="2"/>
    <!-- Reflexo de Janela e Estrelas na Viseira -->
    <ellipse cx="77" cy="95" rx="14" ry="6.5" transform="rotate(-22 77 95)" fill="#ffffff" opacity="0.8"/>
    <circle cx="104" cy="112" r="2.2" fill="#ffffff" opacity="0.7"/>
    <polygon points="108,94 109.5,98 113.5,99.5 109.5,101 108,105 106.5,101 102.5,99.5 106.5,98" fill="#ffffff" opacity="0.85"/>
  </g>
</svg>`;

export const SVG_DISPLAY_TABLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 180" width="140" height="180">
  <defs>
    <linearGradient id="photoFrameGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="25%" stop-color="#fef08a"/>
      <stop offset="60%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#854d0e"/>
    </linearGradient>
    <linearGradient id="glassPhotoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="50%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <filter id="shadowDispTableRealistic" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.18"/>
    </filter>
  </defs>

  <!-- Gravata de Apoio Traseira com Sombra de Piso -->
  <ellipse cx="70" cy="170" rx="42" ry="6" fill="#0f172a" opacity="0.25"/>
  <polygon points="62,70 78,70 86,168 54,168" fill="#451a03" stroke="#1c0b02" stroke-width="1"/>

  <!-- Moldura Bisotada Dourada de Mesa -->
  <rect x="22" y="16" width="96" height="146" rx="5" fill="url(#photoFrameGold)" stroke="#854d0e" stroke-width="1.8" filter="url(#shadowDispTableRealistic)"/>
  <!-- Passe-partout Interno Nobre -->
  <rect x="30" y="24" width="80" height="130" rx="3" fill="#ffffff" stroke="#ca8a04" stroke-width="1"/>
  <!-- Vidro de Proteção com Reflexo Diagonal Suave -->
  <rect x="34" y="28" width="72" height="122" rx="2" fill="url(#glassPhotoGrad)" stroke="#cbd5e1" stroke-width="0.8"/>
  <line x1="38" y1="32" x2="102" y2="96" stroke="rgba(255,255,255,0.7)" stroke-width="2"/>
  <!-- Ícone Cenográfico Minimalista / Monograma Decorativo -->
  <circle cx="70" cy="85" r="14" fill="none" stroke="#ca8a04" stroke-width="1.2"/>
  <circle cx="70" cy="85" r="10" fill="none" stroke="#eab308" stroke-width="0.8"/>
  <circle cx="70" cy="85" r="3" fill="#ca8a04"/>
</svg>`;

export const SVG_VASE_FLOWERS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 180" width="120" height="180">
  <defs>
    <linearGradient id="pedestalUrnGold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#713f12"/>
      <stop offset="25%" stop-color="#ca8a04"/>
      <stop offset="50%" stop-color="#fef08a"/>
      <stop offset="78%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <radialGradient id="roseCrimson" cx="40%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#ffe4e6"/>
      <stop offset="40%" stop-color="#fb7185"/>
      <stop offset="80%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </radialGradient>
    <radialGradient id="roseBlush" cx="40%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="45%" stop-color="#fbcfe8"/>
      <stop offset="85%" stop-color="#ec4899"/>
      <stop offset="100%" stop-color="#9d174d"/>
    </radialGradient>
    <radialGradient id="roseChampagne" cx="40%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="50%" stop-color="#fef3c7"/>
      <stop offset="88%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#92400e"/>
    </radialGradient>
    <linearGradient id="eucalyptusLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#86efac"/>
      <stop offset="45%" stop-color="#16a34a"/>
      <stop offset="100%" stop-color="#14532d"/>
    </linearGradient>
    <filter id="vaseFlowerShadow" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.24"/>
    </filter>
  </defs>

  <!-- Sombra na Mesa -->
  <ellipse cx="60" cy="171" rx="32" ry="6" fill="#0f172a" opacity="0.28"/>

  <g filter="url(#vaseFlowerShadow)">
    <!-- Folhagens de Eucalipto e Samambaia com Nervuras -->
    <path d="M 60 72 Q 25 58 10 42 Q 18 32 36 44 Q 50 54 60 72 Z" fill="url(#eucalyptusLeaf)"/>
    <line x1="55" y1="68" x2="16" y2="42" stroke="#bbf7d0" stroke-width="0.8" opacity="0.7"/>
    <path d="M 60 72 Q 95 58 110 42 Q 102 32 84 44 Q 70 54 60 72 Z" fill="url(#eucalyptusLeaf)"/>
    <line x1="65" y1="68" x2="104" y2="42" stroke="#bbf7d0" stroke-width="0.8" opacity="0.7"/>
    <path d="M 60 65 Q 35 30 28 16 Q 42 14 52 34 Z" fill="#15803d"/>
    <path d="M 60 65 Q 85 30 92 16 Q 78 14 68 34 Z" fill="#15803d"/>
    <path d="M 60 55 Q 52 22 60 8 Q 68 22 60 55 Z" fill="url(#eucalyptusLeaf)"/>
    <path d="M 32 78 Q 12 84 8 96 Q 22 98 38 84 Z" fill="#166534"/>
    <path d="M 88 78 Q 108 84 112 96 Q 98 98 82 84 Z" fill="#166534"/>

    <!-- Mosquitinhos Brancos (Gypsophila) -->
    <g fill="#ffffff" opacity="0.92">
      <circle cx="20" cy="32" r="2"/><circle cx="25" cy="28" r="1.6"/><circle cx="16" cy="36" r="1.5"/>
      <circle cx="100" cy="32" r="2"/><circle cx="95" cy="28" r="1.6"/><circle cx="104" cy="36" r="1.5"/>
      <circle cx="60" cy="14" r="2"/><circle cx="55" cy="18" r="1.5"/><circle cx="65" cy="18" r="1.5"/>
      <circle cx="18" cy="68" r="1.8"/><circle cx="14" cy="73" r="1.4"/>
      <circle cx="102" cy="68" r="1.8"/><circle cx="106" cy="73" r="1.4"/>
    </g>

    <!-- Buquê Denso de 7 Rosas Esculpidas Pétala por Pétala -->
    
      <g transform="translate(44, 36) scale(0.9)">
        <!-- Pétalas Externas Onduladas -->
        <path d="M -14 2 C -17 -8, -6 -16, 0 -12 C 6 -16, 17 -8, 14 2 C 16 10, 6 15, 0 13 C -6 15, -16 10, -14 2 Z" fill="url(#roseChampagne)"/>
        <!-- Camada Intermediária de Pétalas -->
        <path d="M -10 -1 C -11 -8, 2 -11, 7 -6 C 12 -1, 7 8, -1 8 C -8 8, -10 3, -10 -1 Z" fill="url(#roseChampagne)" stroke="#fffbeb" stroke-width="0.6"/>
        <!-- Espiral Central da Rosa -->
        <path d="M -6 -1 C -6 -5, 2 -6, 5 -2 C 7 2, 2 5, -2 4 C -5 3, -4 0, -1 -1 C 1 -2, 3 0, 1 1" fill="none" stroke="#fffbeb" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    
      <g transform="translate(76, 36) scale(0.9)">
        <!-- Pétalas Externas Onduladas -->
        <path d="M -14 2 C -17 -8, -6 -16, 0 -12 C 6 -16, 17 -8, 14 2 C 16 10, 6 15, 0 13 C -6 15, -16 10, -14 2 Z" fill="url(#roseBlush)"/>
        <!-- Camada Intermediária de Pétalas -->
        <path d="M -10 -1 C -11 -8, 2 -11, 7 -6 C 12 -1, 7 8, -1 8 C -8 8, -10 3, -10 -1 Z" fill="url(#roseBlush)" stroke="#fdf2f8" stroke-width="0.6"/>
        <!-- Espiral Central da Rosa -->
        <path d="M -6 -1 C -6 -5, 2 -6, 5 -2 C 7 2, 2 5, -2 4 C -5 3, -4 0, -1 -1 C 1 -2, 3 0, 1 1" fill="none" stroke="#fdf2f8" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    
      <g transform="translate(28, 58) scale(0.95)">
        <!-- Pétalas Externas Onduladas -->
        <path d="M -14 2 C -17 -8, -6 -16, 0 -12 C 6 -16, 17 -8, 14 2 C 16 10, 6 15, 0 13 C -6 15, -16 10, -14 2 Z" fill="url(#roseBlush)"/>
        <!-- Camada Intermediária de Pétalas -->
        <path d="M -10 -1 C -11 -8, 2 -11, 7 -6 C 12 -1, 7 8, -1 8 C -8 8, -10 3, -10 -1 Z" fill="url(#roseBlush)" stroke="#fce7f3" stroke-width="0.6"/>
        <!-- Espiral Central da Rosa -->
        <path d="M -6 -1 C -6 -5, 2 -6, 5 -2 C 7 2, 2 5, -2 4 C -5 3, -4 0, -1 -1 C 1 -2, 3 0, 1 1" fill="none" stroke="#fce7f3" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    
      <g transform="translate(92, 58) scale(0.95)">
        <!-- Pétalas Externas Onduladas -->
        <path d="M -14 2 C -17 -8, -6 -16, 0 -12 C 6 -16, 17 -8, 14 2 C 16 10, 6 15, 0 13 C -6 15, -16 10, -14 2 Z" fill="url(#roseCrimson)"/>
        <!-- Camada Intermediária de Pétalas -->
        <path d="M -10 -1 C -11 -8, 2 -11, 7 -6 C 12 -1, 7 8, -1 8 C -8 8, -10 3, -10 -1 Z" fill="url(#roseCrimson)" stroke="#ffe4e6" stroke-width="0.6"/>
        <!-- Espiral Central da Rosa -->
        <path d="M -6 -1 C -6 -5, 2 -6, 5 -2 C 7 2, 2 5, -2 4 C -5 3, -4 0, -1 -1 C 1 -2, 3 0, 1 1" fill="none" stroke="#ffe4e6" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    
      <g transform="translate(38, 78) scale(1)">
        <!-- Pétalas Externas Onduladas -->
        <path d="M -14 2 C -17 -8, -6 -16, 0 -12 C 6 -16, 17 -8, 14 2 C 16 10, 6 15, 0 13 C -6 15, -16 10, -14 2 Z" fill="url(#roseCrimson)"/>
        <!-- Camada Intermediária de Pétalas -->
        <path d="M -10 -1 C -11 -8, 2 -11, 7 -6 C 12 -1, 7 8, -1 8 C -8 8, -10 3, -10 -1 Z" fill="url(#roseCrimson)" stroke="#fecdd3" stroke-width="0.6"/>
        <!-- Espiral Central da Rosa -->
        <path d="M -6 -1 C -6 -5, 2 -6, 5 -2 C 7 2, 2 5, -2 4 C -5 3, -4 0, -1 -1 C 1 -2, 3 0, 1 1" fill="none" stroke="#fecdd3" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    
      <g transform="translate(82, 78) scale(1)">
        <!-- Pétalas Externas Onduladas -->
        <path d="M -14 2 C -17 -8, -6 -16, 0 -12 C 6 -16, 17 -8, 14 2 C 16 10, 6 15, 0 13 C -6 15, -16 10, -14 2 Z" fill="url(#roseChampagne)"/>
        <!-- Camada Intermediária de Pétalas -->
        <path d="M -10 -1 C -11 -8, 2 -11, 7 -6 C 12 -1, 7 8, -1 8 C -8 8, -10 3, -10 -1 Z" fill="url(#roseChampagne)" stroke="#fef3c7" stroke-width="0.6"/>
        <!-- Espiral Central da Rosa -->
        <path d="M -6 -1 C -6 -5, 2 -6, 5 -2 C 7 2, 2 5, -2 4 C -5 3, -4 0, -1 -1 C 1 -2, 3 0, 1 1" fill="none" stroke="#fef3c7" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    
      <g transform="translate(60, 56) scale(1.25)">
        <!-- Pétalas Externas Onduladas -->
        <path d="M -14 2 C -17 -8, -6 -16, 0 -12 C 6 -16, 17 -8, 14 2 C 16 10, 6 15, 0 13 C -6 15, -16 10, -14 2 Z" fill="url(#roseCrimson)"/>
        <!-- Camada Intermediária de Pétalas -->
        <path d="M -10 -1 C -11 -8, 2 -11, 7 -6 C 12 -1, 7 8, -1 8 C -8 8, -10 3, -10 -1 Z" fill="url(#roseCrimson)" stroke="#fff1f2" stroke-width="0.6"/>
        <!-- Espiral Central da Rosa -->
        <path d="M -6 -1 C -6 -5, 2 -6, 5 -2 C 7 2, 2 5, -2 4 C -5 3, -4 0, -1 -1 C 1 -2, 3 0, 1 1" fill="none" stroke="#fff1f2" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    
      <g transform="translate(60, 80) scale(1.05)">
        <!-- Pétalas Externas Onduladas -->
        <path d="M -14 2 C -17 -8, -6 -16, 0 -12 C 6 -16, 17 -8, 14 2 C 16 10, 6 15, 0 13 C -6 15, -16 10, -14 2 Z" fill="url(#roseBlush)"/>
        <!-- Camada Intermediária de Pétalas -->
        <path d="M -10 -1 C -11 -8, 2 -11, 7 -6 C 12 -1, 7 8, -1 8 C -8 8, -10 3, -10 -1 Z" fill="url(#roseBlush)" stroke="#fdf2f8" stroke-width="0.6"/>
        <!-- Espiral Central da Rosa -->
        <path d="M -6 -1 C -6 -5, 2 -6, 5 -2 C 7 2, 2 5, -2 4 C -5 3, -4 0, -1 -1 C 1 -2, 3 0, 1 1" fill="none" stroke="#fdf2f8" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    

    <!-- Vaso Taça Grego Clássico / Urna Pedestal em Ouro Polido -->
    <!-- Alças Laterais Clássicas -->
    <path d="M 34 96 C 18 96, 20 122, 42 126" fill="none" stroke="url(#pedestalUrnGold)" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M 86 96 C 102 96, 100 122, 78 126" fill="none" stroke="url(#pedestalUrnGold)" stroke-width="3.2" stroke-linecap="round"/>

    <!-- Base Pedestal Quadrada/Redonda Escalonada -->
    <rect x="38" y="164" width="44" height="6" rx="1.5" fill="url(#pedestalUrnGold)" stroke="#713f12" stroke-width="0.7"/>
    <ellipse cx="60" cy="162" rx="20" ry="5" fill="url(#pedestalUrnGold)" stroke="#713f12" stroke-width="0.7"/>
    <!-- Haste Torneada -->
    <path d="M 53 132 L 48 161 L 72 161 L 67 132 Z" fill="url(#pedestalUrnGold)" stroke="#713f12" stroke-width="0.7"/>
    <ellipse cx="60" cy="144" rx="9" ry="3" fill="url(#pedestalUrnGold)" stroke="#713f12" stroke-width="0.6"/>
    <!-- Bojo Canelado da Taça -->
    <path d="M 32 90 C 32 122, 46 134, 60 134 C 74 134, 88 122, 88 90 Z" fill="url(#pedestalUrnGold)" stroke="#713f12" stroke-width="0.8"/>
    <!-- Gomos Canelados no Bojo -->
    <path d="M 42 92 Q 46 122 55 133" fill="none" stroke="#713f12" stroke-width="0.7" opacity="0.55"/>
    <path d="M 52 92 Q 55 122 58 133" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.65"/>
    <path d="M 68 92 Q 65 122 62 133" fill="none" stroke="#713f12" stroke-width="0.7" opacity="0.55"/>
    <path d="M 78 92 Q 74 122 65 133" fill="none" stroke="#713f12" stroke-width="0.7" opacity="0.55"/>
    <!-- Borda Superior da Taça -->
    <ellipse cx="60" cy="90" rx="30" ry="5.5" fill="url(#pedestalUrnGold)" stroke="#713f12" stroke-width="0.8"/>
  </g>
</svg>`;
