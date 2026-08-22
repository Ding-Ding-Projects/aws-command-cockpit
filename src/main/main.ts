import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { spawn as nodeSpawn } from 'child_process';
import { randomUUID } from 'crypto';
import type { AppSettings, ExecutionRequest, ExecutionResult, ProfileRecord, HistoryRecord, CommandValues } from '../shared/types';
import { AWS_COMMAND_SPECS } from '../shared/aws-command-schema';
import type { AwsCommandSpec } from '../shared/aws-command-schema';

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
ipcMain.handle('get-settings', (): AppSettings => readJson<AppSettings>(SETTINGS_FILE) ?? DEFAULT_SETTINGS);
ipcMain.handle('save-settings', (_e, s: AppSettings) => writeJson(SETTINGS_FILE, s));

ipcMain.handle('execute-command', async (_e, req: ExecutionRequest): Promise<ExecutionResult> => {
  const spec = AWS_COMMAND_SPECS.find(s => s.id === req.specId);
  if (!spec) throw new Error(`Unknown command spec: ${req.specId}`);
  const args = buildArgs(spec, req.values);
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
      resolve({
        id: randomUUID(),
        commandLine: ['aws', system args],
        exitCode: code ?? -1,
        stdout,
        stderr,
        startedAt,
        durationMs: Date.now() - startMs,
      });
    });
  });
});
