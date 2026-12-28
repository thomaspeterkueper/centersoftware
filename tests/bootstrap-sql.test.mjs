// Run with Node 24: node --test tests/bootstrap-sql.test.mjs
// Requires a disposable local PostgreSQL server and psql on PATH.
// Never uses DATABASE_URL; creates and drops a uniquely named local database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';

const source = readFileSync(new URL('../src/lib/authorization/bootstrap.ts', import.meta.url), 'utf8');
const template = source.match(/db\.execute<InitialCenter>\(sql`([\s\S]*?)`\)/)?.[1];
const database = 'bootstrap_test_' + randomBytes(8).toString('hex');
const env = { PATH: process.env.PATH, HOME: process.env.HOME };
const args = (db, sql) => ['-X', '-h', '127.0.0.1', '-p', '5432', '-U', 'postgres', '-d', db, '-v', 'ON_ERROR_STOP=1', '-At', '-c', sql];
const run = (sql, db = database) => execFileSync('psql', args(db, sql), { env, encoding: 'utf8' }).trim();

test('bootstrap SQL: initial grant, revocation, deletion, missing role and concurrency', async () => {
  assert.ok(template, 'production SQL template not found');
  const sql = template.replace('${env.INITIAL_CENTER_CODE}', "'test-center'").replace('${env.INITIAL_CENTER_NAME}', "'Test Center'").replace('${user.id}', "'test-user'");
  assert.ok(!sql.includes('${'), 'unresolved SQL parameters');
  run('CREATE DATABASE ' + database, 'postgres');
  try {
    run(`CREATE SCHEMA app;
      CREATE TABLE app.role(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), key text UNIQUE NOT NULL);
      CREATE TABLE app.center(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text UNIQUE NOT NULL, name text NOT NULL);
      CREATE TABLE app.membership(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), center_id uuid NOT NULL REFERENCES app.center ON DELETE CASCADE, user_id text NOT NULL, status text NOT NULL, UNIQUE(center_id,user_id));
      CREATE TABLE app.membership_role(membership_id uuid REFERENCES app.membership ON DELETE CASCADE, role_id uuid REFERENCES app.role ON DELETE CASCADE, PRIMARY KEY(membership_id,role_id));`);
    const counts = () => run("SELECT (SELECT count(*) FROM app.center), (SELECT count(*) FROM app.membership), (SELECT count(*) FROM app.membership_role)");
    assert.equal(run(sql), '');
    assert.equal(counts(), '0|0|0');
    run("INSERT INTO app.role(key) VALUES ('owner')");
    assert.ok(run(sql));
    assert.equal(counts(), '1|1|1');
    assert.equal(run(sql), '');
    run("UPDATE app.membership SET status='inactive'");
    assert.equal(run(sql), '');
    assert.equal(run('SELECT status FROM app.membership'), 'inactive');
    run('DELETE FROM app.membership_role');
    assert.equal(run(sql), '');
    assert.equal(counts(), '1|1|0');
    run('DELETE FROM app.membership');
    assert.equal(run(sql), '');
    assert.equal(counts(), '1|0|0');
    run('DELETE FROM app.center');
    const results = await Promise.all([1,2].map(() => promisify(execFile)('psql', args(database, sql), { env, encoding: 'utf8' })));
    assert.equal(results.filter(r => r.stdout.trim()).length, 1);
    assert.equal(counts(), '1|1|1');
  } finally {
    run('DROP DATABASE ' + database, 'postgres');
  }
});
