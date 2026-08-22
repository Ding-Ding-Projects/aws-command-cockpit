import { contextBridge, ipcRenderer } from 'electron';
import type { AppSettings, ExecutionRequest, ExecutionResult, ProfileRecord, HistoryRecord, AwsConfigProfile, AwsCredentialsProfile, AwsFileReadResult } from '../shared/types';

contextBridge.exposeInMainWorld('cockpitApi', {
  windowControl: (action: 'minimize' | 'maximize' | 'close') => ipcRenderer.send('window-control', action),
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

function hideStartupSplash(): void {
  const splash = document.getElementById('startup-splash');
  if (splash) splash.remove();
}

function watchRendererInitialization(): void {
  const root = document.getElementById('app-root');
  if (!root) return;
  if (root.childElementCount > 0) {
    hideStartupSplash();
    return;
  }
  const observer = new MutationObserver(() => {
    if (root.childElementCount > 0) {
      observer.disconnect();
      hideStartupSplash();
    }
  });
  observer.observe(root, { childList: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', watchRendererInitialization);
} else {
  watchRendererInitialization();
}
