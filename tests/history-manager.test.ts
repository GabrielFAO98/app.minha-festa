import { describe, it, expect } from 'vitest';
import { SceneHistoryManager, resolveRestoredSelectionId } from '../src/core/canvas/history-manager';
import type { SceneElement } from '../src/types';

describe('SceneHistoryManager', () => {
  it('ignora snapshots idênticos, respeita maxHistory e limpa redoStack ao gravar nova ação', () => {
    const history = new SceneHistoryManager(3);

    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);

    expect(history.push('{"step":1}')).toBe(true);
    expect(history.push('{"step":1}')).toBe(false); // duplicado
    expect(history.push('{"step":2}')).toBe(true);
    expect(history.push('{"step":3}')).toBe(true);
    expect(history.push('{"step":4}')).toBe(true); // descarta step 1 (maxHistory=3)

    expect(history.undoDepth).toBe(3);
    expect(history.canUndo()).toBe(true);

    expect(history.undo()).toBe('{"step":3}');
    expect(history.canRedo()).toBe(true);
    expect(history.undo()).toBe('{"step":2}');
    expect(history.canUndo()).toBe(false); // step 2 agora é a base

    expect(history.redo()).toBe('{"step":3}');

    // Nova alteração após undo deve limpar o redoStack
    expect(history.push('{"step":5}')).toBe(true);
    expect(history.canRedo()).toBe(false);
    expect(history.redo()).toBeNull();
  });

  it('resolve corretamente a seleção restaurada priorizando o item em edição', () => {
    const elements = [
      { id: 'p1', instanceId: 'inst-1' } as SceneElement,
      { id: 'p2', instanceId: 'inst-2' } as SceneElement
    ];

    expect(resolveRestoredSelectionId(elements, 'inst-2', 'inst-1')).toBe('inst-2');
    expect(resolveRestoredSelectionId(elements, 'inst-removido', 'inst-1')).toBe('inst-1');
    expect(resolveRestoredSelectionId(elements, 'inst-removido', 'inst-outro')).toBeNull();
  });
});
