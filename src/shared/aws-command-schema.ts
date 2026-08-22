export type AwsControlKind =
  | 'select'
  | 'switch'
  | 'stepper'
  | 'date-picker'
  | 'path-browser'
  | 'text-field'
  | 'multi-list';

export type AwsServiceCategory =
  | 'Compute'
  | 'Storage'
  | 'Networking'
  | 'Security'
  | 'Databases'
  | 'Developer Tools';

export interface AwsCategoryMeta {
  readonly id: AwsServiceCategory;
  readonly icon: string;
  readonly labelEn: string;
  readonly labelZhHant: string;
}

export const AWS_SERVICE_CATEGORIES: readonly AwsCategoryMeta[] = [
  { id: 'Compute', icon: '⚙️', labelEn: 'Compute', labelZhHant: '運算' },
  { id: 'Storage', icon: '🪣', labelEn: 'Storage', labelZhHant: '儲存' },
  { id: 'Networking', icon: '🌐', labelEn: 'Networking', labelZhHant: '網絡' },
  { id: 'Security', icon: '🔐', labelEn: 'Security', labelZhHant: '安全' },
  { id: 'Databases', icon: '🗄️', labelEn: 'Databases', labelZhHant: '資料庫' },
  { id: 'Developer Tools', icon: '🛠️', labelEn: 'Developer Tools', labelZhHant: '開發者工具' },
];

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
  readonly category: AwsServiceCategory;
  readonly icon: string;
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
  serviceCommand: string,
  titleEn: string,
  titleZhHant: string,
  category: AwsServiceCategory,
  fields: readonly AwsCommandField[],
  destructive = false,
): AwsCommandSpec {
  const meta = AWS_SERVICE_CATEGORIES.find(item => item.id === category)!;
  return {
    id,
    service: serviceCommand,
    titleEn,
    titleZhHant,
    descriptionEn: `Interactive ${titleEn} operation.`,
    descriptionZhHant: `互動式「${titleZhHant}」操作。`,
    category,
    icon: meta.icon,
    fields: [...baseFields, ...fields],
    destructive,
  };
}

export const AWS_COMMAND_SPECS: readonly AwsCommandSpec[] = [
  service('ec2-describe-instances', 'ec2 describe-instances', 'Describe EC2 instances', '列出 EC2 執行個體', 'Compute', [
    { id: 'ids', cli: '--instance-ids', labelEn: 'Instance IDs', labelZhHant: '執行個體 ID', control: 'multi-list' },
    { id: 'dryRun', cli: '--dry-run', labelEn: 'Dry run', labelZhHant: '試運行', control: 'switch' },
  ]),
  service('s3-sync', 's3 sync', 'S3 Sync', 'S3 同步', 'Storage', [
    { id: 'source', cli: '', labelEn: 'Source path', labelZhHant: '來源路徑', control: 'path-browser', required: true },
    { id: 'destination', cli: '', labelEn: 'Destination S3 URI', labelZhHant: '目的地 S3 URI', control: 'text-field', required: true },
    { id: 'delete', cli: '--delete', labelEn: 'Delete removed files', labelZhHant: '刪除已移除檔案', control: 'switch' },
  ], true),
  service('iam-create-user', 'iam create-user', 'Create IAM user', '建立 IAM 使用者', 'Security', [
    { id: 'userName', cli: '--user-name', labelEn: 'User name', labelZhHant: '使用者名稱', control: 'text-field', required: true },
    { id: 'tags', cli: '--tags', labelEn: 'Tags', labelZhHant: '標籤', control: 'multi-list' },
  ]),
  service('lambda-list-functions', 'lambda list-functions', 'List Lambda functions', '列出 Lambda 函式', 'Compute', [
    { id: 'maxItems', cli: '--max-items', labelEn: 'Maximum items', labelZhHant: '最多項目', control: 'stepper', min: 1, max: 10000, step: 10 },
  ]),
  service('dynamodb-scan', 'dynamodb scan', 'Scan DynamoDB table', '掃描 DynamoDB 表格', 'Databases', [
    { id: 'tableName', cli: '--table-name', labelEn: 'Table name', labelZhHant: '表格名稱', control: 'text-field', required: true },
  ]),
  service('cloudformation-validate-template', 'cloudformation validate-template', 'Validate CloudFormation template', '驗證 CloudFormation 範本', 'Developer Tools', [
    { id: 'templatePath', cli: '--template-body file://', labelEn: 'Template path', labelZhHant: '範本路徑', control: 'path-browser', required: true },
  ]),
  service('cloudwatch-get-metric-data', 'cloudwatch get-metric-data', 'Get CloudWatch metrics', '取得 CloudWatch 指標', 'Compute', [
    { id: 'startTime', cli: '--start-time', labelEn: 'Start time', labelZhHant: '開始時間', control: 'date-picker', required: true },
    { id: 'endTime', cli: '--end-time', labelEn: 'End time', labelZhHant: '結束時間', control: 'date-picker', required: true },
  ]),
  service('ecs-list-clusters', 'ecs list-clusters', 'List ECS clusters', '列出 ECS 叢集', 'Compute', []),
  service('route53-list-hosted-zones', 'route53 list-hosted-zones', 'List Route 53 zones', '列出 Route 53 區域', 'Networking', []),
  service('sts-get-caller-identity', 'sts get-caller-identity', 'Get caller identity', '取得呼叫者身份', 'Security', []),
  service('secretsmanager-list-secrets', 'secretsmanager list-secrets', 'List Secrets Manager secrets', '列出 Secrets Manager 密鑰', 'Security', [
    { id: 'maxResults', cli: '--max-results', labelEn: 'Maximum results', labelZhHant: '最多結果', control: 'stepper', min: 1, max: 100, step: 5 },
  ]),
  service('sns-publish', 'sns publish', 'Publish SNS message', '發佈 SNS 訊息', 'Networking', [
    { id: 'topicArn', cli: '--topic-arn', labelEn: 'Topic ARN', labelZhHant: '主題 ARN', control: 'text-field', required: true },
    { id: 'subject', cli: '--subject', labelEn: 'Subject', labelZhHant: '主旨', control: 'text-field' },
    { id: 'message', cli: '--message', labelEn: 'Message body', labelZhHant: '訊息內容', control: 'text-field', required: true },
  ], true),
  service('sqs-send-message', 'sqs send-message', 'Send SQS message', '傳送 SQS 訊息', 'Compute', [
    { id: 'queueUrl', cli: '--queue-url', labelEn: 'Queue URL', labelZhHant: '佇列 URL', control: 'text-field', required: true },
    { id: 'body', cli: '--message-body', labelEn: 'Message body', labelZhHant: '訊息內容', control: 'text-field', required: true },
    { id: 'delaySeconds', cli: '--delay-seconds', labelEn: 'Delay seconds', labelZhHant: '延遲秒數', control: 'stepper', min: 0, max: 900, step: 5 },
  ], true),
  service('rds-describe-db-instances', 'rds describe-db-instances', 'Describe RDS instances', '列出 RDS 執行個體', 'Databases', [
    { id: 'dbInstanceIdentifier', cli: '--db-instance-identifier', labelEn: 'Database identifier', labelZhHant: '資料庫識別碼', control: 'text-field' },
    { id: 'filters', cli: '--filters Name=', labelEn: 'Filters (Name=...)', labelZhHant: '篩選器（Name=...）', control: 'multi-list' },
  ]),
  service('vpc-create-subnet', 'ec2 create-subnet', 'Create VPC subnet', '建立 VPC 子網', 'Networking', [
    { id: 'vpcId', cli: '--vpc-id', labelEn: 'VPC ID', labelZhHant: 'VPC ID', control: 'text-field', required: true },
    { id: 'cidrBlock', cli: '--cidr-block', labelEn: 'CIDR block', labelZhHant: 'CIDR 網段', control: 'text-field', required: true },
    { id: 'availabilityZone', cli: '--availability-zone', labelEn: 'Availability Zone', labelZhHant: '可用區域', control: 'select', choices: ['auto', 'a', 'b', 'c'] },
  ]),
  service('cloudfront-create-invalidation', 'cloudfront create-invalidation', 'Create CloudFront invalidation', '建立 CloudFront 失效請求', 'Networking', [
    { id: 'distributionId', cli: '--distribution-id', labelEn: 'Distribution ID', labelZhHant: '分發 ID', control: 'text-field', required: true },
    { id: 'paths', cli: '--paths', labelEn: 'Invalidation paths', labelZhHant: '失效路徑', control: 'multi-list' },
    { id: 'callerReference', cli: '--caller-reference', labelEn: 'Caller reference', labelZhHant: '呼叫參考', control: 'date-picker', required: true },
  ]),
  service('apigateway-get-rest-apis', 'apigateway get-rest-apis', 'List API Gateway REST APIs', '列出 API Gateway REST API', 'Developer Tools', [
    { id: 'limit', cli: '--limit', labelEn: 'Result limit', labelZhHant: '結果上限', control: 'stepper', min: 1, max: 500, step: 25 },
    { id: 'position', cli: '--position', labelEn: 'Pagination position', labelZhHant: '分頁位置', control: 'text-field' },
  ]),
  service('kms-list-keys', 'kms list-keys', 'List KMS keys', '列出 KMS 金鑰', 'Security', [
    { id: 'limit', cli: '--limit', labelEn: 'Result limit', labelZhHant: '結果上限', control: 'stepper', min: 1, max: 1000, step: 10 },
    { id: 'keyId', cli: '', labelEn: 'Inspect key ID', labelZhHant: '檢查金鑰 ID', control: 'text-field' },
  ]),
  service('ssm-start-session', 'ssm start-session', 'Start SSM session', '啟動 SSM 工作階段', 'Security', [
    { id: 'target', cli: '--target', labelEn: 'Managed instance', labelZhHant: '受管執行個體', control: 'text-field', required: true },
    { id: 'documentName', cli: '--document-name', labelEn: 'Session document', labelZhHant: '工作階段文件', control: 'select', choices: ['SSM-SessionManagerRunShell', 'SSM-StartSession'] },
  ]),
  service('elbv2-describe-target-groups', 'elbv2 describe-target-groups', 'Describe ELB target groups', '列出 ELB 目標群組', 'Networking', [
    { id: 'loadBalancerArn', cli: '--load-balancer-arn', labelEn: 'Load balancer ARN', labelZhHant: '負載平衡器 ARN', control: 'text-field' },
    { id: 'names', cli: '--names', labelEn: 'Target group names', labelZhHant: '目標群組名稱', control: 'multi-list' },
  ]),
  service('autoscaling-set-desired-capacity', 'autoscaling set-desired-capacity', 'Set Auto Scaling desired capacity', '設定 Auto Scaling 容量', 'Compute', [
    { id: 'autoScalingGroupName', cli: '--auto-scaling-group-name', labelEn: 'Group name', labelZhHant: '群組名稱', control: 'text-field', required: true },
    { id: 'desiredCapacity', cli: '--desired-capacity', labelEn: 'Desired capacity', labelZhHant: '目標容量', control: 'stepper', min: 0, max: 1000, step: 1, required: true },
  ], true),
  service('elasticbeanstalk-describe-environments', 'elasticbeanstalk describe-environments', 'Describe Elastic Beanstalk environments', '列出 Elastic Beanstalk 環境', 'Developer Tools', [
    { id: 'environmentNames', cli: '--environment-names', labelEn: 'Environment names', labelZhHant: '環境名稱', control: 'multi-list' },
    { id: 'includeDeleted', cli: '--include-deleted', labelEn: 'Include deleted', labelZhHant: '包含已刪除', control: 'switch' },
  ]),
  service('codebuild-batch-get-projects', 'codebuild batch-get-projects', 'Get CodeBuild projects', '取得 CodeBuild 專案', 'Developer Tools', [
    { id: 'projectNames', cli: '--names', labelEn: 'Project names', labelZhHant: '專案名稱', control: 'multi-list', required: true },
    { id: 'reportPath', cli: '', labelEn: 'Report export path', labelZhHant: '報告匯出路徑', control: 'path-browser' },
  ]),
  service('stepfunctions-start-execution', 'stepfunctions start-execution', 'Start Step Functions execution', '啟動 Step Functions 執行', 'Developer Tools', [
    { id: 'stateMachineArn', cli: '--state-machine-arn', labelEn: 'State machine ARN', labelZhHant: '狀態機 ARN', control: 'text-field', required: true },
    { id: 'name', cli: '--name', labelEn: 'Execution name', labelZhHant: '執行名稱', control: 'text-field' },
    { id: 'inputPath', cli: '', labelEn: 'Input JSON path', labelZhHant: '輸入 JSON 路徑', control: 'path-browser' },
  ], true),
];
