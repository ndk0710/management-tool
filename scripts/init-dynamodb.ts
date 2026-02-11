import {
  DynamoDBClient,
  CreateTableCommand,
  ListTablesCommand,
  DescribeTableCommand,
  ResourceNotFoundException,
} from '@aws-sdk/client-dynamodb';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'ap-northeast-1',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
  credentials: {
    accessKeyId: 'dummy',
    secretAccessKey: 'dummy',
  },
});

interface TableDefinition {
  tableName: string;
  keySchema: { AttributeName: string; KeyType: 'HASH' | 'RANGE' }[];
  attributeDefinitions: { AttributeName: string; AttributeType: 'S' | 'N' | 'B' }[];
  globalSecondaryIndexes?: {
    IndexName: string;
    KeySchema: { AttributeName: string; KeyType: 'HASH' | 'RANGE' }[];
    Projection: { ProjectionType: 'ALL' | 'KEYS_ONLY' | 'INCLUDE'; NonKeyAttributes?: string[] };
  }[];
}

// テーブル定義
const tables: TableDefinition[] = [
  // ユーザーテーブル（認証情報）
  {
    tableName: 'Users',
    keySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
    attributeDefinitions: [
      { AttributeName: 'id', AttributeType: 'S' },
      { AttributeName: 'email', AttributeType: 'S' },
    ],
    globalSecondaryIndexes: [
      {
        IndexName: 'EmailIndex',
        KeySchema: [{ AttributeName: 'email', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  },
  // セッションテーブル（OAuth設定）
  {
    tableName: 'Sessions',
    keySchema: [{ AttributeName: 'sessionToken', KeyType: 'HASH' }],
    attributeDefinitions: [
      { AttributeName: 'sessionToken', AttributeType: 'S' },
      { AttributeName: 'userId', AttributeType: 'S' },
    ],
    globalSecondaryIndexes: [
      {
        IndexName: 'UserIdIndex',
        KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  },
  // ファイルメタデータテーブル
  {
    tableName: 'Files',
    keySchema: [
      { AttributeName: 'projectId', KeyType: 'HASH' },
      { AttributeName: 'id', KeyType: 'RANGE' },
    ],
    attributeDefinitions: [
      { AttributeName: 'projectId', AttributeType: 'S' },
      { AttributeName: 'id', AttributeType: 'S' },
      { AttributeName: 'createdAt', AttributeType: 'S' },
    ],
    globalSecondaryIndexes: [
      {
        IndexName: 'CreatedAtIndex',
        KeySchema: [
          { AttributeName: 'projectId', KeyType: 'HASH' },
          { AttributeName: 'createdAt', KeyType: 'RANGE' },
        ],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  },
  // 監査ログテーブル
  {
    tableName: 'AuditLogs',
    keySchema: [
      { AttributeName: 'entityType', KeyType: 'HASH' },
      { AttributeName: 'timestamp', KeyType: 'RANGE' },
    ],
    attributeDefinitions: [
      { AttributeName: 'entityType', AttributeType: 'S' },
      { AttributeName: 'timestamp', AttributeType: 'S' },
      { AttributeName: 'userId', AttributeType: 'S' },
    ],
    globalSecondaryIndexes: [
      {
        IndexName: 'UserIdIndex',
        KeySchema: [
          { AttributeName: 'userId', KeyType: 'HASH' },
          { AttributeName: 'timestamp', KeyType: 'RANGE' },
        ],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  },
];

async function tableExists(tableName: string): Promise<boolean> {
  try {
    await client.send(new DescribeTableCommand({ TableName: tableName }));
    return true;
  } catch (error) {
    if (error instanceof ResourceNotFoundException) {
      return false;
    }
    throw error;
  }
}

async function createTable(table: TableDefinition): Promise<void> {
  const exists = await tableExists(table.tableName);
  if (exists) {
    console.log(`Table ${table.tableName} already exists, skipping...`);
    return;
  }

  const command = new CreateTableCommand({
    TableName: table.tableName,
    KeySchema: table.keySchema,
    AttributeDefinitions: table.attributeDefinitions,
    BillingMode: 'PAY_PER_REQUEST',
    GlobalSecondaryIndexes: table.globalSecondaryIndexes?.map((gsi) => ({
      ...gsi,
      BillingMode: undefined,
    })),
  });

  try {
    await client.send(command);
    console.log(`Created table: ${table.tableName}`);
  } catch (error) {
    console.error(`Failed to create table ${table.tableName}:`, error);
    throw error;
  }
}

async function initializeDynamoDB(): Promise<void> {
  console.log('Initializing DynamoDB tables...\n');

  // List existing tables
  const listCommand = new ListTablesCommand({});
  const { TableNames } = await client.send(listCommand);
  console.log('Existing tables:', TableNames || []);
  console.log('');

  // Create tables
  for (const table of tables) {
    await createTable(table);
  }

  console.log('\nDynamoDB initialization complete!');

  // List all tables after creation
  const finalList = await client.send(new ListTablesCommand({}));
  console.log('All tables:', finalList.TableNames);
}

initializeDynamoDB().catch(console.error);
