import { contextBridge, ipcRenderer } from 'electron';
import type { AppSettings, ExecutionRequest, ExecutionResult, ProfileRecord, HistoryRecord, AwsConfigProfile, AwsCredentialsProfile, AwsFileReadResult } from '../shared/types';

contextBridge.exposeInMainWorld('cockpitApi', {
  getSpecs: () => ipcRenderer.invoke('get-specs'),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (s: AppSettings) => ipcRenderer.invoke('save-settings', s),
  executeCommand: (req: ExecutionRequest): Promise<ExecutionResult> => ipcRenderer.invoke('execute-command', req),
  loadProfiles: (): Promise<ProfileRecord[]> => ipcRenderer.invoke('load-profiles'),
  saveProfiles: (p: ProfileRecord[]) => ipcRenderer.invoke('save-profiles', p),
  listHistory: (): Promise<HistoryRecord[]> => ipcRenderer.invoke('list-history'),
  saveHistoryRecord: (r: HistoryRecord) => ipcRenderer.invoke('save-history-record', r),
  openInEditor: (target: string) => ipcRenderer.invoke('open-in-editor', target),
  readAwsConfig: (): Promise<AwsFileReadResult> => ipcRenderer.invoke('read-aws-config'),
  writeAwsConfig: (profiles: AwsConfigProfile[]) => ipcRenderer.invoke('write-aws-config', profiles),
  readAwsCredentials: (): Promise<AwsFileReadResult> => ipcRenderer.invoke('read-aws-credentials'),
  writeAwsCredentials: (profiles: AwsCredentialsProfile[]) => ipcRenderer.invoke('write-aws-credentials', profiles),
});
