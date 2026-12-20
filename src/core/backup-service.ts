import { db, type CoverItemRecord } from './db';
import type { PresetItem, ProjectData } from '../types';

export const BACKUP_SCHEMA_VERSION = 1;

export interface DecoralyBackupPayload {
  app: 'decoraly';
  schemaVersion: 1;
  exportedAt: string;
  data: {
    projects: ProjectData[];
    customItems: PresetItem[];
    customCovers: CoverItemRecord[];
  };
}

export interface BackupImportResult {
  mode: 'merge' | 'replace';
  projectsImported: number;
  itemsImported: number;
  coversImported: number;
  skipped: number;
}

function isCustomCover(cover: CoverItemRecord): boolean {
  return Boolean(cover.isCustom || cover.themeName === 'Minhas Estampas');
}

/**
 * Coleta apenas os dados do usuário no IndexedDB (projetos, peças próprias e capas próprias),
 * excluindo presets de fábrica e caches temporários descartáveis (como ai_realism_cache_v4).
 */
export async function exportBackupPayload(): Promise<DecoralyBackupPayload> {
  const [projects, allItems, allCovers] = await Promise.all([
    db.projects.toArray(),
    db.items.toArray(),
    db.covers.toArray()
  ]);

  const customItems = allItems.filter((item) => Boolean(item.isCustom));
  const customCovers = allCovers.filter(isCustomCover).map((cover) => ({
    ...cover,
    isCustom: true
  }));

  return {
    app: 'decoraly',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      projects,
      customItems,
      customCovers
    }
  };
}

function isValidRecordWithId(record: unknown): record is { id: string } {
  return (
    typeof record === 'object' &&
    record !== null &&
    typeof (record as { id?: unknown }).id === 'string' &&
    (record as { id: string }).id.trim().length > 0
  );
}

/**
 * Analisa e valida rigorosamente o JSON de um arquivo de backup do Decoraly.
 */
export function parseAndValidateBackup(rawText: string): DecoralyBackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Arquivo inválido: não é um JSON legível.');
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Estrutura de backup inválida.');
  }

  const candidate = parsed as Record<string, unknown>;
  if (candidate.app !== 'decoraly') {
    throw new Error('Este arquivo não é um backup válido do Decoraly.');
  }

  if (candidate.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new Error(`Versão de backup não suportada (${String(candidate.schemaVersion)}).`);
  }

  const data = candidate.data as Record<string, unknown> | undefined;
  if (!data || typeof data !== 'object') {
    throw new Error('Dados do backup ausentes ou corrompidos.');
  }

  if (!Array.isArray(data.projects) || !Array.isArray(data.customItems) || !Array.isArray(data.customCovers)) {
    throw new Error('Estrutura interna do backup incompleta (projetos, acervo ou capas).');
  }

  const projects = data.projects.filter(isValidRecordWithId) as ProjectData[];
  const customItems = (data.customItems.filter(isValidRecordWithId) as PresetItem[]).map((item) => ({
    ...item,
    isCustom: true
  }));
  const customCovers = (data.customCovers.filter(isValidRecordWithId) as CoverItemRecord[]).map((cover) => ({
    ...cover,
    isCustom: true
  }));

  return {
    app: 'decoraly',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: typeof candidate.exportedAt === 'string' ? candidate.exportedAt : new Date().toISOString(),
    data: {
      projects,
      customItems,
      customCovers
    }
  };
}

/**
 * Restaura um backup de forma atômica via transação Dexie.
 * - 'merge': preserva dados locais e importa registros novos ou mais recentes (por updatedAt/createdAt).
 * - 'replace': substitui projetos e itens/capas customizados mantendo intactos os presets de fábrica.
 */
export async function importBackupPayload(
  payload: DecoralyBackupPayload,
  mode: 'merge' | 'replace' = 'merge'
): Promise<BackupImportResult> {
  let projectsImported = 0;
  let itemsImported = 0;
  let coversImported = 0;
  let skipped = 0;

  await db.transaction('rw', db.projects, db.items, db.covers, async () => {
    if (mode === 'replace') {
      await db.projects.clear();

      const existingCustomItemIds = (await db.items.toArray())
        .filter((i) => Boolean(i.isCustom))
        .map((i) => i.id);
      if (existingCustomItemIds.length > 0) {
        await db.items.bulkDelete(existingCustomItemIds);
      }

      const existingCustomCoverIds = (await db.covers.toArray())
        .filter(isCustomCover)
        .map((c) => c.id);
      if (existingCustomCoverIds.length > 0) {
        await db.covers.bulkDelete(existingCustomCoverIds);
      }

      if (payload.data.projects.length > 0) {
        await db.projects.bulkPut(payload.data.projects);
        projectsImported = payload.data.projects.length;
      }
      if (payload.data.customItems.length > 0) {
        await db.items.bulkPut(payload.data.customItems.map((item) => ({ ...item, isCustom: true })));
        itemsImported = payload.data.customItems.length;
      }
      if (payload.data.customCovers.length > 0) {
        await db.covers.bulkPut(payload.data.customCovers.map((cover) => ({ ...cover, isCustom: true })));
        coversImported = payload.data.customCovers.length;
      }
      return;
    }

    // Modo 'merge' seguro
    const existingProjects = new Map((await db.projects.toArray()).map((p) => [p.id, p]));
    const projectsToPut: ProjectData[] = [];
    for (const proj of payload.data.projects) {
      const current = existingProjects.get(proj.id);
      if (!current || (proj.updatedAt || 0) >= (current.updatedAt || 0)) {
        projectsToPut.push(proj);
      } else {
        skipped += 1;
      }
    }
    if (projectsToPut.length > 0) {
      await db.projects.bulkPut(projectsToPut);
      projectsImported = projectsToPut.length;
    }

    const existingItems = new Map((await db.items.toArray()).map((i) => [i.id, i]));
    const itemsToPut: PresetItem[] = [];
    for (const item of payload.data.customItems) {
      const current = existingItems.get(item.id);
      if (!current) {
        itemsToPut.push({ ...item, isCustom: true });
      } else if (current.isCustom && (item.createdAt || 0) >= (current.createdAt || 0)) {
        itemsToPut.push({ ...item, isCustom: true });
      } else {
        skipped += 1;
      }
    }
    if (itemsToPut.length > 0) {
      await db.items.bulkPut(itemsToPut);
      itemsImported = itemsToPut.length;
    }

    const existingCovers = new Map((await db.covers.toArray()).map((c) => [c.id, c]));
    const coversToPut: CoverItemRecord[] = [];
    for (const cover of payload.data.customCovers) {
      const current = existingCovers.get(cover.id);
      if (!current || isCustomCover(current)) {
        coversToPut.push({ ...cover, isCustom: true });
      } else {
        skipped += 1;
      }
    }
    if (coversToPut.length > 0) {
      await db.covers.bulkPut(coversToPut);
      coversImported = coversToPut.length;
    }
  });

  return {
    mode,
    projectsImported,
    itemsImported,
    coversImported,
    skipped
  };
}

/**
 * Gera e faz download do arquivo .decoraly.json usando Blob/ObjectURL (seguro para mobile).
 */
export async function downloadBackupFile(): Promise<DecoralyBackupPayload> {
  const payload = await exportBackupPayload();
  const json = JSON.stringify(payload);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `decoraly-backup-${dateStamp}.decoraly.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return payload;
}
