import { MongoClient, Db } from 'mongodb';

const uri = process.env.DOCUMENTDB_URI || 'mongodb://localhost:27017';
const dbName = process.env.DOCUMENTDB_DATABASE || 'management_tool';

const options = {
  maxPoolSize: 10,
  minPoolSize: 2,
  maxIdleTimeMS: 30000,
  connectTimeoutMS: 10000,
  retryWrites: false, // DocumentDB doesn't support retryable writes
};

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectToDatabase(): Promise<Db> {
  if (db) {
    return db;
  }

  try {
    client = new MongoClient(uri, options);
    await client.connect();
    db = client.db(dbName);
    console.log('Connected to DocumentDB/MongoDB');
    return db;
  } catch (error) {
    console.error('Failed to connect to DocumentDB/MongoDB:', error);
    throw error;
  }
}

export async function getDatabase(): Promise<Db> {
  if (!db) {
    return connectToDatabase();
  }
  return db;
}

export async function closeConnection(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('Disconnected from DocumentDB/MongoDB');
  }
}

// Graceful shutdown handling
if (typeof process !== 'undefined') {
  process.on('SIGINT', async () => {
    await closeConnection();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await closeConnection();
    process.exit(0);
  });
}

export { client, db };
