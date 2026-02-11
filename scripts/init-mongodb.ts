import { MongoClient, IndexDescription } from 'mongodb';

const uri = process.env.DOCUMENTDB_URI || 'mongodb://localhost:27017';
const dbName = process.env.DOCUMENTDB_DATABASE || 'management_tool';

interface CollectionDefinition {
  name: string;
  indexes: IndexDescription[];
  validator?: object;
}

// コレクション定義
const collections: CollectionDefinition[] = [
  // 案件（プロジェクト）コレクション
  {
    name: 'projects',
    indexes: [
      { key: { status: 1 }, name: 'status_idx' },
      { key: { assignee: 1 }, name: 'assignee_idx' },
      { key: { dueDate: 1 }, name: 'dueDate_idx' },
      { key: { createdAt: -1 }, name: 'createdAt_idx' },
      { key: { updatedAt: -1 }, name: 'updatedAt_idx' },
      // 複合インデックス：ステータス + 期日でのフィルタリング用
      { key: { status: 1, dueDate: 1 }, name: 'status_dueDate_idx' },
      // 複合インデックス：主担当 + ステータスでのフィルタリング用
      { key: { assignee: 1, status: 1 }, name: 'assignee_status_idx' },
    ],
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['name', 'status', 'assignee', 'createdAt', 'updatedAt'],
        properties: {
          _id: { bsonType: 'string', description: 'UUID形式の案件ID' },
          name: { bsonType: 'string', description: '案件名（必須）' },
          status: {
            enum: ['in_progress', 'completed', 'closed'],
            description: 'ステータス（必須）',
          },
          assignee: { bsonType: 'string', description: '主担当ID（必須）' },
          dueDate: { bsonType: ['string', 'null'], description: '期日（任意）' },
          createdAt: { bsonType: 'string', description: '作成日時（必須）' },
          updatedAt: { bsonType: 'string', description: '更新日時（必須）' },
        },
      },
    },
  },
  // リソース（人員割り当て）コレクション
  {
    name: 'resources',
    indexes: [
      { key: { projectId: 1 }, name: 'projectId_idx' },
      { key: { assignee: 1 }, name: 'assignee_idx' },
      { key: { role: 1 }, name: 'role_idx' },
      { key: { createdAt: -1 }, name: 'createdAt_idx' },
      // 複合インデックス：案件ID + 担当者でのユニーク制約用
      { key: { projectId: 1, assignee: 1 }, name: 'projectId_assignee_idx' },
    ],
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['assignee', 'role', 'projectId', 'createdAt', 'updatedAt'],
        properties: {
          _id: { bsonType: 'string', description: 'UUID形式のリソースID' },
          assignee: { bsonType: 'string', description: '担当者名（必須）' },
          role: {
            enum: ['engineer', 'pm'],
            description: 'ロール（必須）',
          },
          projectId: { bsonType: 'string', description: '紐づく案件ID（必須）' },
          workDays: { bsonType: 'object', description: '月別稼働日数（任意）' },
          createdAt: { bsonType: 'string', description: '作成日時（必須）' },
          updatedAt: { bsonType: 'string', description: '更新日時（必須）' },
        },
      },
    },
  },
  // 案件履歴コレクション（変更履歴）
  {
    name: 'project_history',
    indexes: [
      { key: { projectId: 1, timestamp: -1 }, name: 'projectId_timestamp_idx' },
      { key: { userId: 1 }, name: 'userId_idx' },
      { key: { action: 1 }, name: 'action_idx' },
    ],
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['projectId', 'userId', 'action', 'timestamp'],
        properties: {
          projectId: { bsonType: 'string', description: '案件ID' },
          userId: { bsonType: 'string', description: 'ユーザーID' },
          action: {
            enum: ['created', 'updated', 'deleted', 'status_changed'],
            description: 'アクション種別',
          },
          changes: { bsonType: 'object', description: '変更内容' },
          timestamp: { bsonType: 'string', description: 'タイムスタンプ' },
        },
      },
    },
  },
  // ファイルコレクション（案件に紐づくファイルメタデータ）
  {
    name: 'files',
    indexes: [
      { key: { projectId: 1 }, name: 'projectId_idx' },
      { key: { createdAt: -1 }, name: 'createdAt_idx' },
      { key: { projectId: 1, createdAt: -1 }, name: 'projectId_createdAt_idx' },
    ],
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['projectId', 'fileName', 'fileSize', 'contentType', 's3Key', 'uploadedBy', 'createdAt'],
        properties: {
          _id: { bsonType: 'string', description: 'UUID形式のファイルID' },
          projectId: { bsonType: 'string', description: '案件ID（必須）' },
          fileName: { bsonType: 'string', description: 'ファイル名（必須）' },
          fileSize: { bsonType: 'number', description: 'ファイルサイズ（バイト）（必須）' },
          contentType: { bsonType: 'string', description: 'Content-Type（必須）' },
          s3Key: { bsonType: 'string', description: 'S3オブジェクトキー（必須）' },
          uploadedBy: { bsonType: 'string', description: 'アップロードしたユーザー（必須）' },
          createdAt: { bsonType: 'string', description: '作成日時（必須）' },
        },
      },
    },
  },
];

async function initializeMongoDB(): Promise<void> {
  console.log('Connecting to MongoDB/DocumentDB...');
  console.log(`URI: ${uri}`);
  console.log(`Database: ${dbName}\n`);

  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    retryWrites: false, // DocumentDB doesn't support retryable writes
  });

  try {
    await client.connect();
    console.log('Connected to MongoDB/DocumentDB\n');

    const db = client.db(dbName);

    // List existing collections
    const existingCollections = await db.listCollections().toArray();
    console.log(
      'Existing collections:',
      existingCollections.map((c) => c.name)
    );
    console.log('');

    // Create collections with validators and indexes
    for (const collectionDef of collections) {
      const collectionExists = existingCollections.some((c) => c.name === collectionDef.name);

      if (!collectionExists) {
        // Create collection with validator
        await db.createCollection(collectionDef.name, {
          validator: collectionDef.validator,
          validationLevel: 'moderate',
          validationAction: 'warn',
        });
        console.log(`Created collection: ${collectionDef.name}`);
      } else {
        console.log(`Collection ${collectionDef.name} already exists, updating...`);
        // Update validator for existing collection
        if (collectionDef.validator) {
          await db.command({
            collMod: collectionDef.name,
            validator: collectionDef.validator,
            validationLevel: 'moderate',
            validationAction: 'warn',
          });
        }
      }

      // Create indexes
      const collection = db.collection(collectionDef.name);
      for (const indexDef of collectionDef.indexes) {
        try {
          await collection.createIndex(indexDef.key, { name: indexDef.name });
          console.log(`  Created index: ${indexDef.name}`);
        } catch (error) {
          // Index might already exist
          console.log(`  Index ${indexDef.name} already exists or error:`, (error as Error).message);
        }
      }
    }

    console.log('\nMongoDB/DocumentDB initialization complete!');

    // List all collections after creation
    const finalCollections = await db.listCollections().toArray();
    console.log(
      'All collections:',
      finalCollections.map((c) => c.name)
    );
  } catch (error) {
    console.error('Failed to initialize MongoDB/DocumentDB:', error);
    throw error;
  } finally {
    await client.close();
    console.log('\nDisconnected from MongoDB/DocumentDB');
  }
}

initializeMongoDB().catch(console.error);
