export type AwsControlKind =
  | 'select'
  | 'switch'
  | 'stepper'
  | 'date-picker'
  | 'path-browser'
  | 'text-field'
  | 'multi-list';

export interface AwsCommandField {
  readonly id: string;
  readonly cli: string;
  readonly labelEn: string;
  readonly labelZhHant: string;
  readonly control: AwsControlKind;
  readonly required?: boolean;
  readonly choices?: readonly string[];
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
}

export interface AwsCommandSpec {
  readonly id: string;
  readonly service: string;
  readonly titleEn: string;
  readonly titleZhHant: string;
  readonly descriptionEn: string;
  readonly descriptionZhHant: string;
  readonly fields: readonly AwsCommandField[];
  readonly destructive?: boolean;
}

const commonRegion = {
  id: 'region',
  cli: '--region',
  labelEn: 'Region',
  labelZhHant: '地區',
  control: 'select' as const,
  choices: ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1', 'ap-northeast-1'],
};

const profile = {
  id: 'profile',
  cli: '--profile',
  labelEn: 'Profile',
  labelZhHant: '設定檔',
  control: 'text-field' as const,
};

const baseFields = [commonRegion, profile];

function service(
  id: string,
  service: string,
  titleEn: string,
  titleZhHant: string,
  fields: readonly AwsCommandField[],
  destructive = false,
): AwsCommandSpec {
  return {
    id,
    service,
    titleEn,
    titleZhHant,
    descriptionEn: `Interactive ${titleEn} operation.`,
    descriptionZhHant: `互動式「${titleZhHant}」操作。`,
    fields: [...baseFields, ...fields],
    destructive,
  };
}

export const AWS_COMMAND_SPECS: readonly AwsCommandSpec[] = [
  service('ec2-describe-instances', 'ec2 describe-instances', 'Describe EC2 instances', '列出 EC2 執行個體', [
    { id: 'ids', cli: '--instance-ids', labelEn: 'Instance IDs', labelZhHant: '執行個體 ID', control: 'multi-list' },
    { id: 'dryRun', cli: '--dry-run', labelEn: 'Dry run', labelZhHant: '試運行', control: 'switch' },
  ]),
  service('s3-sync', 's3 sync', 'S3 Sync', 'S3 同步', [
    { id: 'source', cli: '', labelEn: 'Source path', labelZhHant: '來源路徑', control: 'path-browser', required: true },
    { id: 'destination', cli: '', labelEn: 'Destination S3 URI', labelZhHant: '目的地 S3 URI', control: 'text-field', required: true },
    { id: 'delete', cli: '--delete', labelEn: 'Delete removed files', labelZhHant: '刪除已移除檔案', control: 'switch' },
  ], true),
  service('iam-create-user', 'iam create-user', 'Create IAM user', '建立 IAM 使用者', [
    { id: 'userName', cli: '--user-name', labelEn: 'User name', labelZhHant: '使用者名稱', control: 'text-field', required: true },
    { id: 'tags', cli: '--tags', labelEn: 'Tags', labelZhHant: '標籤', control: 'multi-list' },
  ]),
  service('lambda-list-functions', 'lambda list-functions', 'List Lambda functions', '列出 Lambda 函式', [
    { id: 'maxItems', cli: '--max-items', labelEn: 'Maximum items', labelZhHant: '最多項目', control: 'stepper', min: 1, max: 10000, step: 10 },
  ]),
  service('dynamodb-scan', 'dynamodb scan', 'Scan DynamoDB table', '掃描 DynamoDB 表格', [
    { id: 'tableName', cli: '--table-name', labelEn: 'Table name', labelZhHant: '表格名稱', control: 'text-field', required: true },
  ]),
  service('cloudformation-validate-template', 'cloudformation validate-template', 'Validate CloudFormation template', '驗證 CloudFormation 範本', [
    { id: 'templatePath', cli: '--template-body file://', labelEn: 'Template path', labelZhHant: '範本路徑', control: 'path-browser', required: true },
  ]),
  service('cloudwatch-get-metric-data', 'cloudwatch get-metric-data', 'Get CloudWatch metrics', '取得 CloudWatch 指標', [
    { id: 'startTime', cli: '--start-time', labelEn: 'Start time', labelZhHant: '開始時間', control: 'date-picker', required: true },
    { id: 'endTime', cli: '--end-time', labelEn: 'End time', labelZhHant: '結束時間', control: 'date-picker', required: true },
  ]),
  service('ecs-list-clusters', 'ecs list-clusters', 'List ECS clusters', '列出 ECS 叢集', []),
  service('route53-list-hosted-zones', 'route53 list-hosted-zones', 'List Route 53 zones', '列出 Route 53 區域', []),
  service('sts-get-caller-identity', 'sts get-caller-identity', 'Get caller identity', '取得呼叫者身份', []),
  service('secretsmanager-list-secrets', 'secretsmanager list-secrets', 'List Secrets Manager secrets', '列出 Secrets Manager 密鑰', [
    { id: 'maxResults', cli: '--max-results', labelEn: 'Maximum results', labelZhHant: '最多結果', control: 'stepper', min: 1, max: 100, step: 5 },
  ]),
];
