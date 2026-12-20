import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db, addCustomItem, addCustomCover, saveProject } from '../src/core/db';
import {
  BACKUP_SCHEMA_VERSION,
  exportBackupPayload,
  parseAndValidateBackup,
  importBackupPayload
} from '../src/core/backup-service';

describe('backup-service', () => {
  beforeEach(async () => {
    await db.projects.clear();
    await db.items.clear();
    await db.covers.clear();
    await db.settings.clear();
  });

  it('exporta apenas projetos e itens/capas customizados, ignorando presets de fábrica e cache de IA', async () => {
    // Preset de fábrica
    await db.items.put({
      id: 'preset-fabrica',
      name: 'Cilindro Padrão',
      category: 'cilindros',
      type: 'cylinder',
      widthCm: 50,
      heightCm: 80,
      previewUrl: '/items/c.png',
      isCustom: false,
      stockQuantity: 1,
      rentalPrice: 40
    });
    await db.covers.put({
      id: 'cover-fabrica',
      themeName: 'Safari',
      name: 'Capa Padrão',
      targetType: 'all',
      imageUrl: '/covers/safari.jpg',
      isCustom: false
    });
    // Cache temporário de IA (não deve entrar no backup)
    await db.settings.put({ key: 'ai_realism_cache_v4', value: [{ hash: 'h', dataUrl: 'huge-base64' }] });

    // Dados do usuário
    await addCustomItem({ name: 'Mesa Minha', rentalPrice: 150 });
    await addCustomCover({ name: 'Estampa Cliente', imageUrl: 'data:image/webp;base64,abc' });
    await saveProject({ id: 'proj-1', title: 'Aniversário Ana', elements: [] });

    const payload = await exportBackupPayload();

    expect(payload.app).toBe('decoraly');
    expect(payload.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
    expect(payload.data.projects).toHaveLength(1);
    expect(payload.data.customItems).toHaveLength(1);
    expect(payload.data.customItems[0].name).toBe('Mesa Minha');
    expect(payload.data.customCovers).toHaveLength(1);
    expect(payload.data.customCovers[0].name).toBe('Estampa Cliente');
  });

  it('rejeita JSON corrompido ou de outra aplicação', () => {
    expect(() => parseAndValidateBackup('{invalido')).toThrow(/JSON/);
    expect(() => parseAndValidateBackup(JSON.stringify({ app: 'outro', schemaVersion: 1, data: {} }))).toThrow(/Decoraly/);
    expect(() => parseAndValidateBackup(JSON.stringify({ app: 'decoraly', schemaVersion: 99, data: {} }))).toThrow(/Versão/);
  });

  it('mescla backup sem apagar projetos locais e preserva presets de fábrica ao substituir', async () => {
    await db.items.put({
      id: 'preset-fabrica',
      name: 'Cilindro Padrão',
      category: 'cilindros',
      type: 'cylinder',
      widthCm: 50,
      heightCm: 80,
      previewUrl: '/items/c.png',
      isCustom: false,
      stockQuantity: 1,
      rentalPrice: 40
    });
    await saveProject({ id: 'proj-local', title: 'Projeto Local', elements: [] });

    const rawBackup = JSON.stringify({
      app: 'decoraly',
      schemaVersion: 1,
      exportedAt: '2026-12-20T12:00:00.000Z',
      data: {
        projects: [{ id: 'proj-backup', title: 'Projeto Backup', projectType: 'scenario', elements: [], updatedAt: Date.now() }],
        customItems: [
          {
            id: 'custom-1',
            name: 'Vaso Dourado',
            category: 'acessorios',
            type: 'generic',
            widthCm: 25,
            heightCm: 40,
            previewUrl: 'data:image/webp;base64,vaso',
            isCustom: true,
            stockQuantity: 1,
            rentalPrice: 35
          }
        ],
        customCovers: []
      }
    });

    const parsed = parseAndValidateBackup(rawBackup);

    // 1. Modo merge mantém proj-local e adiciona proj-backup + custom-1
    const mergeResult = await importBackupPayload(parsed, 'merge');
    expect(mergeResult.projectsImported).toBe(1);
    expect(mergeResult.itemsImported).toBe(1);
    expect(await db.projects.count()).toBe(2);

    // 2. Modo replace troca projetos e itens custom, mas mantém preset-fabrica intacto
    const replaceResult = await importBackupPayload(parsed, 'replace');
    expect(replaceResult.projectsImported).toBe(1);
    expect(await db.projects.count()).toBe(1);
    expect((await db.projects.get('proj-backup'))?.title).toBe('Projeto Backup');
    expect(await db.items.get('preset-fabrica')).toBeDefined();
    expect(await db.items.get('custom-1')).toBeDefined();
  });
});
