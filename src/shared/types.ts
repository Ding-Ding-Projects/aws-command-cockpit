import type { AwsCommandSpec } from './aws-command-schema';

export type LanguageMode = 'en' | 'zh-hk' | 'bilingual';

export interface AppSettings {
  languageMode: LanguageMode;
  englishFunnyLevel: number;
  cantoneseFunnyLevel: number;
  showDialogEmoji: boolean;
  schoolModeEnabled: boolean;
  narratorEnabled: boolean;
  narratorLanguage: LanguageMode;
  narratorRate: number;
  narratorPitch: number;
  adhdFocus: boolean;
  adhdLowStimulation: boolean;
  adhdTimeAwareness: boolean;
  adhdOneThingAtATime: boolean;
  adhdMomentum: boolean;
  tabDockEdge: 'left' | 'right' | 'top' | 'bottom';
  theme: 'light' | 'dark' | 'system';
  seedColor: string;
  fontFamily: string;
  fontSizeScale: number;
  rainbowDurationSeconds: number;
}

export interface CommandValues {
  readonly [key: string]: unknown;
}

export interface ExecutionRequest {
  specId: string;
  values: CommandValues;
}

export interface ExecutionResult {
  id: string;
  commandLine: string[];
  exitCode: number;
  stdout: string;
  stderr: string;
  startedAt: string;
  durationMs: number;
  context: {
    profile: string;
    region: string;
  };
}

export interface ProfileRecord {
  name: string;
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string;
  region: string;
  outputFormat: 'json' | 'table' | 'text' | 'yaml';
}

export interface AwsConfigProfile {
  name: string;
  region: string;
  output: string;
  cliPager: string;
  cliBinaryFormat: string;
  maxAttempts: string;
  retryMode: string;
  parameterValidation: string;
  tcpKeepalive: string;
}

export interface AwsCredentialsProfile {
  name: string;
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string;
}

export interface AwsFileReadResult {
  profiles: AwsConfigProfile[] | AwsCredentialsProfile[];
  fileFound: boolean;
  filePath: string;
}

export interface HistoryRecord {
  id: string;
  timestamp: string;
  request: ExecutionRequest;
  result: ExecutionResult;
}

export interface SettingsSnapshot {
  settings: AppSettings;
  specs: readonly AwsCommandSpec[];
}
