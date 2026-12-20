import { generateOrganicBeanTableSVG, generateSkirtTableSVG } from './svg-helpers';

export {

  SVG_BALLOON_ARCH_L,

  SVG_BALLOON_ARCH_DEMI,

  SVG_BALLOON_ARCH_CASCADE,

  SVG_BALLOON_CLUSTER_FLOOR,

  SVG_BALLOON_CLUSTER_TOTEM

} from '../balloon-generator';



export const SVG_PANEL_ROUND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380" width="300" height="380">
  <defs>
    <radialGradient id="roundFabricStudio" cx="42%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="88%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </radialGradient>
    <linearGradient id="goldFootDiscreet" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9a6f0a"/>
      <stop offset="45%" stop-color="#fef08a"/>
      <stop offset="70%" stop-color="#d4af37"/>
      <stop offset="100%" stop-color="#854d0e"/>
    </linearGradient>
    <filter id="panelRoundShadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.18"/>
    </filter>
  </defs>

  <!-- Pés Dourados Finos e Discretos (sem sombra na base) -->
  <rect x="95" y="275" width="2.5" height="93.5" rx="1.25" fill="url(#goldFootDiscreet)"/>
  <path d="M 88 368.5 L 96.25 367 L 104.5 368.5 L 103.5 370 L 89 370 Z" fill="url(#goldFootDiscreet)"/>

  <rect x="202.5" y="275" width="2.5" height="93.5" rx="1.25" fill="url(#goldFootDiscreet)"/>
  <path d="M 195.5 368.5 L 203.75 367 L 212 368.5 L 211 370 L 196.5 370 Z" fill="url(#goldFootDiscreet)"/>

  <!-- Estrutura Circular Sem Bordas (Cobertura Total) -->
  <circle cx="150" cy="150" r="142" fill="url(#roundFabricStudio)" stroke="none" filter="url(#panelRoundShadow)"/>
</svg>`;

export const SVG_PANEL_ARCH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 380" width="200" height="380">
  <defs>
    <linearGradient id="archFabricStudio" x1="15%" y1="10%" x2="85%" y2="95%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <filter id="archDropShadow" x="-18%" y="-10%" width="136%" height="125%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.18"/>
    </filter>
  </defs>

  <!-- Sem pés e sem sombra no piso -->

  <!-- Face Frontal do Arco Romano Sem Bordas / Sem Contornos (yBottom=368) -->
  <path d="M 18 368 L 18 100 A 82 82 0 0 1 182 100 L 182 368 Z" fill="url(#archFabricStudio)" stroke="none" filter="url(#archDropShadow)"/>
</svg>`;

export const SVG_PANEL_SLAT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 380" width="180" height="380">
  <defs>
    <linearGradient id="freijoSlat1" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#92400e"/>
      <stop offset="22%" stop-color="#d97706"/>
      <stop offset="55%" stop-color="#f59e0b"/>
      <stop offset="82%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="freijoSlat2" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="25%" stop-color="#b45309"/>
      <stop offset="60%" stop-color="#d97706"/>
      <stop offset="85%" stop-color="#92400e"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="slatSteelLeg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <filter id="slatShadow3D" x="-15%" y="-10%" width="130%" height="120%">
      <feDropShadow dx="2" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.28"/>
    </filter>
  </defs>

  <!-- Sombra no Piso -->
  <ellipse cx="90" cy="374" rx="76" ry="5" fill="#0f172a" opacity="0.26"/>

  <!-- Pés Metálicos Tubulares -->
  <rect x="34" y="342" width="7" height="30" fill="url(#slatSteelLeg)"/>
  <path d="M 16 372 L 37.5 367 L 59 372 L 56 375 L 37.5 371 L 19 375 Z" fill="url(#slatSteelLeg)"/>
  <rect x="139" y="342" width="7" height="30" fill="url(#slatSteelLeg)"/>
  <path d="M 121 372 L 142.5 367 L 164 372 L 161 375 L 142.5 371 L 124 375 Z" fill="url(#slatSteelLeg)"/>

  <!-- Quadro Traseiro Escuro e Travessas de Sustentação -->
  <g filter="url(#slatShadow3D)">
    <rect x="15" y="14" width="150" height="332" rx="3" fill="#1c0a00"/>
    <rect x="16" y="55" width="148" height="12" fill="#2e1102"/>
    <rect x="16" y="175" width="148" height="12" fill="#2e1102"/>
    <rect x="16" y="295" width="148" height="12" fill="#2e1102"/>

    <!-- 11 Ripas Verticais de Marcenaria Fina (Freijó Natural com Chanfro de Luz) -->
    
      <g>
        <rect x="17" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="18.2" y1="15" x2="18.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 20 60 Q 22.5 72 20.5 86" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="30.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="31.7" y1="15" x2="31.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 33.5 117 Q 36 129 34 143" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="44" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="45.2" y1="15" x2="45.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 47 174 Q 49.5 186 47.5 200" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="57.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="58.7" y1="15" x2="58.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 60.5 231 Q 63 243 61 257" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="71" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="72.2" y1="15" x2="72.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 74 288 Q 76.5 300 74.5 314" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="84.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="85.7" y1="15" x2="85.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 87.5 105 Q 90 117 88 131" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="98" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="99.2" y1="15" x2="99.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 101 162 Q 103.5 174 101.5 188" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="111.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="112.7" y1="15" x2="112.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 114.5 219 Q 117 231 115 245" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="125" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="126.2" y1="15" x2="126.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 128 276 Q 130.5 288 128.5 302" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="138.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="139.7" y1="15" x2="139.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 141.5 93 Q 144 105 142 119" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="152" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="153.2" y1="15" x2="153.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 155 150 Q 157.5 162 155.5 176" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>

    <!-- Moldura Superior e Inferior de Acabamento -->
    <rect x="14" y="12" width="152" height="5" rx="1.5" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.6"/>
    <rect x="14" y="343" width="152" height="5" rx="1.5" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.6"/>
  </g>
</svg>`;

export const SVG_PANEL_RECT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 380" width="200" height="380">
  <defs>
    <linearGradient id="rectFabricStudio" x1="15%" y1="10%" x2="85%" y2="95%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <filter id="rectDropShadow" x="-18%" y="-10%" width="136%" height="125%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.18"/>
    </filter>
  </defs>

  <!-- Sem pés e sem sombra no piso -->

  <!-- Face Frontal do Painel Retangular Sem Bordas (x=18, y=18, w=164, h=350, yBottom=368) -->
  <rect x="18" y="18" width="164" height="350" rx="4" fill="url(#rectFabricStudio)" stroke="none" filter="url(#rectDropShadow)"/>
</svg>`;

export const SVG_PANEL_HORIZONTAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260">
  <defs>
    <linearGradient id="horizPanelFabricStudio" x1="15%" y1="10%" x2="85%" y2="95%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <filter id="horizPanelDropShadow" x="-10%" y="-10%" width="120%" height="126%">
      <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.16"/>
    </filter>
  </defs>

  <!-- Sem pés e sem sombra no piso -->

  <!-- Face Frontal do Painel Horizontal 2m Sem Bordas (x=16, y=10, w=368, h=234) -->
  <rect x="16" y="10" width="368" height="234" rx="4" fill="url(#horizPanelFabricStudio)" stroke="none" filter="url(#horizPanelDropShadow)"/>
</svg>`;

export const SVG_PANEL_SLAT_100x220 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 380" width="180" height="380">
  <defs>
    <linearGradient id="freijoSlat1" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#92400e"/>
      <stop offset="22%" stop-color="#d97706"/>
      <stop offset="55%" stop-color="#f59e0b"/>
      <stop offset="82%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="freijoSlat2" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="25%" stop-color="#b45309"/>
      <stop offset="60%" stop-color="#d97706"/>
      <stop offset="85%" stop-color="#92400e"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="slatSteelLeg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <filter id="slatShadow3D" x="-15%" y="-10%" width="130%" height="120%">
      <feDropShadow dx="2" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.28"/>
    </filter>
  </defs>

  <!-- Sombra no Piso -->
  <ellipse cx="90" cy="374" rx="76" ry="5" fill="#0f172a" opacity="0.26"/>

  <!-- Pés Metálicos Tubulares -->
  <rect x="34" y="342" width="7" height="30" fill="url(#slatSteelLeg)"/>
  <path d="M 16 372 L 37.5 367 L 59 372 L 56 375 L 37.5 371 L 19 375 Z" fill="url(#slatSteelLeg)"/>
  <rect x="139" y="342" width="7" height="30" fill="url(#slatSteelLeg)"/>
  <path d="M 121 372 L 142.5 367 L 164 372 L 161 375 L 142.5 371 L 124 375 Z" fill="url(#slatSteelLeg)"/>

  <!-- Quadro Traseiro Escuro e Travessas de Sustentação -->
  <g filter="url(#slatShadow3D)">
    <rect x="15" y="14" width="150" height="332" rx="3" fill="#1c0a00"/>
    <rect x="16" y="55" width="148" height="12" fill="#2e1102"/>
    <rect x="16" y="175" width="148" height="12" fill="#2e1102"/>
    <rect x="16" y="295" width="148" height="12" fill="#2e1102"/>

    <!-- 11 Ripas Verticais de Marcenaria Fina (Freijó Natural com Chanfro de Luz) -->
    
      <g>
        <rect x="17" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="18.2" y1="15" x2="18.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 20 60 Q 22.5 72 20.5 86" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="30.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="31.7" y1="15" x2="31.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 33.5 117 Q 36 129 34 143" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="44" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="45.2" y1="15" x2="45.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 47 174 Q 49.5 186 47.5 200" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="57.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="58.7" y1="15" x2="58.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 60.5 231 Q 63 243 61 257" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="71" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="72.2" y1="15" x2="72.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 74 288 Q 76.5 300 74.5 314" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="84.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="85.7" y1="15" x2="85.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 87.5 105 Q 90 117 88 131" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="98" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="99.2" y1="15" x2="99.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 101 162 Q 103.5 174 101.5 188" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="111.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="112.7" y1="15" x2="112.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 114.5 219 Q 117 231 115 245" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="125" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="126.2" y1="15" x2="126.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 128 276 Q 130.5 288 128.5 302" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="138.5" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat2)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="139.7" y1="15" x2="139.7" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 141.5 93 Q 144 105 142 119" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>
      <g>
        <rect x="152" y="14" width="10.5" height="332" rx="1.2" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.5"/>
        <line x1="153.2" y1="15" x2="153.2" y2="345" stroke="#fef3c7" stroke-width="0.7" opacity="0.55"/>
        <path d="M 155 150 Q 157.5 162 155.5 176" fill="none" stroke="#78350f" stroke-width="0.6" opacity="0.45"/>
      </g>

    <!-- Moldura Superior e Inferior de Acabamento -->
    <rect x="14" y="12" width="152" height="5" rx="1.5" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.6"/>
    <rect x="14" y="343" width="152" height="5" rx="1.5" fill="url(#freijoSlat1)" stroke="#451a03" stroke-width="0.6"/>
  </g>
</svg>`;

export const SVG_PANEL_HALF_MOON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 380" width="200" height="380">
  <defs>
    <linearGradient id="halfMoonFabric" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <filter id="hmShadow" x="-18%" y="-10%" width="136%" height="125%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.18"/>
    </filter>
  </defs>

  <!-- Sem pés e sem sombra no piso -->

  <!-- Face Principal Assimétrica Meia-lua Sem Bordas (yBottom=368, w=164, h=350) -->
  <path d="M 18 368 L 18 130 C 18 35, 95 18, 182 22 L 182 368 Z" fill="url(#halfMoonFabric)" stroke="none" filter="url(#hmShadow)"/>
</svg>`;

export const SVG_SHIMMER_WALL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <defs>
    <linearGradient id="seqGoldA" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="22%" stop-color="#fef08a"/>
      <stop offset="55%" stop-color="#eab308"/>
      <stop offset="85%" stop-color="#a16207"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="seqGoldB" x1="100%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fef9c3"/>
      <stop offset="30%" stop-color="#facc15"/>
      <stop offset="70%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
    <linearGradient id="seqGoldC" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ca8a04"/>
      <stop offset="45%" stop-color="#fde047"/>
      <stop offset="75%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#a16207"/>
    </linearGradient>
    <filter id="shimmerDrop" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#020617" flood-opacity="0.35"/>
    </filter>
  </defs>

  <!-- Grade Traseira Acrílica Dourada Escura -->
  <rect x="6" y="6" width="148" height="148" rx="4" fill="#451a03" stroke="#ca8a04" stroke-width="1.5" filter="url(#shimmerDrop)"/>

  <!-- Malha Densa 8x8 de Lantejoulas Quadradas Espelhadas (64 Paetês Móveis) -->
  <g transform="rotate(-1.8 17 17)">
        <rect x="9.0" y="9.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="9.0,9.0 25.4,9.0 17.2,17.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="17.2" cy="11.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 34.8 17)">
        <rect x="26.8" y="9.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="26.8,9.0 43.2,9.0 35.0,17.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="35.0" cy="11.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 52.6 17)">
        <rect x="44.6" y="9.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="44.6,9.0 61.0,9.0 52.8,17.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="52.8" cy="11.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 70.4 17)">
        <rect x="62.4" y="9.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="62.4,9.0 78.8,9.0 70.6,17.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="70.6" cy="11.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 88.2 17)">
        <rect x="80.2" y="9.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="80.2,9.0 96.6,9.0 88.4,17.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="88.4" cy="11.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 106 17)">
        <rect x="98.0" y="9.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="98.0,9.0 114.4,9.0 106.2,17.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="106.2" cy="11.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 123.80000000000001 17)">
        <rect x="115.8" y="9.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="115.8,9.0 132.2,9.0 124.0,17.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="124.0" cy="11.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 141.60000000000002 17)">
        <rect x="133.6" y="9.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="133.6,9.0 150.0,9.0 141.8,17.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="141.8" cy="11.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 17 34.8)">
        <rect x="9.0" y="26.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="9.0,26.8 25.4,26.8 17.2,35.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="17.2" cy="29.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 34.8 34.8)">
        <rect x="26.8" y="26.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="26.8,26.8 43.2,26.8 35.0,35.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="35.0" cy="29.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 52.6 34.8)">
        <rect x="44.6" y="26.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="44.6,26.8 61.0,26.8 52.8,35.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="52.8" cy="29.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 70.4 34.8)">
        <rect x="62.4" y="26.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="62.4,26.8 78.8,26.8 70.6,35.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="70.6" cy="29.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 88.2 34.8)">
        <rect x="80.2" y="26.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="80.2,26.8 96.6,26.8 88.4,35.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="88.4" cy="29.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 106 34.8)">
        <rect x="98.0" y="26.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="98.0,26.8 114.4,26.8 106.2,35.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="106.2" cy="29.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 123.80000000000001 34.8)">
        <rect x="115.8" y="26.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="115.8,26.8 132.2,26.8 124.0,35.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="124.0" cy="29.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 141.60000000000002 34.8)">
        <rect x="133.6" y="26.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="133.6,26.8 150.0,26.8 141.8,35.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="141.8" cy="29.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 17 52.6)">
        <rect x="9.0" y="44.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="9.0,44.6 25.4,44.6 17.2,52.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="17.2" cy="46.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 34.8 52.6)">
        <rect x="26.8" y="44.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="26.8,44.6 43.2,44.6 35.0,52.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="35.0" cy="46.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 52.6 52.6)">
        <rect x="44.6" y="44.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="44.6,44.6 61.0,44.6 52.8,52.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="52.8" cy="46.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 70.4 52.6)">
        <rect x="62.4" y="44.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="62.4,44.6 78.8,44.6 70.6,52.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="70.6" cy="46.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 88.2 52.6)">
        <rect x="80.2" y="44.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="80.2,44.6 96.6,44.6 88.4,52.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="88.4" cy="46.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 106 52.6)">
        <rect x="98.0" y="44.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="98.0,44.6 114.4,44.6 106.2,52.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="106.2" cy="46.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 123.80000000000001 52.6)">
        <rect x="115.8" y="44.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="115.8,44.6 132.2,44.6 124.0,52.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="124.0" cy="46.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 141.60000000000002 52.6)">
        <rect x="133.6" y="44.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="133.6,44.6 150.0,44.6 141.8,52.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="141.8" cy="46.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 17 70.4)">
        <rect x="9.0" y="62.4" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="9.0,62.4 25.4,62.4 17.2,70.6" fill="#ffffff" opacity="0.22"/>
        <circle cx="17.2" cy="64.6" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 34.8 70.4)">
        <rect x="26.8" y="62.4" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="26.8,62.4 43.2,62.4 35.0,70.6" fill="#ffffff" opacity="0.22"/>
        <circle cx="35.0" cy="64.6" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 52.6 70.4)">
        <rect x="44.6" y="62.4" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="44.6,62.4 61.0,62.4 52.8,70.6" fill="#ffffff" opacity="0.22"/>
        <circle cx="52.8" cy="64.6" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 70.4 70.4)">
        <rect x="62.4" y="62.4" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="62.4,62.4 78.8,62.4 70.6,70.6" fill="#ffffff" opacity="0.22"/>
        <circle cx="70.6" cy="64.6" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 88.2 70.4)">
        <rect x="80.2" y="62.4" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="80.2,62.4 96.6,62.4 88.4,70.6" fill="#ffffff" opacity="0.22"/>
        <circle cx="88.4" cy="64.6" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 106 70.4)">
        <rect x="98.0" y="62.4" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="98.0,62.4 114.4,62.4 106.2,70.6" fill="#ffffff" opacity="0.22"/>
        <circle cx="106.2" cy="64.6" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 123.80000000000001 70.4)">
        <rect x="115.8" y="62.4" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="115.8,62.4 132.2,62.4 124.0,70.6" fill="#ffffff" opacity="0.22"/>
        <circle cx="124.0" cy="64.6" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 141.60000000000002 70.4)">
        <rect x="133.6" y="62.4" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="133.6,62.4 150.0,62.4 141.8,70.6" fill="#ffffff" opacity="0.22"/>
        <circle cx="141.8" cy="64.6" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 17 88.2)">
        <rect x="9.0" y="80.2" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="9.0,80.2 25.4,80.2 17.2,88.4" fill="#ffffff" opacity="0.22"/>
        <circle cx="17.2" cy="82.4" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 34.8 88.2)">
        <rect x="26.8" y="80.2" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="26.8,80.2 43.2,80.2 35.0,88.4" fill="#ffffff" opacity="0.22"/>
        <circle cx="35.0" cy="82.4" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 52.6 88.2)">
        <rect x="44.6" y="80.2" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="44.6,80.2 61.0,80.2 52.8,88.4" fill="#ffffff" opacity="0.22"/>
        <circle cx="52.8" cy="82.4" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 70.4 88.2)">
        <rect x="62.4" y="80.2" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="62.4,80.2 78.8,80.2 70.6,88.4" fill="#ffffff" opacity="0.22"/>
        <circle cx="70.6" cy="82.4" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 88.2 88.2)">
        <rect x="80.2" y="80.2" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="80.2,80.2 96.6,80.2 88.4,88.4" fill="#ffffff" opacity="0.22"/>
        <circle cx="88.4" cy="82.4" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 106 88.2)">
        <rect x="98.0" y="80.2" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="98.0,80.2 114.4,80.2 106.2,88.4" fill="#ffffff" opacity="0.22"/>
        <circle cx="106.2" cy="82.4" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 123.80000000000001 88.2)">
        <rect x="115.8" y="80.2" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="115.8,80.2 132.2,80.2 124.0,88.4" fill="#ffffff" opacity="0.22"/>
        <circle cx="124.0" cy="82.4" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 141.60000000000002 88.2)">
        <rect x="133.6" y="80.2" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="133.6,80.2 150.0,80.2 141.8,88.4" fill="#ffffff" opacity="0.22"/>
        <circle cx="141.8" cy="82.4" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 17 106)">
        <rect x="9.0" y="98.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="9.0,98.0 25.4,98.0 17.2,106.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="17.2" cy="100.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 34.8 106)">
        <rect x="26.8" y="98.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="26.8,98.0 43.2,98.0 35.0,106.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="35.0" cy="100.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 52.6 106)">
        <rect x="44.6" y="98.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="44.6,98.0 61.0,98.0 52.8,106.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="52.8" cy="100.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 70.4 106)">
        <rect x="62.4" y="98.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="62.4,98.0 78.8,98.0 70.6,106.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="70.6" cy="100.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 88.2 106)">
        <rect x="80.2" y="98.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="80.2,98.0 96.6,98.0 88.4,106.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="88.4" cy="100.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 106 106)">
        <rect x="98.0" y="98.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="98.0,98.0 114.4,98.0 106.2,106.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="106.2" cy="100.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 123.80000000000001 106)">
        <rect x="115.8" y="98.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="115.8,98.0 132.2,98.0 124.0,106.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="124.0" cy="100.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 141.60000000000002 106)">
        <rect x="133.6" y="98.0" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="133.6,98.0 150.0,98.0 141.8,106.2" fill="#ffffff" opacity="0.22"/>
        <circle cx="141.8" cy="100.2" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 17 123.80000000000001)">
        <rect x="9.0" y="115.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="9.0,115.8 25.4,115.8 17.2,124.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="17.2" cy="118.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 34.8 123.80000000000001)">
        <rect x="26.8" y="115.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="26.8,115.8 43.2,115.8 35.0,124.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="35.0" cy="118.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 52.6 123.80000000000001)">
        <rect x="44.6" y="115.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="44.6,115.8 61.0,115.8 52.8,124.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="52.8" cy="118.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 70.4 123.80000000000001)">
        <rect x="62.4" y="115.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="62.4,115.8 78.8,115.8 70.6,124.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="70.6" cy="118.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 88.2 123.80000000000001)">
        <rect x="80.2" y="115.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="80.2,115.8 96.6,115.8 88.4,124.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="88.4" cy="118.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 106 123.80000000000001)">
        <rect x="98.0" y="115.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="98.0,115.8 114.4,115.8 106.2,124.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="106.2" cy="118.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 123.80000000000001 123.80000000000001)">
        <rect x="115.8" y="115.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="115.8,115.8 132.2,115.8 124.0,124.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="124.0" cy="118.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 141.60000000000002 123.80000000000001)">
        <rect x="133.6" y="115.8" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="133.6,115.8 150.0,115.8 141.8,124.0" fill="#ffffff" opacity="0.22"/>
        <circle cx="141.8" cy="118.0" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 17 141.60000000000002)">
        <rect x="9.0" y="133.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="9.0,133.6 25.4,133.6 17.2,141.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="17.2" cy="135.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 34.8 141.60000000000002)">
        <rect x="26.8" y="133.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="26.8,133.6 43.2,133.6 35.0,141.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="35.0" cy="135.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 52.6 141.60000000000002)">
        <rect x="44.6" y="133.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="44.6,133.6 61.0,133.6 52.8,141.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="52.8" cy="135.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 70.4 141.60000000000002)">
        <rect x="62.4" y="133.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="62.4,133.6 78.8,133.6 70.6,141.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="70.6" cy="135.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 88.2 141.60000000000002)">
        <rect x="80.2" y="133.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="80.2,133.6 96.6,133.6 88.4,141.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="88.4" cy="135.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(0 106 141.60000000000002)">
        <rect x="98.0" y="133.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldA)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="98.0,133.6 114.4,133.6 106.2,141.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="106.2" cy="135.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(-1.8 123.80000000000001 141.60000000000002)">
        <rect x="115.8" y="133.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldB)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="115.8,133.6 132.2,133.6 124.0,141.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="124.0" cy="135.8" r="0.9" fill="#451a03"/>
      </g><g transform="rotate(1.8 141.60000000000002 141.60000000000002)">
        <rect x="133.6" y="133.6" width="16.4" height="16.4" rx="2" fill="url(#seqGoldC)" stroke="#78350f" stroke-width="0.4"/>
        <polygon points="133.6,133.6 150.0,133.6 141.8,141.8" fill="#ffffff" opacity="0.22"/>
        <circle cx="141.8" cy="135.8" r="0.9" fill="#451a03"/>
      </g>

  <!-- Brilhos Especulares Starburst de Joalheria -->
  <g fill="#ffffff">
    <polygon points="36,20 37.5,25 42.5,26.5 37.5,28 36,33 34.5,28 29.5,26.5 34.5,25"/>
    <polygon points="116,44 117.5,50 123.5,51.5 117.5,53 116,59 114.5,53 108.5,51.5 114.5,50"/>
    <polygon points="62,98 63.5,103 68.5,104.5 63.5,106 62,111 60.5,106 55.5,104.5 60.5,103"/>
    <polygon points="124,122 125.2,126 129.2,127.2 125.2,128.4 124,132.4 122.8,128.4 118.8,127.2 122.8,126"/>
  </g>
</svg>`;

export const SVG_CYLINDER_G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 220" width="160" height="220">
  <defs>
    <!-- Acabamento Fosco Cilíndrico Suave (Sem Brilho Especular) -->
    <linearGradient id="cylBody_G" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="28%" stop-color="#f1f5f9"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="85%" stop-color="#e8edf3"/>
      <stop offset="100%" stop-color="#dbe2ea"/>
    </linearGradient>
    <linearGradient id="cylTop_G" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#eef2f6"/>
    </linearGradient>
    <filter id="cylShadow_G" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
    <filter id="cylFloorBlur_G" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="4"/>
    </filter>
  </defs>

  <!-- Sombra Bastante Sutil no Piso -->
  <ellipse cx="80" cy="199" rx="66" ry="11" fill="#0f172a" opacity="0.06" filter="url(#cylFloorBlur_G)"/>

  <!-- Corpo Cilíndrico Tangente C1 (xLeft=14.5, xRight=145.5, yTop=35, yBottom=195, rx=65.5, ry=12.5) -->
  <path d="M 14.5 35 L 14.5 195 A 65.5 12.5 0 0 0 145.5 195 L 145.5 35 Z" fill="url(#cylBody_G)" stroke="none" filter="url(#cylShadow_G)"/>

  <!-- Sombra Discreta Sob o Tampo -->
  <path d="M 14.5 36.5 A 65.5 12.5 0 0 0 145.5 36.5 L 145.5 39.5 A 65.5 12.5 0 0 1 14.5 39.5 Z" fill="#64748b" opacity="0.08"/>

  <!-- Tampo Superior Elíptico Fosco -->
  <ellipse cx="80" cy="35" rx="65.5" ry="12.5" fill="url(#cylTop_G)" stroke="#cbd5e1" stroke-width="0.7"/>
</svg>`;

export const SVG_CYLINDER_M = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 220" width="160" height="220">
  <defs>
    <!-- Acabamento Fosco Cilíndrico Suave (Sem Brilho Especular) -->
    <linearGradient id="cylBody_M" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="28%" stop-color="#f1f5f9"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="85%" stop-color="#e8edf3"/>
      <stop offset="100%" stop-color="#dbe2ea"/>
    </linearGradient>
    <linearGradient id="cylTop_M" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#eef2f6"/>
    </linearGradient>
    <filter id="cylShadow_M" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
    <filter id="cylFloorBlur_M" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="4"/>
    </filter>
  </defs>

  <!-- Sombra Bastante Sutil no Piso -->
  <ellipse cx="80" cy="199" rx="66" ry="11" fill="#0f172a" opacity="0.06" filter="url(#cylFloorBlur_M)"/>

  <!-- Corpo Cilíndrico Tangente C1 (xLeft=14.5, xRight=145.5, yTop=35, yBottom=195, rx=65.5, ry=12.5) -->
  <path d="M 14.5 35 L 14.5 195 A 65.5 12.5 0 0 0 145.5 195 L 145.5 35 Z" fill="url(#cylBody_M)" stroke="none" filter="url(#cylShadow_M)"/>

  <!-- Sombra Discreta Sob o Tampo -->
  <path d="M 14.5 36.5 A 65.5 12.5 0 0 0 145.5 36.5 L 145.5 39.5 A 65.5 12.5 0 0 1 14.5 39.5 Z" fill="#64748b" opacity="0.08"/>

  <!-- Tampo Superior Elíptico Fosco -->
  <ellipse cx="80" cy="35" rx="65.5" ry="12.5" fill="url(#cylTop_M)" stroke="#cbd5e1" stroke-width="0.7"/>
</svg>`;

export const SVG_CYLINDER_P = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 220" width="160" height="220">
  <defs>
    <!-- Acabamento Fosco Cilíndrico Suave (Sem Brilho Especular) -->
    <linearGradient id="cylBody_P" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="28%" stop-color="#f1f5f9"/>
      <stop offset="55%" stop-color="#f8fafc"/>
      <stop offset="85%" stop-color="#e8edf3"/>
      <stop offset="100%" stop-color="#dbe2ea"/>
    </linearGradient>
    <linearGradient id="cylTop_P" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#eef2f6"/>
    </linearGradient>
    <filter id="cylShadow_P" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
    <filter id="cylFloorBlur_P" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="4"/>
    </filter>
  </defs>

  <!-- Sombra Bastante Sutil no Piso -->
  <ellipse cx="80" cy="199" rx="66" ry="11" fill="#0f172a" opacity="0.06" filter="url(#cylFloorBlur_P)"/>

  <!-- Corpo Cilíndrico Tangente C1 (xLeft=14.5, xRight=145.5, yTop=35, yBottom=195, rx=65.5, ry=12.5) -->
  <path d="M 14.5 35 L 14.5 195 A 65.5 12.5 0 0 0 145.5 195 L 145.5 35 Z" fill="url(#cylBody_P)" stroke="none" filter="url(#cylShadow_P)"/>

  <!-- Sombra Discreta Sob o Tampo -->
  <path d="M 14.5 36.5 A 65.5 12.5 0 0 0 145.5 36.5 L 145.5 39.5 A 65.5 12.5 0 0 1 14.5 39.5 Z" fill="#64748b" opacity="0.08"/>

  <!-- Tampo Superior Elíptico Fosco -->
  <ellipse cx="80" cy="35" rx="65.5" ry="12.5" fill="url(#cylTop_P)" stroke="#cbd5e1" stroke-width="0.7"/>
</svg>`;

export const SVG_CYLINDER_FLUTED = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 220" width="160" height="220">
  <defs>
    <linearGradient id="fluteGroove" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#713f12"/>
      <stop offset="30%" stop-color="#eab308"/>
      <stop offset="55%" stop-color="#fef08a"/>
      <stop offset="80%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="fluteGlobalShade" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.25"/>
      <stop offset="25%" stop-color="#ffffff" stop-opacity="0.18"/>
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="85%" stop-color="#000000" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.15"/>
    </linearGradient>
    <radialGradient id="goldMirrorTop" cx="38%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="30%" stop-color="#fef08a"/>
      <stop offset="70%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#854d0e"/>
    </radialGradient>
    <clipPath id="cylFlutedClip">
      <path d="M 14.5 35 L 14.5 195 A 65.5 12.5 0 0 0 145.5 195 L 145.5 35 Z"/>
    </clipPath>
    <filter id="flutedShadow" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="6" stdDeviation="5.5" flood-color="#0f172a" flood-opacity="0.28"/>
    </filter>
  </defs>

  <!-- Sombra de Contato no Chão -->
  <ellipse cx="80" cy="199" rx="68" ry="13" fill="#0f172a" opacity="0.28"/>

  <!-- Corpo Canelado com 20 Gomos 3D Reais Recortados na Geometria Exata do Cilindro -->
  <g filter="url(#flutedShadow)">
    <g clip-path="url(#cylFlutedClip)">
      <rect x="14" y="34" width="132" height="175" fill="#78350f"/>
      <rect x="14.50" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="21.05" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="27.60" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="34.15" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="40.70" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="47.25" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="53.80" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="60.35" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="66.90" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="73.45" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="80.00" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="86.55" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="93.10" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="99.65" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="106.20" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="112.75" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="119.30" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="125.85" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="132.40" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/><rect x="138.95" y="34" width="6.55" height="175" fill="url(#fluteGroove)" stroke="#451a03" stroke-width="0.35"/>
      <!-- Sombreamento Cilíndrico Global Sobre os Gomos -->
      <rect x="14" y="34" width="132" height="175" fill="url(#fluteGlobalShade)"/>
    </g>

    <!-- Anel Metálico Dourado na Base -->
    <path d="M 14.5 191 L 14.5 195 A 65.5 12.5 0 0 0 145.5 195 L 145.5 191 A 65.5 12.5 0 0 1 14.5 191 Z" fill="url(#goldMirrorTop)" stroke="#713f12" stroke-width="0.8"/>

    <!-- Tampo Superior Espelhado Ouro Champagne -->
    <ellipse cx="80" cy="36.5" rx="65.5" ry="12.5" fill="#713f12"/>
    <ellipse cx="80" cy="35" rx="65.5" ry="12.5" fill="url(#goldMirrorTop)" stroke="#854d0e" stroke-width="1.2"/>
    <ellipse cx="80" cy="35" rx="63" ry="11" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.85"/>
  </g>
</svg>`;

export const SVG_CUBE_P = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 235" width="160" height="235">
  <defs>
    <linearGradient id="cubeTop_P" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <linearGradient id="cubeLeft_P" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="cubeRight_P" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="55%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <filter id="cubeShadow_P" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="7" stdDeviation="5.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Sombra Isométrica no Piso -->
  <polygon points="80,229 149,207 80,192 11,207" fill="#0f172a" opacity="0.22"/>

  <g filter="url(#cubeShadow_P)" stroke-linejoin="round">
    <!-- Face Esquerda Iluminada -->
    <polygon points="15,38 80,58 80,225 15,205" fill="url(#cubeLeft_P)" stroke="#94a3b8" stroke-width="1"/>
    <!-- Face Direita Sombreada -->
    <polygon points="80,58 145,38 145,205 80,225" fill="url(#cubeRight_P)" stroke="#64748b" stroke-width="1"/>
    <!-- Tampo Superior com Encaixe de Marcenaria -->
    <polygon points="80,18 145,38 80,58 15,38" fill="url(#cubeTop_P)" stroke="#cbd5e1" stroke-width="1.2"/>

    <!-- Chanfros de Brilho Especular nas Quinas (Bevel 3D) -->
    <polyline points="15,38 80,58 145,38" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.95"/>
    <line x1="80" y1="58" x2="80" y2="224" stroke="#ffffff" stroke-width="1.6" opacity="0.8"/>
  </g>
</svg>`;

export const SVG_CUBE_M = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 235" width="160" height="235">
  <defs>
    <linearGradient id="cubeTop_M" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <linearGradient id="cubeLeft_M" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="cubeRight_M" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="55%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <filter id="cubeShadow_M" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="7" stdDeviation="5.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Sombra Isométrica no Piso -->
  <polygon points="80,229 149,207 80,192 11,207" fill="#0f172a" opacity="0.22"/>

  <g filter="url(#cubeShadow_M)" stroke-linejoin="round">
    <!-- Face Esquerda Iluminada -->
    <polygon points="15,38 80,58 80,225 15,205" fill="url(#cubeLeft_M)" stroke="#94a3b8" stroke-width="1"/>
    <!-- Face Direita Sombreada -->
    <polygon points="80,58 145,38 145,205 80,225" fill="url(#cubeRight_M)" stroke="#64748b" stroke-width="1"/>
    <!-- Tampo Superior com Encaixe de Marcenaria -->
    <polygon points="80,18 145,38 80,58 15,38" fill="url(#cubeTop_M)" stroke="#cbd5e1" stroke-width="1.2"/>

    <!-- Chanfros de Brilho Especular nas Quinas (Bevel 3D) -->
    <polyline points="15,38 80,58 145,38" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.95"/>
    <line x1="80" y1="58" x2="80" y2="224" stroke="#ffffff" stroke-width="1.6" opacity="0.8"/>
  </g>
</svg>`;

export const SVG_CUBE_G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 235" width="160" height="235">
  <defs>
    <linearGradient id="cubeTop_G" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <linearGradient id="cubeLeft_G" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="cubeRight_G" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="55%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <filter id="cubeShadow_G" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="7" stdDeviation="5.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Sombra Isométrica no Piso -->
  <polygon points="80,229 149,207 80,192 11,207" fill="#0f172a" opacity="0.22"/>

  <g filter="url(#cubeShadow_G)" stroke-linejoin="round">
    <!-- Face Esquerda Iluminada -->
    <polygon points="15,38 80,58 80,225 15,205" fill="url(#cubeLeft_G)" stroke="#94a3b8" stroke-width="1"/>
    <!-- Face Direita Sombreada -->
    <polygon points="80,58 145,38 145,205 80,225" fill="url(#cubeRight_G)" stroke="#64748b" stroke-width="1"/>
    <!-- Tampo Superior com Encaixe de Marcenaria -->
    <polygon points="80,18 145,38 80,58 15,38" fill="url(#cubeTop_G)" stroke="#cbd5e1" stroke-width="1.2"/>

    <!-- Chanfros de Brilho Especular nas Quinas (Bevel 3D) -->
    <polyline points="15,38 80,58 145,38" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.95"/>
    <line x1="80" y1="58" x2="80" y2="224" stroke="#ffffff" stroke-width="1.6" opacity="0.8"/>
  </g>
</svg>`;

export const SVG_TABLE_EASEL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180" width="280" height="180">
  <defs>
    <linearGradient id="plankTopWood" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#b45309"/>
      <stop offset="25%" stop-color="#d97706"/>
      <stop offset="55%" stop-color="#f59e0b"/>
      <stop offset="85%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
    <linearGradient id="plankEdgeFront" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="30%" stop-color="#b45309"/>
      <stop offset="70%" stop-color="#92400e"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="trestleLegLight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#92400e"/>
      <stop offset="50%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <linearGradient id="trestleLegDark" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#451a03"/>
      <stop offset="50%" stop-color="#78350f"/>
      <stop offset="100%" stop-color="#3b1502"/>
    </linearGradient>
    <filter id="easelTableDrop" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="5" stdDeviation="4.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Sem sombra no piso -->

  <!-- CAVALETE ESQUERDO 3D -->
  <g filter="url(#easelTableDrop)">
    <!-- Pernas Traseiras do Cavalete Esquerdo (Mais Escuras por Profundidade) -->
    <polygon points="48,40 56,40 36,162 28,162" fill="url(#trestleLegDark)"/>
    <polygon points="52,40 60,40 82,162 74,162" fill="url(#trestleLegDark)"/>
    <rect x="33" y="124" width="44" height="6" rx="1" fill="#451a03"/>
    <!-- Prateleira Gradeada Inferior do Cavalete Esquerdo -->
    <polygon points="24,132 34,125 78,125 70,132" fill="#92400e" stroke="#451a03" stroke-width="0.6"/>
    <!-- Pernas Frontais do Cavalete Esquerdo -->
    <polygon points="40,42 49,42 26,168 17,168" fill="url(#trestleLegLight)" stroke="#78350f" stroke-width="0.6"/>
    <polygon points="44,42 53,42 76,168 67,168" fill="url(#trestleLegLight)" stroke="#78350f" stroke-width="0.6"/>
    <!-- Travessa Frontal e Ferragem -->
    <rect x="24" y="130" width="46" height="7" rx="1" fill="url(#trestleLegLight)" stroke="#78350f" stroke-width="0.6"/>
    <rect x="31" y="84" width="32" height="6" rx="1" fill="url(#trestleLegLight)" stroke="#78350f" stroke-width="0.6"/>
    <circle cx="46.5" cy="48" r="2.2" fill="#fef08a" stroke="#78350f" stroke-width="0.5"/>
  </g>

  <!-- CAVALETE DIREITO 3D -->
  <g filter="url(#easelTableDrop)">
    <!-- Pernas Traseiras -->
    <polygon points="220,40 228,40 206,162 198,162" fill="url(#trestleLegDark)"/>
    <polygon points="224,40 232,40 252,162 244,162" fill="url(#trestleLegDark)"/>
    <rect x="203" y="124" width="44" height="6" rx="1" fill="#451a03"/>
    <polygon points="210,132 202,125 246,125 256,132" fill="#92400e" stroke="#451a03" stroke-width="0.6"/>
    <!-- Pernas Frontais -->
    <polygon points="227,42 236,42 213,168 204,168" fill="url(#trestleLegLight)" stroke="#78350f" stroke-width="0.6"/>
    <polygon points="231,42 240,42 263,168 254,168" fill="url(#trestleLegLight)" stroke="#78350f" stroke-width="0.6"/>
    <!-- Travessa Frontal -->
    <rect x="210" y="130" width="46" height="7" rx="1" fill="url(#trestleLegLight)" stroke="#78350f" stroke-width="0.6"/>
    <rect x="217" y="84" width="32" height="6" rx="1" fill="url(#trestleLegLight)" stroke="#78350f" stroke-width="0.6"/>
    <circle cx="233.5" cy="48" r="2.2" fill="#fef08a" stroke="#78350f" stroke-width="0.5"/>
  </g>

  <!-- TAMPO PRANCHÃO MACIÇO EM PERSPECTIVA 3D -->
  <g filter="url(#easelTableDrop)">
    <!-- Sombra Projetada do Tampo nos Cavaletes -->
    <rect x="16" y="42" width="248" height="5" fill="#1c0a00" opacity="0.45"/>
    <!-- Face Superior em Perspectiva -->
    <polygon points="22,22 258,22 272,34 8,34" fill="url(#plankTopWood)" stroke="#78350f" stroke-width="0.8"/>
    <!-- Borda Frontal Espessa de Madeira Maciça -->
    <rect x="8" y="34" width="264" height="10" rx="1.5" fill="url(#plankEdgeFront)" stroke="#451a03" stroke-width="0.8"/>
    <!-- Linha de Brilho de Quina do Tampo -->
    <line x1="9" y1="34.5" x2="271" y2="34.5" stroke="#fef3c7" stroke-width="1.2" opacity="0.8"/>
  </g>
</svg>`;

export const SVG_DRESSER_BOMBE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180" width="200" height="180">
  <defs>
    <linearGradient id="bombeBodyLaca" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#cbd5e1"/>
      <stop offset="15%" stop-color="#f8fafc"/>
      <stop offset="45%" stop-color="#ffffff"/>
      <stop offset="80%" stop-color="#f1f5f9"/>
      <stop offset="94%" stop-color="#cbd5e1"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <linearGradient id="bombeGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#854d0e"/>
      <stop offset="45%" stop-color="#fef08a"/>
      <stop offset="75%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
    <filter id="bombeDropShadow" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.24"/>
    </filter>
  </defs>

  <!-- Sem sombra no piso -->

  <g filter="url(#bombeDropShadow)">
    <!-- Pés Traseiros Cabriolé -->
    <path d="M 44 136 Q 40 154 38 164 L 45 164 Q 48 152 52 136 Z" fill="#94a3b8"/>
    <path d="M 156 136 Q 160 154 162 164 L 155 164 Q 152 152 148 136 Z" fill="#94a3b8"/>

    <!-- Corpo Bombê Sinuoso (Curva S Clássica Luis XV com Saia Recortada) -->
    <path d="M 28 28
             C 14 55, 8 88, 22 118
             C 27 128, 26 146, 22 166
             C 22 170, 29 171, 32 166
             C 36 150, 42 138, 56 138
             C 74 138, 86 146, 100 148
             C 114 146, 126 138, 144 138
             C 158 138, 164 150, 168 166
             C 171 171, 178 170, 178 166
             C 174 146, 173 128, 178 118
             C 192 88, 186 55, 172 28 Z"
          fill="url(#bombeBodyLaca)" stroke="none"/>

    <!-- Frisos Dourados Laterais e Saia Provençal -->
    <path d="M 31 30 C 19 56, 14 88, 27 118 C 31 128, 29 148, 26 165" fill="none" stroke="url(#bombeGoldTrim)" stroke-width="1.6"/>
    <path d="M 169 30 C 181 56, 186 88, 173 118 C 169 128, 171 148, 174 165" fill="none" stroke="url(#bombeGoldTrim)" stroke-width="1.6"/>
    <!-- Brasão/Florão Dourado Entalhado na Saia Central -->
    <path d="M 90 141 Q 100 135 110 141 Q 105 149 100 150 Q 95 149 90 141 Z" fill="url(#bombeGoldTrim)"/>

    <!-- 3 Gavetas Abauladas com Moldura Provençal e Puxadores Arabesco -->
    <!-- Gaveta 1 (Superior) -->
    <rect x="34" y="38" width="132" height="26" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
    <rect x="37" y="41" width="126" height="20" rx="2.5" fill="none" stroke="url(#bombeGoldTrim)" stroke-width="0.9"/>
    <!-- Gaveta 2 (Central - Mais Larga na Barriga da Bombê) -->
    <rect x="30" y="70" width="140" height="28" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
    <rect x="33" y="73" width="134" height="22" rx="2.5" fill="none" stroke="url(#bombeGoldTrim)" stroke-width="0.9"/>
    <!-- Gaveta 3 (Inferior) -->
    <rect x="34" y="104" width="132" height="26" rx="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
    <rect x="37" y="107" width="126" height="20" rx="2.5" fill="none" stroke="url(#bombeGoldTrim)" stroke-width="0.9"/>

    <!-- 6 Puxadores Coloniais Ouro Velho em Arabesco -->
    
        <g transform="translate(62, 51)">
          <path d="M -9 0 Q -4 -4 0 -2 Q 4 -4 9 0 Q 4 4 0 2 Q -4 4 -9 0 Z" fill="url(#bombeGoldTrim)" stroke="#713f12" stroke-width="0.5"/>
          <path d="M -5 1 C -5 6, 5 6, 5 1" fill="none" stroke="#854d0e" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="1.8" fill="#fef08a"/>
        </g>
      
        <g transform="translate(138, 51)">
          <path d="M -9 0 Q -4 -4 0 -2 Q 4 -4 9 0 Q 4 4 0 2 Q -4 4 -9 0 Z" fill="url(#bombeGoldTrim)" stroke="#713f12" stroke-width="0.5"/>
          <path d="M -5 1 C -5 6, 5 6, 5 1" fill="none" stroke="#854d0e" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="1.8" fill="#fef08a"/>
        </g>
      
        <g transform="translate(62, 84)">
          <path d="M -9 0 Q -4 -4 0 -2 Q 4 -4 9 0 Q 4 4 0 2 Q -4 4 -9 0 Z" fill="url(#bombeGoldTrim)" stroke="#713f12" stroke-width="0.5"/>
          <path d="M -5 1 C -5 6, 5 6, 5 1" fill="none" stroke="#854d0e" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="1.8" fill="#fef08a"/>
        </g>
      
        <g transform="translate(138, 84)">
          <path d="M -9 0 Q -4 -4 0 -2 Q 4 -4 9 0 Q 4 4 0 2 Q -4 4 -9 0 Z" fill="url(#bombeGoldTrim)" stroke="#713f12" stroke-width="0.5"/>
          <path d="M -5 1 C -5 6, 5 6, 5 1" fill="none" stroke="#854d0e" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="1.8" fill="#fef08a"/>
        </g>
      
        <g transform="translate(62, 117)">
          <path d="M -9 0 Q -4 -4 0 -2 Q 4 -4 9 0 Q 4 4 0 2 Q -4 4 -9 0 Z" fill="url(#bombeGoldTrim)" stroke="#713f12" stroke-width="0.5"/>
          <path d="M -5 1 C -5 6, 5 6, 5 1" fill="none" stroke="#854d0e" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="1.8" fill="#fef08a"/>
        </g>
      
        <g transform="translate(138, 117)">
          <path d="M -9 0 Q -4 -4 0 -2 Q 4 -4 9 0 Q 4 4 0 2 Q -4 4 -9 0 Z" fill="url(#bombeGoldTrim)" stroke="#713f12" stroke-width="0.5"/>
          <path d="M -5 1 C -5 6, 5 6, 5 1" fill="none" stroke="#854d0e" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="1.8" fill="#fef08a"/>
        </g>
      

    <!-- Tampo Superior Moldurado Duplo com Borda Dourada -->
    <polygon points="24,18 176,18 182,25 18,25" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
    <rect x="18" y="25" width="164" height="6" rx="2" fill="url(#bombeBodyLaca)" stroke="#94a3b8" stroke-width="1"/>
    <line x1="20" y1="28" x2="180" y2="28" stroke="url(#bombeGoldTrim)" stroke-width="1.2"/>
  </g>
</svg>`;

export const SVG_TABLE_ORGANIC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
  <defs>
    <linearGradient id="orgTopLaca" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#eef2f6"/>
    </linearGradient>
    <linearGradient id="orgEdgeWood" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#b45309"/>
      <stop offset="30%" stop-color="#f59e0b"/>
      <stop offset="65%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <linearGradient id="taperedWoodLeg" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="35%" stop-color="#d97706"/>
      <stop offset="65%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="brassFootCap" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#854d0e"/>
      <stop offset="40%" stop-color="#fef08a"/>
      <stop offset="75%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
    <filter id="orgTableShadow" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
  </defs>

  <!-- Sombras Sutis de Contato dos 4 Pés no Piso -->
  <ellipse cx="48" cy="191" rx="13" ry="3.5" fill="#0f172a" opacity="0.07"/>
  <ellipse cx="115" cy="178" rx="11" ry="3" fill="#0f172a" opacity="0.05"/>
  <ellipse cx="205" cy="178" rx="11" ry="3" fill="#0f172a" opacity="0.05"/>
  <ellipse cx="272" cy="191" rx="13" ry="3.5" fill="#0f172a" opacity="0.07"/>
  <ellipse cx="160" cy="186" rx="116" ry="8" fill="#0f172a" opacity="0.03"/>

  <!-- Pé Traseiro Esquerdo (Em perspectiva) -->
  <polygon points="112,72 124,72 119,162 111,162" fill="url(#taperedWoodLeg)"/>
  <polygon points="111,162 119,162 118,177 112,177" fill="url(#brassFootCap)"/>

  <!-- Pé Traseiro Direito (Em perspectiva) -->
  <polygon points="196,72 208,72 209,162 201,162" fill="url(#taperedWoodLeg)"/>
  <polygon points="201,162 209,162 208,177 202,177" fill="url(#brassFootCap)"/>

  <!-- Pé Frontal Esquerdo (Cônico Afilado Escandinavo Levemente Inclinado) -->
  <polygon points="56,74 72,74 54,170 44,170" fill="url(#taperedWoodLeg)" stroke="#451a03" stroke-width="0.5"/>
  <polygon points="44,170 54,170 52,190 44,190" fill="url(#brassFootCap)" stroke="#713f12" stroke-width="0.5"/>
  <polygon points="56,74 72,74 70,88 54,88" fill="#0f172a" opacity="0.12"/>

  <!-- Pé Frontal Direito (Cônico Afilado Escandinavo Levemente Inclinado) -->
  <polygon points="248,74 264,74 276,170 266,170" fill="url(#taperedWoodLeg)" stroke="#451a03" stroke-width="0.5"/>
  <polygon points="266,170 276,170 276,190 268,190" fill="url(#brassFootCap)" stroke="#713f12" stroke-width="0.5"/>
  <polygon points="248,74 264,74 266,88 250,88" fill="#0f172a" opacity="0.12"/>

  <!-- Tampo Orgânico Curvilíneo Feijão 2.5D Fosco -->
  <g filter="url(#orgTableShadow)">
    <!-- Borda Lateral Chanfrada em Madeira Freijó / MDF Usinado -->
    <path d="M 25 56 C 25 32, 95 20, 165 24 C 235 28, 295 36, 295 58 L 295 66 C 295 88, 235 96, 175 88 C 145 84, 125 84, 95 88 C 45 94, 25 78, 25 65 Z" fill="url(#orgEdgeWood)" stroke="#78350f" stroke-width="0.8"/>
    <!-- Superfície Superior Fosca Off-White -->
    <path d="M 25 55 C 25 30, 95 18, 165 22 C 235 26, 295 34, 295 56 C 295 78, 235 86, 175 78 C 145 74, 125 74, 95 78 C 45 84, 25 68, 25 55 Z" fill="url(#orgTopLaca)" stroke="#cbd5e1" stroke-width="1"/>
  </g>
</svg>`;

export const SVG_TABLE_ORGANIC_BEAN_P = generateOrganicBeanTableSVG('#FFFFFF', undefined, 'table_organic_bean');

export const SVG_TABLE_ORGANIC_BEAN_M = generateOrganicBeanTableSVG('#FFFFFF', undefined, 'table_organic_bean_m');

export const SVG_TABLE_ORGANIC_BEAN_G = generateOrganicBeanTableSVG('#FFFFFF', undefined, 'table_organic_bean_g');

export const SVG_TABLE_ORGANIC_BEAN = SVG_TABLE_ORGANIC_BEAN_P;

export const SVG_TABLE_SKIRT_SCALLOP = generateSkirtTableSVG('table_skirt_scallop');

export const SVG_TABLE_SKIRT_STRAIGHT = generateSkirtTableSVG('table_skirt_straight');

export const SVG_TABLE_ORGANIC_DROP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180" width="200" height="180">
  <defs>
    <linearGradient id="dropTopLaca" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#eef2f6"/>
    </linearGradient>
    <linearGradient id="dropEdgeWood" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#b45309"/>
      <stop offset="45%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <linearGradient id="dropLegWood" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="40%" stop-color="#d97706"/>
      <stop offset="70%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <linearGradient id="dropBrass" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#854d0e"/>
      <stop offset="45%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
    <filter id="dropShadow" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
  </defs>

  <!-- Sombras Sutis de Contato dos 3 Pés Tripé no Piso -->
  <ellipse cx="44" cy="170" rx="11" ry="3" fill="#0f172a" opacity="0.07"/>
  <ellipse cx="104" cy="158" rx="9" ry="2.5" fill="#0f172a" opacity="0.05"/>
  <ellipse cx="156" cy="170" rx="11" ry="3" fill="#0f172a" opacity="0.07"/>

  <!-- Pé Central Traseiro -->
  <polygon points="99,65 109,65 107,144 101,144" fill="url(#dropLegWood)"/>
  <polygon points="101,144 107,144 106,157 102,157" fill="url(#dropBrass)"/>

  <!-- Pé Frontal Esquerdo Cônico Afilado -->
  <polygon points="52,66 66,66 50,152 41,152" fill="url(#dropLegWood)" stroke="#451a03" stroke-width="0.5"/>
  <polygon points="41,152 50,152 48,169 41,169" fill="url(#dropBrass)"/>
  <polygon points="52,66 66,66 64,78 50,78" fill="#0f172a" opacity="0.12"/>

  <!-- Pé Frontal Direito Cônico Afilado -->
  <polygon points="134,66 148,66 159,152 150,152" fill="url(#dropLegWood)" stroke="#451a03" stroke-width="0.5"/>
  <polygon points="150,152 159,152 159,169 152,169" fill="url(#dropBrass)"/>
  <polygon points="134,66 148,66 150,78 136,78" fill="#0f172a" opacity="0.12"/>

  <!-- Tampo Gota 2.5D Fosco -->
  <g filter="url(#dropShadow)">
    <path d="M 24 54 C 24 28, 85 18, 135 24 C 175 29, 184 48, 176 64 C 166 82, 115 88, 65 82 C 35 78, 24 66, 24 54 Z" transform="translate(0, 7)" fill="url(#dropEdgeWood)" stroke="#78350f" stroke-width="0.8"/>
    <path d="M 24 54 C 24 28, 85 18, 135 24 C 175 29, 184 48, 176 64 C 166 82, 115 88, 65 82 C 35 78, 24 66, 24 54 Z" fill="url(#dropTopLaca)" stroke="#cbd5e1" stroke-width="1"/>
  </g>
</svg>`;

export const SVG_TABLE_SIDE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 180" width="160" height="180">
  <defs>
    <radialGradient id="carraraMarble" cx="42%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="60%" stop-color="#f8fafc"/>
      <stop offset="90%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </radialGradient>
    <linearGradient id="tulipGoldStem" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#713f12"/>
      <stop offset="28%" stop-color="#ca8a04"/>
      <stop offset="52%" stop-color="#fef08a"/>
      <stop offset="76%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <filter id="tulipShadow" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="5" stdDeviation="4.5" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Sombra no Piso -->
  <ellipse cx="80" cy="170" rx="46" ry="8" fill="#0f172a" opacity="0.28"/>

  <!-- Base e Coluna Tulipa Cônica Esculpida em Ouro Polido -->
  <g filter="url(#tulipShadow)">
    <ellipse cx="80" cy="166" rx="42" ry="8.5" fill="url(#tulipGoldStem)" stroke="#713f12" stroke-width="0.8"/>
    <path d="M 73 46 L 75 132 C 75 150, 56 160, 38 165 A 42 8 0 0 0 122 165 C 104 160, 85 150, 85 132 L 87 46 Z" fill="url(#tulipGoldStem)" stroke="#713f12" stroke-width="0.7"/>
    <!-- Reflexo Vertical na Haste -->
    <path d="M 78 48 L 79 135 C 79 148, 68 158, 55 163" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.7"/>

    <!-- Tampo Redondo em Mármore Carrara com Borda Chanfrada Dourada -->
    <path d="M 14 37 L 14 43 A 66 15 0 0 0 146 43 L 146 37 Z" fill="url(#tulipGoldStem)" stroke="#78350f" stroke-width="0.8"/>
    <ellipse cx="80" cy="37" rx="66" ry="15" fill="url(#carraraMarble)" stroke="#cbd5e1" stroke-width="1.2"/>
    <!-- Veios Orgânicos Sutis de Mármore Carrara -->
    <path d="M 38 33 Q 58 38 72 31 T 112 39" fill="none" stroke="#94a3b8" stroke-width="0.9" opacity="0.45"/>
    <path d="M 55 43 Q 82 39 102 45" fill="none" stroke="#cbd5e1" stroke-width="0.8" opacity="0.55"/>
    <ellipse cx="80" cy="37" rx="64" ry="13.5" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>
  </g>
</svg>`;

export const SVG_BALLOON_5INCH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130" width="100" height="130">
  <defs>
    <radialGradient id="latexSphere_5" cx="34%" cy="28%" r="68%" fx="30%" fy="24%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="16%" stop-color="#fce7f3"/>
      <stop offset="48%" stop-color="#f472b6"/>
      <stop offset="78%" stop-color="#db2777"/>
      <stop offset="93%" stop-color="#9d174d"/>
      <stop offset="100%" stop-color="#f9a8d4"/>
    </radialGradient>
    <radialGradient id="windowSoft_5" cx="45%" cy="45%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="balShadow_5" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="1.5" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.24"/>
    </filter>
  </defs>

  <!-- Fitilho Curvo Acetinado -->
  <path d="M 50 113.9 Q 44 124.9 52 127" fill="none" stroke="#cbd5e1" stroke-width="1.2" stroke-linecap="round"/>

  <g filter="url(#balShadow_5)">
    <!-- Silhueta Anatômica de Gota de Látex Inflado -->
    <path d="M 50 6.5
             C 88.8 6.5, 89.2 69.9, 72.9 96.7
             C 60.4 105.9, 54.0 106.9, 52.5 109.9
             L 47.5 109.9
             C 46.0 106.9, 39.6 105.9, 27.1 96.7
             C 10.8 69.9, 11.1 6.5, 50 6.5 Z"
          fill="url(#latexSphere_5)"/>

    <!-- Reflexo de Janela Suave Difuso (Sem Borda Dura) -->
    <ellipse cx="37.4" cy="41.0" rx="12.6" ry="11.2" transform="rotate(-28 37.4 41.0)" fill="url(#windowSoft_5)"/>
    <circle cx="44.1" cy="29.8" r="3.0" fill="#ffffff" opacity="0.6"/>

    <!-- Nó e Gargalo Franzido do Balão -->
    <ellipse cx="50" cy="110.4" rx="4.2" ry="2.2" fill="#9d174d"/>
    <path d="M 46.5 111.4 L 53.5 111.4 L 56 116.9 L 44 116.9 Z" fill="#db2777"/>
  </g>
</svg>`;

export const SVG_BALLOON_9INCH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="120" height="150">
  <defs>
    <radialGradient id="latexSphere_9" cx="34%" cy="28%" r="68%" fx="30%" fy="24%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="16%" stop-color="#e0f2fe"/>
      <stop offset="48%" stop-color="#38bdf8"/>
      <stop offset="78%" stop-color="#0284c7"/>
      <stop offset="93%" stop-color="#075985"/>
      <stop offset="100%" stop-color="#7dd3fc"/>
    </radialGradient>
    <radialGradient id="windowSoft_9" cx="45%" cy="45%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="balShadow_9" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="1.5" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.24"/>
    </filter>
  </defs>

  <!-- Fitilho Curvo Acetinado -->
  <path d="M 60 130.5 Q 54 141.5 62 147" fill="none" stroke="#cbd5e1" stroke-width="1.2" stroke-linecap="round"/>

  <g filter="url(#balShadow_9)">
    <!-- Silhueta Anatômica de Gota de Látex Inflado -->
    <path d="M 60 7.5
             C 106.6 7.5, 107.1 80.6, 87.5 111.6
             C 72.4 122.2, 64.0 123.5, 62.5 126.5
             L 57.5 126.5
             C 56.0 123.5, 47.6 122.2, 32.5 111.6
             C 12.9 80.6, 13.4 7.5, 60 7.5 Z"
          fill="url(#latexSphere_9)"/>

    <!-- Reflexo de Janela Suave Difuso (Sem Borda Dura) -->
    <ellipse cx="44.9" cy="47.3" rx="15.1" ry="12.9" transform="rotate(-28 44.9 47.3)" fill="url(#windowSoft_9)"/>
    <circle cx="52.9" cy="34.4" r="3.6" fill="#ffffff" opacity="0.6"/>

    <!-- Nó e Gargalo Franzido do Balão -->
    <ellipse cx="60" cy="127.0" rx="4.2" ry="2.2" fill="#075985"/>
    <path d="M 56.5 128 L 63.5 128 L 66 133.5 L 54 133.5 Z" fill="#0284c7"/>
  </g>
</svg>`;

export const SVG_BALLOON_11INCH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 175" width="140" height="175">
  <defs>
    <radialGradient id="latexSphere_11" cx="34%" cy="28%" r="68%" fx="30%" fy="24%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="16%" stop-color="#fef9c3"/>
      <stop offset="48%" stop-color="#facc15"/>
      <stop offset="78%" stop-color="#ca8a04"/>
      <stop offset="93%" stop-color="#854d0e"/>
      <stop offset="100%" stop-color="#fde047"/>
    </radialGradient>
    <radialGradient id="windowSoft_11" cx="45%" cy="45%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="balShadow_11" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="1.5" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.24"/>
    </filter>
  </defs>

  <!-- Fitilho Curvo Acetinado -->
  <path d="M 70 151.25 Q 64 162.25 72 172" fill="none" stroke="#cbd5e1" stroke-width="1.2" stroke-linecap="round"/>

  <g filter="url(#balShadow_11)">
    <!-- Silhueta Anatômica de Gota de Látex Inflado -->
    <path d="M 70 8.8
             C 124.4 8.8, 124.9 94.1, 102.1 130.2
             C 84.5 142.5, 74.0 144.3, 72.5 147.3
             L 67.5 147.3
             C 66.0 144.3, 55.5 142.5, 37.9 130.2
             C 15.1 94.1, 15.6 8.8, 70 8.8 Z"
          fill="url(#latexSphere_11)"/>

    <!-- Reflexo de Janela Suave Difuso (Sem Borda Dura) -->
    <ellipse cx="52.4" cy="55.2" rx="17.6" ry="15.0" transform="rotate(-28 52.4 55.2)" fill="url(#windowSoft_11)"/>
    <circle cx="61.7" cy="40.1" r="4.1" fill="#ffffff" opacity="0.6"/>

    <!-- Nó e Gargalo Franzido do Balão -->
    <ellipse cx="70" cy="147.8" rx="4.2" ry="2.2" fill="#854d0e"/>
    <path d="M 66.5 148.75 L 73.5 148.75 L 76 154.25 L 64 154.25 Z" fill="#ca8a04"/>
  </g>
</svg>`;

export const SVG_BALLOON_16INCH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 200" width="160" height="200">
  <defs>
    <radialGradient id="latexSphere_16" cx="34%" cy="28%" r="68%" fx="30%" fy="24%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="16%" stop-color="#f3e8ff"/>
      <stop offset="48%" stop-color="#c084fc"/>
      <stop offset="78%" stop-color="#9333ea"/>
      <stop offset="93%" stop-color="#581c87"/>
      <stop offset="100%" stop-color="#d8b4fe"/>
    </radialGradient>
    <radialGradient id="windowSoft_16" cx="45%" cy="45%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="balShadow_16" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="1.5" dy="4" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.24"/>
    </filter>
  </defs>

  <!-- Fitilho Curvo Acetinado -->
  <path d="M 80 172 Q 74 183 82 197" fill="none" stroke="#cbd5e1" stroke-width="1.2" stroke-linecap="round"/>

  <g filter="url(#balShadow_16)">
    <!-- Silhueta Anatômica de Gota de Látex Inflado -->
    <path d="M 80 10.0
             C 142.2 10.0, 142.8 107.5, 116.7 148.8
             C 96.6 162.9, 84.0 165.0, 82.5 168.0
             L 77.5 168.0
             C 76.0 165.0, 63.4 162.9, 43.3 148.8
             C 17.2 107.5, 17.8 10.0, 80 10.0 Z"
          fill="url(#latexSphere_16)"/>

    <!-- Reflexo de Janela Suave Difuso (Sem Borda Dura) -->
    <ellipse cx="59.9" cy="63.0" rx="20.1" ry="17.2" transform="rotate(-28 59.9 63.0)" fill="url(#windowSoft_16)"/>
    <circle cx="70.5" cy="45.9" r="4.7" fill="#ffffff" opacity="0.6"/>

    <!-- Nó e Gargalo Franzido do Balão -->
    <ellipse cx="80" cy="168.5" rx="4.2" ry="2.2" fill="#581c87"/>
    <path d="M 76.5 169.5 L 83.5 169.5 L 86 175 L 74 175 Z" fill="#9333ea"/>
  </g>
</svg>`;

export const SVG_BALLOON_BUBBLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 200" width="160" height="200">
  <defs>
    <radialGradient id="bubbleFilm" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="72%" stop-color="#e0f2fe" stop-opacity="0.14"/>
      <stop offset="91%" stop-color="#fbcfe8" stop-opacity="0.38"/>
      <stop offset="97%" stop-color="#fef08a" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.85"/>
    </radialGradient>
    <linearGradient id="goldConfettiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="35%" stop-color="#fef08a"/>
      <stop offset="75%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
    <filter id="bubbleShadow" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.18"/>
    </filter>
  </defs>

  <!-- Fitilho Dourado Metalizado -->
  <path d="M 80 154 Q 72 174 84 196" fill="none" stroke="#eab308" stroke-width="1.5" stroke-linecap="round"/>

  <g filter="url(#bubbleShadow)">
    <!-- Confetes e Mini-Balões Internos em Diferentes Profundidades -->
    <circle cx="58" cy="95" r="7.5" fill="url(#goldConfettiGrad)" opacity="0.75"/>
    <circle cx="102" cy="88" r="8" fill="#f472b6" opacity="0.7"/>
    <circle cx="78" cy="118" r="9" fill="url(#goldConfettiGrad)" opacity="0.85"/>
    <circle cx="52" cy="116" r="6.5" fill="#f472b6" opacity="0.8"/>
    <circle cx="106" cy="114" r="7" fill="url(#goldConfettiGrad)" opacity="0.85"/>
    <circle cx="66" cy="132" r="8" fill="#fbcfe8" opacity="0.9"/>
    <circle cx="92" cy="130" r="8.5" fill="url(#goldConfettiGrad)" opacity="0.95"/>
    <circle cx="80" cy="136" r="7.5" fill="#db2777" opacity="0.9"/>
    <circle cx="48" cy="70" r="5" fill="url(#goldConfettiGrad)" opacity="0.65"/>
    <circle cx="110" cy="66" r="5.5" fill="#fbcfe8" opacity="0.65"/>
    <circle cx="82" cy="54" r="6" fill="url(#goldConfettiGrad)" opacity="0.6"/>

    <!-- Esfera Perfeita de Silicone Esticado com Borda Prismática -->
    <circle cx="80" cy="82" r="64" fill="url(#bubbleFilm)" stroke="rgba(255,255,255,0.85)" stroke-width="1.8"/>

    <!-- Reflexo Curvo de Janela de Estúdio (Característico do Bubble) -->
    <path d="M 34 54 A 52 52 0 0 1 78 26 A 48 44 0 0 0 42 62 Z" fill="#ffffff" opacity="0.72"/>
    <path d="M 118 112 A 54 54 0 0 1 84 138 A 50 48 0 0 0 112 106 Z" fill="#ffffff" opacity="0.45"/>

    <!-- Gargalo Transparente e Laço de Cetim Dourado -->
    <polygon points="75,146 85,146 88,155 72,155" fill="rgba(255,255,255,0.65)" stroke="#cbd5e1" stroke-width="0.8"/>
    <path d="M 80 149 C 68 142, 66 156, 80 151 C 94 156, 92 142, 80 149 Z" fill="url(#goldConfettiGrad)" stroke="#854d0e" stroke-width="0.6"/>
  </g>
</svg>`;

export const SVG_BALLOON_NUMBER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 240" width="160" height="240">
  <defs>
    <!-- Gradiente Cromado Ouro Espelhado de Alto Contraste (Efeito Mylar Inflado) -->
    <linearGradient id="mylarGoldChrome" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#854d0e"/>
      <stop offset="14%" stop-color="#eab308"/>
      <stop offset="28%" stop-color="#ffffff"/>
      <stop offset="42%" stop-color="#fde047"/>
      <stop offset="58%" stop-color="#a16207"/>
      <stop offset="74%" stop-color="#fef08a"/>
      <stop offset="88%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <radialGradient id="pillowHighlight" cx="40%" cy="30%" r="60%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.75"/>
      <stop offset="50%" stop-color="#fef08a" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#ca8a04" stop-opacity="0"/>
    </radialGradient>
    <filter id="foilDropShadow" x="-20%" y="-15%" width="140%" height="135%">
      <feDropShadow dx="2" dy="6" stdDeviation="5" flood-color="#451a03" flood-opacity="0.32"/>
    </filter>
  </defs>

  <g filter="url(#foilDropShadow)">
    <!-- Aba Externa de Selagem Termoplástica (Seam Flange Micro-Ondulada) -->
    <path d="M 42 64
             C 56 50, 68 34, 78 24
             C 86 18, 108 18, 112 30
             C 115 40, 114 162, 114 176
             C 124 176, 134 180, 134 196
             C 134 212, 124 216, 110 216
             L 52 216
             C 38 216, 30 212, 30 196
             C 30 180, 40 176, 58 176
             L 58 94
             C 48 98, 36 100, 32 90
             C 28 80, 34 72, 42 64 Z"
          fill="#ca8a04" stroke="#fde047" stroke-width="2.5" stroke-dasharray="3,2"/>

    <!-- Corpo Principal Inflado Abaulado (Almofadado 3D com Curvas Suaves) -->
    <path d="M 45 66
             C 58 53, 70 37, 80 27
             C 86 22, 105 22, 109 32
             C 112 42, 111 164, 111 179
             C 121 179, 130 183, 130 196
             C 130 209, 121 213, 108 213
             L 54 213
             C 41 213, 34 209, 34 196
             C 34 183, 43 179, 61 179
             L 61 88
             C 51 93, 39 95, 35 87
             C 32 79, 37 73, 45 66 Z"
          fill="url(#mylarGoldChrome)" stroke="#78350f" stroke-width="1.2"/>

    <!-- Volume Almofadado Central e Pregas Radiais de Pressão do Ar (Vincos do Foil) -->
    <path d="M 45 66 C 58 53, 70 37, 80 27 C 86 22, 105 22, 109 32 C 112 42, 111 164, 111 179 L 61 179 L 61 88 Z" fill="url(#pillowHighlight)"/>
    <!-- Vincos Característicos de Balão Foil nas Dobras Internas -->
    <path d="M 61 88 Q 70 82 76 74" fill="none" stroke="#713f12" stroke-width="1.4" opacity="0.65"/>
    <path d="M 61 88 Q 68 92 74 90" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.75"/>
    <path d="M 61 179 Q 72 172 78 166" fill="none" stroke="#713f12" stroke-width="1.4" opacity="0.65"/>
    <path d="M 111 179 Q 100 172 94 166" fill="none" stroke="#713f12" stroke-width="1.4" opacity="0.65"/>

    <!-- Brilho Especular Vertical no Tubo Inflado -->
    <path d="M 88 34 L 88 198" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.55"/>
    <path d="M 50 194 L 114 194" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.5"/>

    <!-- Válvula Inferior de Enchimento -->
    <rect x="77" y="216" width="8" height="10" rx="1.5" fill="#ca8a04" stroke="#78350f" stroke-width="0.8"/>
  </g>
</svg>`;
