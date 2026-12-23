import {
  BALLOON_STUDIO_TEMPLATES,
  FASHION_BALLOON_COLORS,
  renderArrangementSvg
} from '../core/balloon-studio-engine';

/**
 * Gera o HTML estrutural completo do Ateliê de Balões (galeria, editor e modais internos).
 */
export function buildBalloonStudioOverlayHtml(): string {
  return `      <div class="balloon-studio-container">
        <!-- ======================================================= -->
        <!-- 1. TELA INICIAL: GALERIA DE MODELOS & COMEÇAR DO ZERO   -->
        <!-- ======================================================= -->
        <section id="bs-gallery-screen" class="bs-screen">
          <header class="bs-gallery-header">
            <div class="bs-gallery-header-left">
              <button id="bs-btn-close-gallery" class="bs-btn-icon-circle" title="Fechar">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
              <h1 class="bs-gallery-header-title">Ateliê de Balões</h1>
            </div>
          </header>

          <main class="bs-gallery-body">
            <div class="bs-gallery-intro">
              <h2 class="bs-gallery-title">Por onde vamos começar?</h2>
              <p class="bs-gallery-sub">Escolha uma base. Você ajusta tudo depois.</p>
            </div>
            <!-- SEÇÃO: MEUS ARRANJOS SALVOS (DROPDOWN RETRÁTIL) -->
            <div id="bs-saved-arrangements-section" class="bs-saved-dropdown-card" style="display: none;">
              <button type="button" id="bs-saved-dropdown-toggle" class="bs-saved-dropdown-toggle" aria-expanded="false" title="Abrir ou fechar arranjos salvos">
                <div class="bs-saved-dropdown-left">
                  <span class="bs-saved-dropdown-icon">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                    </svg>
                  </span>
                  <span class="bs-saved-dropdown-title">Meus Arranjos Salvos</span>
                  <span id="bs-saved-count-label" class="bs-saved-dropdown-badge">0 salvos</span>
                </div>
                <svg class="bs-saved-dropdown-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
              <div id="bs-saved-dropdown-content" class="bs-saved-dropdown-content">
                <div class="bs-gallery-grid" id="bs-saved-arrangements-grid" style="margin-top: 10px;"></div>
              </div>
            </div>

            <!-- CARD 1: COMEÇAR DO ZERO (EM PRIMEIRO LUGAR - SEM TAGS) -->
            <div id="bs-card-start-zero" class="bs-card-zero" title="Iniciar arranjo em branco">
              <div class="bs-card-zero-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </div>
              <div class="bs-card-zero-content">
                <b class="bs-card-zero-title">Começar do zero (em branco)</b>
                <span class="bs-card-zero-desc">Monte seu arranjo em um espaço livre sem modelo pré-definido</span>
              </div>
            </div>

            <!-- SEÇÃO: MODELOS DE ARRANJO -->
            <div class="bs-gallery-section-header" style="margin: 22px 0 10px 0;">
              <h3 style="font-family: var(--font-brand, 'Fredoka', sans-serif); font-size: 16px; font-weight: 600; color: var(--text-brand, #261613); margin: 0;">
                Modelos de Arranjo
              </h3>
            </div>

            <!-- FILTROS POR PORTE / USO -->
            <div class="bs-gallery-cat-pills" id="bs-gallery-cat-pills" role="tablist" aria-label="Filtrar modelos por porte">
              <button type="button" class="bs-gallery-cat-pill active" data-cat="todos">Todos (${BALLOON_STUDIO_TEMPLATES.length})</button>
              <button type="button" class="bs-gallery-cat-pill" data-cat="pequenos">Pequenos &amp; Mesa</button>
              <button type="button" class="bs-gallery-cat-pill" data-cat="paineis">Painéis</button>
              <button type="button" class="bs-gallery-cat-pill" data-cat="grandes">Grandes</button>
            </div>

            <!-- GRID DOS MODELOS REALISTAS -->
            <div class="bs-gallery-grid" id="bs-gallery-templates-grid">
              ${BALLOON_STUDIO_TEMPLATES.map((tmpl) => {
                const { svg } = renderArrangementSvg(tmpl.pieces, tmpl.palette, { pad: 16, hasFloorShadow: false, idPrefix: `gal-${tmpl.id}-` });
                return `
                  <div class="bs-template-card" data-template-id="${tmpl.id}" data-category="${tmpl.category || 'paineis'}">
                    <div class="bs-card-thumb">
                      ${svg}
                    </div>
                    <div class="bs-card-meta">
                      <b class="bs-card-name">${tmpl.name}</b>
                      <span class="bs-card-sub">${tmpl.defaultWidthCm} × ${tmpl.defaultHeightCm} cm · ~${tmpl.pieces.length} balões</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </main>
        </section>

        <!-- ======================================================= -->
        <!-- 2. TELA DO EDITOR: ATELIÊ DE CRIAÇÃO E PERSONALIZAÇÃO   -->
        <!-- ======================================================= -->
        <section id="bs-editor-screen" class="bs-screen" style="display:none">
          <!-- Topo do Editor -->
          <header class="bs-editor-header">
            <div class="bs-header-left-actions">
              <button id="bs-btn-back-to-gallery" class="bs-btn-back-gallery" title="Voltar para os modelos" aria-label="Voltar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
              </button>
              <div id="bs-editor-title-container" class="bs-editor-title-box" title="Clique para renomear">
                <h2 id="bs-editor-current-title" class="bs-editor-title">Arco Orgânico em L</h2>
                <span class="bs-editor-title-icon">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </span>
              </div>
            </div>

            <div class="bs-header-right-actions">
              <div class="bs-undo-redo-group">
                <button id="bs-btn-header-undo" class="bs-btn-header-icon" title="Desfazer (Ctrl+Z)" aria-label="Desfazer" disabled>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"></path><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path></svg>
                </button>
                <button id="bs-btn-header-redo" class="bs-btn-header-icon" title="Refazer (Ctrl+Y)" aria-label="Refazer" disabled>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7v6h-6"></path><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"></path></svg>
                </button>
              </div>
              <!-- Ação Principal de Saída -->
              <button id="bs-btn-conclude-flow" class="bs-btn-conclude" title="Salvar Arranjo">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/>
                  <polyline points="7 3 7 8 15 8"/>
                </svg>
                <span>Salvar</span>
              </button>
            </div>
          </header>

          <!-- Centro: Canvas Interativo Limpo com Zoom por Pinça e Long-Press -->
          <main class="bs-canvas-area" id="bs-canvas-container">
            <!-- Chips Flutuantes Discretos -->
            <div id="bs-chip-dimension" class="bs-canvas-chip bs-chip-dim">180 × 230 cm</div>
            <button id="bs-btn-reset-view" class="bs-canvas-chip bs-chip-reset" style="display:none" title="Resetar zoom e centralizar">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 4v6h6"></path><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
              <span id="bs-zoom-level-badge">100%</span>
            </button>
            <button id="bs-chip-shopping" class="bs-canvas-chip bs-chip-shop" title="Ver lista de compras de balões">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="7"></circle><path d="M12 17v4"></path></svg>
              <span id="bs-chip-count-label">0 balões</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>

            <!-- Estado Vazio (quando tela estiver em branco) -->
            <div id="bs-canvas-empty-state" class="bs-canvas-empty-state" style="display:none">
              <div class="bs-empty-state-icon">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="10" r="7"></circle><path d="M12 17v4"></path></svg>
              </div>
              <p class="bs-empty-state-text">Sua tela está livre</p>
              <span class="bs-empty-state-sub">Toque para adicionar seu primeiro cluster ou balão</span>
            </div>

            <!-- SVG Interativo -->
            <svg id="bs-canvas-svg" class="bs-canvas-svg" xmlns="http://www.w3.org/2000/svg">
              <defs id="bs-svg-defs"></defs>
              <g id="bs-backdrop-sketch-layer"></g>
              <g id="bs-balloons-layer"></g>
              <g id="bs-highlight-layer"></g>
              <g id="bs-marquee-layer"></g>
            </svg>
          </main>

          <!-- Painel Ativo da Aba -->
          <section class="bs-tab-panel" id="bs-tab-active-panel" style="display:none">
            <!-- Conteúdo injetado dinamicamente: Cores, Incluir ou Arranjo -->
          </section>

          <!-- Barra Contextual Inferior de Seleção (Zona do Polegar — substitui o dock ao selecionar balões) -->
          <section id="bs-selection-dock" class="bs-selection-dock" style="display:none" aria-label="Ações de seleção">
            <div id="bs-selection-subpanel" class="bs-selection-subpanel" style="display:none"></div>
            <div id="bs-selection-top-row" class="bs-selection-top-row"></div>
            <div id="bs-selection-actions-row" class="bs-selection-actions-row"></div>
          </section>

          <!-- Dock Inferior com 3 Abas: Cores | Incluir | Arranjo -->
          <nav id="bs-tabs-dock" class="bs-tabs-dock">
            <button class="bs-dock-tab" data-tab="cores">
              <span class="bs-dock-tab-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"></circle><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"></circle><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"></circle><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2z"></path></svg>
              </span>
              <span>Cores</span>
            </button>
            <button class="bs-dock-tab" data-tab="incluir">
              <span class="bs-dock-tab-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </span>
              <span>Incluir</span>
            </button>
            <button class="bs-dock-tab" data-tab="arranjo">
              <span class="bs-dock-tab-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
                  <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
                  <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
                  <path d="M14 17.5h7"></path>
                  <path d="M17.5 14v7"></path>
                </svg>
              </span>
              <span>Arranjo</span>
            </button>
          </nav>
        </section>

        <!-- ======================================================= -->
        <!-- 3. GAVETAS / BOTTOM SHEETS                             -->
        <!-- ======================================================= -->

        <!-- Gaveta: Trocar Cor, Acabamento ou Capa de Tecido -->
        <div id="bs-color-sheet" class="bs-sheet-dim" style="display:none">
          <div class="bs-bottom-sheet">
            <div class="bs-sheet-grabber"></div>
            <div class="bs-sheet-header">
              <h3 class="bs-sheet-title" id="bs-color-sheet-title">Editar Cor da Família</h3>
              <button id="bs-btn-close-color-sheet" class="bs-sheet-close">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="bs-sheet-body">
              <!-- Sub-abas: Cor & Acabamento vs Capa de Tecido -->
              <div class="bs-sheet-subtabs">
                <button id="bs-sheet-subtab-color" class="bs-sheet-subtab active">Cor & Acabamento</button>
                <button id="bs-sheet-subtab-cover" class="bs-sheet-subtab">Capa de Tecido</button>
              </div>

              <!-- Painel 1: Cores Sólidas & Acabamentos -->
              <div id="bs-sheet-panel-colors">
                <div class="bs-label-row" style="margin-bottom:8px">
                  <span>Acabamento do Látex:</span>
                </div>
                <div class="bs-finishes-selector" id="bs-sheet-finishes-grid">
                  <button class="bs-finish-btn-chip active" data-finish="satin">Acetinado</button>
                  <button class="bs-finish-btn-chip" data-finish="matte">Fosco</button>
                  <button class="bs-finish-btn-chip" data-finish="chrome">Cromado</button>
                  <button class="bs-finish-btn-chip" data-finish="crystal">Cristal</button>
                  <button class="bs-finish-btn-chip" data-finish="glitter">Glitter</button>
                </div>

                <div class="bs-custom-color-card">
                  <div class="bs-custom-color-info">
                    <span class="bs-custom-color-title">Cor Personalizada</span>
                    <span class="bs-custom-color-sub">Toque para selecionar qualquer tom no círculo</span>
                  </div>
                  <div class="bs-custom-color-picker-wrap">
                    <input type="color" id="bs-custom-color-input" class="bs-custom-color-input" value="#B58938">
                    <span id="bs-custom-color-preview" class="bs-custom-color-preview"></span>
                  </div>
                </div>

                <div class="bs-label-row" style="margin: 14px 0 8px">
                  <span>Cores da Moda (Catálogo):</span>
                </div>
                <div class="bs-color-catalog-grid">
                  ${FASHION_BALLOON_COLORS.map((c) => `
                    <div class="bs-color-tile" data-hex="${c.hex}" data-name="${c.name}">
                      <span class="bs-color-tile-dot" style="background:${c.hex}"></span>
                      <span class="bs-color-tile-name">${c.name}</span>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- Painel 2: Capas de Tecido / Estampas -->
              <div id="bs-sheet-panel-covers" style="display:none">
                <div id="bs-active-cover-status" class="bs-covers-status-card" style="display:none">
                  <div class="bs-covers-status-info">
                    <div id="bs-active-cover-thumb" class="bs-covers-status-thumb"></div>
                    <div>
                      <b id="bs-active-cover-name" style="font-size:12px;color:#1C1917">Capa Ativa</b>
                      <div style="font-size:10.5px;color:#78716C">Estampa aplicada aos balões desta cor</div>
                    </div>
                  </div>
                  <button id="bs-btn-remove-active-cover" class="bs-btn-remove-cover">Remover Capa</button>
                </div>

                <div class="bs-label-row" style="margin: 10px 0 8px">
                  <span>Capas e Estampas Disponíveis:</span>
                </div>
                <div class="bs-covers-grid" id="bs-sheet-covers-grid">
                  <div id="bs-card-upload-cover" class="bs-cover-tile bs-cover-tile-upload">
                    <div class="bs-cover-tile-thumb" style="display:flex;align-items:center;justify-content:center;background:transparent;border:none">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </div>
                    <span class="bs-cover-tile-name">Nova da Galeria</span>
                    <input type="file" id="bs-input-cover-upload" accept="image/*" style="display:none">
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Gaveta: Adicionar ou Trocar Arranjo Modelo -->
        <div id="bs-append-model-sheet" class="bs-sheet-dim" style="display:none">
          <div class="bs-bottom-sheet">
            <div class="bs-sheet-grabber"></div>
            <div class="bs-sheet-header">
              <h3 class="bs-sheet-title" id="bs-append-sheet-title">Somar Outro Modelo</h3>
              <button id="bs-btn-close-append-sheet" class="bs-sheet-close">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="bs-sheet-body">
              <div class="bs-label-row" style="margin-bottom:8px">
                <span id="bs-append-sheet-subtitle">Escolha um modelo para somar ao arranjo atual:</span>
              </div>
              <div class="bs-models-append-grid">
                ${BALLOON_STUDIO_TEMPLATES.map((tmpl) => {
                  const { svg } = renderArrangementSvg(tmpl.pieces, tmpl.palette, { pad: 14, hasFloorShadow: false, idPrefix: `app-${tmpl.id}-` });
                  return `
                    <div class="bs-append-card" data-template-id="${tmpl.id}">
                      <div class="bs-append-card-thumb">${svg}</div>
                      <span class="bs-append-card-title">${tmpl.name}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Gaveta: Lista de Materiais e WhatsApp -->
        <div id="bs-shopping-modal" class="bs-sheet-dim" style="display:none">
          <div class="bs-bottom-sheet">
            <div class="bs-sheet-grabber"></div>
            <div class="bs-sheet-header">
              <h3 class="bs-sheet-title">Lista de Balões & Material</h3>
              <button id="bs-btn-close-shopping" class="bs-sheet-close">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="bs-sheet-body">
              <div class="bs-shopping-summary-cards">
                <div class="bs-stat-box">
                  <span id="bs-stat-total-balloons" class="bs-stat-num">0</span>
                  <span class="bs-stat-desc">Balões c/ reserva</span>
                </div>
                <div class="bs-stat-box">
                  <span id="bs-stat-meters-frame" class="bs-stat-num">~2,5 m</span>
                  <span class="bs-stat-desc">Fita / Estrutura</span>
                </div>
                <div class="bs-stat-box">
                  <span id="bs-stat-estimated-time" class="bs-stat-num">~1h30</span>
                  <span class="bs-stat-desc">Montagem aprox.</span>
                </div>
              </div>

              <div class="bs-toggle-row">
                <span>Somar 10% de reserva (estouros)</span>
                <label class="bs-switch">
                  <input type="checkbox" id="bs-toggle-spare-checkbox" checked>
                  <span class="bs-slider-round"></span>
                </label>
              </div>

              <div class="bs-materials-list" id="bs-materials-list-container">
                <!-- Linhas por cor geradas dinamicamente -->
              </div>

              <div style="display:flex;gap:8px;margin-top:10px">
                <button id="bs-btn-copy-shopping-text" class="bs-btn-conclude-saveonly" style="flex:1">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                  <span>Copiar Lista</span>
                </button>
                <button id="bs-btn-share-whatsapp" class="bs-btn-whatsapp" style="flex:2;margin-top:0">
                  <span>Enviar no WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Gaveta: Concluir / Salvar e Inserir no Cenário -->
        <div id="bs-conclude-modal" class="bs-sheet-dim" style="display:none">
          <div class="bs-bottom-sheet">
            <div class="bs-sheet-grabber"></div>
            <div class="bs-sheet-header">
              <h3 class="bs-sheet-title">Salvar Arranjo</h3>
              <button id="bs-btn-close-conclude" class="bs-sheet-close">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div class="bs-sheet-body">
              <div class="bs-conclude-preview-card" id="bs-conclude-preview-box">
                <!-- Miniatura SVG inserida dinamicamente -->
              </div>

              <div class="bs-input-field-group">
                <label class="bs-input-label">Nome do Arranjo:</label>
                <input type="text" id="bs-input-arrangement-name" class="bs-input-text" value="Arco Orgânico em L">
              </div>

              <button id="bs-btn-confirm-save-only" class="bs-btn-conclude-insert">
                Salvar Arranjo
              </button>

              <span id="bs-link-view-shopping" class="bs-conclude-materials-link">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                <span>Ver Lista de Materiais (<span id="bs-link-count">0</span> balões)</span>
              </span>
            </div>
          </div>
        </div>
      </div>`;
}
