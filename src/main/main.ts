import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { spawn as nodeSpawn } from 'child_process';
import { randomUUID } from 'crypto';
import type { AppSettings, ExecutionRequest, ExecutionResult, ProfileRecord, HistoryRecord, CommandValues } from '../shared/types';
import { AWS_COMMAND_SPECS } from '../shared/aws-command-schema';
import type { AwsCommandSpec, AwsCommandField } from '../shared/aws-command-schema';
import { AWS_SERVICE_CATEGORIES } from '../shared/aws-command-schema';

export interface RuntimeStatus {
  readonly activeProfile: string;
  readonly region: string;
  readonly connection: 'connected' | 'offline' | 'unknown';
  readonly version: string;
}

const APP_DATA_DIR = path.join(app.getPath('userData'), 'aws-command-cockpit');
const SETTINGS_FILE = path.join(APP_DATA_DIR, 'settings.json');
const PROFILES_FILE = path.join(APP_DATA_DIR, 'profiles.json');
const HISTORY_DIR = path.join(APP_DATA_DIR, 'history');

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

ensureDir(APP_DATA_DIR);
ensureDir(HISTORY_DIR);

function readJson<T>(file: string): T | null {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
  } catch {
    return null;
  }
}

function writeJson(file: string, data: unknown): void {
  const tmp = `${file}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  try {
    fs.renameSync(tmp, file);
  } catch (e: unknown) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === 'EPERM' || code === 'EACCES' || code === 'EBUSY') {
      setTimeout(() => {
        try { fs.renameSync(tmp, file); } catch { /* final failure */ }
      }, 300);
    }
  }
}

const DEFAULT_SETTINGS: AppSettings = {
  languageMode: 'en',
  englishFunnyLevel: 5,
  cantoneseFunnyLevel: 5,
  showDialogEmoji: true,
  schoolModeEnabled: false,
  narratorEnabled: false,
  narratorLanguage: 'en',
  narratorRate: 1.0,
  narratorPitch: 1.0,
  adhdFocus: false,
  adhdLowStimulation: false,
  adhdTimeAwareness: false,
  adhdOneThingAtATime: false,
  adhdMomentum: false,
  tabDockEdge: 'left',
  theme: 'system',
  seedColor: '#6750a4',
  fontFamily: "'Segoe UI', Roboto, sans-serif",
  fontSizeScale: 1,
  rainbowDurationSeconds: 12,
};

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'AWS Command Cockpit',
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('get-specs', () => AWS_COMMAND_SPECS);
ipcMain.handle('get-categories', () => AWS_SERVICE_CATEGORIES);
ipcMain.handle('get-runtime-status', (): RuntimeStatus => ({
  activeProfile: process.env.AWS_PROFILE ?? 'default',
  region: process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? 'us-east-1',
  connection: process.env.AWS_PROFILE ? 'connected' : 'unknown',
  version: app.getVersion(),
}));
ipcMain.handle('get-settings', (): AppSettings => readJson<AppSettings>(SETTINGS_FILE) ?? DEFAULT_SETTINGS);
ipcMain.handle('save-settings', (_e, s: AppSettings) => writeJson(SETTINGS_FILE, s));

function appendCommandValue(args: string[], field: AwsCommandField, value: unknown): void {
  if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)) return;
  if (!field.cli) {
    if (field.id === 'source') args.push(value as string);
    else if (field.id === 'destination') args.push(value as string);
    return;
  }
  if (field.control === 'switch') {
    if (Boolean(value)) args.push(field.cli);
    return;
  }
  if (Array.isArray(value)) args.push(field.cli, ...value.map(String));
  else args.push(field.cli, String(value));
}

ipcMain.handle('execute-command', async (_e, req: ExecutionRequest): Promise<ExecutionResult> => {
  const spec = AWS_COMMAND_SPECS.find(s => s.id === req.specId);
  if (!spec) throw new Error(`Unknown command spec: ${req.specId}`);
  const args = ['--output', 'json'];
  const values = req.values ?? {};
  const selectedProfile = typeof values.profile === 'string' && values.profile.trim() ? values.profile.trim() : process.env.AWS_PROFILE;
  const selectedRegion = typeof values.region === 'string' && values.region.trim() ? values.region.trim() : undefined;
  if (selectedProfile) args.push('--profile', selectedProfile);
  if (selectedRegion) args.push('--region', selectedRegion);

  // Cockpit-owned execution controls are translated here so command cards remain
  // focused on their native AWS parameters.
  if (!spec.fields.some(field => field.id === 'dryRun') && spec.destructive && values.dryRun === true) {
    args.push('--dry-run');
  }
  if (typeof values.query === 'string' && values.query.trim()) args.push('--query', values.query.trim());
  if (!values.autoPaginate) args.push('--no-auto-paginate');

  const pageSize = Number(values.pageSize);
  if (Number.isFinite(pageSize) && pageSize > 0) {
    const nativeSizeField = spec.fields.find(field => ['maxItems', 'maxResults', 'limit'].includes(field.id));
    if (nativeSizeField && values[nativeSizeField.id] === undefined) args.push(nativeSizeField.cli, String(Math.trunc(pageSize)));
    else if (!nativeSizeField) args.push('--max-items', String(Math.trunc(pageSize)));
  }
  if (typeof values.startingToken === 'string' && values.startingToken.trim()) {
    args.push('--starting-token', values.startingToken.trim());
  }

  for (const field of spec.fields) {
    if (field.id === 'region') continue;
    appendCommandValue(args, field, values[field.id]);
  }

  const startedAt = new Date().toISOString();
  const startMs = Date.now();
  return new Promise<ExecutionResult>((resolve, reject) => {
    const proc = nodeSpawn('aws', args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    proc.stdout?.on('data', (d: Buffer) => { stdout += d.toString(); });
    proc.stderr?.on('data', (d: Buffer) => { stderr += d.toString(); });
    proc.on('error', (err) => { reject(err); });
    proc.on('close', (code) => {
      const result: ExecutionResult = {
        id: randomUUID(),
        commandLine: ['aws', ...args],
        exitCode: code ?? -1,
        stdout,
        stderr,
        startedAt,
        durationMs: Date.now() - startMs,
        context: {
          profile: selectedProfile ?? 'default',
          region: selectedRegion ?? process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? 'us-east-1',
        },
      };
      resolve(result);
    });
  });
});
