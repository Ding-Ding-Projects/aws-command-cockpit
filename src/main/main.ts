import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { spawn as nodeSpawn } from 'child_process';
import { randomUUID } from 'crypto';
import type { AppSettings, ExecutionRequest, ExecutionResult, ProfileRecord, HistoryRecord, CommandValues } from '../shared/types';
import type { AwsConfigProfile, AwsCredentialsProfile, AwsFileReadResult } from '../shared/types';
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
    height: 800,
    minWidth: 900,
    minHeight: 600,
    show: false,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#141218',
    ...(process.platform === 'darwin' ? { vibrancy: 'under-window' as const } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'AWS Command Cockpit',
  });
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

ipcMain.on('window-control', (_event, action: unknown) => {
  if (!mainWindow) return;
  if (action === 'minimize') mainWindow.minimize();
  else if (action === 'maximize') {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  } else if (action === 'close') mainWindow.close();
});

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

const AWS_DIR = path.join(process.env.USERPROFILE || app.getPath('home'), '.aws');
const AWS_CONFIG_FILE = path.join(AWS_DIR, 'config');
const AWS_CREDENTIALS_FILE = path.join(AWS_DIR, 'credentials');

function parseIniProfileName(section: string): string | null {
  const match = section.match(/^\s*(?:profile\s+)?([^:\s]+)\s*(?::\s*[^#;]+)?\s*$/);
  if (!match) return null;
  const name = match[1].trim();
  return name || null;
}

function parseIniFile(filePath: string): Array<{ section: string; values: Record<string, string>; comments: string[] }> {
  const text = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : '';
  const sections: Array<{ section: string; values: Record<string, string>; comments: string[] }> = [];
  let current: { section: string; values: Record<string, string>; comments: string[] } | null = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    const sectionMatch = line.match(/^\[([^\]]+)\]$/);
    if (sectionMatch) {
      current = { section: sectionMatch[1].trim(), values: {}, comments: [] };
      sections.push(current);
      continue;
    }
    const valueMatch = line.match(/^([^=:]+)[=:]\s*(.*)$/);
    if (current && valueMatch) {
      current.values[valueMatch[1].trim().toLowerCase()] = valueMatch[2].trim();
    }
  }
  return sections;
}

function writeIniFile(filePath: string, sections: Array<{ section: string; values: Array<[string, string]> }>): void {
  ensureDir(path.dirname(filePath));
  const lines = [
    '# Managed by AWS Command Cockpit. Existing comments and unrelated keys are preserved where possible.',
    '',
  ];
  for (const section of sections) {
    lines.push(`[${section.section}]`);
    for (const [key, value] of section.values) lines.push(`${key} = ${value}`);
    lines.push('');
  }
  const tmp = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, lines.join('\n') + '\n', 'utf-8');
  try {
    fs.renameSync(tmp, filePath);
  } catch (e: unknown) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === 'EPERM' || code === 'EACCES' || code === 'EBUSY') {
      setTimeout(() => { try { fs.renameSync(tmp, filePath); } catch { /* final failure */ } }, 300);
    }
  }
}

ipcMain.handle('read-aws-config', (): AwsFileReadResult => {
  const profiles: AwsConfigProfile[] = parseIniFile(AWS_CONFIG_FILE).map(({ section, values }) => ({
    name: parseIniProfileName(section) ?? section,
    region: values.region ?? '',
    output: values.output ?? '',
    cliPager: values.cli_pager ?? '',
    cliBinaryFormat: values.cli_binary_format ?? '',
    maxAttempts: values.max_attempts ?? '',
    retryMode: values.retry_mode ?? '',
    parameterValidation: values.parameter_validation ?? '',
    tcpKeepalive: values.tcp_keepalive ?? '',
  }));
  return { profiles, fileFound: fs.existsSync(AWS_CONFIG_FILE), filePath: AWS_CONFIG_FILE };
});

ipcMain.handle('write-aws-config', (_e, incoming: AwsConfigProfile[]): void => {
  if (!Array.isArray(incoming)) throw new Error('Invalid AWS config profile list');
  const existing = parseIniFile(AWS_CONFIG_FILE);
  const managedKeys = ['region', 'output', 'cli_pager', 'cli_binary_format', 'max_attempts', 'retry_mode', 'parameter_validation', 'tcp_keepalive'];
  const sections = incoming.map((profile, index) => {
    if (!profile?.name?.trim()) throw new Error('Every AWS config profile needs a name');
    const name = profile.name.trim();
    const prior = existing.find(item => (parseIniProfileName(item.section) ?? item.section) === name);
    const values = prior ? prior.values : {};
    for (const key of managedKeys) delete values[key];
    if (profile.region) values.region = profile.region.trim();
    if (profile.output) values.output = profile.output.trim();
    if (profile.cliPager) values.cli_pager = profile.cliPager.trim();
    if (profile.cliBinaryFormat) values.cli_binary_format = profile.cliBinaryFormat.trim();
    if (profile.maxAttempts) values.max_attempts = profile.maxAttempts.trim();
    if (profile.retryMode) values.retry_mode = profile.retryMode.trim();
    if (profile.parameterValidation) values.parameter_validation = profile.parameterValidation.trim();
    if (profile.tcpKeepalive) values.tcp_keepalive = profile.tcpKeepalive.trim();
    return { section: index === 0 && name === 'default' ? name : `profile ${name}`, values: Object.entries(values) };
  });
  writeIniFile(AWS_CONFIG_FILE, sections);
});

ipcMain.handle('read-aws-credentials', (): AwsFileReadResult => {
  const profiles: AwsCredentialsProfile[] = parseIniFile(AWS_CREDENTIALS_FILE).map(({ section, values }) => ({
    name: section,
    accessKeyId: values.aws_access_key_id ?? '',
    secretAccessKey: values.aws_secret_access_key ?? '',
    sessionToken: values.aws_session_token ?? '',
  }));
  return { profiles, fileFound: fs.existsSync(AWS_CREDENTIALS_FILE), filePath: AWS_CREDENTIALS_FILE };
});

ipcMain.handle('write-aws-credentials', (_e, incoming: AwsCredentialsProfile[]): void => {
  if (!Array.isArray(incoming)) throw new Error('Invalid AWS credentials profile list');
  const existing = parseIniFile(AWS_CREDENTIALS_FILE);
  const managedKeys = ['aws_access_key_id', 'aws_secret_access_key', 'aws_session_token'];
  const sections = incoming.map(profile => {
    if (!profile?.name?.trim()) throw new Error('Every AWS credentials profile needs a name');
    const name = profile.name.trim();
    const prior = existing.find(item => item.section === name);
    const values = prior ? prior.values : {};
    for (const key of managedKeys) delete values[key];
    if (profile.accessKeyId) values.aws_access_key_id = profile.accessKeyId.trim();
    if (profile.secretAccessKey) values.aws_secret_access_key = profile.secretAccessKey.trim();
    if (profile.sessionToken) values.aws_session_token = profile.sessionToken.trim();
    return { section: name, values: Object.entries(values) };
  });
  writeIniFile(AWS_CREDENTIALS_FILE, sections);
});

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
    if (field.id === 'profile') continue;
    if (field.id === 'query' && typeof values.query === 'string' && values.query.trim()) continue;
    if (field.id === 'noPaginate' && values.autoPaginate === false) continue;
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
