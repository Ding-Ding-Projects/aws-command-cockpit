export type AwsControlKind =
  | 'select'
  | 'switch'
  | 'stepper'
  | 'date-picker'
  | 'path-browser'
  | 'text-field'
  | 'multi-list';

export type AwsFieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'array'
  | 'map'
  | 'datetime';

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

export const AWS_SERVICE_CATEGORIES: readonly AwsCategoryMeta[] = [{"id":"Compute","icon":"⚙️","labelEn":"Compute","labelZhHant":"運算"},{"id":"Storage","icon":"🪣","labelEn":"Storage","labelZhHant":"儲存"},{"id":"Networking","icon":"🌐","labelEn":"Networking","labelZhHant":"網絡"},{"id":"Security","icon":"🔐","labelEn":"Security","labelZhHant":"安全"},{"id":"Databases","icon":"🗄️","labelEn":"Databases","labelZhHant":"資料庫"},{"id":"Developer Tools","icon":"🛠️","labelEn":"Developer Tools","labelZhHant":"開發者工具"}];

export interface AwsCommandField {
  readonly id: string;
  readonly cli: string;
  readonly labelEn: string;
  readonly labelZhHant: string;
  readonly control: AwsControlKind;
  readonly type: AwsFieldType;
  readonly description: string;
  readonly required?: boolean;
  readonly choices?: readonly string[];
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
}

export interface AwsGlobalFlags {
  readonly debug: boolean | null;
  readonly endpointUrl: string | null;
  readonly output: string | null;
  readonly noPaginate: boolean | null;
  readonly query: string | null;
  readonly cliConnectTimeout: number | null;
  readonly cliReadTimeout: number | null;
  readonly cliMaxItems: number | null;
  readonly noVerifySsl: boolean | null;
  readonly caBundle: string | null;
}

export interface AwsCommandSpec {
  readonly id: string;
  readonly service: string;
  readonly serviceName?: string;
  readonly operation?: string;
  readonly titleEn: string;
  readonly titleZhHant: string;
  readonly descriptionEn: string;
  readonly descriptionZhHant: string;
  readonly category: AwsServiceCategory;
  readonly icon: string;
  readonly fields: readonly AwsCommandField[];
  readonly globalFlags: AwsGlobalFlags;
  readonly destructive?: boolean;
}

export const AWS_COMMAND_SPECS: readonly AwsCommandSpec[] = [
  {
    "id": "ec2-describe-instances",
    "service": "ec2 describe-instances",
    "titleEn": "Describe EC2 instances",
    "titleZhHant": "列出 EC2 執行個體",
    "descriptionEn": "Interactive Describe EC2 instances operation.",
    "descriptionZhHant": "互動式「列出 EC2 執行個體」操作。",
    "category": "Compute",
    "icon": "⚙️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "ids",
        "cli": "--instance-ids",
        "labelEn": "Instance IDs",
        "labelZhHant": "執行個體 ID",
        "control": "multi-list",
        "type": "array",
        "description": "Set instance ids for this AWS CLI operation."
      },
      {
        "id": "dryRun",
        "cli": "--dry-run",
        "labelEn": "Dry run",
        "labelZhHant": "試運行",
        "control": "switch",
        "type": "boolean",
        "description": "Set dry run for this AWS CLI operation."
      },
      {
        "id": "filters",
        "cli": "--filters",
        "labelEn": "Filters",
        "labelZhHant": "篩選器",
        "control": "multi-list",
        "type": "array",
        "description": "Filter instances using Name/value expressions."
      },
      {
        "id": "maxResults",
        "cli": "--max-results",
        "labelEn": "Maximum results",
        "labelZhHant": "最多結果",
        "control": "stepper",
        "type": "number",
        "description": "Limit one response page."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue a previous paginated request."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "s3-sync",
    "service": "s3 sync",
    "titleEn": "S3 Sync",
    "titleZhHant": "S3 同步",
    "descriptionEn": "Interactive S3 Sync operation.",
    "descriptionZhHant": "互動式「S3 同步」操作。",
    "category": "Storage",
    "icon": "🪣",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "sourcePath",
        "cli": "(positional)",
        "labelEn": "Source path",
        "labelZhHant": "來源路徑",
        "control": "path-browser",
        "required": true,
        "type": "string",
        "description": "Set source path for this AWS CLI operation."
      },
      {
        "id": "destinationUri",
        "cli": "(positional)",
        "labelEn": "Destination S3 URI",
        "labelZhHant": "目的地 S3 URI",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set destination s3 uri for this AWS CLI operation."
      },
      {
        "id": "delete",
        "cli": "--delete",
        "labelEn": "Delete removed files",
        "labelZhHant": "刪除已移除檔案",
        "control": "switch",
        "type": "boolean",
        "description": "Set delete removed files for this AWS CLI operation."
      },
      {
        "id": "exactTimestamps",
        "cli": "--exact-timestamps",
        "labelEn": "Exact timestamps",
        "labelZhHant": "精確時間戳記",
        "control": "switch",
        "type": "boolean",
        "description": "Treat differing timestamps as changed files."
      },
      {
        "id": "sizeOnly",
        "cli": "--size-only",
        "labelEn": "Compare size only",
        "labelZhHant": "只比較大小",
        "control": "switch",
        "type": "boolean",
        "description": "Skip timestamp comparison during sync."
      },
      {
        "id": "exclude",
        "cli": "--exclude",
        "labelEn": "Exclude patterns",
        "labelZhHant": "排除模式",
        "control": "multi-list",
        "type": "array",
        "description": "Exclude files matching these patterns."
      },
      {
        "id": "include",
        "cli": "--include",
        "labelEn": "Include patterns",
        "labelZhHant": "包含模式",
        "control": "multi-list",
        "type": "array",
        "description": "Re-include files matching these patterns."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": true,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "iam-create-user",
    "service": "iam create-user",
    "titleEn": "Create IAM user",
    "titleZhHant": "建立 IAM 使用者",
    "descriptionEn": "Interactive Create IAM user operation.",
    "descriptionZhHant": "互動式「建立 IAM 使用者」操作。",
    "category": "Security",
    "icon": "🔐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "userName",
        "cli": "--user-name",
        "labelEn": "User name",
        "labelZhHant": "使用者名稱",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set user name for this AWS CLI operation."
      },
      {
        "id": "tags",
        "cli": "--tags",
        "labelEn": "Tags",
        "labelZhHant": "標籤",
        "control": "multi-list",
        "type": "array",
        "description": "Set tags for this AWS CLI operation."
      },
      {
        "id": "permissionsBoundary",
        "cli": "--permissions-boundary",
        "labelEn": "Permissions boundary ARN",
        "labelZhHant": "許可邊界 ARN",
        "control": "text-field",
        "type": "string",
        "description": "Limit the user maximum permissions."
      },
      {
        "id": "tagKeyValues",
        "cli": "--tags",
        "labelEn": "Tags as Key=Value entries",
        "labelZhHant": "標籤（Key=Value）",
        "control": "multi-list",
        "type": "array",
        "description": "Attach structured resource tags."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "lambda-list-functions",
    "service": "lambda list-functions",
    "titleEn": "List Lambda functions",
    "titleZhHant": "列出 Lambda 函式",
    "descriptionEn": "Interactive List Lambda functions operation.",
    "descriptionZhHant": "互動式「列出 Lambda 函式」操作。",
    "category": "Compute",
    "icon": "⚙️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "maxItems",
        "cli": "--max-items",
        "labelEn": "Maximum items",
        "labelZhHant": "最多項目",
        "control": "stepper",
        "min": 1,
        "max": 10000,
        "step": 10,
        "type": "number",
        "description": "Set maximum items for this AWS CLI operation."
      },
      {
        "id": "functionVersion",
        "cli": "--function-version",
        "labelEn": "Function version",
        "labelZhHant": "函式版本",
        "control": "select",
        "type": "string",
        "description": "Choose ALL or a published version.",
        "choices": [
          "ALL"
        ]
      },
      {
        "id": "marker",
        "cli": "--marker",
        "labelEn": "Pagination marker",
        "labelZhHant": "分頁標記",
        "control": "text-field",
        "type": "string",
        "description": "Start listing after this function."
      },
      {
        "id": "regionSpecific",
        "cli": "--master-region",
        "labelEn": "Master region filter",
        "labelZhHant": "主要地區篩選",
        "control": "text-field",
        "type": "string",
        "description": "List functions originating from a region."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "dynamodb-scan",
    "service": "dynamodb scan",
    "titleEn": "Scan DynamoDB table",
    "titleZhHant": "掃描 DynamoDB 表格",
    "descriptionEn": "Interactive Scan DynamoDB table operation.",
    "descriptionZhHant": "互動式「掃描 DynamoDB 表格」操作。",
    "category": "Databases",
    "icon": "🗄️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "tableName",
        "cli": "--table-name",
        "labelEn": "Table name",
        "labelZhHant": "表格名稱",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set table name for this AWS CLI operation."
      },
      {
        "id": "indexName",
        "cli": "--index-name",
        "labelEn": "Index name",
        "labelZhHant": "索引名稱",
        "control": "text-field",
        "type": "string",
        "description": "Scan a secondary index instead of the table."
      },
      {
        "id": "filterExpression",
        "cli": "--filter-expression",
        "labelEn": "Filter expression",
        "labelZhHant": "篩選表達式",
        "control": "text-field",
        "type": "string",
        "description": "Filter items after the table scan."
      },
      {
        "id": "expressionAttributeValues",
        "cli": "--expression-attribute-values",
        "labelEn": "Expression values",
        "labelZhHant": "表達式值",
        "control": "multi-list",
        "type": "array",
        "description": "Provide :placeholder values for the expression."
      },
      {
        "id": "consistentRead",
        "cli": "--consistent-read",
        "labelEn": "Strongly consistent read",
        "labelZhHant": "強一致性讀取",
        "control": "switch",
        "type": "boolean",
        "description": "Read the latest committed table data."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "cloudformation-validate-template",
    "service": "cloudformation validate-template",
    "titleEn": "Validate CloudFormation template",
    "titleZhHant": "驗證 CloudFormation 範本",
    "descriptionEn": "Interactive Validate CloudFormation template operation.",
    "descriptionZhHant": "互動式「驗證 CloudFormation 範本」操作。",
    "category": "Developer Tools",
    "icon": "🛠️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "templatePath",
        "cli": "--template-body file://",
        "labelEn": "Template path",
        "labelZhHant": "範本路徑",
        "control": "path-browser",
        "required": true,
        "type": "string",
        "description": "Set template path for this AWS CLI operation."
      },
      {
        "id": "templateUrl",
        "cli": "--template-url",
        "labelEn": "Template URL",
        "labelZhHant": "範本 URL",
        "control": "text-field",
        "type": "string",
        "description": "Validate a template from an S3 URL."
      },
      {
        "id": "parameters",
        "cli": "--parameters",
        "labelEn": "Parameters",
        "labelZhHant": "參數",
        "control": "multi-list",
        "type": "array",
        "description": "Provide template parameter values."
      },
      {
        "id": "capabilities",
        "cli": "--capabilities",
        "labelEn": "Capabilities",
        "labelZhHant": "功能",
        "control": "select",
        "type": "string",
        "description": "Acknowledge IAM resource creation."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "cloudwatch-get-metric-data",
    "service": "cloudwatch get-metric-data",
    "titleEn": "Get CloudWatch metrics",
    "titleZhHant": "取得 CloudWatch 指標",
    "descriptionEn": "Interactive Get CloudWatch metrics operation.",
    "descriptionZhHant": "互動式「取得 CloudWatch 指標」操作。",
    "category": "Compute",
    "icon": "⚙️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "startTime",
        "cli": "--start-time",
        "labelEn": "Start time",
        "labelZhHant": "開始時間",
        "control": "date-picker",
        "required": true,
        "type": "datetime",
        "description": "Set start time for this AWS CLI operation."
      },
      {
        "id": "endTime",
        "cli": "--end-time",
        "labelEn": "End time",
        "labelZhHant": "結束時間",
        "control": "date-picker",
        "required": true,
        "type": "datetime",
        "description": "Set end time for this AWS CLI operation."
      },
      {
        "id": "metricDataQueries",
        "cli": "--metric-data-queries",
        "labelEn": "Metric data queries",
        "labelZhHant": "指標資料查詢",
        "control": "multi-list",
        "type": "array",
        "description": "Define metrics, expressions and IDs."
      },
      {
        "id": "scanBy",
        "cli": "--scan-by",
        "labelEn": "Scan order",
        "labelZhHant": "掃描順序",
        "control": "select",
        "type": "string",
        "description": "Return timestamps ascending or descending."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue metric retrieval."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "ecs-list-clusters",
    "service": "ecs list-clusters",
    "titleEn": "List ECS clusters",
    "titleZhHant": "列出 ECS 叢集",
    "descriptionEn": "Interactive List ECS clusters operation.",
    "descriptionZhHant": "互動式「列出 ECS 叢集」操作。",
    "category": "Compute",
    "icon": "⚙️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue cluster listing."
      },
      {
        "id": "maxResults",
        "cli": "--max-results",
        "labelEn": "Maximum results",
        "labelZhHant": "最多結果",
        "control": "stepper",
        "type": "number",
        "description": "Limit one cluster page."
      },
      {
        "id": "include",
        "cli": "--include",
        "labelEn": "Include details",
        "labelZhHant": "包含詳情",
        "control": "multi-list",
        "type": "array",
        "description": "Request attached attachments and statistics."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "route53-list-hosted-zones",
    "service": "route53 list-hosted-zones",
    "titleEn": "List Route 53 zones",
    "titleZhHant": "列出 Route 53 區域",
    "descriptionEn": "Interactive List Route 53 zones operation.",
    "descriptionZhHant": "互動式「列出 Route 53 區域」操作。",
    "category": "Networking",
    "icon": "🌐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "marker",
        "cli": "--marker",
        "labelEn": "Pagination marker",
        "labelZhHant": "分頁標記",
        "control": "text-field",
        "type": "string",
        "description": "Continue zone listing."
      },
      {
        "id": "maxItems",
        "cli": "--max-items",
        "labelEn": "Maximum items",
        "labelZhHant": "最多項目",
        "control": "stepper",
        "type": "number",
        "description": "Limit one zone page."
      },
      {
        "id": "delegationSetId",
        "cli": "--delegation-set-id",
        "labelEn": "Delegation set ID",
        "labelZhHant": "委託集 ID",
        "control": "text-field",
        "type": "string",
        "description": "List zones reusable with this delegation set."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "sts-get-caller-identity",
    "service": "sts get-caller-identity",
    "titleEn": "Get caller identity",
    "titleZhHant": "取得呼叫者身份",
    "descriptionEn": "Interactive Get caller identity operation.",
    "descriptionZhHant": "互動式「取得呼叫者身份」操作。",
    "category": "Security",
    "icon": "🔐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "assumeRoleArn",
        "cli": "--role-arn",
        "labelEn": "Assume role ARN",
        "labelZhHant": "擔任角色 ARN",
        "control": "text-field",
        "type": "string",
        "description": "Call identity through this role when supported by the wrapper."
      },
      {
        "id": "roleSessionName",
        "cli": "--role-session-name",
        "labelEn": "Role session name",
        "labelZhHant": "角色工作階段名稱",
        "control": "text-field",
        "type": "string",
        "description": "Label the assumed-role session."
      },
      {
        "id": "durationSeconds",
        "cli": "--duration-seconds",
        "labelEn": "Duration seconds",
        "labelZhHant": "持續秒數",
        "control": "stepper",
        "type": "number",
        "description": "Set assumed-role session duration."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "secretsmanager-list-secrets",
    "service": "secretsmanager list-secrets",
    "titleEn": "List Secrets Manager secrets",
    "titleZhHant": "列出 Secrets Manager 密鑰",
    "descriptionEn": "Interactive List Secrets Manager secrets operation.",
    "descriptionZhHant": "互動式「列出 Secrets Manager 密鑰」操作。",
    "category": "Security",
    "icon": "🔐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "maxResults",
        "cli": "--max-results",
        "labelEn": "Maximum results",
        "labelZhHant": "最多結果",
        "control": "stepper",
        "min": 1,
        "max": 100,
        "step": 5,
        "type": "number",
        "description": "Set maximum results for this AWS CLI operation."
      },
      {
        "id": "includePlannedRotation",
        "cli": "--include-planned-deletion",
        "labelEn": "Include planned deletion",
        "labelZhHant": "包含計劃刪除",
        "control": "switch",
        "type": "boolean",
        "description": "List secrets scheduled for deletion."
      },
      {
        "id": "filters",
        "cli": "--filters",
        "labelEn": "Filters",
        "labelZhHant": "篩選器",
        "control": "multi-list",
        "type": "array",
        "description": "Filter secrets by attribute."
      },
      {
        "id": "sortOrder",
        "cli": "--sort-order",
        "labelEn": "Sort order",
        "labelZhHant": "排序順序",
        "control": "select",
        "type": "string",
        "description": "Sort secrets ascending or descending."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "sns-publish",
    "service": "sns publish",
    "titleEn": "Publish SNS message",
    "titleZhHant": "發佈 SNS 訊息",
    "descriptionEn": "Interactive Publish SNS message operation.",
    "descriptionZhHant": "互動式「發佈 SNS 訊息」操作。",
    "category": "Networking",
    "icon": "🌐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "topicArn",
        "cli": "--topic-arn",
        "labelEn": "Topic ARN",
        "labelZhHant": "主題 ARN",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set topic arn for this AWS CLI operation."
      },
      {
        "id": "subject",
        "cli": "--subject",
        "labelEn": "Subject",
        "labelZhHant": "主旨",
        "control": "text-field",
        "type": "string",
        "description": "Set subject for this AWS CLI operation."
      },
      {
        "id": "message",
        "cli": "--message",
        "labelEn": "Message body",
        "labelZhHant": "訊息內容",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set message body for this AWS CLI operation."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": true,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "sqs-send-message",
    "service": "sqs send-message",
    "titleEn": "Send SQS message",
    "titleZhHant": "傳送 SQS 訊息",
    "descriptionEn": "Interactive Send SQS message operation.",
    "descriptionZhHant": "互動式「傳送 SQS 訊息」操作。",
    "category": "Compute",
    "icon": "⚙️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "queueUrl",
        "cli": "--queue-url",
        "labelEn": "Queue URL",
        "labelZhHant": "佇列 URL",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set queue url for this AWS CLI operation."
      },
      {
        "id": "body",
        "cli": "--message-body",
        "labelEn": "Message body",
        "labelZhHant": "訊息內容",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set message body for this AWS CLI operation."
      },
      {
        "id": "delaySeconds",
        "cli": "--delay-seconds",
        "labelEn": "Delay seconds",
        "labelZhHant": "延遲秒數",
        "control": "stepper",
        "min": 0,
        "max": 900,
        "step": 5,
        "type": "number",
        "description": "Set delay seconds for this AWS CLI operation."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": true,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "rds-describe-db-instances",
    "service": "rds describe-db-instances",
    "titleEn": "Describe RDS instances",
    "titleZhHant": "列出 RDS 執行個體",
    "descriptionEn": "Interactive Describe RDS instances operation.",
    "descriptionZhHant": "互動式「列出 RDS 執行個體」操作。",
    "category": "Databases",
    "icon": "🗄️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "dbInstanceIdentifier",
        "cli": "--db-instance-identifier",
        "labelEn": "Database identifier",
        "labelZhHant": "資料庫識別碼",
        "control": "text-field",
        "type": "string",
        "description": "Set database identifier for this AWS CLI operation."
      },
      {
        "id": "filters",
        "cli": "--filters Name=",
        "labelEn": "Filters (Name=...)",
        "labelZhHant": "篩選器（Name=...）",
        "control": "multi-list",
        "type": "array",
        "description": "Set filters (name=...) for this AWS CLI operation."
      },
      {
        "id": "dbClusterIdentifier",
        "cli": "--db-cluster-identifier",
        "labelEn": "Cluster identifier",
        "labelZhHant": "叢集識別碼",
        "control": "text-field",
        "type": "string",
        "description": "Inspect instances sharing this DB cluster."
      },
      {
        "id": "filterExpression",
        "cli": "--filter-expression",
        "labelEn": "Filter expression",
        "labelZhHant": "篩選表達式",
        "control": "text-field",
        "type": "string",
        "description": "Apply JMESPath filtering locally."
      },
      {
        "id": "paginationTokenQuery",
        "cli": "--query NextToken --output text",
        "labelEn": "Pagination token query",
        "labelZhHant": "分頁權杖查詢",
        "control": "text-field",
        "type": "string",
        "description": "Extract the next page token through a JMESPath query."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "vpc-create-subnet",
    "service": "ec2 create-subnet",
    "titleEn": "Create VPC subnet",
    "titleZhHant": "建立 VPC 子網",
    "descriptionEn": "Interactive Create VPC subnet operation.",
    "descriptionZhHant": "互動式「建立 VPC 子網」操作。",
    "category": "Networking",
    "icon": "🌐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "vpcId",
        "cli": "--vpc-id",
        "labelEn": "VPC ID",
        "labelZhHant": "VPC ID",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set vpc id for this AWS CLI operation."
      },
      {
        "id": "cidrBlock",
        "cli": "--cidr-block",
        "labelEn": "CIDR block",
        "labelZhHant": "CIDR 網段",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set cidr block for this AWS CLI operation."
      },
      {
        "id": "availabilityZone",
        "cli": "--availability-zone",
        "labelEn": "Availability Zone",
        "labelZhHant": "可用區域",
        "control": "select",
        "choices": [
          "auto",
          "a",
          "b",
          "c"
        ],
        "type": "string",
        "description": "Set availability zone for this AWS CLI operation."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "cloudfront-create-invalidation",
    "service": "cloudfront create-invalidation",
    "titleEn": "Create CloudFront invalidation",
    "titleZhHant": "建立 CloudFront 失效請求",
    "descriptionEn": "Interactive Create CloudFront invalidation operation.",
    "descriptionZhHant": "互動式「建立 CloudFront 失效請求」操作。",
    "category": "Networking",
    "icon": "🌐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "distributionId",
        "cli": "--distribution-id",
        "labelEn": "Distribution ID",
        "labelZhHant": "分發 ID",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set distribution id for this AWS CLI operation."
      },
      {
        "id": "paths",
        "cli": "--paths",
        "labelEn": "Invalidation paths",
        "labelZhHant": "失效路徑",
        "control": "multi-list",
        "type": "array",
        "description": "Set invalidation paths for this AWS CLI operation."
      },
      {
        "id": "callerReference",
        "cli": "--caller-reference",
        "labelEn": "Caller reference",
        "labelZhHant": "呼叫參考",
        "control": "date-picker",
        "required": true,
        "type": "datetime",
        "description": "Set caller reference for this AWS CLI operation."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "apigateway-get-rest-apis",
    "service": "apigateway get-rest-apis",
    "titleEn": "List API Gateway REST APIs",
    "titleZhHant": "列出 API Gateway REST API",
    "descriptionEn": "Interactive List API Gateway REST APIs operation.",
    "descriptionZhHant": "互動式「列出 API Gateway REST API」操作。",
    "category": "Developer Tools",
    "icon": "🛠️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "limit",
        "cli": "--limit",
        "labelEn": "Result limit",
        "labelZhHant": "結果上限",
        "control": "stepper",
        "min": 1,
        "max": 500,
        "step": 25,
        "type": "number",
        "description": "Set result limit for this AWS CLI operation."
      },
      {
        "id": "position",
        "cli": "--position",
        "labelEn": "Pagination position",
        "labelZhHant": "分頁位置",
        "control": "text-field",
        "type": "string",
        "description": "Set pagination position for this AWS CLI operation."
      },
      {
        "id": "positionQuery",
        "cli": "--query items[].id --output text",
        "labelEn": "API IDs query",
        "labelZhHant": "API ID 查詢",
        "control": "text-field",
        "type": "string",
        "description": "Project API IDs through a JMESPath query."
      },
      {
        "id": "nameContainsExpression",
        "cli": "--query items[?contains(name, api)]",
        "labelEn": "Name contains expression",
        "labelZhHant": "名稱包含表達式",
        "control": "text-field",
        "type": "string",
        "description": "Filter APIs locally using JMESPath."
      },
      {
        "id": "compactOutput",
        "cli": "--no-cli-pager",
        "labelEn": "Compact output",
        "labelZhHant": "精簡輸出",
        "control": "switch",
        "type": "boolean",
        "description": "Disable interactive output paging."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "kms-list-keys",
    "service": "kms list-keys",
    "titleEn": "List KMS keys",
    "titleZhHant": "列出 KMS 金鑰",
    "descriptionEn": "Interactive List KMS keys operation.",
    "descriptionZhHant": "互動式「列出 KMS 金鑰」操作。",
    "category": "Security",
    "icon": "🔐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "limit",
        "cli": "--limit",
        "labelEn": "Result limit",
        "labelZhHant": "結果上限",
        "control": "stepper",
        "min": 1,
        "max": 1000,
        "step": 10,
        "type": "number",
        "description": "Set result limit for this AWS CLI operation."
      },
      {
        "id": "inspectKeyId",
        "cli": "(positional)",
        "labelEn": "Inspect key ID",
        "labelZhHant": "檢查金鑰 ID",
        "control": "text-field",
        "type": "string",
        "description": "Set inspect key id for this AWS CLI operation."
      },
      {
        "id": "keyIdFilter",
        "cli": "--key-id",
        "labelEn": "Inspect key ID",
        "labelZhHant": "檢查金鑰 ID",
        "control": "text-field",
        "type": "string",
        "description": "Describe one selected key."
      },
      {
        "id": "keyArnsProjection",
        "cli": "--query Keys[].KeyArn --output text",
        "labelEn": "Key ARNs projection",
        "labelZhHant": "金鑰 ARN 投影",
        "control": "text-field",
        "type": "string",
        "description": "Project key ARNs through a JMESPath query."
      },
      {
        "id": "truncatedMarkerQuery",
        "cli": "--query NextMarker --output text",
        "labelEn": "Next marker query",
        "labelZhHant": "下一個標記查詢",
        "control": "text-field",
        "type": "string",
        "description": "Extract pagination marker through a JMESPath query."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "ssm-start-session",
    "service": "ssm start-session",
    "titleEn": "Start SSM session",
    "titleZhHant": "啟動 SSM 工作階段",
    "descriptionEn": "Interactive Start SSM session operation.",
    "descriptionZhHant": "互動式「啟動 SSM 工作階段」操作。",
    "category": "Security",
    "icon": "🔐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "target",
        "cli": "--target",
        "labelEn": "Managed instance",
        "labelZhHant": "受管執行個體",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set managed instance for this AWS CLI operation."
      },
      {
        "id": "documentName",
        "cli": "--document-name",
        "labelEn": "Session document",
        "labelZhHant": "工作階段文件",
        "control": "select",
        "choices": [
          "SSM-SessionManagerRunShell",
          "SSM-StartSession"
        ],
        "type": "string",
        "description": "Set session document for this AWS CLI operation."
      },
      {
        "id": "reason",
        "cli": "--reason",
        "labelEn": "Session reason",
        "labelZhHant": "工作階段原因",
        "control": "text-field",
        "type": "string",
        "description": "Record why this session was started."
      },
      {
        "id": "sessionParameters",
        "cli": "--parameters",
        "labelEn": "Session parameters",
        "labelZhHant": "工作階段參數",
        "control": "multi-list",
        "type": "array",
        "description": "Provide document parameter values."
      },
      {
        "id": "outputLocation",
        "cli": "--output-location S3",
        "labelEn": "Output location",
        "labelZhHant": "輸出位置",
        "control": "path-browser",
        "type": "string",
        "description": "Send session output to storage."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "elbv2-describe-target-groups",
    "service": "elbv2 describe-target-groups",
    "titleEn": "Describe ELB target groups",
    "titleZhHant": "列出 ELB 目標群組",
    "descriptionEn": "Interactive Describe ELB target groups operation.",
    "descriptionZhHant": "互動式「列出 ELB 目標群組」操作。",
    "category": "Networking",
    "icon": "🌐",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "loadBalancerArn",
        "cli": "--load-balancer-arn",
        "labelEn": "Load balancer ARN",
        "labelZhHant": "負載平衡器 ARN",
        "control": "text-field",
        "type": "string",
        "description": "Set load balancer arn for this AWS CLI operation."
      },
      {
        "id": "names",
        "cli": "--names",
        "labelEn": "Target group names",
        "labelZhHant": "目標群組名稱",
        "control": "multi-list",
        "type": "array",
        "description": "Set target group names for this AWS CLI operation."
      },
      {
        "id": "targetGroupArns",
        "cli": "--target-group-arns",
        "labelEn": "Target group ARNs",
        "labelZhHant": "目標群組 ARN",
        "control": "multi-list",
        "type": "array",
        "description": "Return selected target groups."
      },
      {
        "id": "pageSize",
        "cli": "--page-size",
        "labelEn": "Page size",
        "labelZhHant": "每頁大小",
        "control": "stepper",
        "type": "number",
        "description": "Request a specific CLI page size."
      },
      {
        "id": "startingToken",
        "cli": "--starting-token",
        "labelEn": "Starting token",
        "labelZhHant": "起始權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue paginated target-group results."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "autoscaling-set-desired-capacity",
    "service": "autoscaling set-desired-capacity",
    "titleEn": "Set Auto Scaling desired capacity",
    "titleZhHant": "設定 Auto Scaling 容量",
    "descriptionEn": "Interactive Set Auto Scaling desired capacity operation.",
    "descriptionZhHant": "互動式「設定 Auto Scaling 容量」操作。",
    "category": "Compute",
    "icon": "⚙️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "autoScalingGroupName",
        "cli": "--auto-scaling-group-name",
        "labelEn": "Group name",
        "labelZhHant": "群組名稱",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set group name for this AWS CLI operation."
      },
      {
        "id": "desiredCapacity",
        "cli": "--desired-capacity",
        "labelEn": "Desired capacity",
        "labelZhHant": "目標容量",
        "control": "stepper",
        "min": 0,
        "max": 1000,
        "step": 1,
        "required": true,
        "type": "number",
        "description": "Set desired capacity for this AWS CLI operation."
      },
      {
        "id": "honorCooldown",
        "cli": "--honor-cooldown",
        "labelEn": "Honor cooldown",
        "labelZhHant": "遵守冷卻時間",
        "control": "switch",
        "type": "boolean",
        "description": "Respect the group cooldown period."
      },
      {
        "id": "minCapacityOverride",
        "cli": "--min-size",
        "labelEn": "Minimum capacity override",
        "labelZhHant": "最小容量覆寫",
        "control": "stepper",
        "type": "number",
        "description": "Adjust minimum capacity alongside scaling."
      },
      {
        "id": "maxCapacityOverride",
        "cli": "--max-size",
        "labelEn": "Maximum capacity override",
        "labelZhHant": "最大容量覆寫",
        "control": "stepper",
        "type": "number",
        "description": "Adjust maximum capacity alongside scaling."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": true,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "elasticbeanstalk-describe-environments",
    "service": "elasticbeanstalk describe-environments",
    "titleEn": "Describe Elastic Beanstalk environments",
    "titleZhHant": "列出 Elastic Beanstalk 環境",
    "descriptionEn": "Interactive Describe Elastic Beanstalk environments operation.",
    "descriptionZhHant": "互動式「列出 Elastic Beanstalk 環境」操作。",
    "category": "Developer Tools",
    "icon": "🛠️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "environmentNames",
        "cli": "--environment-names",
        "labelEn": "Environment names",
        "labelZhHant": "環境名稱",
        "control": "multi-list",
        "type": "array",
        "description": "Set environment names for this AWS CLI operation."
      },
      {
        "id": "includeDeleted",
        "cli": "--include-deleted",
        "labelEn": "Include deleted",
        "labelZhHant": "包含已刪除",
        "control": "switch",
        "type": "boolean",
        "description": "Set include deleted for this AWS CLI operation."
      },
      {
        "id": "applicationName",
        "cli": "--application-name",
        "labelEn": "Application name",
        "labelZhHant": "應用程式名稱",
        "control": "text-field",
        "type": "string",
        "description": "List environments for one application."
      },
      {
        "id": "versionLabel",
        "cli": "--version-label",
        "labelEn": "Version label",
        "labelZhHant": "版本標籤",
        "control": "text-field",
        "type": "string",
        "description": "Filter environments running this version."
      },
      {
        "id": "environmentIds",
        "cli": "--environment-ids",
        "labelEn": "Environment IDs",
        "labelZhHant": "環境 ID",
        "control": "multi-list",
        "type": "array",
        "description": "Return selected environments."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "codebuild-batch-get-projects",
    "service": "codebuild batch-get-projects",
    "titleEn": "Get CodeBuild projects",
    "titleZhHant": "取得 CodeBuild 專案",
    "descriptionEn": "Interactive Get CodeBuild projects operation.",
    "descriptionZhHant": "互動式「取得 CodeBuild 專案」操作。",
    "category": "Developer Tools",
    "icon": "🛠️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "projectNames",
        "cli": "--names",
        "labelEn": "Project names",
        "labelZhHant": "專案名稱",
        "control": "multi-list",
        "required": true,
        "type": "array",
        "description": "Set project names for this AWS CLI operation."
      },
      {
        "id": "reportExportPath",
        "cli": "(positional)",
        "labelEn": "Report export path",
        "labelZhHant": "報告匯出路徑",
        "control": "path-browser",
        "type": "string",
        "description": "Set report export path for this AWS CLI operation."
      },
      {
        "id": "projectSourcePath",
        "cli": "--source-location",
        "labelEn": "Source location",
        "labelZhHant": "原始碼位置",
        "control": "path-browser",
        "type": "string",
        "description": "Locate the project source checkout."
      },
      {
        "id": "reportGroupArn",
        "cli": "--report-group-arn",
        "labelEn": "Report group ARN",
        "labelZhHant": "報告群組 ARN",
        "control": "text-field",
        "type": "string",
        "description": "Inspect reports from this group."
      },
      {
        "id": "buildBadgeEnabled",
        "cli": "--badge-enabled",
        "labelEn": "Build badge enabled",
        "labelZhHant": "建置徽章已啟用",
        "control": "switch",
        "type": "boolean",
        "description": "Show whether badge reporting is enabled."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": false,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "stepfunctions-start-execution",
    "service": "stepfunctions start-execution",
    "titleEn": "Start Step Functions execution",
    "titleZhHant": "啟動 Step Functions 執行",
    "descriptionEn": "Interactive Start Step Functions execution operation.",
    "descriptionZhHant": "互動式「啟動 Step Functions 執行」操作。",
    "category": "Developer Tools",
    "icon": "🛠️",
    "fields": [
      {
        "id": "region",
        "cli": "--region",
        "labelEn": "Region",
        "labelZhHant": "地區",
        "control": "select",
        "choices": [
          "us-east-1",
          "us-west-2",
          "eu-west-1",
          "ap-southeast-1",
          "ap-northeast-1"
        ],
        "type": "string",
        "description": "Set region for this AWS CLI operation."
      },
      {
        "id": "profile",
        "cli": "--profile",
        "labelEn": "Profile",
        "labelZhHant": "設定檔",
        "control": "text-field",
        "type": "string",
        "description": "Set profile for this AWS CLI operation."
      },
      {
        "id": "stateMachineArn",
        "cli": "--state-machine-arn",
        "labelEn": "State machine ARN",
        "labelZhHant": "狀態機 ARN",
        "control": "text-field",
        "required": true,
        "type": "string",
        "description": "Set state machine arn for this AWS CLI operation."
      },
      {
        "id": "name",
        "cli": "--name",
        "labelEn": "Execution name",
        "labelZhHant": "執行名稱",
        "control": "text-field",
        "type": "string",
        "description": "Set execution name for this AWS CLI operation."
      },
      {
        "id": "inputJsonPath",
        "cli": "(positional)",
        "labelEn": "Input JSON path",
        "labelZhHant": "輸入 JSON 路徑",
        "control": "path-browser",
        "type": "string",
        "description": "Set input json path for this AWS CLI operation."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "destructive": true,
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "cloudtrail-lookup-events",
    "service": "cloudtrail lookup-events",
    "serviceName": "cloudtrail",
    "operation": "lookup-events",
    "titleEn": "Lookup CloudTrail events",
    "titleZhHant": "查詢 CloudTrail 事件",
    "descriptionEn": "Interactive Lookup CloudTrail events operation.",
    "descriptionZhHant": "互動式「查詢 CloudTrail 事件」操作。",
    "category": "Security",
    "icon": "🔐",
    "destructive": false,
    "fields": [
      {
        "id": "lookupAttributes",
        "cli": "--lookup-attributes",
        "labelEn": "Lookup attributes",
        "labelZhHant": "查詢屬性",
        "control": "multi-list",
        "type": "array",
        "description": "Filter events by attribute and value."
      },
      {
        "id": "startTime",
        "cli": "--start-time",
        "labelEn": "Start time",
        "labelZhHant": "開始時間",
        "control": "date-picker",
        "type": "datetime",
        "description": "Earliest event time."
      },
      {
        "id": "endTime",
        "cli": "--end-time",
        "labelEn": "End time",
        "labelZhHant": "結束時間",
        "control": "date-picker",
        "type": "datetime",
        "description": "Latest event time."
      },
      {
        "id": "maxResults",
        "cli": "--max-results",
        "labelEn": "Maximum results",
        "labelZhHant": "最多結果",
        "control": "stepper",
        "type": "number",
        "description": "Limit one event page."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue event lookup."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "config-describe-config-rules",
    "service": "configservice describe-config-rules",
    "serviceName": "configservice",
    "operation": "describe-config-rules",
    "titleEn": "Describe Config rules",
    "titleZhHant": "列出 Config 規則",
    "descriptionEn": "Interactive Describe Config rules operation.",
    "descriptionZhHant": "互動式「列出 Config 規則」操作。",
    "category": "Security",
    "icon": "🔐",
    "destructive": false,
    "fields": [
      {
        "id": "configRuleNames",
        "cli": "--config-rule-names",
        "labelEn": "Rule names",
        "labelZhHant": "規則名稱",
        "control": "multi-list",
        "type": "array",
        "description": "Return only these Config rules."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue rule listing."
      },
      {
        "id": "limit",
        "cli": "--limit",
        "labelEn": "Result limit",
        "labelZhHant": "結果上限",
        "control": "stepper",
        "type": "number",
        "description": "Limit one rule page."
      },
      {
        "id": "evaluatedResourceLimit",
        "cli": "--limit",
        "labelEn": "Evaluation result limit",
        "labelZhHant": "評估結果上限",
        "control": "stepper",
        "type": "number",
        "description": "Bound evaluation-result retrieval."
      },
      {
        "id": "complianceTypes",
        "cli": "--compliance-types",
        "labelEn": "Compliance types",
        "labelZhHant": "合規類型",
        "control": "multi-list",
        "type": "array",
        "description": "Filter evaluation results by compliance state."
      },
      {
        "id": "ruleDescriptionFilter",
        "cli": "--description",
        "labelEn": "Rule description filter",
        "labelZhHant": "規則描述篩選",
        "control": "text-field",
        "type": "string",
        "description": "Match rule descriptions locally."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "directconnect-describe-connections",
    "service": "directconnect describe-connections",
    "serviceName": "directconnect",
    "operation": "describe-connections",
    "titleEn": "Describe Direct Connect connections",
    "titleZhHant": "列出 Direct Connect 連線",
    "descriptionEn": "Interactive Describe Direct Connect connections operation.",
    "descriptionZhHant": "互動式「列出 Direct Connect 連線」操作。",
    "category": "Networking",
    "icon": "🌐",
    "destructive": false,
    "fields": [
      {
        "id": "connectionId",
        "cli": "--connection-id",
        "labelEn": "Connection ID",
        "labelZhHant": "連線 ID",
        "control": "text-field",
        "type": "string",
        "description": "Return one connection."
      },
      {
        "id": "regionFilter",
        "cli": "--region",
        "labelEn": "Region filter override",
        "labelZhHant": "地區覆寫",
        "control": "text-field",
        "type": "string",
        "description": "Query a specific Direct Connect region."
      },
      {
        "id": "lagId",
        "cli": "--lag-id",
        "labelEn": "LAG ID",
        "labelZhHant": "鏈路彙總組 ID",
        "control": "text-field",
        "type": "string",
        "description": "Return connections in this LAG."
      },
      {
        "id": "providerName",
        "cli": "--provider-name",
        "labelEn": "Provider name",
        "labelZhHant": "供應商名稱",
        "control": "text-field",
        "type": "string",
        "description": "Filter connections by connectivity provider."
      },
      {
        "id": "statusFilter",
        "cli": "--connection-state",
        "labelEn": "Connection state filter",
        "labelZhHant": "連線狀態篩選",
        "control": "select",
        "type": "string",
        "description": "Return ordered, available or deleted connections."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "ebs-describe-snapshots",
    "service": "ec2 describe-snapshots",
    "serviceName": "ec2",
    "operation": "describe-snapshots",
    "titleEn": "Describe EBS snapshots",
    "titleZhHant": "列出 EBS 快照",
    "descriptionEn": "Interactive Describe EBS snapshots operation.",
    "descriptionZhHant": "互動式「列出 EBS 快照」操作。",
    "category": "Storage",
    "icon": "🪣",
    "destructive": false,
    "fields": [
      {
        "id": "snapshotIds",
        "cli": "--snapshot-ids",
        "labelEn": "Snapshot IDs",
        "labelZhHant": "快照 ID",
        "control": "multi-list",
        "type": "array",
        "description": "Return selected snapshots."
      },
      {
        "id": "ownerIds",
        "cli": "--owner-ids",
        "labelEn": "Owner IDs",
        "labelZhHant": "擁有者 ID",
        "control": "multi-list",
        "type": "array",
        "description": "Filter snapshots by owner account."
      },
      {
        "id": "restorableByUserIds",
        "cli": "--restorable-by-user-ids",
        "labelEn": "Restorable by accounts",
        "labelZhHant": "可還原帳戶",
        "control": "multi-list",
        "type": "array",
        "description": "Filter snapshots shared to accounts."
      },
      {
        "id": "filters",
        "cli": "--filters",
        "labelEn": "Filters",
        "labelZhHant": "篩選器",
        "control": "multi-list",
        "type": "array",
        "description": "Filter snapshots by properties."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue snapshot listing."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "ecr-describe-repositories",
    "service": "ecr describe-repositories",
    "serviceName": "ecr",
    "operation": "describe-repositories",
    "titleEn": "Describe ECR repositories",
    "titleZhHant": "列出 ECR 儲存庫",
    "descriptionEn": "Interactive Describe ECR repositories operation.",
    "descriptionZhHant": "互動式「列出 ECR 儲存庫」操作。",
    "category": "Developer Tools",
    "icon": "🛠️",
    "destructive": false,
    "fields": [
      {
        "id": "registryId",
        "cli": "--registry-id",
        "labelEn": "Registry ID",
        "labelZhHant": "登錄檔 ID",
        "control": "text-field",
        "type": "string",
        "description": "Inspect another registry account."
      },
      {
        "id": "repositoryNames",
        "cli": "--repository-names",
        "labelEn": "Repository names",
        "labelZhHant": "儲存庫名稱",
        "control": "multi-list",
        "type": "array",
        "description": "Return selected repositories."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue repository listing."
      },
      {
        "id": "maxResults",
        "cli": "--max-results",
        "labelEn": "Maximum results",
        "labelZhHant": "最多結果",
        "control": "stepper",
        "type": "number",
        "description": "Limit one repository page."
      },
      {
        "id": "registryAliasAccount",
        "cli": "--registry-id",
        "labelEn": "Registry alias account",
        "labelZhHant": "登錄別名帳戶",
        "control": "text-field",
        "type": "string",
        "description": "Inspect repositories under another registry owner."
      },
      {
        "id": "imageTagMutability",
        "cli": "--image-tag-mutability",
        "labelEn": "Image tag mutability",
        "labelZhHant": "映像標籤可變性",
        "control": "select",
        "type": "string",
        "description": "Filter by MUTABLE or IMMUTABLE policy."
      },
      {
        "id": "repositoryPrefixFilter",
        "cli": "--repository-filter",
        "labelEn": "Repository filter",
        "labelZhHant": "儲存庫篩選",
        "control": "text-field",
        "type": "string",
        "description": "Match repository names by prefix."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "efs-describe-file-systems",
    "service": "efs describe-file-systems",
    "serviceName": "efs",
    "operation": "describe-file-systems",
    "titleEn": "Describe EFS file systems",
    "titleZhHant": "列出 EFS 檔案系統",
    "descriptionEn": "Interactive Describe EFS file systems operation.",
    "descriptionZhHant": "互動式「列出 EFS 檔案系統」操作。",
    "category": "Storage",
    "icon": "🪣",
    "destructive": false,
    "fields": [
      {
        "id": "fileSystemId",
        "cli": "--file-system-id",
        "labelEn": "File system ID",
        "labelZhHant": "檔案系統 ID",
        "control": "text-field",
        "type": "string",
        "description": "Return one file system."
      },
      {
        "id": "creationToken",
        "cli": "--creation-token",
        "labelEn": "Creation token",
        "labelZhHant": "建立權杖",
        "control": "text-field",
        "type": "string",
        "description": "Find a file system by creation token."
      },
      {
        "id": "marker",
        "cli": "--marker",
        "labelEn": "Pagination marker",
        "labelZhHant": "分頁標記",
        "control": "text-field",
        "type": "string",
        "description": "Continue file system listing."
      },
      {
        "id": "maxItems",
        "cli": "--max-items",
        "labelEn": "Maximum items",
        "labelZhHant": "最多項目",
        "control": "stepper",
        "type": "number",
        "description": "Limit one file-system page."
      },
      {
        "id": "inspectFilePolicy",
        "cli": "--describe-file-system-policy",
        "labelEn": "File-system policy request",
        "labelZhHant": "檔案系統政策請求",
        "control": "switch",
        "type": "boolean",
        "description": "Also inspect the attached access policy."
      },
      {
        "id": "inspectBackupPolicy",
        "cli": "--describe-backup-policy",
        "labelEn": "Backup-policy request",
        "labelZhHant": "備份政策請求",
        "control": "switch",
        "type": "boolean",
        "description": "Also inspect automatic-backup configuration."
      },
      {
        "id": "lifecycleState",
        "cli": "--lifecycle-state",
        "labelEn": "Lifecycle state",
        "labelZhHant": "生命週期狀態",
        "control": "select",
        "type": "string",
        "description": "Return file systems in this lifecycle state."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "emr-list-clusters",
    "service": "emr list-clusters",
    "serviceName": "emr",
    "operation": "list-clusters",
    "titleEn": "List EMR clusters",
    "titleZhHant": "列出 EMR 叢集",
    "descriptionEn": "Interactive List EMR clusters operation.",
    "descriptionZhHant": "互動式「列出 EMR 叢集」操作。",
    "category": "Compute",
    "icon": "⚙️",
    "destructive": false,
    "fields": [
      {
        "id": "clusterStates",
        "cli": "--cluster-states",
        "labelEn": "Cluster states",
        "labelZhHant": "叢集狀態",
        "control": "multi-list",
        "type": "array",
        "description": "Filter clusters by lifecycle state."
      },
      {
        "id": "createdAfter",
        "cli": "--created-after",
        "labelEn": "Created after",
        "labelZhHant": "建立晚於",
        "control": "date-picker",
        "type": "datetime",
        "description": "Return newer clusters only."
      },
      {
        "id": "createdBefore",
        "cli": "--created-before",
        "labelEn": "Created before",
        "labelZhHant": "建立早於",
        "control": "date-picker",
        "type": "datetime",
        "description": "Return older clusters only."
      },
      {
        "id": "clusterIds",
        "cli": "--cluster-ids",
        "labelEn": "Cluster IDs",
        "labelZhHant": "叢集 ID",
        "control": "multi-list",
        "type": "array",
        "description": "Return selected clusters."
      },
      {
        "id": "terminatedSelector",
        "cli": "--cluster-states TERMINATED",
        "labelEn": "Terminated state selector",
        "labelZhHant": "終止狀態選擇器",
        "control": "switch",
        "type": "boolean",
        "description": "Shortcut for selecting terminated clusters."
      },
      {
        "id": "stepConcurrencyLevel",
        "cli": "--step-concurrency-level",
        "labelEn": "Step concurrency level",
        "labelZhHant": "步驟並行層級",
        "control": "stepper",
        "type": "number",
        "description": "Inspect concurrent-step configuration."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "glue-get-databases",
    "service": "glue get-databases",
    "serviceName": "glue",
    "operation": "get-databases",
    "titleEn": "Get Glue databases",
    "titleZhHant": "取得 Glue 資料庫",
    "descriptionEn": "Interactive Get Glue databases operation.",
    "descriptionZhHant": "互動式「取得 Glue 資料庫」操作。",
    "category": "Databases",
    "icon": "🗄️",
    "destructive": false,
    "fields": [
      {
        "id": "catalogId",
        "cli": "--catalog-id",
        "labelEn": "Catalog ID",
        "labelZhHant": "目錄 ID",
        "control": "text-field",
        "type": "string",
        "description": "Inspect another Glue catalog account."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue database listing."
      },
      {
        "id": "maxResults",
        "cli": "--max-results",
        "labelEn": "Maximum results",
        "labelZhHant": "最多結果",
        "control": "stepper",
        "type": "number",
        "description": "Limit one database page."
      },
      {
        "id": "databaseCatalogPrefix",
        "cli": "--catalog-id",
        "labelEn": "Database catalog prefix",
        "labelZhHant": "資料庫目錄字首",
        "control": "text-field",
        "type": "string",
        "description": "Scope lookup to this Glue catalog."
      },
      {
        "id": "resourceShareType",
        "cli": "--resource-share-type",
        "labelEn": "Resource share type",
        "labelZhHant": "資源共享類型",
        "control": "select",
        "type": "string",
        "description": "Choose shared, owned or all databases."
      },
      {
        "id": "databaseTags",
        "cli": "--tags",
        "labelEn": "Database tags",
        "labelZhHant": "資料庫標籤",
        "control": "multi-list",
        "type": "array",
        "description": "Filter databases by tag keys and values."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "kinesis-list-streams",
    "service": "kinesis list-streams",
    "serviceName": "kinesis",
    "operation": "list-streams",
    "titleEn": "List Kinesis streams",
    "titleZhHant": "列出 Kinesis 串流",
    "descriptionEn": "Interactive List Kinesis streams operation.",
    "descriptionZhHant": "互動式「列出 Kinesis 串流」操作。",
    "category": "Databases",
    "icon": "🗄️",
    "destructive": false,
    "fields": [
      {
        "id": "exclusiveStartStreamName",
        "cli": "--exclusive-start-stream-name",
        "labelEn": "Start after stream",
        "labelZhHant": "從此串流之後開始",
        "control": "text-field",
        "type": "string",
        "description": "Continue listing after this name."
      },
      {
        "id": "limit",
        "cli": "--limit",
        "labelEn": "Result limit",
        "labelZhHant": "結果上限",
        "control": "stepper",
        "type": "number",
        "description": "Limit one stream page."
      },
      {
        "id": "streamNameFilter",
        "cli": "--stream-name-filter",
        "labelEn": "Stream name filter",
        "labelZhHant": "串流名稱篩選",
        "control": "text-field",
        "type": "string",
        "description": "Match stream names by substring."
      },
      {
        "id": "onDemandModeDetails",
        "cli": "--stream-mode-details StreamMode=ON_DEMAND",
        "labelEn": "On-demand stream mode",
        "labelZhHant": "隨需串流模式",
        "control": "text-field",
        "type": "string",
        "description": "Match on-demand provisioned streams."
      },
      {
        "id": "streamArn",
        "cli": "--stream-arn",
        "labelEn": "Stream ARN",
        "labelZhHant": "串流 ARN",
        "control": "text-field",
        "type": "string",
        "description": "Inspect one stream by ARN."
      },
      {
        "id": "exclusiveStartShardId",
        "cli": "--exclusive-start-shard-id",
        "labelEn": "Start after shard",
        "labelZhHant": "從此分片之後開始",
        "control": "text-field",
        "type": "string",
        "description": "Continue shard enumeration."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "neptune-describe-db-clusters",
    "service": "neptune describe-db-clusters",
    "serviceName": "neptune",
    "operation": "describe-db-clusters",
    "titleEn": "Describe Neptune DB clusters",
    "titleZhHant": "列出 Neptune 資料庫叢集",
    "descriptionEn": "Interactive Describe Neptune DB clusters operation.",
    "descriptionZhHant": "互動式「列出 Neptune 資料庫叢集」操作。",
    "category": "Databases",
    "icon": "🗄️",
    "destructive": false,
    "fields": [
      {
        "id": "dbClusterIdentifier",
        "cli": "--db-cluster-identifier",
        "labelEn": "Cluster identifier",
        "labelZhHant": "叢集識別碼",
        "control": "text-field",
        "type": "string",
        "description": "Return one Neptune cluster."
      },
      {
        "id": "filters",
        "cli": "--filters",
        "labelEn": "Filters",
        "labelZhHant": "篩選器",
        "control": "multi-list",
        "type": "array",
        "description": "Filter clusters by properties."
      },
      {
        "id": "marker",
        "cli": "--marker",
        "labelEn": "Pagination marker",
        "labelZhHant": "分頁標記",
        "control": "text-field",
        "type": "string",
        "description": "Continue cluster listing."
      },
      {
        "id": "maxRecords",
        "cli": "--max-records",
        "labelEn": "Maximum records",
        "labelZhHant": "最多紀錄",
        "control": "stepper",
        "type": "number",
        "description": "Limit one cluster page."
      },
      {
        "id": "engineVersion",
        "cli": "--engine-version",
        "labelEn": "Engine version",
        "labelZhHant": "引擎版本",
        "control": "text-field",
        "type": "string",
        "description": "Filter clusters by Neptune engine version."
      },
      {
        "id": "dbSubnetGroupName",
        "cli": "--db-subnet-group-name",
        "labelEn": "DB subnet group",
        "labelZhHant": "資料庫子網群組",
        "control": "text-field",
        "type": "string",
        "description": "Filter clusters using this subnet group."
      },
      {
        "id": "vpcSecurityGroupIds",
        "cli": "--vpc-security-group-ids",
        "labelEn": "VPC security groups",
        "labelZhHant": "VPC 安全群組",
        "control": "multi-list",
        "type": "array",
        "description": "Filter clusters carrying these security groups."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "organizations-list-accounts",
    "service": "organizations list-accounts",
    "serviceName": "organizations",
    "operation": "list-accounts",
    "titleEn": "List Organizations accounts",
    "titleZhHant": "列出 Organizations 帳戶",
    "descriptionEn": "Interactive List Organizations accounts operation.",
    "descriptionZhHant": "互動式「列出 Organizations 帳戶」操作。",
    "category": "Security",
    "icon": "🔐",
    "destructive": false,
    "fields": [
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue account listing."
      },
      {
        "id": "maxResults",
        "cli": "--max-results",
        "labelEn": "Maximum results",
        "labelZhHant": "最多結果",
        "control": "stepper",
        "type": "number",
        "description": "Limit one account page."
      },
      {
        "id": "filterByState",
        "cli": "--filters",
        "labelEn": "Account state filter",
        "labelZhHant": "帳戶狀態篩選",
        "control": "multi-list",
        "type": "array",
        "description": "Filter accounts by organization state."
      },
      {
        "id": "accountIds",
        "cli": "--account-ids",
        "labelEn": "Account IDs",
        "labelZhHant": "帳戶 ID",
        "control": "multi-list",
        "type": "array",
        "description": "Return selected organization accounts."
      },
      {
        "id": "parentOuId",
        "cli": "--parent-id",
        "labelEn": "Parent OU ID",
        "labelZhHant": "父 OU ID",
        "control": "text-field",
        "type": "string",
        "description": "List direct children of this OU or root."
      },
      {
        "id": "accountEmailsProjection",
        "cli": "--query Accounts[].Email --output text",
        "labelEn": "Account emails projection",
        "labelZhHant": "帳戶電郵投影",
        "control": "text-field",
        "type": "string",
        "description": "Project account emails through a JMESPath query."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "redshift-describe-clusters",
    "service": "redshift describe-clusters",
    "serviceName": "redshift",
    "operation": "describe-clusters",
    "titleEn": "Describe Redshift clusters",
    "titleZhHant": "列出 Redshift 叢集",
    "descriptionEn": "Interactive Describe Redshift clusters operation.",
    "descriptionZhHant": "互動式「列出 Redshift 叢集」操作。",
    "category": "Databases",
    "icon": "🗄️",
    "destructive": false,
    "fields": [
      {
        "id": "clusterIdentifier",
        "cli": "--cluster-identifier",
        "labelEn": "Cluster identifier",
        "labelZhHant": "叢集識別碼",
        "control": "text-field",
        "type": "string",
        "description": "Return one Redshift cluster."
      },
      {
        "id": "marker",
        "cli": "--marker",
        "labelEn": "Pagination marker",
        "labelZhHant": "分頁標記",
        "control": "text-field",
        "type": "string",
        "description": "Continue cluster listing."
      },
      {
        "id": "maxRecords",
        "cli": "--max-records",
        "labelEn": "Maximum records",
        "labelZhHant": "最多紀錄",
        "control": "stepper",
        "type": "number",
        "description": "Limit one cluster page."
      },
      {
        "id": "tagKeys",
        "cli": "--tag-keys",
        "labelEn": "Tag keys",
        "labelZhHant": "標籤鍵",
        "control": "multi-list",
        "type": "array",
        "description": "Filter clusters carrying these tag keys."
      },
      {
        "id": "clusterParameterGroupName",
        "cli": "--cluster-parameter-group-name",
        "labelEn": "Parameter group",
        "labelZhHant": "參數群組",
        "control": "text-field",
        "type": "string",
        "description": "Inspect clusters bound to this group."
      },
      {
        "id": "clusterSecurityGroupName",
        "cli": "--cluster-security-group-name",
        "labelEn": "Security group",
        "labelZhHant": "安全群組",
        "control": "text-field",
        "type": "string",
        "description": "Inspect clusters bound to this security group."
      },
      {
        "id": "sourceSnapshotArn",
        "cli": "--snapshot-arn",
        "labelEn": "Snapshot ARN",
        "labelZhHant": "快照 ARN",
        "control": "text-field",
        "type": "string",
        "description": "Inspect the source snapshot relationship."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "transfer-describe-users",
    "service": "transfer describe-users",
    "serviceName": "transfer",
    "operation": "describe-users",
    "titleEn": "Describe Transfer Family users",
    "titleZhHant": "列出 Transfer Family 使用者",
    "descriptionEn": "Interactive Describe Transfer Family users operation.",
    "descriptionZhHant": "互動式「列出 Transfer Family 使用者」操作。",
    "category": "Security",
    "icon": "🔐",
    "destructive": false,
    "fields": [
      {
        "id": "serverId",
        "cli": "--server-id",
        "labelEn": "Server ID",
        "labelZhHant": "伺服器 ID",
        "control": "text-field",
        "type": "string",
        "description": "Required Transfer server identity."
      },
      {
        "id": "maxResults",
        "cli": "--max-results",
        "labelEn": "Maximum results",
        "labelZhHant": "最多結果",
        "control": "stepper",
        "type": "number",
        "description": "Limit one user page."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue user listing."
      },
      {
        "id": "userName",
        "cli": "--user-name",
        "labelEn": "User name",
        "labelZhHant": "使用者名稱",
        "control": "text-field",
        "type": "string",
        "description": "Return one Transfer Family user."
      },
      {
        "id": "homeDirectory",
        "cli": "--home-directory",
        "labelEn": "Home directory",
        "labelZhHant": "主目錄",
        "control": "text-field",
        "type": "string",
        "description": "Filter users by mapped home directory."
      },
      {
        "id": "assumedRoleArn",
        "cli": "--role",
        "labelEn": "IAM role ARN",
        "labelZhHant": "IAM 角色 ARN",
        "control": "text-field",
        "type": "string",
        "description": "Inspect users assuming this role."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "wafv2-list-web-acls",
    "service": "wafv2 list-web-acls",
    "serviceName": "wafv2",
    "operation": "list-web-acls",
    "titleEn": "List WAFv2 web ACLs",
    "titleZhHant": "列出 WAFv2 Web ACL",
    "descriptionEn": "Interactive List WAFv2 web ACLs operation.",
    "descriptionZhHant": "互動式「列出 WAFv2 Web ACL」操作。",
    "category": "Security",
    "icon": "🔐",
    "destructive": false,
    "fields": [
      {
        "id": "scope",
        "cli": "--scope",
        "labelEn": "Scope",
        "labelZhHant": "適用範圍",
        "control": "select",
        "type": "string",
        "description": "Choose CLOUDFRONT or REGIONAL scope."
      },
      {
        "id": "limit",
        "cli": "--limit",
        "labelEn": "Result limit",
        "labelZhHant": "結果上限",
        "control": "stepper",
        "type": "number",
        "description": "Limit one web-ACL page."
      },
      {
        "id": "nextMarker",
        "cli": "--next-marker",
        "labelEn": "Next marker",
        "labelZhHant": "下一個標記",
        "control": "text-field",
        "type": "string",
        "description": "Continue web-ACL listing."
      },
      {
        "id": "defaultActionPreview",
        "cli": "--default-action",
        "labelEn": "Default action preview",
        "labelZhHant": "預設動作預覽",
        "control": "select",
        "type": "string",
        "description": "Preview ALLOW or BLOCK defaults while choosing scope."
      },
      {
        "id": "ipAddressVersion",
        "cli": "--ip-address-version",
        "labelEn": "IP address version",
        "labelZhHant": "IP 位址版本",
        "control": "select",
        "type": "string",
        "description": "Consider IPV4 or IPV6 rule matching."
      },
      {
        "id": "descriptionFilter",
        "cli": "--description",
        "labelEn": "Description filter",
        "labelZhHant": "描述篩選",
        "control": "text-field",
        "type": "string",
        "description": "Match web ACL descriptions locally."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  },
  {
    "id": "xray-get-trace-summaries",
    "service": "xray get-trace-summaries",
    "serviceName": "xray",
    "operation": "get-trace-summaries",
    "titleEn": "Get X-Ray trace summaries",
    "titleZhHant": "取得 X-Ray 追蹤摘要",
    "descriptionEn": "Interactive Get X-Ray trace summaries operation.",
    "descriptionZhHant": "互動式「取得 X-Ray 追蹤摘要」操作。",
    "category": "Developer Tools",
    "icon": "🛠️",
    "destructive": false,
    "fields": [
      {
        "id": "startTime",
        "cli": "--start-time",
        "labelEn": "Start time",
        "labelZhHant": "開始時間",
        "control": "date-picker",
        "type": "datetime",
        "description": "Earliest trace start time."
      },
      {
        "id": "endTime",
        "cli": "--end-time",
        "labelEn": "End time",
        "labelZhHant": "結束時間",
        "control": "date-picker",
        "type": "datetime",
        "description": "Latest trace start time."
      },
      {
        "id": "filterExpression",
        "cli": "--filter-expression",
        "labelEn": "Filter expression",
        "labelZhHant": "篩選表達式",
        "control": "text-field",
        "type": "string",
        "description": "Filter traces using X-Ray syntax."
      },
      {
        "id": "nextToken",
        "cli": "--next-token",
        "labelEn": "Next page token",
        "labelZhHant": "下一頁權杖",
        "control": "text-field",
        "type": "string",
        "description": "Continue trace summary listing."
      },
      {
        "id": "samplingStrategy",
        "cli": "--sampling",
        "labelEn": "Sampling strategy",
        "labelZhHant": "取樣策略",
        "control": "switch",
        "type": "boolean",
        "description": "Control trace sampling behavior."
      },
      {
        "id": "segmentName",
        "cli": "--segment-name",
        "labelEn": "Segment name",
        "labelZhHant": "區段名稱",
        "control": "text-field",
        "type": "string",
        "description": "Filter summaries containing this segment."
      },
      {
        "id": "timeRangeType",
        "cli": "--time-range-type",
        "labelEn": "Time-range type",
        "labelZhHant": "時間範圍類型",
        "control": "select",
        "type": "string",
        "description": "Use EventTimeRange or ServiceChangedTimeRange semantics."
      },
      {
        "id": "debug",
        "cli": "--debug",
        "labelEn": "Debug mode",
        "labelZhHant": "偵錯模式",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: debug mode."
      },
      {
        "id": "endpointUrl",
        "cli": "--endpoint-url",
        "labelEn": "Custom endpoint URL",
        "labelZhHant": "自訂端點 URL",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: custom endpoint url."
      },
      {
        "id": "output",
        "cli": "--output",
        "labelEn": "Output format",
        "labelZhHant": "輸出格式",
        "control": "select",
        "type": "string",
        "description": "AWS CLI global option: output format.",
        "choices": [
          "json",
          "table",
          "text",
          "yaml",
          "yaml-stream"
        ]
      },
      {
        "id": "noPaginate",
        "cli": "--no-paginate",
        "labelEn": "Disable pagination",
        "labelZhHant": "停用分頁",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable pagination."
      },
      {
        "id": "query",
        "cli": "--query",
        "labelEn": "JMESPath query",
        "labelZhHant": "JMESPath 查詢",
        "control": "text-field",
        "type": "string",
        "description": "AWS CLI global option: jmespath query."
      },
      {
        "id": "cliConnectTimeout",
        "cli": "--cli-connect-timeout",
        "labelEn": "Connect timeout seconds",
        "labelZhHant": "連線逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: connect timeout seconds.",
        "min": 0,
        "max": 600,
        "step": 1
      },
      {
        "id": "cliReadTimeout",
        "cli": "--cli-read-timeout",
        "labelEn": "Read timeout seconds",
        "labelZhHant": "讀取逾時秒數",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: read timeout seconds.",
        "min": 0,
        "max": 3600,
        "step": 1
      },
      {
        "id": "cliMaxItems",
        "cli": "--cli-max-items",
        "labelEn": "Maximum items per page",
        "labelZhHant": "每頁最多項目",
        "control": "stepper",
        "type": "number",
        "description": "AWS CLI global option: maximum items per page.",
        "min": 1,
        "max": 1000,
        "step": 1
      },
      {
        "id": "noVerifySsl",
        "cli": "--no-verify-ssl",
        "labelEn": "Disable SSL verification",
        "labelZhHant": "停用 SSL 驗證",
        "control": "switch",
        "type": "boolean",
        "description": "AWS CLI global option: disable ssl verification."
      },
      {
        "id": "caBundle",
        "cli": "--ca-bundle",
        "labelEn": "CA bundle path",
        "labelZhHant": "CA 憑證組路徑",
        "control": "path-browser",
        "type": "string",
        "description": "AWS CLI global option: ca bundle path."
      }
    ],
    "globalFlags": {
      "debug": null,
      "endpointUrl": null,
      "output": null,
      "noPaginate": null,
      "query": null,
      "cliConnectTimeout": null,
      "cliReadTimeout": null,
      "cliMaxItems": null,
      "noVerifySsl": null,
      "caBundle": null
    }
  }
];
