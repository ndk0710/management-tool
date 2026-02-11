import { spawn } from 'child_process';
import { resolve } from 'path';

async function runScript(scriptPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', scriptPath], {
      stdio: 'inherit',
      shell: true,
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Script ${scriptPath} exited with code ${code}`));
      }
    });

    child.on('error', reject);
  });
}

async function initializeAllDatabases(): Promise<void> {
  console.log('='.repeat(60));
  console.log('Database Initialization');
  console.log('='.repeat(60));
  console.log('');

  const scriptsDir = resolve(__dirname);

  try {
    // Initialize DynamoDB
    console.log('--- DynamoDB Initialization ---\n');
    await runScript(resolve(scriptsDir, 'init-dynamodb.ts'));

    console.log('\n');

    // Initialize MongoDB/DocumentDB
    console.log('--- MongoDB/DocumentDB Initialization ---\n');
    await runScript(resolve(scriptsDir, 'init-mongodb.ts'));

    console.log('\n');
    console.log('='.repeat(60));
    console.log('All databases initialized successfully!');
    console.log('='.repeat(60));
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

initializeAllDatabases();
