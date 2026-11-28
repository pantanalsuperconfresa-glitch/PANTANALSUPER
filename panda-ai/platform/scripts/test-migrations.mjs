// Sobe um Postgres temporário, aplica stubs do Supabase + migrations + seed e roda os testes de RLS.
// Uso: npm run db:test  (requer binários do PostgreSQL; PG_BIN aponta para a pasta bin)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'supabase');
const bin = process.env.PG_BIN ?? '/usr/lib/postgresql/16/bin';
const dir = mkdtempSync(join(tmpdir(), 'panda-pg-'));
chmodSync(dir, 0o777);
const port = '54329';
const isRoot = process.getuid?.() === 0;

function run(cmd, args, stdio = 'pipe') {
  const [c, a] = isRoot ? ['runuser', ['-u', 'postgres', '--', cmd, ...args]] : [cmd, args];
  const out = execFileSync(c, a, { stdio });
  return out ? out.toString() : '';
}
const psqlArgs = (file, extra = []) => ['-h', dir, '-p', port, '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q', ...extra, '-f', file];

try {
  run(join(bin, 'initdb'), ['-D', join(dir, 'data'), '-U', 'postgres', '--auth=trust', '-E', 'UTF8']);
  run(join(bin, 'pg_ctl'), ['-D', join(dir, 'data'), '-l', join(dir, 'pg.log'), '-o', `-p ${port} -k ${dir} -c listen_addresses=''`, '-w', 'start']);
  run('psql', psqlArgs(join(root, 'tests', 'supabase_stubs.sql')));
  for (const f of readdirSync(join(root, 'migrations')).sort()) {
    run('psql', psqlArgs(join(root, 'migrations', f)));
    console.log('migration ok:', f);
  }
  run('psql', psqlArgs(join(root, 'seed.sql')));
  console.log('seed ok');
  run('psql', psqlArgs(join(root, 'tests', 'rls_test.sql'), ['-t', '-o', '/dev/null']), ['ignore', 'ignore', 'inherit']);
  console.log('TODOS OS TESTES DE BANCO PASSARAM');
} catch (e) {
  console.error(e.stderr?.toString() || e.message);
  process.exitCode = 1;
} finally {
  try { run(join(bin, 'pg_ctl'), ['-D', join(dir, 'data'), '-m', 'immediate', 'stop']); } catch {}
  rmSync(dir, { recursive: true, force: true });
}
