import { initDatabase, getItemsByCategory, getProject } from './core/db';
import { registerAiCacheServiceWorker } from './core/bg-remover';
import { DEFAULT_PRESET_ITEMS } from './core/presets-data';
import { CanvasEngine } from './core/canvas-engine';
import { ScreenManager } from './core/screen-manager';
import { ItemToolbar } from './ui/item-toolbar';
import { BottomDock } from './ui/bottom-dock';
import { CoverModal } from './ui/cover-modal';
import { BalloonModal } from './ui/balloon-modal';
import { InventoryModal } from './ui/inventory-modal';
import { ExportModal } from './ui/export-modal';
import { ConfirmModal } from './ui/confirm-modal';
import { renameModal } from './ui/rename-modal';
import { cutoutEditorModal } from './ui/cutout-editor-modal';
import { ProjectsModal } from './ui/projects-modal';
import { DesktopStudio } from './ui/desktop-studio';
import { HomeScreen } from './ui/home-screen';
import { MyInventoryScreen } from './ui/my-inventory-screen';
import { TemplatesScreen } from './ui/templates-screen';
import { AccountModal } from './ui/account-modal';
import { AuthScreen } from './ui/auth-screen';
import type { BalloonStudioModal } from './ui/balloon-studio-modal';

async function bootstrap() {
  const splashStartTime = Date.now();
  registerAiCacheServiceWorker();

  // 1. Inicializar Banco Local IndexedDB (Dexie)
  await initDatabase();

  // 2. Inicializar Motor Canvas Konva (Palco VERTICAL 9:16)
  const container = document.getElementById('konva-container');
  const canvasEngine = new CanvasEngine();
  canvasEngine.init(container);

  // 3. Inicializar Modais e Componentes de UI
  const confirmModal = new ConfirmModal();
    const coverModal = new CoverModal(canvasEngine);
  const balloonModal = new BalloonModal(canvasEngine);
  const exportModal = new ExportModal(canvasEngine);
  const projectsModal = new ProjectsModal(canvasEngine, confirmModal);

  (window as any).canvasEngine = canvasEngine;
  (window as any).projectsModal = projectsModal;

  let bottomDock: BottomDock | null = null;
  let desktopStudio: DesktopStudio | null = null;
  let myInventoryScreen: MyInventoryScreen | null = null;
  let templatesScreen: TemplatesScreen | null = null;
  let accountModal: AccountModal | null = null;
  let authScreen: AuthScreen | null = null;
  let homeScreen: HomeScreen | null = null;

  const refreshInventoryViews = async () => {
    if (bottomDock) {
      bottomDock.invalidateCustomItemsCache();
      if (bottomDock.activeTab === 'my-items') {
        await bottomDock.renderMyItemsTab(true);
      }
    }
    if (desktopStudio) {
      desktopStudio.renderCatalogContent();
    }
    if (myInventoryScreen) {
      await myInventoryScreen.refresh();
    }
    if (homeScreen) {
      await homeScreen.refresh();
    }
  };

  // 4. Carregamento sob demanda do Estúdio de Balões (mantém a abertura inicial leve)
  let balloonStudioModal: BalloonStudioModal | null = null;
  let balloonStudioLoader: Promise<BalloonStudioModal> | null = null;

  const getBalloonStudioModal = (): Promise<BalloonStudioModal> => {
    if (balloonStudioModal) return Promise.resolve(balloonStudioModal);
    if (!balloonStudioLoader) {
      balloonStudioLoader = import('./ui/balloon-studio-modal')
        .then(({ BalloonStudioModal: BalloonStudioModalClass }) => {
          const instance = new BalloonStudioModalClass(
            async (newItem) => {
              // Callback: Inserir no Cenário
              if (instance.openedFromScenario) {
                await canvasEngine.addItem(newItem);
                screenManager.navigateTo('scenario');
                canvasEngine.fitToView();
              } else {
                // Veio da Home: Inicia novo cenário com este arranjo
                projectsModal.executeNewProject();
                await canvasEngine.addItem(newItem);
                screenManager.navigateTo('scenario');
                canvasEngine.fitToView();
              }

              await refreshInventoryViews();
            },
            async (_savedItem) => {
              // Callback: Apenas Salvo no Acervo
              await refreshInventoryViews();
            }
          );

          balloonStudioModal = instance;
          (window as any).balloonStudioModalInstance = instance;
          return instance;
        })
        .catch((err) => {
          balloonStudioLoader = null;
          throw err;
        });
    }
    return balloonStudioLoader;
  };

  // 5. Gerenciador de Telas (Screen Manager) com controle rigoroso de estado
  let isExitingScreen = false;
  const screenManager = new ScreenManager({
    onBeforeExitScreen: async (fromScreen, toScreen) => {
      if (isExitingScreen) return true;
      isExitingScreen = true;
      try {
        if (fromScreen === 'scenario') {
          return await projectsModal.requestExit();
        }
        if (fromScreen === 'balloon-studio' && balloonStudioModal) {
          return await balloonStudioModal.requestExit();
        }
        return true;
      } finally {
        isExitingScreen = false;
      }
    },
    onScreenChange: (newScreen) => {
      if (newScreen === 'home') {
        homeScreen?.show();
      } else {
        homeScreen?.hide();
      }
      if (newScreen !== 'my-inventory') {
        myInventoryScreen?.hide();
      }
      if (newScreen !== 'templates') {
        templatesScreen?.hide();
      }
      if (newScreen === 'scenario') {
        canvasEngine.fitToView();
      } else {
        try {
          localStorage.removeItem('decoraly_scenario_recovery_v1');
        } catch {}
      }
      history.pushState({ screen: newScreen }, '');
    }
  });

  const inventoryModal = new InventoryModal(
    async (newItem) => {
      if (screenManager.activeScreen === 'scenario') {
        await canvasEngine.addItem(newItem);
      }
      await refreshInventoryViews();
    },
    async (updatedItem) => {
      await canvasEngine.updateItemMeta(updatedItem);
      await refreshInventoryViews();
    }
  );

  // 6. Barra de Ações Mobile da Peça
  const itemToolbar = new ItemToolbar(
    canvasEngine,
    (meta) => coverModal.open(meta),
    (node) => balloonModal.open(node)
  );

  // 7. Barra Inferior Mobile (Dock)
  bottomDock = new BottomDock(
    canvasEngine,
    (item) => inventoryModal.open(item),
    (meta) => coverModal.open(meta)
  );

  // 8. Modo Desktop Studio (Sidebar Esquerda Catálogo + Sidebar Direita Inspetor/Camadas)
  desktopStudio = new DesktopStudio(
    canvasEngine,
    () => inventoryModal.open(),
    (meta) => coverModal.open(meta),
    (node) => balloonModal.open(node)
  );

  // Barra Flutuante para Enquadramento de Capa no Palco
  const repositionBar = document.getElementById('cover-reposition-bar');
  const stageZoomSlider = document.getElementById('stage-cover-zoom-slider') as HTMLInputElement | null;
  const stageZoomValue = document.getElementById('stage-cover-zoom-value');
  const btnCoverZoomOut = document.getElementById('btn-cover-zoom-out');
  const btnCoverZoomIn = document.getElementById('btn-cover-zoom-in');
  const btnStageReset = document.getElementById('btn-stage-cover-reset');
  const btnStageDone = document.getElementById('btn-stage-cover-done');

  btnCoverZoomOut?.addEventListener('click', (e) => {
    e.stopPropagation();
    canvasEngine.coverZoomOut(0.1);
  });

  btnCoverZoomIn?.addEventListener('click', (e) => {
    e.stopPropagation();
    canvasEngine.coverZoomIn(0.1);
  });

  stageZoomSlider?.addEventListener('input', (e) => {
    const val = parseFloat((e.target as HTMLInputElement).value);
    if (stageZoomValue) stageZoomValue.textContent = `${Math.round(val * 100)}%`;
    canvasEngine.setCoverScale(val, false);
    if (desktopStudio && canvasEngine.selectedNode) {
      desktopStudio.updateInspector(canvasEngine.selectedNode.getAttr('itemMeta') || null, canvasEngine.selectedNode);
    }
  });

  stageZoomSlider?.addEventListener('change', (e) => {
    const val = parseFloat((e.target as HTMLInputElement).value);
    canvasEngine.setCoverScale(val, true);
  });

  btnStageReset?.addEventListener('click', () => {
    canvasEngine.resetCoverTransform();
    if (stageZoomSlider) stageZoomSlider.value = '1';
    if (stageZoomValue) stageZoomValue.textContent = '100%';
    if (desktopStudio && canvasEngine.selectedNode) {
      desktopStudio.updateInspector(canvasEngine.selectedNode.getAttr('itemMeta') || null, canvasEngine.selectedNode);
    }
  });

  btnStageDone?.addEventListener('click', () => {
    canvasEngine.exitCoverRepositionMode();
  });

  canvasEngine.onCoverRepositionChange = (active, meta) => {
    document.body.classList.toggle('cover-repositioning-active', active);
    if (repositionBar) {
      repositionBar.style.display = active ? 'flex' : 'none';
    }
    if (active && meta) {
      const scaleVal = (canvasEngine.activeCoverRepositionPart === 'top' ? meta.tabletopScale : meta.coverScale) || 1;
      if (stageZoomSlider) stageZoomSlider.value = String(scaleVal);
      if (stageZoomValue) stageZoomValue.textContent = `${Math.round(scaleVal * 100)}%`;
    }
    if (desktopStudio) {
      desktopStudio.updateInspector(meta, canvasEngine.selectedNode);
    }
    itemToolbar.updateSelection(meta, canvasEngine.selectedNode);
  };

  // Sincronização centralizada de seleção e camadas
  canvasEngine.onSelectionChange = (meta, node) => {
    itemToolbar.updateSelection(meta, node);
    desktopStudio?.updateInspector(meta, node);
    bottomDock?.syncLayerSelection(meta?.instanceId || null);
    if (!canvasEngine.isRepositioningCover) {
      document.body.classList.remove('cover-repositioning-active');
      if (repositionBar) repositionBar.style.display = 'none';
    }
  };

  canvasEngine.onLayersChange = (elements) => {
    desktopStudio?.renderLayersList(elements);
    if (bottomDock?.activeTab === 'layers') {
      bottomDock.renderLayersTab();
    }
  };

  // 9. Header Actions, Salvar e Histórico (Desfazer / Refazer)
  const btnHeaderUndo = document.getElementById('btn-header-undo') as HTMLButtonElement | null;
  const btnHeaderRedo = document.getElementById('btn-header-redo') as HTMLButtonElement | null;
  const btnHeaderSave = document.getElementById('btn-header-save');
  const btnHeaderProjects = document.getElementById('btn-header-projects');
  const btnHeaderExport = document.getElementById('btn-header-export');
  const btnHeaderBalloonStudio = document.getElementById('btn-header-balloon-studio');

  // Abre o Estúdio a partir do Cenário (marcando fromScenario: true)
  btnHeaderBalloonStudio?.addEventListener('click', async () => {
    const studio = await getBalloonStudioModal();
    studio.open({
      fromScenario: true,
      onExit: () => screenManager.forceNavigateTo('scenario')
    });
    screenManager.navigateTo('balloon-studio');
  });

  btnHeaderUndo?.addEventListener('click', () => {
    canvasEngine.undo();
  });

  btnHeaderRedo?.addEventListener('click', () => {
    canvasEngine.redo();
  });

  canvasEngine.onHistoryChange = (canUndo, canRedo) => {
    if (btnHeaderUndo) btnHeaderUndo.disabled = !canUndo;
    if (btnHeaderRedo) btnHeaderRedo.disabled = !canRedo;
  };

  btnHeaderSave?.addEventListener('click', () => {
    projectsModal.quickSave();
  });

  btnHeaderProjects?.addEventListener('click', async () => {
    const canExit = await screenManager.navigateTo('projects');
    if (canExit) {
      projectsModal.openProjectsScreen(true);
    }
  });

  btnHeaderExport?.addEventListener('click', () => {
    exportModal.open();
  });

  // 10. Controles de Zoom do Projeto (+, -, 100%)
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnZoomReset = document.getElementById('btn-zoom-reset');
  const stageZoomPercent = document.getElementById('stage-zoom-percent');

  btnZoomIn?.addEventListener('click', (e) => {
    e.stopPropagation();
    canvasEngine.zoomIn();
  });

  btnZoomOut?.addEventListener('click', (e) => {
    e.stopPropagation();
    canvasEngine.zoomOut();
  });

  btnZoomReset?.addEventListener('click', (e) => {
    e.stopPropagation();
    canvasEngine.resetZoom();
  });

  stageZoomPercent?.addEventListener('click', (e) => {
    e.stopPropagation();
    canvasEngine.resetZoom();
  });

  canvasEngine.onZoomChange = (percent) => {
    if (stageZoomPercent) {
      stageZoomPercent.textContent = `${percent}%`;
    }
    const isZoomed = percent !== 100;
    if (btnZoomReset) {
      btnZoomReset.classList.toggle('active-zoom', isZoomed);
      (btnZoomReset as HTMLButtonElement).title = isZoomed
        ? `Resetar Zoom para 100% (atual: ${percent}%)`
        : 'Resetar Zoom para 100%';
    }
  };

  // 11. Módulo Dedicado de Meu Acervo & Menu Inicial (Home Screen estilo Canva)
  myInventoryScreen = new MyInventoryScreen(confirmModal, {
    onBack: () => {
      screenManager.navigateTo('home');
    },
    onAddItem: () => {
      inventoryModal.open();
    },
    onEditItem: (item) => {
      inventoryModal.open(item);
    },
    onUseItemInNewScene: async (item) => {
      myInventoryScreen?.hide();
      projectsModal.executeNewProject();
      await canvasEngine.addItem(item);
      screenManager.navigateTo('scenario');
      canvasEngine.fitToView();
    },
    onInventoryChanged: () => {
      void refreshInventoryViews();
    }
  });

  accountModal = new AccountModal({
    onSignOut: () => {
      authScreen?.signOut();
    }
  });

  authScreen = new AuthScreen({
    onAuthenticated: () => {
      accountModal?.syncUi();
      screenManager.forceNavigateTo('home');
    },
    onOpenTerms: () => {
      accountModal?.open('terms');
    },
    onOpenPrivacy: () => {
      accountModal?.open('privacy');
    }
  });

  templatesScreen = new TemplatesScreen({
    onBack: () => {
      screenManager.navigateTo('home');
    },
    onSelectTemplate: async (template) => {
      await projectsModal.loadTemplate(template);
    },
    onNewBlankScene: async () => {
      projectsModal.executeNewProject();
      screenManager.navigateTo('scenario');
      canvasEngine.fitToView();
    }
  });

  homeScreen = new HomeScreen({
    onNewScene: async () => {
      projectsModal.executeNewProject();
      screenManager.navigateTo('scenario');
      canvasEngine.fitToView();
    },
    onOpenProjects: () => {
      projectsModal.openProjectsScreen(false);
      screenManager.navigateTo('projects');
    },
    onOpenProject: async (project) => {
      await projectsModal.loadProject(project);
    },
    onOpenTemplates: () => {
      templatesScreen?.open();
      screenManager.navigateTo('templates');
    },
    onOpenTemplate: async (template) => {
      await projectsModal.loadTemplate(template);
    },
    onOpenBalloonStudio: async () => {
      const studio = await getBalloonStudioModal();
      studio.open({
        fromScenario: false,
        onExit: () => screenManager.forceNavigateTo('home')
      });
      screenManager.navigateTo('balloon-studio');
    },
    onOpenMyInventory: async () => {
      await myInventoryScreen?.open();
      screenManager.navigateTo('my-inventory');
    },
    onQuickAddInventoryItem: () => {
      inventoryModal.open();
    },
    onOpenAccount: () => {
      accountModal?.open('main');
    },
    onOpenTerms: () => {
      accountModal?.open('terms');
    },
    onOpenPrivacy: () => {
      accountModal?.open('privacy');
    },
    onBeforeExitToHome: async () => {
      return true;
    },
    onReturnToHome: () => {
      screenManager.navigateTo('home');
    }
  });

  // Conexão de Projetos: ao carregar cenário ou arranjo
  projectsModal.onProjectLoaded = () => {
    screenManager.navigateTo('scenario');
    canvasEngine.fitToView();
  };

  projectsModal.onOpenBalloonProject = async (balloonProj) => {
    const studio = await getBalloonStudioModal();
    studio.open({
      projectToLoad: balloonProj,
      fromScenario: false,
      onExit: () => screenManager.forceNavigateTo('projects')
    });
    screenManager.navigateTo('balloon-studio');
  };

  projectsModal.onExitRequested = (returnToStudio) => {
    screenManager.navigateTo(returnToStudio ? 'scenario' : 'home');
  };

  projectsModal.onDataRestored = () => {
    void refreshInventoryViews();
  };

  const SCENARIO_RECOVERY_KEY = 'decoraly_scenario_recovery_v1';

  const saveScenarioRecoveryMarker = (isHidden: boolean) => {
    if (screenManager.activeScreen !== 'scenario') {
      try {
        localStorage.removeItem(SCENARIO_RECOVERY_KEY);
      } catch {}
      return;
    }

    const elements = canvasEngine.getSceneElements();
    const basePayload = {
      active: true,
      hidden: isHidden,
      projectId: projectsModal.currentProjectId,
      title: projectsModal.currentProjectTitle || 'Novo Cenário',
      bgImageUrl: canvasEngine.bgImageUrl,
      wallTextureUrl: canvasEngine.wallTextureUrl,
      floorTextureUrl: canvasEngine.floorTextureUrl,
      updatedAt: Date.now()
    };

    try {
      const fullJson = JSON.stringify({ ...basePayload, elements });
      if (fullJson.length <= 1_500_000) {
        localStorage.setItem(SCENARIO_RECOVERY_KEY, fullJson);
      } else {
        localStorage.setItem(SCENARIO_RECOVERY_KEY, JSON.stringify(basePayload));
      }
    } catch {
      try {
        localStorage.setItem(SCENARIO_RECOVERY_KEY, JSON.stringify(basePayload));
      } catch {}
    }
  };

  // Só restaura automaticamente o cenário se o SO descartou a aba em 2º plano (wasDiscarded).
  // Ao fechar e abrir o app novamente de propósito, sempre inicia no Menu Principal (Home).
  let restoredScenarioFromBackground = false;
  try {
    const rawRecovery = localStorage.getItem(SCENARIO_RECOVERY_KEY);
    if (rawRecovery) {
      const rec = JSON.parse(rawRecovery);
      const isRecent = typeof rec?.updatedAt === 'number' && Date.now() - rec.updatedAt < 12 * 3600 * 1000;
      const wasDiscarded = Boolean((document as any).wasDiscarded);

      if (rec?.active && isRecent && wasDiscarded) {
        const storedProject = rec.projectId ? await getProject(rec.projectId) : undefined;
        const elementsToLoad =
          Array.isArray(rec.elements) && rec.elements.length > 0
            ? rec.elements
            : storedProject?.elements || [];

        if (storedProject || elementsToLoad.length > 0) {
          if (storedProject) {
            await projectsModal.loadProject({
              ...storedProject,
              elements: elementsToLoad
            });
          } else {
            await canvasEngine.loadSceneElements(elementsToLoad);
            if (rec.bgImageUrl) {
              await canvasEngine.setEnvironmentScenario(rec.bgImageUrl);
            } else if (rec.wallTextureUrl || rec.floorTextureUrl) {
              await canvasEngine.setEnvironmentTextures(rec.wallTextureUrl || null, rec.floorTextureUrl || null);
            }
            projectsModal.currentProjectTitle = rec.title || 'Novo Cenário';
            if (projectsModal.titleDisplay) {
              projectsModal.titleDisplay.textContent = projectsModal.currentProjectTitle;
            }
            screenManager.forceNavigateTo('scenario');
            canvasEngine.fitToView();
          }
          restoredScenarioFromBackground = true;
          saveScenarioRecoveryMarker(false);
        }
      }
      if (!restoredScenarioFromBackground) {
        localStorage.removeItem(SCENARIO_RECOVERY_KEY);
      }
    }
  } catch (err) {
    console.warn('Falha ao restaurar rascunho após retorno do 2º plano:', err);
  }

  if (!restoredScenarioFromBackground) {
    // Inicia na Home (e exibe a tela placeholder de Login caso o usuário ainda não tenha entrado)
    screenManager.forceNavigateTo('home');
    history.replaceState({ screen: 'home' }, '');
    if (!authScreen.isAuthenticated()) {
      authScreen.show();
    }
  } else {
    history.replaceState({ screen: 'scenario' }, '');
  }

  // Proteção contra suspensão e descarte de GPU em segundo plano no celular
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (screenManager.activeScreen === 'scenario') {
        saveScenarioRecoveryMarker(true);
        void projectsModal.flushAutosave(true);
      }
    } else if (document.visibilityState === 'visible') {
      if (screenManager.activeScreen === 'scenario') {
        saveScenarioRecoveryMarker(false);
        void canvasEngine.recoverAfterResume();
      }
    }
  });

  window.addEventListener('pagehide', () => {
    if (screenManager.activeScreen === 'scenario') {
      saveScenarioRecoveryMarker(true);
      void projectsModal.flushAutosave(true);
    }
  });

  window.addEventListener('pageshow', (e) => {
    if (screenManager.activeScreen === 'scenario' && (e.persisted || document.visibilityState === 'visible')) {
      saveScenarioRecoveryMarker(false);
      void canvasEngine.recoverAfterResume();
    }
  });

  // Interceptação global do Botão Voltar do Mobile / Navegador
  window.addEventListener('popstate', async () => {
    // 1. Se a gaveta inferior estiver aberta, fecha
    if (bottomDock?.sheetEl?.classList.contains('open')) {
      bottomDock.closeSheet();
      history.pushState({ screen: screenManager.activeScreen }, '');
      return;
    }

    // 2. Se o Estúdio de Balões estiver aberto, delega navegação com autosave/renomear
    if (screenManager.activeScreen === 'balloon-studio') {
      const handled = balloonStudioModal ? balloonStudioModal.handleBackNavigation() : false;
      if (!handled) {
        screenManager.navigateTo('home');
      }
      return;
    }

    // 3. Se modal de confirmação estiver aberto, fecha
    if (confirmModal.isOpen) {
      confirmModal.close();
      return;
    }

    if (cutoutEditorModal.isOpen) {
      cutoutEditorModal.cancel();
      return;
    }

    if (renameModal.isOpen) {
      renameModal.close();
      return;
    }

    // 4. Se outros modais flutuantes estiverem abertos, fecha
    const openModal = document.querySelector<HTMLElement>('.modal-backdrop.open');
    if (openModal) {
      openModal.classList.remove('open');
      return;
    }

    // 5. Se estiver na tela de projetos ou no Meu Acervo, volta para a tela de origem
    if (screenManager.activeScreen === 'projects') {
      projectsModal.closeProjectsScreen();
      return;
    }

    if (screenManager.activeScreen === 'my-inventory') {
      myInventoryScreen?.close();
      return;
    }

    if (screenManager.activeScreen === 'templates') {
      templatesScreen?.close();
      return;
    }

    // 6. Se estiver no cenário, pede confirmação de saída com renomeação se houver alterações
    if (screenManager.activeScreen === 'scenario') {
      const canExit = await screenManager.navigateTo('home');
      if (!canExit) {
        history.pushState({ screen: 'scenario' }, '');
      }
      return;
    }
  });

  // Alerta nativo caso feche a aba com alterações pendentes
  window.addEventListener('beforeunload', (e) => {
    if (screenManager.activeScreen === 'scenario') {
      saveScenarioRecoveryMarker(false);
    }
    if (projectsModal.hasUnsavedChanges() || Boolean(balloonStudioModal?.isDirty)) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  // 12. Desativa a Splash Screen suavemente
  HomeScreen.dismissSplashScreen(650, splashStartTime);
}

window.addEventListener('unhandledrejection', (event) => {
  console.warn('[Decoraly] Erro assíncrono capturado:', event.reason);
});

window.addEventListener('error', (event) => {
  console.warn('[Decoraly] Erro de execução capturado:', event.message);
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
