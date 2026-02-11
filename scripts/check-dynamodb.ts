import { DynamoDBClient, ListTablesCommand } from '@aws-sdk/client-dynamodb';

async function checkDynamoDBConnection() {
  const client = new DynamoDBClient({
    region: 'ap-northeast-1',
    endpoint: 'http://localhost:8000',
    credentials: {
      accessKeyId: 'dummy',
      secretAccessKey: 'dummy',
    },
  });

  try {
    const command = new ListTablesCommand({});
    const response = await client.send(command);
    console.log('DynamoDB Local connection successful!');
    console.log('Tables:', response.TableNames);
    return true;
  } catch (error) {
    console.error('Failed to connect to DynamoDB Local:', error);
    return false;
  }
}

checkDynamoDBConnection();
