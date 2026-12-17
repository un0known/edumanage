import 'dotenv/config';
import { spawn } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL must be set to start Prisma Studio.');
}

const url = new URL(databaseUrl);
const rootCertificate = url.searchParams.get('sslrootcert');

if (rootCertificate) {
  const certificatePath = resolve(rootCertificate);
  try {
    accessSync(certificatePath, constants.R_OK);
  } catch (error) {
    throw new Error(`Cannot read the PostgreSQL CA certificate at ${certificatePath}.`, { cause: error });
  }

  process.env.NODE_EXTRA_CA_CERTS = certificatePath;
  url.searchParams.delete('sslrootcert');
  process.env.DATABASE_URL = url.toString();
}

const prismaCliPath = createRequire(import.meta.url).resolve('prisma/build/index.js');
const studio = spawn(
  process.execPath,
  [prismaCliPath, 'studio', '--config', 'prisma7.config.ts', ...process.argv.slice(2)],
  { env: process.env, stdio: 'inherit' },
);

studio.on('error', (error) => {
  console.error(`Failed to start Prisma Studio: ${error.message}`);
  process.exitCode = 1;
});

studio.on('exit', (code, signal) => {
  process.exitCode = signal ? 1 : (code ?? 0);
});
