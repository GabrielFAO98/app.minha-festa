import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db, saveProject, getProject, addCustomItem, addCustomCover, deleteProject } from '../src/core/db';

describe('db (IndexedDB via Dexie)', () => {
  beforeEach(async () => {
    await db.projects.clear();
    await db.items.clear();
    await db.covers.clear();
    await db.settings.clear();
  });

  it('preserva thumbnailUrl, clientName, notes e createdAt em autosave parcial (sem thumbnail)', async () => {
    const first = await saveProject({
      id: 'proj-test-1',
      title: 'Festa da Laura',
      clientName: 'Mariana',
      notes: 'Tema Jardim',
      bgImageUrl: '/cenarios/salao1.jpg',
      thumbnailUrl: 'data:image/jpeg;base64,thumb-inicial',
      elements: []
    });

    // Simula flushAutosave(skipThumbnail = true): não envia thumbnailUrl, clientName nem notes
    const updated = await saveProject({
      id: 'proj-test-1',
      title: 'Festa da Laura',
      projectType: 'scenario',
      elements: [],
      bgImageUrl: '/cenarios/salao1.jpg'
    });

    expect(updated.thumbnailUrl).toBe('data:image/jpeg;base64,thumb-inicial');
    expect(updated.clientName).toBe('Mariana');
    expect(updated.notes).toBe('Tema Jardim');
    expect(updated.createdAt).toBe(first.createdAt);

    const persisted = await getProject('proj-test-1');
    expect(persisted?.thumbnailUrl).toBe('data:image/jpeg;base64,thumb-inicial');
  });

  it('permite limpar bgImageUrl explicitamente com null ao trocar para texturas parede/piso', async () => {
    await saveProject({
      id: 'proj-test-2',
      title: 'Cenário Foto',
      bgImageUrl: '/cenarios/salao1.jpg',
      thumbnailUrl: 'data:image/jpeg;base64,thumb'
    });

    const updated = await saveProject({
      id: 'proj-test-2',
      bgImageUrl: null,
      wallTextureUrl: '/covers/parede.jpg',
      floorTextureUrl: '/covers/piso.jpg'
    });

    expect(updated.bgImageUrl).toBeNull();
    expect(updated.wallTextureUrl).toBe('/covers/parede.jpg');
    expect(updated.floorTextureUrl).toBe('/covers/piso.jpg');
    expect(updated.thumbnailUrl).toBe('data:image/jpeg;base64,thumb');
  });

  it('renomeia projeto preservando elementos e miniatura existentes', async () => {
    await saveProject({
      id: 'proj-test-3',
      title: 'Nome Antigo',
      thumbnailUrl: 'data:image/png;base64,abc',
      bgImageUrl: '/cenarios/salao2.jpg'
    });

    const renamed = await saveProject({
      id: 'proj-test-3',
      title: 'Nome Novo'
    });

    expect(renamed.title).toBe('Nome Novo');
    expect(renamed.thumbnailUrl).toBe('data:image/png;base64,abc');
    expect(renamed.bgImageUrl).toBe('/cenarios/salao2.jpg');
  });

  it('persiste e exclui itens customizados, capas e projetos', async () => {
    const item = await addCustomItem({ name: 'Mesa Orgânica', rentalPrice: 120 });
    const cover = await addCustomCover({ name: 'Capa Safari', imageUrl: 'data:image/webp;base64,xyz' });
    const proj = await saveProject({ title: 'Projeto Teste' });

    expect(item.isCustom).toBe(true);
    expect(item.rentalPrice).toBe(120);
    expect(cover.isCustom).toBe(true);
    expect(await getProject(proj.id)).toBeDefined();

    await deleteProject(proj.id);
    expect(await getProject(proj.id)).toBeUndefined();
  });
});
