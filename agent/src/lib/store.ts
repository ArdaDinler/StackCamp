import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BankCampaignRaw, SourceStatus } from '../../../shared/types.js';

export const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../data');
const STATUS_FILE = join(DATA_DIR, 'source-status.json');

export const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);

async function readJson<T>(path: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

export async function loadStatuses(): Promise<Record<string, SourceStatus>> {
  return readJson(STATUS_FILE, {});
}

export async function saveStatuses(s: Record<string, SourceStatus>): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(STATUS_FILE, JSON.stringify(s, null, 2));
}

/** Writes banks/<slug>/latest.json and a dated copy (history is git-friendly). */
export async function saveBankCampaigns(slug: string, items: BankCampaignRaw[]): Promise<void> {
  const dir = join(DATA_DIR, 'banks', slug);
  await mkdir(dir, { recursive: true });
  const body = JSON.stringify(items, null, 2);
  await writeFile(join(dir, 'latest.json'), body);
  await writeFile(join(dir, `${new Date().toISOString().slice(0, 10)}.json`), body);
}
