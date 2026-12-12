// Owner account commands, run on the server (locally, or on Railway with `railway ssh`):
//
//   npm run owner:create            create the single owner account (asks for name, email, password)
//   npm run owner:reset-password    set a new owner password when it's forgotten
//
// For scripted use, OWNER_NAME / OWNER_EMAIL / OWNER_PASSWORD skip the matching questions.
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { createAuth } from '../auth/auth.ts';
import { createOwner, resetPasswordByEmail } from '../auth/accounts.ts';
import { createDb } from '../db/client.ts';
import { loadEnv } from '../env.ts';

const command = process.argv[2];
if (command !== 'create' && command !== 'reset-password') {
  console.error('Usage: owner.ts create | reset-password');
  process.exit(1);
}

/** Asks a question on the terminal; `hidden` doesn't echo what's typed (for passwords). */
async function ask(question: string, hidden = false): Promise<string> {
  let muted = false;
  const output = new Writable({
    write(chunk, _enc, done) {
      if (!muted) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  const answer = rl.question(question);
  muted = hidden;
  try {
    return (await answer).trim();
  } finally {
    rl.close();
    if (hidden) process.stdout.write('\n');
  }
}

async function askPassword(): Promise<string> {
  if (process.env.OWNER_PASSWORD) return process.env.OWNER_PASSWORD;
  const first = await ask('Password (12+ characters): ', true);
  const again = await ask('Repeat password: ', true);
  if (first !== again) throw new Error('The passwords do not match.');
  return first;
}

const env = loadEnv();
const { db, pool } = createDb(env.DATABASE_URL);
const auth = createAuth({ db, env });

try {
  if (command === 'create') {
    const name = process.env.OWNER_NAME ?? (await ask('Owner name: '));
    const email = process.env.OWNER_EMAIL ?? (await ask('Owner email: '));
    const password = await askPassword();
    const owner = await createOwner(auth, db, { name, email, password });
    console.log(`Owner account created for ${owner.email}. Sign in at ${env.BETTER_AUTH_URL}/admin`);
  } else {
    const email = process.env.OWNER_EMAIL ?? (await ask('Account email: '));
    const password = await askPassword();
    await resetPasswordByEmail(auth, db, email, password);
    console.log(`Password updated for ${email}. All of its sessions were signed out.`);
  }
} catch (err) {
  const issues = (err as { issues?: { message: string }[] }).issues;
  console.error(`Failed: ${issues ? issues.map((i) => i.message).join(' ') : (err as Error).message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
