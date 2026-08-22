import type { AppSettings, AwsCommandSpec, AwsCommandField, ExecutionResult, HistoryRecord, ProfileRecord, CommandValues } from '../shared/types';
import { AWS_COMMAND_SPECS } from '../shared/aws-command-schema';

declare global {
  interface Window {
    cockpitApi: {
      getSpecs(): Promise<readonly AwsCommandSpec[]>;
      getSettings(): Promise<AppSettings>;
      saveSettings(s: AppSettings): Promise<void>;
      executeCommand(req: { specId: string; values: CommandValues }): Promise<ExecutionResult>;
      loadProfiles(): Promise<ProfileRecord[]>;
      saveProfiles(p: ProfileRecord[]): Promise<void>;
      listHistory(): Promise<HistoryRecord[]>;
      saveHistoryRecord(r: HistoryRecord): Promise<void>;
      openInEditor(target: string): Promise<void>;
    };
  }
}

let settings: AppSettings;

function t(en: string, zhHant: string): string {
  switch (settings?.languageMode) {
    case 'zh-hk': return zhHant;
    case 'bilingual': return en + ' \u00b7 ' + zhHant;
    default: return en;
  }
}