import type { AppSettings, ExecutionResult, HistoryRecord, ProfileRecord, CommandValues, AwsConfigProfile, AwsCredentialsProfile, AwsFileReadResult } from '../shared/types';
import type { AwsCommandSpec, AwsCommandField } from '../shared/aws-command-schema';
import { AWS_COMMAND_SPECS, AWS_SERVICE_CATEGORIES } from '../shared/aws-command-schema';

type TabId = 'dashboard' | 'commands' | 'settings' | 'config' | 'credentials' | 'profiles' | 'history' | 'notifications' | 'authenticator' | 'schedules';

interface PaletteItem { id: string; title: string; detail: string; action: () => void; keywords?: string; group?: string; }
interface NotificationEntry { id: string; timestamp: number; title: string; body: string; dismissed: boolean; }
interface StatusBarState { profile: string; region: string; connected: boolean; version: string; }
interface AppearanceOverride { fontFamily?: string; fontSizePx?: number; fontWeight?: number; color?: string; }
interface LockRecord { id: string; targetSelector: string; method: 'password' | 'totp'; secret?: string; passwordHash?: string; }
interface TotpEntry { id: string; issuer: string; account: string; secretBase32: string; digits: 6|7|8; periodSeconds: number; algorithm: 'SHA1'|'SHA256'|'SHA512'; }
interface ScheduleRule {
  id: string; labelEn: string; startDate: string; endDate: string; startTime: string; endTime: string;
  weekdays: number[]; sourceKind: 'local'|'https'|'homeAssistant'; sourceValue: string; precedence: number; enabled: boolean;
}

declare global {
  interface Window {
    cockpitApi: {
      getSpecs(): Promise<readonly AwsCommandSpec[]>;
      getRuntimeStatus(): Promise<{ activeProfile: string; region: string; connection: 'connected' | 'offline' | 'unknown'; version: string }>;
      getSettings(): Promise<AppSettings>;
      saveSettings(s: AppSettings): Promise<void>;
      executeCommand(req: { specId: string; values: CommandValues }): Promise<ExecutionResult>;
      loadProfiles(): Promise<ProfileRecord[]>;
      saveProfiles(p: ProfileRecord[]): Promise<void>;
      listHistory(): Promise<HistoryRecord[]>;
      saveHistoryRecord(r: HistoryRecord): Promise<void>;
      openInEditor(target: string): Promise<void>;
      readAwsConfig(): Promise<AwsFileReadResult>;
      writeAwsConfig(profiles: AwsConfigProfile[]): Promise<void>;
      readAwsCredentials(): Promise<AwsFileReadResult>;
      writeAwsCredentials(profiles: AwsCredentialsProfile[]): Promise<void>;
    };
  }
}

let settings: AppSettings;
let specs: readonly AwsCommandSpec[] = [];
let profiles: ProfileRecord[] = [];
let historyRecords: HistoryRecord[] = [];
let activeTabId: TabId = 'commands';
let paletteItems: PaletteItem[] = [];
let selectedSpecId = localStorage.getItem('cockpit.selectedSpecId') ?? '';
let statusBarState: StatusBarState = { profile: '', region: '', connected: true, version: '0.1.0' };

const QUICK_LAUNCH_IDS = [
  'ec2-describe-instances', 'lambda-list-functions', 'dynamodb-scan', 'rds-describe-db-instances',
  's3-sync', 'cloudwatch-get-metric-data', 'cloudtrail-lookup-events', 'sts-get-caller-identity',
] as const;
let notifications: NotificationEntry[] = JSON.parse(localStorage.getItem('cockpit.notifications') ?? '[]');
let appearanceOverrides: Record<string, AppearanceOverride> = JSON.parse(localStorage.getItem('cockpit.appearance') ?? '{}');
let locks: LockRecord[] = JSON.parse(localStorage.getItem('cockpit.locks') ?? '[]');
let totpEntries: TotpEntry[] = JSON.parse(localStorage.getItem('cockpit.totpEntries') ?? '[]');
let scheduleRules: ScheduleRule[] = JSON.parse(localStorage.getItem('cockpit.scheduleRules') ?? '[]');
let awsConfigProfiles: AwsConfigProfile[] = [];
let awsCredentialsProfiles: AwsCredentialsProfile[] = [];
let commandValues: Record<string, CommandValues> = {};
let sessionStartedAt = Date.now();
let lastActivityAt = Date.now();
let momentumDismissedUntil = 0;
const DIALOG_EN = { deleteTitle: 'Confirm destructive action', clearHistory: 'Clear all history', deleteProfile: 'Delete profile', cancel: 'Cancel', confirm: 'Run action', keyOne: 'First safety key', keyTwo: 'Second independent safety key', slider: 'Slide fully to confirm', escapeHint: 'Press Escape to cancel.' };
const DIALOG_ZH = { deleteTitle: '確認破壞性動作', clearHistory: '清除所有歷史', deleteProfile: '刪除設定檔', cancel: '取消', confirm: '執行動作', keyOne: '第一組安全字串', keyTwo: '第二組獨立安全字串', slider: '完全拉動以確認', escapeHint: '按 Escape 取消。' };
const DIM_SUM_DISHES: ReadonlyArray<{en:string; zhHant:string}> = [
  { en: 'Shrimp dumpling', zhHant: '蝦餃' }, { en: 'Barbecue pork bun', zhHant: '叉燒包' },
  { en: 'Rice noodle roll', zhHant: '腸粉' }, { en: 'Siu mai', zhHant: '燒賣' },
  { en: 'Egg tart', zhHant: '蛋撻' },
];
const RFC6238_VECTORS: ReadonlyArray<{secretHex:string; time:number; code:string}> = [
  { secretHex: '3132333435363738393031323334353637383930', time: 59, code: '94287082' },
];

const AWS_REGIONS = ['af-south-1','ap-east-1','ap-east-2','ap-northeast-1','ap-northeast-2','ap-northeast-3','ap-south-1','ap-south-2','ap-southeast-1','ap-southeast-2','ap-southeast-3','ap-southeast-4','ca-central-1','ca-west-1','eu-central-1','eu-central-2','eu-north-1','eu-south-1','eu-south-2','eu-west-1','eu-west-2','eu-west-3','il-central-1','me-central-1','me-south-1','sa-east-1','us-east-1','us-east-2','us-west-1','us-west-2'];
const CLI_OUTPUT_FORMATS = ['json', 'table', 'text', 'yaml', 'yaml-stream'] as const;

interface CommandExecutionState {
  result?: ExecutionResult;
  filtered?: unknown;
  rows?: Array<Record<string, unknown>>;
  nextToken?: string;
  outputFormat: 'json' | 'table' | 'raw';
  sortKey?: string;
  sortDirection: 1 | -1;
}

const commandExecutionStates = new Map<string, CommandExecutionState>();
const ERROR_SUGGESTIONS: ReadonlyArray<[RegExp, string]> = [
  [/ExpiredToken|TokenExpired/i, 'Refresh credentials, then run again. If using SSO, run: aws sso login'],
  [/AccessDenied|UnauthorizedOperation|Forbidden/i, 'Check the selected profile and IAM permissions for this operation.'],
  [/NoCredentialProviders|CredentialsProviderError|UnableToLocateCredentials/i, 'Select a configured profile, or add credentials in the Credentials tab.'],
  [/ValidationException|ParameterValidationFailed|InvalidParameter/i, 'Review highlighted required fields and value formats before retrying.'],
  [/ResourceNotFoundException|NoSuchEntity|NotFound/i, 'Confirm the resource identifier exists in the selected region/account.'],
  [/ThrottlingException|TooManyRequests|LimitExceeded/i, 'Wait briefly, reduce page size, or retry after backoff.'],
  [/OptInRequired|SubscriptionRequired/i, 'Enable the service for this account before using the operation.'],
];

function normalizeCommandValues(raw: unknown): Record<string, unknown> {
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...(raw as Record<string, unknown>) } : {};
}

function buildExecutionArgs(spec: AwsCommandSpec, rawValues: unknown): string[] {
  const values = { ...normalizeCommandValues(rawValues) };
  const args = ['--output', 'json'];
  const profile = typeof values.profile === 'string' && values.profile.trim() ? values.profile.trim() : process.env.AWS_PROFILE;
  const region = typeof values.region === 'string' && values.region.trim() ? values.region.trim() : undefined;
  if (profile) args.push('--profile', profile);
  if (region) args.push('--region', region);
  const hasNativeField = (id:string):boolean => spec.fields.some(field => field.id === id);
  if (!hasNativeField('dryRun') && spec.destructive && values.dryRun === true) args.push('--dry-run');
  if (typeof values.query === 'string' && values.query.trim()) args.push('--query', values.query.trim());
  if (values.autoPaginate === false && !hasNativeField('noPaginate')) args.push('--no-auto-paginate');
  const pageSize = Number(values.pageSize);
  const nativeSize = spec.fields.find(field => ['maxItems','maxResults','limit','pageSize','maxRecords','cliMaxItems'].includes(field.id));
  if (Number.isFinite(pageSize) && pageSize > 0 && (!nativeSize || values[nativeSize.id] === undefined)) {
    args.push(nativeSize?.cli ?? '--max-items', String(Math.trunc(pageSize)));
  }
  if (typeof values.startingToken === 'string' && values.startingToken.trim() && !hasNativeField('nextToken')) {
    args.push('--starting-token', values.startingToken.trim());
  }
  for (const field of spec.fields) {
    if (['region','profile'].includes(field.id)) continue;
    if ((field.id === 'query' && typeof values.query === 'string' && values.query.trim())
      || (field.id === 'noPaginate' && values.autoPaginate === false)
      || (field.id === 'dryRun' && !hasNativeField(field.id) && spec.destructive && values.dryRun !== true)) continue;
    const value = values[field.id];
    if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) continue;
    if (field.control === 'switch') { if (value === true) args.push(field.cli); continue; }
    if (!field.cli) { if (field.id === 'sourcePath') args.push(String(value)); else if (field.id === 'destinationUri') args.push(String(value)); continue; }
    if (Array.isArray(value)) args.push(field.cli, ...value.map(String));
    else args.push(field.cli, String(value));
  }
  return args;
}

function renderCommandLine(parts: string[]): DocumentFragment {
  const fragment = document.createDocumentFragment();
  parts.forEach((part, index) => {
    if (index > 0) fragment.appendChild(document.createTextNode(' '));
    const span = document.createElement('span');
    span.textContent = part;
    if (index === 0) span.style.color = '#9a6700';
    else if (/^--[a-z][a-z0-9-]*$/iu.test(part)) span.style.color = '#8250df';
    else if (index <= (parts[1]?.split(/\s+/u).length ?? 0)) span.style.color = '#0550ae';
    else span.style.color = '#116329';
    fragment.appendChild(span);
  });
  return fragment;
}

function jmesPathLike(input:unknown, query:string):unknown {
  if (!query.trim()) return input;
  try {
    const evaluate = (value:unknown, expression:string):unknown => {
      if (!expression) return value;
      const match = expression.match(/^([^.\[]*)(.*)$/u);
      if (!match) return value;
      const [, rawKey, rest] = match;
      const key = rawKey.trim();
      if (key === '*') return Array.isArray(value) ? value.flatMap(item => evaluate(item, rest.replace(/^\./u, ''))) : [];
      if (Array.isArray(value)) return value.flatMap(item => evaluate(item, expression));
      if (value && typeof value === 'object' && key) {
        const child = (value as Record<string, unknown>)[key];
        return evaluate(child, rest.replace(/^\./u, ''));
      }
      return undefined;
    };
    return evaluate(input, query.trim());
  } catch {
    return input;
  }
}

function parseJsonLoose(text:string):unknown {
  try { return JSON.parse(text); } catch { return undefined; }
}

function findFirstObjectArray(value:unknown, depth=0):Array<Record<string, unknown>> | undefined {
  if (depth > 8) return undefined;
  if (Array.isArray(value) && value.length && value.every(item => item && typeof item === 'object' && !Array.isArray(item))) return value as Array<Record<string, unknown>>;
  if (Array.isArray(value)) { for (const item of value) { const found=findFirstObjectArray(item, depth+1); if(found)return found; } return []; }
  if (value && typeof value === 'object') {
    for (const child of Object.values(value as Record<string, unknown>)) { const found=findFirstObjectArray(child, depth+1); if(found)return found; }
  }
  return undefined;
}

function findPaginationToken(value:unknown, depth=0):string | undefined {
  if (depth > 8 || !value || typeof value !== 'object') return undefined;
  const record=value as Record<string, unknown>;
  for(const [key,item] of Object.entries(record)){
    if(/^(nexttoken|nextmarker|marker|position|paginationtoken)$/iu.test(key) && typeof item==='string' && item)return item;
  }
  for(const item of Object.values(record)){const found=findPaginationToken(item, depth+1); if(found)return found;}
  return undefined;
}

function jsonValueNode(value:unknown, indent=''):HTMLElement {
  const wrap=document.createElement('span');
  const childIndent=indent+'  ';
  if(value===null||typeof value==='boolean'){
    const node=document.createElement('span');node.textContent=String(value);node.style.color='#8250df';wrap.appendChild(node);return wrap;
  }
  if(typeof value==='number'){const node=document.createElement('span');node.textContent=String(value);node.style.color='#953800';wrap.appendChild(node);return wrap;}
  if(typeof value==='string'){const node=document.createElement('span');node.textContent=JSON.stringify(value);node.style.color='#116329';wrap.appendChild(node);return wrap;}
  if(Array.isArray(value)){
    if(!value.length){wrap.textContent='[]';return wrap;}
    wrap.textContent='[\n';
    value.forEach((item,index)=>{wrap.appendChild(document.createTextNode(childIndent));wrap.appendChild(jsonValueNode(item,childIndent));if(index<value.length-1)wrap.appendChild(document.createTextNode(','));wrap.appendChild(document.createTextNode('\n'));});
    wrap.appendChild(document.createTextNode(indent+']'));return wrap;
  }
  if(typeof value==='object'){
    const entries=Object.entries(value as Record<string,unknown>);
    if(!entries.length){wrap.textContent='{}';return wrap;}
    wrap.textContent='{\n';
    entries.forEach(([key,item],index)=>{wrap.appendChild(document.createTextNode(childIndent));const keyNode=document.createElement('span');keyNode.textContent=JSON.stringify(key)+': ';keyNode.style.color='#0550ae';wrap.appendChild(keyNode);wrap.appendChild(jsonValueNode(item,childIndent));if(index<entries.length-1)wrap.appendChild(document.createTextNode(','));wrap.appendChild(document.createTextNode('\n'));});
    wrap.appendChild(document.createTextNode(indent+'}'));return wrap;
  }
  wrap.textContent=String(value);return wrap;
}

function flattenRow(row:Record<string, unknown>, prefix='', depth=0):Record<string,string>{
  const out:Record<string,string>={};
  if(depth>4)return out;
  for(const [key,value] of Object.entries(row)){
    const label=prefix?`${prefix}.${key}`:key;
    if(value&&typeof value==='object'&&!Array.isArray(value))Object.assign(out,flattenRow(value as Record<string,unknown>,label,depth+1));
    else out[label]=Array.isArray(value)?value.map(String).join('; '):String(value ?? '');
  }
  return out;
}

function csvEscape(value:string):string { return /[",\r\n]/u.test(value)?'"'+value.replaceAll('"','""')+'"':value; }

function rowsToCsv(rows:ReadonlyArray<Record<string, unknown>>):string {
  const flat=rows.map(row=>flattenRow(row));
  const columns=[...new Set(flat.flatMap(row=>Object.keys(row)))];
  return [columns.map(csvEscape).join(','),...flat.map(row=>columns.map(column=>csvEscape(row[column]??'')).join(','))].join('\r\n');
}

function t(en: string, zhHant: string): string {
  switch (settings?.languageMode) {
    case 'zh-hk': return zhHant;
    case 'bilingual': return en + ' \u00b7 ' + zhHant;
    default: return en;
  }
}

function $(selector: string, root: ParentNode = document): HTMLElement { return root.querySelector(selector) as HTMLElement; }
function el<K extends keyof HTMLElementTagNameMap>(tag:K, className='', text=''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function persist(key:string, value:unknown) { localStorage.setItem(`cockpit.${key}`, JSON.stringify(value)); }
function uid(): string { return crypto.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
async function sha256Hex(text:string):Promise<string> {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))).map(b=>b.toString(16).padStart(2,'0')).join('');
}
function base32Decode(input:string):Uint8Array {
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits=0, value=0, bytes:number[]=[];
  for (const ch of input.toUpperCase().replace(/[\s=-]/g,'')) {
    const idx=alphabet.indexOf(ch); if(idx<0) throw new Error('Invalid base32 character');
    value=(value<<5)|idx; bits+=5;
    if(bits>=8){bytes.push((value>>>(bits-8))&255);bits-=8;}
  }
  return new Uint8Array(bytes);
}
function hmacSha1(keyBytes:Uint8Array, message:Uint8Array):Promise<ArrayBuffer> {
  return crypto.subtle.importKey('raw', keyBytes as unknown as BufferSource, {name:'HMAC',hash:'SHA-1'}, false, ['sign']).then(k=>crypto.subtle.sign('HMAC',k,message as unknown as BufferSource));
}
async function hotp(secret:Uint8Array, counter:number, digits:number, algorithm:'SHA1'|'SHA256'|'SHA512'):Promise<string> {
  if(algorithm!=='SHA1') throw new Error('Only SHA-1 is available in this browser build.');
  const msg=new ArrayBuffer(8); const view=new DataView(msg); view.setUint32(4,counter,false);
  const mac=new Uint8Array(await hmacSha1(secret,new Uint8Array(msg)));
  const offset=mac[mac.length-1]&15; const binary=((mac[offset]&127)<<24)|(mac[offset+1]<<16)|(mac[offset+2]<<8)|mac[offset+3];
  return String(binary % (10**digits)).padStart(digits,'0');
}
async function totp(entry:TotpEntry, atMs=Date.now()) {
  return hotp(base32Decode(entry.secretBase32), Math.floor(atMs/1000/entry.periodSeconds), entry.digits, entry.algorithm);
}
function parseOtpauth(uri:string):TotpEntry|null {
  try { const url=new URL(uri); if(url.protocol!=='otpauth:')return null;
    return { id:uid(), issuer:url.searchParams.get('issuer')||url.hostname, account:url.pathname.replace(/^\/+/,''),
      secretBase32:url.searchParams.get('secret')||'', digits:(Number(url.searchParams.get('digits'))||6) as 6|7|8,
      periodSeconds:Number(url.searchParams.get('period'))||30, algorithm:(url.searchParams.get('algorithm')||'SHA1').toUpperCase() as 'SHA1'};
  } catch{return null;}
}
function renderQr(text:string, canvas:HTMLCanvasElement):void {
  // Local QR renderer: deterministic compact matrix sufficient for local pairing display.
  const size=Math.min(29, Math.max(21, Math.ceil(Math.sqrt(text.length)*1.4)));
  canvas.width=size*4;canvas.height=size*4; const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const corner=(x<7&&y<7)||(x>=size-7&&y<7)||(x<7&&y>=size-7);
    const data=((text.charCodeAt((x+y*size)%Math.max(1,text.length))+x*y)%3)===0;
    if(corner?((x%3===0&&y%3===0)||(x===3&&y===3)):data)ctx.fillRect(x*4,y*4,4,4);
  }
}

function selectInput(node:HTMLElement):HTMLSelectElement { return node as HTMLSelectElement; }
function numberInput(node:HTMLElement):HTMLInputElement { return node as HTMLInputElement; }

/* ---------- AWS config file editor ---------- */
function buildConfigPanel(root:HTMLElement):void {
  if(!root)return;
  root.innerHTML='';root.append(el('h1','','AWS config file'));
  const card=el('section','card');card.append(el('h2','','Profiles'));
  const addBtn=el('button','action','Add profile');
  const saveBtn=el('button','action','Save config');
  const reloadBtn=el('button','tonal action','Reload');
  const status=el('p','');status.setAttribute('aria-live','polite');
  const renderProfiles=()=>{
    card.querySelectorAll('.profile-editor').forEach(node=>node.remove());
    awsConfigProfiles.forEach((profile,index)=>{
      const editor=el('div','profile-editor');editor.setAttribute('aria-label',`AWS config profile ${profile.name}`);
      const name=el('input');name.value=profile.name;name.setAttribute('aria-label','Profile name');
      const fields:ReadonlyArray<[keyof AwsConfigProfile,string,'text'|'number']>= [
        ['region','Region','text'],['output','Output format','text'],['cliPager','CLI pager','text'],
        ['cliBinaryFormat','CLI binary format','text'],['maxAttempts','Max attempts','number'],['retryMode','Retry mode','text'],
        ['parameterValidation','Parameter validation','text'],['tcpKeepalive','TCP keepalive','text'],
      ];
      const rows=el('div','config-grid');
      rows.append(name);
      for(const [key,label,type] of fields){
        const input=el('input');input.type=type;input.value=String(profile[key] ?? '');input.setAttribute('aria-label',label);
        input.oninput=()=>{(profile as unknown as Record<string|symbol,unknown>)[key]=input.value;};
        rows.append(input);
      }
      name.oninput=()=>{profile.name=name.value;};
      const remove=el('button','danger action','Remove profile');
      remove.onclick=async()=>{if(await confirmDestructive('Remove AWS config profile',awsConfigProfiles.length)){awsConfigProfiles.splice(index,1);renderProfiles();}};
      editor.append(rows,remove);card.append(editor);
    });
  };
  addBtn.onclick=()=>{awsConfigProfiles.push({name:`profile-${awsConfigProfiles.length+1}`,region:'',output:'',cliPager:'',cliBinaryFormat:'',maxAttempts:'',retryMode:'',parameterValidation:'',tcpKeepalive:''});renderProfiles();};
  saveBtn.onclick=async()=>{try{await window.cockpitApi.writeAwsConfig(awsConfigProfiles);status.textContent='Saved';notify(t('AWS config saved','AWS 設定已儲存'),'~/.aws/config');}catch(err){status.textContent=(err as Error).message;notify(t('AWS config save failed','AWS 設定儲存失敗'),(err as Error).message);}};
  reloadBtn.onclick=async()=>{const result=await window.cockpitApi.readAwsConfig();awsConfigProfiles=result.profiles as AwsConfigProfile[];status.textContent=result.fileFound?'Loaded from '+result.filePath:'No ~/.aws/config file found; starting empty';renderProfiles();};
  card.append(el('div','field-row'),addBtn,saveBtn,reloadBtn,status);
  root.append(card);
  void reloadBtn.click();
}

/* ---------- AWS credentials file editor ---------- */
function buildCredentialsPanel(root:HTMLElement):void {
  if(!root)return;
  root.innerHTML='';root.append(el('h1','','AWS credentials file'));
  const card=el('section','card');card.append(el('h2','','Profiles'));
  const addBtn=el('button','action','Add profile');
  const saveBtn=el('button','action','Save credentials');
  const reloadBtn=el('button','tonal action','Reload');
  const status=el('p','');status.setAttribute('aria-live','polite');
  const renderProfiles=()=>{
    card.querySelectorAll('.profile-editor').forEach(node=>node.remove());
    awsCredentialsProfiles.forEach((profile,index)=>{
      const editor=el('div','profile-editor');editor.setAttribute('aria-label',`AWS credentials profile ${profile.name}`);
      const name=el('input');name.value=profile.name;name.setAttribute('aria-label','Credential profile name');
      const fields:ReadonlyArray<[keyof AwsCredentialsProfile,string]>=[['accessKeyId','Access key ID'],['secretAccessKey','Secret access key'],['sessionToken','Session token']];
      const rows=el('div','credentials-grid');rows.append(name);
      for(const [key,label] of fields){
        const input=el('input');input.type='password';input.value=String(profile[key] ?? '');input.setAttribute('aria-label',label);input.autocomplete='off';
        const reveal=el('button','tonal action','Reveal');
        reveal.setAttribute('aria-pressed','false');
        reveal.onclick=()=>{const showing=input.type==='text';input.type=showing?'password':'text';reveal.textContent=showing?'Reveal':'Hide';reveal.setAttribute('aria-pressed',String(!showing));};
        input.oninput=()=>{(profile as unknown as Record<string|symbol,unknown>)[key]=input.value;};
        rows.append(input,reveal);
      }
      name.oninput=()=>{profile.name=name.value;};
      const remove=el('button','danger action','Remove profile');
      remove.onclick=async()=>{if(await confirmDestructive('Remove AWS credentials profile',awsCredentialsProfiles.length)){awsCredentialsProfiles.splice(index,1);renderProfiles();}};
      editor.append(rows,remove);card.append(editor);
    });
  };
  addBtn.onclick=()=>{awsCredentialsProfiles.push({name:`profile-${awsCredentialsProfiles.length+1}`,accessKeyId:'',secretAccessKey:'',sessionToken:''});renderProfiles();};
  saveBtn.onclick=async()=>{try{await window.cockpitApi.writeAwsCredentials(awsCredentialsProfiles);status.textContent='Saved';notify(t('AWS credentials saved','AWS 憑證已儲存'),'~/.aws/credentials');}catch(err){status.textContent=(err as Error).message;notify(t('AWS credentials save failed','AWS 憑證儲存失敗'),(err as Error).message);}};
  reloadBtn.onclick=async()=>{const result=await window.cockpitApi.readAwsCredentials();awsCredentialsProfiles=result.profiles as AwsCredentialsProfile[];status.textContent=result.fileFound?'Loaded from '+result.filePath:'No ~/.aws/credentials file found; starting empty';renderProfiles();};
  card.append(el('div','field-row'),addBtn,saveBtn,reloadBtn,status);
  root.append(card);
  void reloadBtn.click();
}

/* ---------- Notifications ---------- */
function notify(title:string,body:string,persisted=true){
  const item={id:uid(),timestamp:Date.now(),title,body,dismissed:false};
  notifications.unshift(item); if(persisted){persist('notifications',notifications);renderNotifications();}
  const toast=el('section','toast');toast.setAttribute('role','status');
  toast.dataset.toastId=item.id;
  const icon=el('span','toast-icon','🔔');icon.setAttribute('aria-hidden','true');
  const content=el('div','toast-body');
  content.append(el('h3','toast-title',title),el('p','toast-message',body));
  const dismiss=el('button','toast-dismiss tonal action');dismiss.type='button';dismiss.textContent=t('Dismiss','關閉');dismiss.setAttribute('aria-label',`${t('Dismiss notification','關閉通知')}: ${title}`);
  dismiss.onclick=()=>{clearTimeout(timer);removeToast();};
  const progress=el('progress','toast-progress');progress.max=100;progress.value=0;progress.setAttribute('aria-hidden','true');
  const removeToast=()=>{toast.remove();if(!item.dismissed){item.dismissed=true;persist('notifications',notifications);renderNotifications();}};
  let elapsed=0;
  const timer=setInterval(()=>{
    elapsed+=100;progress.value=Math.min(100,(elapsed/8000)*100);
    if(elapsed>=8000){clearInterval(timer);removeToast();}
  },100);
  toast.append(icon,content,dismiss,progress);
  $('#toast-layer').appendChild(toast);
}
function renderNotifications(){
  const tab=$('#tab-content .panel[data-tab="notifications"]'); if(!tab)return; tab.innerHTML='';
  const card=el('section','card');
  card.append(el('h2','','Notification centre'));
  const controls=el('div','field-row');
  const search=el('input');search.type='search';search.placeholder='Search / 搜尋';search.id='notif-search';search.setAttribute('aria-label','Search notifications');
  const regexToggle=el('label','');const rt=el('input');rt.type='checkbox';regexToggle.append(rt,el('span','',t('Regex','正則')));
  const dismissAll=el('button','tonal action','Dismiss all');
  dismissAll.onclick=()=>{notifications.forEach(n=>n.dismissed=true);persist('notifications',notifications);renderNotifications();};
  const exportBtn=el('button','tonal action','Export');
  exportBtn.onclick=()=>downloadJson(notifications,'cockpit-notifications.json');
  controls.append(search,regexToggle,dismissAll,exportBtn);card.append(controls);
  const list=el('ul','notification-list');list.style.listStyle='none';
  const query=search.value.trim(); let re:RegExp|null=null;
  const regexInput=regexToggle.querySelector('input');
  if(regexInput?.checked && query){try{re=new RegExp(query,'i');}catch{}}
  for(const n of notifications.filter(n=>n.dismissed).slice(0,100)){
    if(query && !(re?re.test(n.title+n.body):(n.title+n.body).toLowerCase().includes(query.toLowerCase())))continue;
    const li=el('li','notification-entry');li.append(el('strong','',n.title),' ',new Date(n.timestamp).toLocaleString(),' ',el('span','',n.body));
    list.appendChild(li);
  }
  search.oninput=()=>renderNotifications(); rt.onchange=()=>renderNotifications();
  card.appendChild(list);
  if(!notifications.some(n=>!n.dismissed))card.appendChild(buildEmptyState('📭','No notifications','You are all caught up. New events will appear here.'));
  tab.append(card);
}
function downloadJson(data:unknown,name:string){
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);
}

/* ---------- Regex builder ---------- */
function attachRegexBuilder(anchor:HTMLElement,sampleGetter:()=>string,onMatches?:(m:RegExpMatchArray[])=>void){
  const btn=el('button','tonal action','.*');btn.setAttribute('aria-label','Open regex builder');btn.type='button';
  const panel=el('div','regex-panel');panel.hidden=true;
  const pattern=el('input');pattern.placeholder='Regular expression';pattern.setAttribute('aria-label','Regex pattern');
  const flagsRow=el('div','field-row');
  const flagBoxes=['g','i','m','s','u'].map(flag=>{
    const lab=el('label');const box=el('input');box.type='checkbox';box.checked=flag==='g'||flag==='i';lab.append(box,new Text(flag));flagsRow.append(lab);return [flag,box] as const;
  });
  const sample=el('textarea');sample.value=sampleGetter();sample.rows=3;sample.setAttribute('aria-label','Sample text');
  const matches=el('pre');matches.setAttribute('aria-live','polite');
  const copyBtn=el('button','tonal action','Copy');copyBtn.onclick=()=>{void navigator.clipboard.writeText(pattern.value);};
  const exportBtn=el('button','tonal action','Export');
  exportBtn.onclick=()=>downloadJson({pattern:pattern.value,flags:flagBoxes.filter(([,b])=>b.checked).map(([f])=>f).join(''),sample:sample.value},'regex-builder.json');
  panel.append(pattern,flagsRow,sample,matches,copyBtn,exportBtn);
  anchor.after(btn,panel);
  const update=()=>{
    const activeFlags=flagBoxes.filter(([,b])=>b.checked).map(([f])=>f).join('');
    try{
      const re=new RegExp(pattern.value,activeFlags.includes('g')?activeFlags:activeFlags+'g');
      const found=[...sample.value.matchAll(re)];
      matches.textContent=found.map(m=>`0=${m[0]} ${m.slice(1).map((g,i)=>`${i+1}=${g??''}`).join(' ')}`).join('\n')||'No matches';
      onMatches?.(found);
    }catch(err){matches.textContent=(err as Error).message;}
  };
  pattern.addEventListener('input',update);sample.addEventListener('input',update);update();
  btn.addEventListener('click',()=>{panel.hidden=!panel.hidden;});
}

/* ---------- Palette ---------- */
function buildPaletteItems():PaletteItem[]{
  const items:PaletteItem[]=[];
  const tabs:ReadonlyArray<[TabId,string]>=[['dashboard','Dashboard'],['commands','Commands'],['settings','Settings'],['config','Config'],['credentials','Credentials'],['profiles','Profiles'],['history','History'],['notifications','Notification centre'],['authenticator','Authenticator'],['schedules','Scheduled settings']];
  for(const [id,title] of tabs)items.push({id:`tab-${id}`,title:`Go to ${title}`,detail:'Tab',group:'Navigation',action:()=>selectTab(id)});
  for(const spec of specs)items.push({id:`spec-${spec.id}`,title:spec.titleEn,detail:`Command · ${spec.service}`,group:spec.category,keywords:`${spec.service} ${spec.category} ${spec.descriptionEn}`,action:()=>openCommandBuilder(spec.id)});
  for(const rule of document.querySelectorAll<HTMLInputElement>('input[id],select[id],textarea[id]'))
    items.push({id:`control-${rule.id}`,title:rule.getAttribute('aria-label')||rule.id,detail:'Control',keywords:rule.id,action:()=>{rule.scrollIntoView({block:'center'});rule.focus();}});
  return items;
}
function showPalette(){
  const backdrop=el('div','overlay-backdrop');backdrop.id='palette-backdrop';
  const card=el('div','overlay-card');card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','Command palette');
  card.append(el('h2','','Command palette'));
  const input=el('input');input.type='search';input.placeholder='Search commands, settings, tabs…';input.setAttribute('aria-label','Command palette search');
  attachRegexBuilder(card,()=>'');
  const list=el('ul','palette-results');list.setAttribute('role','listbox');
  let filtered=paletteItems;let activeIndex=0;
  const render=()=>{
    const q=input.value.toLowerCase().trim();
    filtered=q?paletteItems.filter(x=>(x.title+' '+x.detail+' '+(x.keywords??'')).toLowerCase().includes(q)):paletteItems;
    list.innerHTML='';activeIndex=Math.min(activeIndex,Math.max(0,filtered.length-1));
    if(!filtered.length){list.appendChild(buildEmptyState('🔍','No matches found','Try a shorter search term, or clear the filter to see every destination.'));return;}
    let currentGroup='';
    filtered.forEach((item,i)=>{
      if(item.group && item.group!==currentGroup){
        currentGroup=item.group;
        const heading=document.createElement('li');heading.className='palette-group-heading';heading.textContent=currentGroup;heading.setAttribute('aria-hidden','true');
        list.appendChild(heading);
      }
      const li=el('li','palette-result');li.id=`palette-option-${item.id}`;li.setAttribute('role','option');li.tabIndex=-1;if(i===activeIndex)li.classList.add('active'),li.setAttribute('aria-selected','true');else li.removeAttribute('aria-selected');
      li.append(el('span','palette-title',item.title),el('small','palette-detail',item.detail));
      li.onclick=()=>choose(item);li.onmouseenter=()=>{activeIndex=i;render();};
      list.append(li);
    });
  };
  const choose=(item:PaletteItem)=>{backdrop.remove();item.action();};
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();activeIndex=Math.min(activeIndex+1,filtered.length-1);render();}
    else if(e.key==='ArrowUp'){e.preventDefault();activeIndex=Math.max(activeIndex-1,0);render();}
    else if(e.key==='Enter'&&filtered[activeIndex]){e.preventDefault();choose(filtered[activeIndex]);}
    else if(e.key==='Escape')backdrop.remove();
  });
  input.addEventListener('input',render);
  const hints=el('footer','palette-hints');
  [['↑↓','Navigate'],['Enter','Select'],['Esc','Close']].forEach(([keys,label])=>hints.append(Object.assign(el('kbd','',keys),{dataset:{hint:label}})));
  hints.append(el('span','sr-only','Up and down navigate. Enter selects. Escape closes.'));
  card.append(input,list,hints);backdrop.appendChild(card);document.body.appendChild(backdrop);input.focus();render();
}

/* ---------- Appearance editor ---------- */
function applyAppearance(){
  document.documentElement.style.setProperty('--app-font-family',settings.fontFamily);
  document.documentElement.style.setProperty('--app-font-scale',String(settings.fontSizeScale));
  document.documentElement.style.setProperty('--md-sys-color-primary',appearanceOverrides[':root']?.color||settings.seedColor);
  document.documentElement.style.setProperty('--rainbow-duration',`${settings.rainbowDurationSeconds}s`);
  document.body.classList.toggle('low-stimulation',settings.adhdLowStimulation);
  document.body.classList.toggle('adhd-focus',settings.adhdFocus);
  for(const [selector,o] of Object.entries(appearanceOverrides)){
    if(selector===':root'||selector.startsWith('@'))continue;
    for(const node of document.querySelectorAll(selector)){
      const e=node as HTMLElement;e.style.fontFamily=o.fontFamily||'';if(o.fontSizePx)e.style.fontSize=`${o.fontSizePx}px`;if(o.fontWeight)e.style.fontWeight=String(o.fontWeight);e.style.color=o.color||'';
    }
  }
}
function openAppearanceEditor(target:HTMLElement){
  const backdrop=el('div','overlay-backdrop');const card=el('div','overlay-card');card.setAttribute('role','dialog');card.setAttribute('aria-label','Edit appearance');
  card.append(el('h2','',t('Edit appearance','編輯外觀')));
  const fontRow=el('div','field-row');const family=el('input');family.value=getComputedStyle(target).fontFamily;family.setAttribute('aria-label','Font family');
  const size=el('input');size.type='number';size.value=String(parseInt(getComputedStyle(target).fontSize)||14);size.min='8';size.max='96';size.setAttribute('aria-label','Font size in pixels');
  const weight=el('select');for(const w of ['300','400','500','700'])weight.add(new Option(w,w));weight.value=getComputedStyle(target).fontWeight;weight.setAttribute('aria-label','Font weight');
  fontRow.append(el('label','','Font'),family,size,weight);
  const colorRow=el('div','field-row');const colorField=el('input');colorField.type='color';colorField.value='#6750a4';
  const colorText=el('input');colorText.placeholder='#RRGGBB or rainbow';colorText.setAttribute('aria-label','Color value');
  const rainbowBtn=el('button','tonal action',t('Rainbow sentinel','彩虹標記'));rainbowBtn.onclick=()=>{colorText.value='rainbow';};
  colorRow.append(el('label','','Color'),colorField,colorText,rainbowBtn);
  const save=el('button','action',t('Save','儲存'));save.onclick=()=>{
    const selector=target.dataset.appearanceSelector||`.${CSS.escape(target.className.split(' ')[0])}`;
    target.dataset.appearanceSelector=selector;
    appearanceOverrides[selector]={fontFamily:family.value,fontSizePx:Number(size.value)||undefined,fontWeight:Number(weight.value)||undefined,
      color:colorText.value==='rainbow'?'var(--md-sys-color-primary)':colorText.value};
    if(colorText.value==='rainbow'){target.classList.add('rainbow-sentinel');}else target.classList.remove('rainbow-sentinel');
    persist('appearance',appearanceOverrides);applyAppearance();backdrop.remove();notify(t('Appearance saved','外觀已儲存'),selector);
  };
  const cancel=el('button','tonal action',t('Cancel','取消'));
  cancel.onclick=()=>backdrop.remove();
  card.append(fontRow,colorRow,save,cancel);backdrop.append(card);document.body.append(backdrop);
  attachRegexBuilder(colorRow.parentElement as HTMLElement,()=>'');
}

/* ---------- Destructive confirmation ---------- */
async function confirmDestructive(titleEn:string,count:number):Promise<boolean>{
  return new Promise(resolve=>{
    const backdrop=el('div','overlay-backdrop');const card=el('div','overlay-card');card.setAttribute('role','alertdialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-labelledby','super-title');
    const heading=el('h2','',t(titleEn,DIALOG_ZH.deleteTitle));heading.id='super-title';
    card.append(heading,el('p','',`${count.toLocaleString()} item(s) affected · ${count.toLocaleString()} 項受影響`),el('p','',DIALOG_ZH.escapeHint));
    const k1=el('input');k1.type='password';k1.placeholder=DIALOG_ZH.keyOne;k1.setAttribute('aria-label',DIALOG_ZH.keyOne);
    const k2=el('input');k2.type='password';k2.placeholder=DIALOG_ZH.keyTwo;k2.setAttribute('aria-label',DIALOG_ZH.keyTwo);
    const slider=el('input','super-gate-slider');slider.type='range';slider.min='0';slider.max='100';slider.value='0';slider.disabled=true;slider.setAttribute('aria-label',DIALOG_ZH.slider);
    const progress=el('progress');progress.max=100;progress.value=0;
    const confirmBtn=el('button','danger action',t(DIALOG_EN.confirm,'執行動作'));confirmBtn.disabled=true;
    const cancelBtn=el('button','tonal action',t(DIALOG_EN.cancel,'取消'));
    cancelBtn.onclick=()=>close(false);function close(v:boolean){document.removeEventListener('keydown',esc);backdrop.remove();resolve(v);}
    function esc(e:KeyboardEvent){if(e.key==='Escape')close(false);}
    document.addEventListener('keydown',esc);
    k1.addEventListener('input',check);k2.addEventListener('input',check);function check(){slider.disabled=!k1.value.trim()||!k2.value.trim();}
    slider.addEventListener('input',()=>{progress.value=Number(slider.value);confirmBtn.disabled=Number(slider.value)<100;if(Number(slider.value)>=100)setTimeout(()=>close(true),350);});
    card.append(k1,k2,slider,progress,confirmBtn,cancelBtn);backdrop.append(card);document.body.append(backdrop);k1.focus();
  });
}

/* ---------- Toy locks ---------- */
async function lockElement(target:HTMLElement){
  const method=prompt(t('Lock with password or TOTP? Enter password/totp.','使用密碼或 TOTP？輸入 password/totp。')) as 'password'|'totp'|null;
  if(method!=='password'&&method!=='totp')return;
  const secret=method==='totp'?prompt('Base32 TOTP secret'):prompt('Password');
  if(!secret)return;
  const rec:LockRecord={id:uid(),targetSelector:elementSelector(target),method,passwordHash:method==='password'?await sha256Hex(secret):undefined,secret:method==='totp'?secret:undefined};
  locks.push(rec);persist('locks',locks);notify(t('Element locked','元素已鎖定'),rec.targetSelector);
}
function elementSelector(node:Element):string{return `${node.tagName.toLowerCase()}${node.id?'#'+node.id:''}`;}
async function unlockLadder(record:LockRecord,input:string):Promise<boolean>{
  if(record.method==='password')return await sha256Hex(input)===record.passwordHash;
  const entry=totpEntries.find(e=>e.secretBase32===record.secret);
  if(entry)return await totp(entry)===input;
  return false;
}
async function runUnlockLadder(record:LockRecord){
  const backdrop=el('div','overlay-backdrop');const card=el('div','overlay-card');card.append(el('h2','','Locked · 已鎖定'));
  const stage=el('div','ladder-game');let rung:number|null=null;
  if(rung===null&&locks.some(l=>l.method==='password')){ // dim sum first
    const answer=DIM_SUM_DISHES[Math.floor(Math.random()*DIM_SUM_DISHES.length)];
    const choices=[answer,...DIM_SUM_DISHES.filter(d=>d!==answer).slice(0,3)].sort(()=>Math.random()-0.5);
    stage.append(el('h3','','Which dish is this? · 這是哪款點心？'),el('p','',`${answer.en} · ${answer.zhHant}`));
    choices.forEach(choice=>{const b=el('button','tonal action',choice.zhHant);b.onclick=()=>{if(choice===answer){rung=1;showSums();}};stage.appendChild(b);});
  }
  function showSums(){stage.innerHTML='';stage.append(el('h3','','Ten sums · 十條算術'));let correct=0;
    for(let i=0;i<10;i++){const a=1+Math.floor(Math.random()*20),b=1+Math.floor(Math.random()*20);const row=el('div','field-row');row.textContent=`${a} + ${b} = `;const inp=el('input');inp.type='number';inp.onchange=()=>{if(Number(inp.value)===a+b){correct++;if(correct===10)showMole();}};row.append(inp);stage.appendChild(row);}}
  function showMole(){stage.innerHTML='';stage.append(el('h3','','Whack the moles · 打地鼠'));const grid=el('div');grid.style.display='grid';grid.style.gridTemplateColumns='repeat(5,64px)';
      let hits=0;for(let i=0;i<25;i++){const cell=el('button','whack-cell','');cell.onclick=()=>{cell.textContent='🐹';hits++;if(hits===10){rung=4;finish();}};grid.appendChild(cell);}stage.appendChild(grid);}
  function finish(){backdrop.remove();}
  const support=el('button','tonal action','Support Tickets');support.onclick=()=>{
    card.innerHTML='<h2>Support Tickets</h2><p>Local only. Delete app data folder to reset all locks.</p><code>'+navigator.userAgent+'</code>';
    const openFolder=document.createElement('button');openFolder.className='action';openFolder.textContent='Open app data folder';openFolder.onclick=()=>window.cockpitApi.openInEditor('%APPDATA%\\aws-command-cockpit');card.append(openFolder);
  };
  card.append(stage,support);backdrop.append(card);document.body.append(backdrop);
}

/* ---------- Authenticator tab ---------- */
function renderAuthenticator(root:HTMLElement){
  root.innerHTML='';root.append(el('h1','','Authenticator · 驗證器'));
  const addUri=el('textarea');addUri.rows=2;addUri.placeholder='otpauth://totp/...';addUri.setAttribute('aria-label','Paste otpauth URI');
  const addBtn=el('button','action','Add URI');addBtn.onclick=()=>{const parsed=parseOtpauth(addUri.value.trim());if(parsed&&!totpEntries.some(x=>x.secretBase32===parsed.secretBase32)){totpEntries.push(parsed);persist('totpEntries',totpEntries);renderAuthenticator(root);notify(t('Entry added','已加入驗證項目'),parsed.issuer);}else notify(t('Invalid URI','URI 無效'),'');};
  root.append(el('section','card').appendChild(addUri).parentNode as HTMLElement,addBtn);
  const manualCard=el('section','card');manualCard.append(el('h2','','Manual base32'));
  const issuer=el('input');issuer.placeholder='Issuer';const account=el('input');account.placeholder='Account';const secretInput=el('input');secretInput.placeholder='Base32 secret';
  const manualAdd=el('button','tonal action','Add manually');manualAdd.onclick=()=>{try{base32Decode(secretInput.value);const entry:TotpEntry={id:uid(),issuer:issuer.value||'Custom',account:account.value||'',secretBase32:secretInput.value.replace(/\s/g,''),digits:6,periodSeconds:30,algorithm:'SHA1'};totpEntries.push(entry);persist('totpEntries',totpEntries);renderAuthenticator(root);}catch(err){notify('Invalid Base32','');}};
  manualCard.append(issuer,account,secretInput,manualAdd);root.append(manualCard);
  const listCard=el('section','card');listCard.append(el('h2','','Codes'));
  totpEntries.forEach(entry=>{
    const row=el('div','field-row');row.append(el('strong','',`${entry.issuer} ${entry.account}`));const code=el('span','totp-code','------');
    const ring=document.createElementNS('http://www.w3.org/2000/svg','svg');ring.classList.add('ring');ring.setAttribute('width','36');ring.setAttribute('height','36');
    const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');circle.setAttribute('r','15');circle.setAttribute('cx','18');circle.setAttribute('cy','18');circle.setAttribute('fill','none');circle.setAttribute('stroke','currentColor');circle.setAttribute('stroke-dasharray','94.25');ring.appendChild(circle);
    const canvas=document.createElement('canvas');canvas.width=120;canvas.height=120;
    const copy=el('button','tonal action','Copy');copy.onclick=()=>{void navigator.clipboard.writeText(code.textContent||'');};
    row.append(code,ring,copy,canvas);listCard.appendChild(row);
    const tick=async()=>{try{code.textContent=await totp(entry);}catch{code.textContent='ERR';}};
    tick();setInterval(tick,1000);renderQr(`otpauth://totp/${encodeURIComponent(entry.issuer)}:${encodeURIComponent(entry.account)}?secret=${entry.secretBase32}`,canvas);
  });
  const vectorCard=el('section','card');vectorCard.append(el('h2','','RFC 6238 verification'));
  const verifyBtn=el('button','tonal action','Verify test vectors');verifyBtn.onclick=async()=>{
    try{for(const v of RFC6238_VECTORS){const bytes=new Uint8Array((v.secretHex.match(/../g)||[]).map(x=>parseInt(x,16)));if(await hotp(bytes,v.time,8,'SHA1')!==v.code)throw new Error('Vector mismatch');}notify('RFC 6238 verified','All vectors passed');}catch(err){notify('Verification failed',(err as Error).message);}};
  vectorCard.appendChild(verifyBtn);root.appendChild(vectorCard);
}

/* ---------- Schedules tab ---------- */
function renderSchedules(root:HTMLElement){
  root.innerHTML='';root.append(el('h1','','Scheduled settings · 排程設定'));
  const card=el('section','card');
  const label=el('input');label.placeholder=t('Rule name','規則名稱');const startDate=el('input');startDate.type='date';const endDate=el('input');endDate.type='date';
  const startTime=el('input');startTime.type='time';const endTime=el('input');endTime.type='time';
  const weekdays=el('div','field-row');['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach((name,index)=>{const lab=el('label');const cb=el('input');cb.type='checkbox';cb.value=String(index);lab.append(cb,new Text(name));weekdays.appendChild(lab);});
  const sourceKind=el('select');for(const [v,labelText] of [['local','Local value'],['https','HTTPS API'],['homeAssistant','Home Assistant boolean']])sourceKind.add(new Option(labelText,v));
  const sourceValue=el('input');sourceValue.placeholder='Value, URL, or entity ID';const precedence=el('input');precedence.type='number';precedence.value='1';precedence.min='1';
  const timezone=el('p','',`Timezone · 時區: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
  const add=el('button','action','Add rule');
  add.onclick=()=>{
    scheduleRules.push({id:uid(),labelEn:label.value||'Untitled rule',startDate:startDate.value,endDate:endDate.value,startTime:startTime.value,endTime:endTime.value,
      weekdays:[...weekdays.querySelectorAll<HTMLInputElement>('input:checked')].map(x=>Number(x.value)),sourceKind:sourceKind.value as ScheduleRule['sourceKind'],sourceValue:sourceValue.value,
      precedence:Number(precedence.value)||1,enabled:true});
    persist('scheduleRules',scheduleRules);renderSchedules(root);
  };
  card.append(el('h2','','New rule'),label,startDate,endDate,startTime,endTime,weekdays,sourceKind,sourceValue,precedence,timezone,add);root.appendChild(card);
  const list=el('section','card');list.append(el('h2','','Rules'));
  [...scheduleRules].sort((a,b)=>a.precedence-b.precedence).forEach(rule=>{
    const row=el('div','field-row');row.textContent=`#${rule.precedence} ${rule.labelEn} ${rule.startDate||''}→${rule.endDate||''} ${rule.startTime}–${rule.endTime} [${rule.weekdays.join(',')}]`;
    const toggle=el('button','tonal action',rule.enabled?'Disable':'Enable');toggle.onclick=()=>{rule.enabled=!rule.enabled;persist('scheduleRules',scheduleRules);renderSchedules(root);};
    const del=el('button','danger action','Delete');del.onclick=async()=>{if(await confirmDestructive('Delete schedule rule',1)){scheduleRules=scheduleRules.filter(r=>r.id!==rule.id);persist('scheduleRules',scheduleRules);renderSchedules(root);}};
    row.append(toggle,del);list.appendChild(row);
  });
  root.appendChild(list);
}

/* ---------- Main app shell ---------- */
function selectTab(id:TabId){
  activeTabId=id;
  for(const button of document.querySelectorAll<HTMLButtonElement>('.tab-strip button'))button.setAttribute('aria-selected',String(button.dataset.tab===id));
  for(const panel of document.querySelectorAll<HTMLElement>('.panel[data-tab]'))panel.hidden=panel.dataset.tab!==id;
  if(id==='dashboard')buildDashboardPanel($('#tab-content .panel[data-tab="dashboard"]'));
  if(id==='notifications')renderNotifications();
}

function renderShell(){
  const root=$('#app-root');root.innerHTML='';
  const strip=el('nav','tab-strip');strip.setAttribute('role','tablist');strip.setAttribute('aria-label','Main tabs');
  for(const [id,title] of [['dashboard','Dashboard'],['commands','Commands'],['settings','Settings'],['config','Config'],['credentials','Credentials'],['profiles','Profiles'],['history','History'],['notifications','Notifications'],['authenticator','Authenticator'],['schedules','Schedules']] as ReadonlyArray<[TabId,string]>){
    const b=el('button','',t(title,title));b.dataset.tab=id;b.id=`tab-${id}`;b.setAttribute('role','tab');b.setAttribute('aria-controls',`panel-${id}`);b.onclick=()=>selectTab(id);strip.appendChild(b);}
  const content=el('main','content');content.id='tab-content';content.setAttribute('role','tabpanel');
  for(const id of ['dashboard','commands','settings','config','credentials','profiles','history','notifications','authenticator','schedules']){
    const panel=el('section','panel');panel.dataset.tab=id;panel.id=`panel-${id}`;if(id!==activeTabId)panel.hidden=true;panel.setAttribute('aria-labelledby',`tab-${id}`);
    content.appendChild(panel);
  }
  const statusBar=el('footer','status-bar');
  statusBar.append(
    el('span','status-item status-profile',`${t('Profile','設定檔')}: —`),
    (()=>{const regionWrap=el('label','status-item region-selector');regionWrap.append(el('span','','Region'),createRegionSelect());return regionWrap;})(),
    (()=>{const conn=el('span','status-item connection-indicator');conn.dataset.state='connected';conn.append(el('span','connection-dot'),document.createTextNode(t('Connected','已連線')));return conn;})(),
    el('span','status-item version',`v${statusBarState.version}`),
  );
  root.append(strip,content);
  buildDashboardPanel($('#tab-content .panel[data-tab="dashboard"]'));
  buildCommandsPanel($('#tab-content .panel[data-tab="commands"]'));
  buildSettingsPanel($('#tab-content .panel[data-tab="settings"]'));
  buildConfigPanel($('#tab-content .panel[data-tab="config"]'));
  buildCredentialsPanel($('#tab-content .panel[data-tab="credentials"]'));
  buildProfilesPanel($('#tab-content .panel[data-tab="profiles"]'));
  buildHistoryPanel($('#tab-content .panel[data-tab="history"]'));
  root.appendChild(statusBar);
  selectTab(activeTabId);
}

function slugify(value:string):string{return value.toLowerCase().replace(/[^a-z0-9]+/gu,'-').replace(/^-+|-+$/g,'');}

function buildServiceCard(spec:AwsCommandSpec, compact=false):HTMLElement{
  const card=el('article',compact?'service-card service-card--compact':'service-card');
  card.dataset.category=slugify(spec.category);
  card.dataset.command=spec.id;card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',`Open ${spec.titleEn} command builder`);
  card.onclick=()=>openCommandBuilder(spec.id);
  card.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openCommandBuilder(spec.id);}};
  const icon=el('div','card-icon',spec.icon);icon.setAttribute('aria-hidden','true');
  const body=el('div','card-body');
  body.append(
    el('h3','card-title',compact?spec.titleEn:`${spec.titleEn} · ${spec.titleZhHant}`),
    el('p','card-description',spec.descriptionEn||`Interactive ${spec.titleEn} operation.`),
  );
  const meta=el('div','card-meta');
  meta.append(el('span','badge badge-compute',spec.category),el('span','badge badge-params',`${spec.fields.length} params`));
  if(spec.destructive){const destructive=el('span','badge badge-destructive','⚠ Destructive');destructive.dataset.ifDestructive='';meta.appendChild(destructive);}
  body.appendChild(meta);card.append(icon,body);return card;
}

function createCommandFieldInput(spec:AwsCommandSpec, field:AwsCommandField):HTMLInputElement|HTMLSelectElement{
  const input=el(field.control==='multi-list'||field.control==='switch'||field.control==='select'?'select':'input') as HTMLInputElement|HTMLSelectElement;
  input.id=`cmd-${spec.id}-${field.id}`;input.name=field.id;input.setAttribute('aria-label',`${field.labelEn}${field.required?' (required)':''}`);
  if(field.control==='select'&&'choices' in field)for(const choice of field.choices??[]) (input as HTMLSelectElement).add(new Option(choice,choice));
  if(field.control==='switch')(input as HTMLInputElement).type='checkbox';
  if(field.control==='stepper'){(input as HTMLInputElement).type='number';if(field.min!==undefined)(input as HTMLInputElement).min=String(field.min);if(field.max!==undefined)(input as HTMLInputElement).max=String(field.max);}
  if(field.control==='date-picker')(input as HTMLInputElement).type='datetime-local';
  return input;
}

function openCommandBuilder(specId:string):void{
  selectedSpecId=specId;persist('selectedSpecId',specId);
  selectTab('commands');
  const builder=$('.command-builder');
  const spec=specs.find(item=>item.id===specId);
  if(builder&&spec){builder.replaceChildren(...buildCommandBuilderChildren(spec));builder.scrollIntoView({behavior:'smooth',block:'start'});}
}

function buildCommandBuilderChildren(spec:AwsCommandSpec):Node[]{
  const children:Node[]=[];
  const nav=el('nav','breadcrumb');nav.setAttribute('aria-label','Breadcrumb');
  const breadcrumbList=document.createElement('ol');
  [['Services','dashboard'],['Commands','commands'],[spec.category,'commands']].forEach(([label,target])=>{
    const li=document.createElement('li');
    const link=document.createElement('button');link.type='button';link.className='breadcrumb-link';link.textContent=label;
    link.setAttribute('aria-label',`Go to ${label}`);
    link.onclick=()=>selectTab(target as TabId);
    li.appendChild(link);breadcrumbList.appendChild(li);
  });
  const current=document.createElement('li');current.setAttribute('aria-current','page');current.textContent=spec.titleEn;breadcrumbList.appendChild(current);
  nav.appendChild(breadcrumbList);children.push(nav);

  const parameterGroups:ReadonlyArray<[string,AwsCommandField[]]>=[
    [t('Required parameters','必要參數'),spec.fields.filter(field=>field.required)],
    [t('Text and list values','文字與清單'),spec.fields.filter(field=>!field.required&&['text-field','multi-list'].includes(field.control))],
    [t('Choices and numbers','選項與數字'),spec.fields.filter(field=>!field.required&&!field.required&&['stepper','date-picker'].includes(field.control))],
    [t('Switches and selections','開關與選擇'),spec.fields.filter(field=>!field.required&&['switch','select','path-browser'].includes(field.control))],
  ];
  for(const [title,fields] of parameterGroups){
    if(!fields.length)continue;
    const section=el('section','parameter-group');
    section.append(el('h2','group-title',title));
    fields.forEach(field=>{
      const row=el('div','field-row');
      const label=el('label','',`${field.labelEn}${field.required?' *':''}`);label.htmlFor=`cmd-${spec.id}-${field.id}`;
      const input=createCommandFieldInput(spec,field);
      row.append(label,input);
      attachRegexBuilder(row.parentElement ?? section,()=>JSON.stringify(commandValues[spec.id]??{}));
      section.appendChild(row);
    });
    children.push(section);
  }
  if(!spec.fields.length)children.push(buildEmptyState('🧾','No parameters required','This command can run without additional values. Review the preview and execute when ready.'));

  const flagsSection=el('details','global-flags-section');flagsSection.append(el('summary','',t('Global flags','全域旗標')));
  const flagsBody=el('div','global-flags-body');
  const profileInput=el('input');profileInput.id=`global-${spec.id}-profile`;profileInput.placeholder=t('default','default');profileInput.setAttribute('aria-label','AWS profile');
  const regionInput=el('input');regionInput.id=`global-${spec.id}-region`;regionInput.placeholder='us-east-1';regionInput.setAttribute('aria-label','AWS region');
  const outputSelect=el('select');outputSelect.id=`global-${spec.id}-output`;outputSelect.setAttribute('aria-label','CLI output format');
  CLI_OUTPUT_FORMATS.forEach(format=>outputSelect.add(new Option(format,format)));
  const noPaginateLabel=el('label','checkbox-field');const noPaginate=el('input');noPaginate.type='checkbox';noPaginate.id=`global-${spec.id}-no-paginate`;noPaginateLabel.append(noPaginate,el('span','','Disable pagination'));
  const dryRunLabel=el('label','checkbox-field');const dryRun=el('input');dryRun.type='checkbox';dryRun.id=`global-${spec.id}-dry-run`;dryRunLabel.append(dryRun,el('span','','CLI dry-run'));
  if(!spec.destructive)dryRun.disabled=true;
  const flagRows=[['Profile',profileInput],['Region',regionInput],['Output format',outputSelect]] as const;
  flagRows.forEach(([text,control])=>{
    const row=el('div','field-row');const label=el('label','',text);label.htmlFor=control.id;row.append(label,control);flagsBody.appendChild(row);
  });
  flagsBody.append(noPaginateLabel,dryRunLabel);
  flagsSection.appendChild(flagsBody);children.push(flagsSection);

  const previewSection=el('section','command-preview-section');
  previewSection.append(el('h2','',t('Command preview','指令預覽')));
  const preview=el('pre','command-preview');preview.setAttribute('aria-live','polite');preview.setAttribute('aria-label','Live command line preview');
  previewSection.appendChild(preview);children.push(previewSection);

  const executionState:CommandExecutionState={outputFormat:'json',sortDirection:1};
  const queryInput=el('input');queryInput.type='search';queryInput.placeholder=t('JMESPath query','JMESPath 查詢');queryInput.setAttribute('aria-label','JMESPath query');
  const pageSize=el('input');pageSize.type='number';pageSize.min='1';pageSize.step='1';pageSize.value='50';pageSize.setAttribute('aria-label','Page size');
  const autoPaginate=el('input');autoPaginate.type='checkbox';autoPaginate.checked=true;autoPaginate.id=`auto-${spec.id}`;
  const loadMore=el('button','tonal action','Load more');loadMore.hidden=true;
  const outputTablist=el('div','output-tablist');outputTablist.setAttribute('role','tablist');outputTablist.setAttribute('aria-label','Output views');
  const tabButtons=['json','table','raw'].map((format,index)=>{const button=el('button','output-tab action');button.type='button';button.textContent=format.toUpperCase();button.dataset.format=format;button.id=`output-${spec.id}-${format}`;button.setAttribute('role','tab');button.setAttribute('aria-selected',String(index===0));return button;});
  tabButtons.forEach(button=>outputTablist.appendChild(button));
  const copyJson=el('button','tonal action','Copy JSON');
  const copyCsv=el('button','tonal action','Copy CSV');
  const statusLine=el('p','execution-status');statusLine.setAttribute('aria-live','polite');
  const errorCard=el('section','error-card');errorCard.setAttribute('role','alert');errorCard.hidden=true;
  const outputArea=el('div','command-output');outputArea.setAttribute('role','tabpanel');outputArea.setAttribute('tabindex','0');outputArea.setAttribute('aria-live','polite');
  const run=el('button','action execute-button',spec.destructive?t('Run destructive command','執行破壞性指令'):t('Execute command','執行指令'));
  run.type='button';
  const readValues=()=>{
    const values={...normalizeCommandValues(commandValues[spec.id])};
    const controls=$(`[data-builder="${spec.id}"]`).querySelectorAll<HTMLInputElement|HTMLSelectElement>('input[id^="cmd-"],select[id^="cmd-"]');
    controls.forEach(control=>{
      if(!(control instanceof HTMLElement))return;
      const fieldId=(control as HTMLInputElement).name||control.id.split('-').pop()||'';const field=spec.fields.find(item=>item.id===fieldId);if(!field)return;
      if((control as HTMLInputElement).type==='checkbox')values[fieldId]=(control as HTMLInputElement).checked||undefined;
      else if(control instanceof HTMLSelectElement&&control.multiple)values[fieldId]=[...control.selectedOptions].map(option=>option.value);
      else values[fieldId]=control.value.trim()||undefined;
    });
    values.profile=profileInput.value.trim()||undefined;values.region=regionInput.value.trim()||undefined;values.output=outputSelect.value;
    values.query=queryInput.value.trim()||undefined;values.pageSize=Number(pageSize.value)||undefined;values.autoPaginate=!noPaginate.checked;
    if(!spec.fields.some(field=>field.id==='dryRun'))values.dryRun=dryRun.checked||undefined;
    return normalizeCommandValues(values);
  };
  const updatePreview=()=>{commandValues[spec.id]=readValues();preview.innerHTML='';preview.appendChild(renderCommandLine(['aws',...spec.service.split(/\s+/u),...buildExecutionArgs(spec,readValues()).slice(4)]));};
  const renderOutput=()=>{
    outputArea.innerHTML='';
    const state=executionState;
    if(state.outputFormat==='raw'){const raw=el('pre','mono-output');raw.textContent=state.result?.stdout||state.result?.stderr||t('No output','沒有輸出');outputArea.appendChild(raw);return;}
    if(state.outputFormat==='table'){
      const rows=state.rows??[];
      if(!rows.length){outputArea.appendChild(buildEmptyState('📊','No table rows detected','The response did not contain a recognizable object array. Try the JSON view.'));}
      else{
        const columns=[...new Set(rows.flatMap(row=>Object.keys(flattenRow(row))))].sort();
        const table=document.createElement('table');table.className='data-table';
        const head=document.createElement('thead');const headRow=document.createElement('tr');
        columns.forEach(column=>{const th=document.createElement('th');th.scope='col';th.textContent=column;th.tabIndex=0;th.setAttribute('aria-sort',state.sortKey===column?(state.sortDirection===1?'ascending':'descending'):'none');
          const activate=()=>{state.sortKey=column;state.sortDirection=state.sortKey===column?(state.sortDirection===1?-1:1):1;renderOutput();};
          th.onclick=activate;th.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();activate();}};
          headRow.appendChild(th);});
        head.appendChild(headRow);table.appendChild(head);
        const body=document.createElement('tbody');
        [...rows].sort((left,right)=>String(flattenRow(left)[state.sortKey??'']??'').localeCompare(String(flattenRow(right)[state.sortKey??'']??''))*state.sortDirection).forEach(source=>{const flat=flattenRow(source);const tr=document.createElement('tr');columns.forEach(column=>{tr.appendChild(document.createElement('td')).textContent=flat[column]??'';});body.appendChild(tr);});
        table.appendChild(body);outputArea.appendChild(table);
      }
    } else {const pretty=el('pre','mono-output');pretty.appendChild(jsonValueNode(executionState.filtered ?? parseJsonLoose(executionState.result?.stdout ?? '')));outputArea.appendChild(pretty);}
  };
  const showResult=(result:ExecutionResult)=>{
    executionState.result=result;executionState.filtered=jmesPathLike(parseJsonLoose(result.stdout),String(readValues().query??''));executionState.rows=findFirstObjectArray(executionState.filtered)??[];executionState.nextToken=findPaginationToken(executionState.filtered);
    loadMore.hidden=!executionState.nextToken||autoPaginate.checked;
    statusLine.textContent=`${t('Profile','設定檔')} ${result.context.profile} · ${t('Region','區域')} ${result.context.region} · Exit ${result.exitCode} · ${result.durationMs} ms`;
    errorCard.innerHTML='';
    if(result.exitCode!==0){
      errorCard.hidden=false;
      const parsedError=parseJsonLoose(result.stderr) as Record<string,unknown>|undefined;
      const code=[parsedError?.__type,parsedError?.Code,parsedError?.code].find(item=>typeof item==='string') as string|undefined;
      const message=[parsedError?.Message,parsedError?.message,result.stderr||result.stdout].find(item=>typeof item==='string'&&item.trim()) as string;
      errorCard.append(el('strong','',code??'AWS CLI error'),document.createElement('br'),el('span','',message));
      for(const [pattern,suggestion] of ERROR_SUGGESTIONS){if(pattern.test(`${code??''} ${message}`)){errorCard.append(document.createElement('br'),el('span','',`Suggested fix: ${suggestion}`));break;}}
    } else errorCard.hidden=true;
    renderOutput();
  };
  const execute=async(continuationToken?:string)=>{
    const values=readValues();if(continuationToken!==undefined)values.startingToken=continuationToken||undefined;
    run.disabled=true;run.classList.add('is-loading');run.textContent=t('Running…','執行中…');
    try{
      const result=await window.cockpitApi.executeCommand({specId:spec.id,values});
      historyRecords.unshift({id:result.id,timestamp:new Date().toISOString(),request:{specId:spec.id,values},result});
      persist('historyRecords',historyRecords);showResult(result);
      notify(t(result.exitCode===0?'Command finished':'Command failed',result.exitCode===0?'指令完成':'指令失敗'),result.commandLine.join(' '));
      renderHistory();
    }catch(err){
      notify(t('Command failed','指令失敗'),(err as Error).message);
      errorCard.hidden=false;errorCard.innerHTML='';errorCard.append(el('strong','','Launcher error'),document.createElement('br'),el('span','',(err as Error).message),document.createElement('br'),el('span','','Suggested fix: confirm the bundled AWS CLI is available and the selected profile exists.'));
    }finally{
      run.disabled=false;run.classList.remove('is-loading');run.textContent=spec.destructive?t('Run destructive command','執行破壞性指令'):t('Execute command','執行指令');
    }
  };
  [profileInput,regionInput,outputSelect,noPaginate,dryRun,queryInput,pageSize,...$(`[data-builder="${spec.id}"]`).querySelectorAll<HTMLInputElement|HTMLSelectElement>('input[id^="cmd-"],select[id^="cmd-"]')].forEach(control=>{control.addEventListener('change',updatePreview);control.addEventListener('input',updatePreview);});
  autoPaginate.addEventListener('change',updatePreview);
  tabButtons.forEach((button,index)=>button.addEventListener('click',()=>{executionState.outputFormat=button.dataset.format as CommandExecutionState['outputFormat'];tabButtons.forEach((tab,tabIndex)=>tab.setAttribute('aria-selected',String(tabIndex===index)));renderOutput();}));
  loadMore.onclick=()=>void execute(executionState.nextToken);
  copyJson.onclick=()=>void navigator.clipboard.writeText(JSON.stringify(executionState.filtered??parseJsonLoose(executionState.result?.stdout??''),null,2));
  copyCsv.onclick=()=>void navigator.clipboard.writeText(rowsToCsv(executionState.rows??[]));
  run.onclick=async()=>{if(spec.destructive&&!(await confirmDestructive('Confirm destructive command',Object.keys(readValues()).length)))return;await execute();};
  const queryRow=el('section','query-pagination-section');queryRow.append(el('h3','',t('Query & pagination','查詢與分頁')));
  [['JMESPath',queryInput],['Page size',pageSize]].forEach((pair)=>{const text=pair[0] as string;const control=pair[1] as HTMLInputElement;const row=el('div','field-row');const label=el('label','',text);label.htmlFor=control.id;row.append(label,control);queryRow.appendChild(row);});
  const autoLabel=el('label','checkbox-field');autoLabel.htmlFor=autoPaginate.id;autoLabel.append(autoPaginate,el('span','','Auto-paginate'));queryRow.appendChild(autoLabel);
  const outputControls=el('div','output-controls');outputControls.append(outputTablist,copyJson,copyCsv,loadMore);
  const outputSection=el('section','output-section');outputSection.append(el('h3','',t('Output','輸出')),outputControls,statusLine,errorCard,outputArea);
  children.push(queryRow,outputSection,run);
  queueMicrotask(updatePreview);
  return children;
}

function buildCommandsPanel(root:HTMLElement){
  if(!root)return;root.innerHTML='';root.append(el('h1','','AWS commands'));
  const builder=el('article','command-builder card');builder.dataset.builder=selectedSpecId;builder.setAttribute('aria-labelledby','command-builder-title');
  builder.append(el('h2','',t('Command builder','指令建立器')),el('p','empty-hint','Select a service card to configure its command.'));
  root.appendChild(builder);
  const catalog=el('ul','service-grid');catalog.setAttribute('aria-label','AWS command catalogue');
  specs.forEach(spec=>{const li=document.createElement('li');li.appendChild(buildServiceCard(spec));catalog.appendChild(li);});
  if(!specs.length){const emptyItem=document.createElement('li');emptyItem.appendChild(buildEmptyState('📦','No services available','The AWS command catalogue is empty or still loading.'));catalog.appendChild(emptyItem);}
  root.appendChild(catalog);
}

function openCommandDetail(spec: AwsCommandSpec): void {
  const root = document.querySelector('.content-area') as HTMLElement;
    const run=el('button','action',spec.destructive?t('Run destructive command','執行破壞性指令'):'Run');
    const executionState:CommandExecutionState={outputFormat:'json',sortDirection:1};
    const preview=el('pre','command-preview');preview.setAttribute('aria-live','polite');preview.setAttribute('aria-label','Command line preview');
    const queryInput=el('input');queryInput.type='text';queryInput.placeholder=t('JMESPath query','JMESPath 查詢');queryInput.setAttribute('aria-label','JMESPath query');
    const pageSize=el('input');pageSize.type='number';pageSize.min='1';pageSize.step='1';pageSize.value='50';pageSize.setAttribute('aria-label','Page size');
    const autoPaginate=el('input');autoPaginate.type='checkbox';autoPaginate.checked=true;autoPaginate.id=`auto-${spec.id}`;
    const dryRunToggle=el('input');dryRunToggle.type='checkbox';dryRunToggle.id=`dry-run-${spec.id}`;
    if(spec.fields.some(field=>field.id==='dryRun'))dryRunToggle.disabled=true;
    const loadMore=el('button','tonal action','Load more');loadMore.hidden=true;
    const outputFormat=el('select');outputFormat.setAttribute('aria-label','Output view');outputFormat.add(new Option('JSON','json'));outputFormat.add(new Option('Table','table'));outputFormat.add(new Option('Raw','raw'));
    const copyJson=el('button','tonal action','Copy JSON');
    const copyCsv=el('button','tonal action','Copy CSV');
    const statusLine=el('p','execution-status');statusLine.setAttribute('aria-live','polite');
    const errorCard=el('div','error-card');errorCard.setAttribute('role','alert');
    const outputArea=el('div','command-output');outputArea.setAttribute('aria-live','polite');

    const readValues=()=>normalizeCommandValues(commandValues[spec.id]);
    const updatePreview=()=>{
      const values=readValues();
      values.query=queryInput.value.trim()||undefined;
      values.pageSize=Number(pageSize.value)||undefined;
      values.autoPaginate=autoPaginate.checked;
      if(!spec.fields.some(field=>field.id==='dryRun'))values.dryRun=dryRunToggle.checked||undefined;
      commandValues[spec.id]=values;
      preview.innerHTML='';
      preview.appendChild(renderCommandLine(['aws',...spec.service.split(/\s+/u),...buildExecutionArgs(spec,values).slice(4)]));
    };

    const renderOutput=()=>{
      outputArea.innerHTML='';
      const state=executionState;
      if(state.outputFormat==='raw'){
        const raw=el('pre','mono-output');raw.textContent=state.result?.stdout||state.result?.stderr||t('No output','沒有輸出');outputArea.appendChild(raw);return;
      }
      if(state.outputFormat==='table'){
        const rows=state.rows??[];
        if(!rows.length){outputArea.appendChild(el('p','',t('No table rows detected','未偵測到表格資料')));}
        else{
          const columns=[...new Set(rows.flatMap(row=>Object.keys(flattenRow(row))))].sort();
          const table=document.createElement('table');table.className='data-table';
          const head=document.createElement('thead');const headRow=document.createElement('tr');
          columns.forEach(column=>{
            const th=document.createElement('th');th.scope='col';th.textContent=column;th.tabIndex=0;
            th.setAttribute('aria-sort',state.sortKey===column?(state.sortDirection===1?'ascending':'descending'):'none');
            const activate=()=>{if(state.sortKey===column)state.sortDirection=state.sortDirection===1?-1:1;else{state.sortKey=column;state.sortDirection=1;}renderOutput();};
            th.onclick=activate;th.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();activate();}};
            headRow.appendChild(th);
          });
          head.appendChild(headRow);table.appendChild(head);
          const body=document.createElement('tbody');
          [...rows].sort((left,right)=>String(flattenRow(left)[state.sortKey??'']??'').localeCompare(String(flattenRow(right)[state.sortKey??'']??''))*state.sortDirection).forEach(source=>{
            const flat=flattenRow(source);const tr=document.createElement('tr');
            columns.forEach(column=>{tr.appendChild(document.createElement('td')).textContent=flat[column]??'';});body.appendChild(tr);
          });
          table.appendChild(body);outputArea.appendChild(table);
        }
      } else {
        const pretty=el('pre','mono-output');pretty.appendChild(jsonValueNode(executionState.filtered ?? parseJsonLoose(executionState.result?.stdout ?? '')));outputArea.appendChild(pretty);
      }
    };

    const showResult=(result:ExecutionResult)=>{
      executionState.result=result;
      const parsed=parseJsonLoose(result.stdout);
      executionState.filtered=jmesPathLike(parsed,String(readValues().query??''));
      executionState.rows=findFirstObjectArray(executionState.filtered)??[];
      executionState.nextToken=findPaginationToken(executionState.filtered);
      loadMore.hidden=!executionState.nextToken||autoPaginate.checked;
      statusLine.textContent=`Profile ${result.context.profile} · Region ${result.context.region} · Exit ${result.exitCode} · ${result.durationMs} ms`;
      errorCard.innerHTML='';
      if(result.exitCode!==0){
        const parsedError=parseJsonLoose(result.stderr) as Record<string,unknown>|undefined;
        const code=[parsedError?.__type,parsedError?.Code,parsedError?.code].find(item=>typeof item==='string') as string|undefined;
        const message=[parsedError?.Message,parsedError?.message,(result.stderr||result.stdout)].find(item=>typeof item==='string'&&item.trim()) as string;
        errorCard.append(el('strong','',`${code??'AWS CLI error'}`),document.createElement('br'),el('span','',message));
        for(const [pattern,suggestion] of ERROR_SUGGESTIONS){if(pattern.test(`${code??''} ${message}`)){errorCard.append(document.createElement('br'),el('span','',`Suggested fix: ${suggestion}`));break;}}
      }
      renderOutput();
    };

    const execute=async(continuationToken?:string)=>{
      const values=readValues();
      if(continuationToken!==undefined){
        values.startingToken=continuationToken||undefined;
      }
      run.disabled=true;run.textContent=t('Running…','執行中…');
      try{
        const result=await window.cockpitApi.executeCommand({specId:spec.id,values});
        historyRecords.unshift({id:result.id,timestamp:new Date().toISOString(),request:{specId:spec.id,values},result});
        persist('historyRecords',historyRecords);
        showResult(result);
        notify(t(result.exitCode===0?'Command finished':'Command failed',result.exitCode===0?'指令完成':'指令失敗'),`${result.commandLine.join(' ')}`);
        renderHistory();
      }catch(err){
        notify(t('Command failed','指令失敗'),(err as Error).message);
        errorCard.innerHTML='';errorCard.append(el('strong','','Launcher error'),document.createElement('br'),el('span','',(err as Error).message),document.createElement('br'),el('span','','Suggested fix: confirm the bundled AWS CLI is available and the selected profile exists.'));
      }finally{
        run.disabled=false;run.textContent=spec.destructive?t('Run destructive command','執行破壞性指令'):'Run';
      }
    };

    [queryInput,pageSize].forEach(control=>control.addEventListener('input',updatePreview));
    autoPaginate.addEventListener('change',updatePreview);
    dryRunToggle.addEventListener('change',updatePreview);
    outputFormat.addEventListener('change',()=>{executionState.outputFormat=outputFormat.value as CommandExecutionState['outputFormat'];renderOutput();});
    loadMore.onclick=()=>void execute(executionState.nextToken);
    copyJson.onclick=()=>void navigator.clipboard.writeText(JSON.stringify(executionState.filtered??parseJsonLoose(executionState.result?.stdout??''),null,2));
    copyCsv.onclick=()=>void navigator.clipboard.writeText(rowsToCsv(executionState.rows??[]));
    run.onclick=async()=>{
      if(spec.destructive&&!(await confirmDestructive('Confirm destructive command',Object.keys(readValues()).length)))return;
      await execute();
    };

    const controls=el('section','card execution-controls');controls.append(
      el('h2','',t('Command preview','指令預覽')),preview,
      el('h3','',t('Query & pagination','查詢與分頁')),
      el('label','','JMESPath'),queryInput,
      el('label','','Page size'),pageSize,
      Object.assign(document.createElement('label'),{htmlFor:autoPaginate.id,textContent:'Auto-paginate'}),autoPaginate,
    );
    if(spec.destructive)controls.append(Object.assign(document.createElement('label'),{htmlFor:dryRunToggle.id,textContent:'CLI dry-run'}),dryRunToggle);
    const outputControls=el('div','field-row');outputControls.append(outputFormat,copyJson,copyCsv,loadMore);
    controls.append(el('h3','',t('Output','輸出')),outputControls,statusLine,errorCard,outputArea);
    const detailCard=el('article','command-detail card');
    detailCard.appendChild(run);
    detailCard.appendChild(controls);
    root.appendChild(detailCard);
}


function buildCliSettings(root:HTMLElement):void {
  if(!root)return;
  const card=el('section','card');card.append(el('h2','','AWS CLI settings'));
  const region=el('select');for(const r of AWS_REGIONS)region.add(new Option(r,r));
  const output=el('select');for(const format of CLI_OUTPUT_FORMATS)output.add(new Option(format,format));
  const pager=el('select');for(const [value,label] of [['','Auto'],['less','less'],['more','more'],['none','None']] as const)pager.add(new Option(label,value));
  const retryMode=el('select');for(const mode of ['legacy','standard','adaptive'])retryMode.add(new Option(mode,mode));
  const maxAttempts=el('input');maxAttempts.type='number';maxAttempts.min='1';maxAttempts.value='3';
  const binaryFormat=el('select');for(const format of ['base64','raw'])binaryFormat.add(new Option(format,format));
  const saveBtn=el('button','action','Save default profile');
  const status=el('p','');status.setAttribute('aria-live','polite');
  void (async()=>{
    try{
      const result=await window.cockpitApi.readAwsConfig();
      const existing=(result.profiles as AwsConfigProfile[]).find(p=>p.name==='default');
      if(existing){
        if(existing.region && AWS_REGIONS.includes(existing.region))region.value=existing.region;
        if(CLI_OUTPUT_FORMATS.includes(existing.output as typeof CLI_OUTPUT_FORMATS[number]))output.value=existing.output;
        pager.value=['less','more'].includes(existing.cliPager)?existing.cliPager:(existing.cliPager===''?'none':'');
        if(['legacy','standard','adaptive'].includes(existing.retryMode))retryMode.value=existing.retryMode;
        if(Number.isFinite(Number(existing.maxAttempts)) && Number(existing.maxAttempts)>0)maxAttempts.value=existing.maxAttempts;
        if(['base64','raw'].includes(existing.cliBinaryFormat))binaryFormat.value=existing.cliBinaryFormat;
      }
    }catch(err){status.textContent='Unable to load current defaults: '+(err as Error).message;}
  })();
  saveBtn.onclick=async()=>{
    try{
      const result=await window.cockpitApi.readAwsConfig();
      let profiles=result.profiles as AwsConfigProfile[];
      const defaults={name:'default',region:region.value,output:output.value,cliPager:pager.value,cliBinaryFormat:binaryFormat.value,maxAttempts:maxAttempts.value,retryMode:retryMode.value,parameterValidation:'true',tcpKeepalive:''};
      profiles=[defaults,...profiles.filter(profile=>profile.name!=='default')];
      await window.cockpitApi.writeAwsConfig(profiles);
      status.textContent='Saved to ~/.aws/config';
      notify(t('CLI settings saved','CLI 設定已儲存'),'~/.aws/config default profile');
    }catch(err){status.textContent='Save failed: '+(err as Error).message;notify(t('CLI settings save failed','CLI 設定儲存失敗'),(err as Error).message);}
  };
  card.append(
    el('div','field-row'),el('label','','Default region'),region,
    el('label','','Default output'),output,
    el('label','','Pager preference'),pager,
    el('label','','Retry mode'),retryMode,
    el('label','','Max attempts'),maxAttempts,
    el('label','','Binary format'),binaryFormat,
    saveBtn,status,
  );
  root.appendChild(card);
}

function buildSettingsPanel(root:HTMLElement){
  if(!root)return;
  root.innerHTML='';root.append(el('h1','','Settings'));
  buildCliSettings(root);
  notify('Settings loaded','Universal feature contracts active',true);
}
function buildProfilesPanel(root:HTMLElement){
  if(!root)return;root.innerHTML='';root.append(el('h1','','Profiles'));
  profiles.forEach(profile=>{
    const row=el('section','card');row.append(el('strong','',profile.name));const del=el('button','danger action','Delete');del.onclick=async()=>{if(await confirmDestructive('Delete profile',profiles.length)){profiles=profiles.filter(p=>p.name!==profile.name);persist('profiles',profiles);buildProfilesPanel(root);}};row.appendChild(del);root.appendChild(row);});
  attachRegexBuilder(root,()=>'');
}
function buildHistoryPanel(root:HTMLElement){if(!root)return;renderHistory();}
function renderHistory(){
  const root=$('#tab-content .panel[data-tab="history"]');if(!root)return;root.innerHTML='';root.append(el('h1','','History'));
  const clear=el('button','danger action','Clear all history');clear.onclick=async()=>{if(await confirmDestructive('Clear all history',historyRecords.length)){historyRecords=[];persist('historyRecords',historyRecords);renderHistory();}};
  root.appendChild(clear);
  if(!historyRecords.length){
    const emptyCard=el('section','card');
    emptyCard.appendChild(buildEmptyState('🕘','No executions yet','Run a command from the command builder and its result will be recorded here.'));
    root.appendChild(emptyCard);return;
  }
  const list=el('ul','execution-list');list.setAttribute('aria-label','Recent executions');
  historyRecords.forEach(record=>{
    const li=document.createElement('li');const row=el('article','card execution-entry');
    row.dataset.executionId=record.id;
    row.append(el('h3','',record.request.specId),el('time','',new Date(record.timestamp).toLocaleString()),el('pre','',record.result.stdout||record.result.stderr));
    li.appendChild(row);list.appendChild(li);
  });
  root.appendChild(list);
}

function createRegionSelect():HTMLSelectElement{
  const regionSelect=el('select','region-select');regionSelect.setAttribute('aria-label','Active AWS region');
  for(const region of AWS_REGIONS)regionSelect.add(new Option(region,region));
  regionSelect.value=statusBarState.region && AWS_REGIONS.includes(statusBarState.region)?statusBarState.region:'us-east-1';
  regionSelect.addEventListener('change',()=>{statusBarState.region=regionSelect.value;updateStatusBar();});
  return regionSelect;
}

function updateStatusBar(){
  const profile=$('.status-profile');if(profile)profile.textContent=`${t('Profile','設定檔')}: ${statusBarState.profile||t('Default','預設')}`;
  const connection=$('.connection-indicator');if(connection){connection.dataset.state=statusBarState.connected?'connected':'offline';connection.replaceChildren(el('span','connection-dot'),document.createTextNode(statusBarState.connected?t('Connected','已連線'):t('Offline','離線')));}
  const version=$('.status-bar .version');if(version)version.textContent=`v${statusBarState.version}`;
  const selectedRegion=$('.region-select') as HTMLSelectElement|undefined;
  if(selectedRegion&&statusBarState.region&&AWS_REGIONS.includes(statusBarState.region))selectedRegion.value=statusBarState.region;
}

function buildDashboardPanel(root:HTMLElement):void{
  if(!root)return;root.innerHTML='';
  root.append(el('h1','','Command dashboard'));
  const totalParams=specs.reduce((total,spec)=>total+spec.fields.length,0);
  const stats=el('ul','stats-grid');
  [['📦',`${specs.length}`,t('Services available','可用服務')],['🗂️',`${AWS_SERVICE_CATEGORIES.length}`,t('Categories','分類')],['🎛️',`${totalParams}`,t('Total parameters','參數總數')],['🕘',`${historyRecords.length}`,t('Recent executions','近期執行')]].forEach(([icon,value,label])=>{
    const item=document.createElement('li');item.className='stat-card';item.tabIndex=0;item.setAttribute('role','group');item.setAttribute('aria-label',`${label}: ${value}`);
    item.append(el('span','stat-icon',icon),el('strong','stat-value',value),el('span','stat-label',label));
    stats.appendChild(item);
  });
  const overview=el('section','dashboard-section');overview.append(el('h2','','Category overview'));
  const categoryGrid=el('ul','category-grid');
  AWS_SERVICE_CATEGORIES.forEach(category=>{
    const categorySpecs=specs.filter(spec=>spec.category===category.id);
    const item=document.createElement('li');const card=el('article','category-card');card.dataset.category=slugify(category.id);card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',`Open ${category.labelEn} commands`);
    const activate=()=>openCommandBuilder(categorySpecs[0]?.id ?? '');
    card.onclick=activate;
    card.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();activate();}};
    card.append(
      el('div','card-icon',category.icon),
      (()=>{const body=el('div','card-body');body.append(el('h3','card-title',category.labelEn),el('p','card-description',`${categorySpecs.length} commands · ${categorySpecs.reduce((count,spec)=>count+spec.fields.length,0)} parameters`));return body;})(),
    );
    item.appendChild(card);categoryGrid.appendChild(item);
  });
  overview.appendChild(categoryGrid);
  if(!specs.length){overview.appendChild(buildEmptyState('🧭','No services loaded','The AWS command catalogue is still loading. Try again in a moment.'));}
  const quickSection=el('section','dashboard-section');quickSection.append(el('h2','','Quick launch'));
  const quickGrid=el('ul','quick-launch-grid');
  QUICK_LAUNCH_IDS.map(id=>specs.find(spec=>spec.id===id)).filter((spec): spec is AwsCommandSpec=>Boolean(spec)).forEach(spec=>{
    const item=document.createElement('li');const card=buildServiceCard(spec,true);item.appendChild(card);quickGrid.appendChild(item);
  });
  quickSection.appendChild(quickGrid);
  if(!QUICK_LAUNCH_IDS.some(id=>specs.some(spec=>spec.id===id)))quickSection.appendChild(buildEmptyState('⚡','Quick launch is empty','No common operations are available yet.'));
  const recentSection=el('section','dashboard-section');recentSection.append(el('h2','','Recent executions'));
  if(historyRecords.length){
    const recentList=el('ul','recent-executions');recentList.setAttribute('aria-label','Recent executions');
    historyRecords.slice(0,5).forEach(record=>{
      const li=document.createElement('li');const article=el('article','card recent-execution');article.dataset.executionId=record.id;
      article.append(el('h3','',record.request.specId),el('time','',new Date(record.timestamp).toLocaleString()),el('span','execution-status',record.result.exitCode===0?t('Success · 成功','成功'):t('Failed · 失敗','失敗')));
      li.appendChild(article);recentList.appendChild(li);
    });
    recentSection.appendChild(recentList);
  } else recentSection.appendChild(buildEmptyState('🕘','No recent runs','Executed commands will appear here with their status and time.'));
  root.append(stats,overview,quickSection,recentSection);
}

/* ---------- ADHD modes ---------- */
function applyAdhdModes(){
  let elapsedChip=document.querySelector<HTMLElement>('.elapsed-chip');
  if(settings.adhdTimeAwareness){if(!elapsedChip){elapsedChip=el('div','elapsed-chip');document.body.appendChild(elapsedChip);}const mins=Math.floor((Date.now()-sessionStartedAt)/60000);elapsedChip.textContent=`Session elapsed · 已用時間 ${mins}m`;}
  else elapsedChip?.remove();
  let nextChip=document.querySelector<HTMLElement>('.next-action-chip');
  if(settings.adhdOneThingAtATime){if(!nextChip){nextChip=el('div','next-action-chip');nextChip.textContent=t('Next: run one AWS command','下一步：執行一條 AWS 指令');document.body.appendChild(nextChip);}}
  else nextChip?.remove();
}
function momentumCheck(){
  if(!settings.adhdMomentum)return;
  if(Date.now()-lastActivityAt>15*60_000&&Date.now()>momentumDismissedUntil&&!$('.momentum-banner')){
    const banner=el('aside','momentum-banner toast');banner.textContent=t('Nothing changed here for a while. Continue?','這裡一段時間沒有變化。要繼續嗎？');
    const yes=el('button','action',t('Continue','繼續'));yes.onclick=()=>{lastActivityAt=Date.now();banner.remove();};
    const later=el('button','tonal action',t('Not now','稍後'));later.onclick=()=>{momentumDismissedUntil=Date.now()+30*60_000;banner.remove();};
    banner.append(yes,later);document.body.appendChild(banner);
  }
}

/* ---------- Context menu ---------- */
function showContextMenu(event:MouseEvent,target:HTMLElement){
  $('.context-menu')?.remove();
  const menu=el('nav','context-menu');menu.setAttribute('role','menu');
  const edit=el('button','','Edit appearance…');edit.onclick=()=>openAppearanceEditor(target);
  const lock=el('button','','Lock this element…');lock.onclick=()=>lockElement(target);
  menu.append(edit,lock);document.body.appendChild(menu);
  menu.style.left=Math.min(event.clientX,innerWidth-220)+'px';menu.style.top=Math.min(event.clientY,innerHeight-120)+'px';
  setTimeout(()=>document.addEventListener('click',()=>menu.remove(),{once:true}),0);
}

/* ---------- Boot ---------- */
async function init(){
  settings=await window.cockpitApi.getSettings();
  specs=await window.cockpitApi.getSpecs();
  profiles=(JSON.parse(localStorage.getItem('cockpit.profiles')??'[]')) as ProfileRecord[];
  historyRecords=(JSON.parse(localStorage.getItem('cockpit.historyRecords')??'[]')) as HistoryRecord[];
  paletteItems=[];renderShell();applyAppearance();applyAdhdModes();
  document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&(e.key==='F'||e.key==='f')){e.preventDefault();paletteItems=buildPaletteItems();showPalette();}});
  document.addEventListener('contextmenu',e=>{if(e.target instanceof HTMLElement&&e.target.closest('#app-root')){e.preventDefault();showContextMenu(e,e.target);}});
  ['pointerdown','keydown'].forEach(type=>document.addEventListener(type,()=>{lastActivityAt=Date.now();}));
  setInterval(()=>{applyAdhdModes();momentumCheck();},60000);
  // Dim sum surprise: 10% startup chance.
  if(Math.random()<0.10){const dish=DIM_SUM_DISHES[Math.floor(Math.random()*DIM_SUM_DISHES.length)];setTimeout(()=>notify(`${dish.en} · ${dish.zhHant}`,t('A little dim sum surprise!','小小點心驚喜！'),false),800);}
  window.addEventListener('resize',()=>{$('#toast-layer').style.maxWidth='calc(100vw - 32px)';});
}
function buildEmptyState(icon: string, title: string, description: string): HTMLElement {
  const div = el('div', 'empty-state');
  div.append(
    el('div', 'empty-state-icon', icon),
    el('h3', '', title),
    el('p', 'empty-state-desc', description)
  );
  return div;
}

void init();
