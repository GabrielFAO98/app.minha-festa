import type { SceneElement } from '../../types';

export interface SceneSnapshotPayload {
  elements: SceneElement[];
  selectedInstanceId: string | null;
  wallTextureUrl: string | null;
  floorTextureUrl: string | null;
  bgImageUrl: string | null;
}

/**
 * Gerenciador puro de pilha Desfazer/Refazer (Undo/Redo) para snapshots serializados do palco.
 */
export class SceneHistoryManager {
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private readonly maxHistory: number;

  constructor(maxHistory = 35) {
    this.maxHistory = Math.max(2, maxHistory);
  }

  push(snapshotJson: string): boolean {
    const lastSnapshot = this.undoStack[this.undoStack.length - 1];
    if (lastSnapshot === snapshotJson) return false;

    this.undoStack.push(snapshotJson);
    if (this.undoStack.length > this.maxHistory) {
      this.undoStack.shift();
    }

    this.redoStack = [];
    return true;
  }

  canUndo(): boolean {
    return this.undoStack.length > 1;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  undo(): string | null {
    if (!this.canUndo()) return null;
    const currentState = this.undoStack.pop()!;
    this.redoStack.push(currentState);
    return this.undoStack[this.undoStack.length - 1] ?? null;
  }

  redo(): string | null {
    if (!this.canRedo()) return null;
    const nextState = this.redoStack.pop()!;
    this.undoStack.push(nextState);
    return nextState;
  }

  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }

  get undoDepth(): number {
    return this.undoStack.length;
  }

  get redoDepth(): number {
    return this.redoStack.length;
  }
}

/**
 * Decide qual elemento deve permanecer selecionado após restaurar um snapshot do histórico.
 */
export function resolveRestoredSelectionId(
  elements: SceneElement[],
  preferredSelectionId: string | null,
  snapshotSelectionId: string | null
): string | null {
  const hasId = (targetId: string | null): boolean =>
    Boolean(targetId && elements.some((e) => e.instanceId === targetId || e.id === targetId));

  if (hasId(preferredSelectionId)) return preferredSelectionId;
  if (hasId(snapshotSelectionId)) return snapshotSelectionId;
  return null;
}
