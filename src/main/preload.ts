import { contextBridge, ipcRenderer } from 'electron';
import type { AppSettings, ExecutionRequest, ExecutionResult, ProfileRecord, HistoryRecord } from '../shared/types';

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
});
