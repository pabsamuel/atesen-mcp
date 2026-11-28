import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const manifest = JSON.parse(read('server.json'));
const toolConfig = JSON.parse(read('tools.json'));
const readme = read('README.md');
const examples = [...readme.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));

test('hosted install matches the Registry manifest and references a secret environment value', () => {
  const remote = manifest.remotes[0];
  const config = examples[0].mcpServers['atesen-company-data-mcp'];
  assert.equal(remote.type, 'streamable-http');
  assert.equal(config.url, remote.url);
  assert.equal(new URL(config.url).hostname, 'mcp.apify.com');
  assert.equal(new URL(config.url).searchParams.get('tools').split(',').length, 8);
  assert.equal(config.headers.Authorization, 'Bearer ${env:APIFY_TOKEN}');
  assert.ok(!/token|authorization|secret/i.test([...new URL(config.url).searchParams.keys()].join(' ')));
  assert.ok(!('command' in config));
  assert.ok(remote.headers.some((h) => h.name === 'Authorization' && h.isRequired && h.isSecret));
});

test('the local alternative points to checked-in Node source instead of an unavailable package', () => {
  const config = examples[1].mcpServers['atesen-company-data-mcp-local'];
  assert.equal(config.command, 'node');
  assert.equal(config.args.length, 1);
  assert.ok(config.args[0].endsWith('/servers/company-data/server.mjs'));
  assert.equal(config.env.APIFY_TOKEN, '${env:APIFY_TOKEN}');
  assert.equal(config.env.ATESEN_MAX_CHARGE_USD, '0.25');
  assert.doesNotMatch(readme, /"command"\s*:\s*"npx"/);
  assert.match(readme, /do \*\*not\*\* configure the hosted Apify server/);
});

test('checked-in runtime initializes, pings and lists eight tools without credentials or an Actor run', () => {
  const messages = [
    {jsonrpc: '2.0', id: 1, method: 'initialize', params: {protocolVersion: '2025-06-18', capabilities: {}, clientInfo: {name: 'install-contract', version: '1'}}},
    {jsonrpc: '2.0', method: 'notifications/initialized'},
    {jsonrpc: '2.0', id: 2, method: 'ping'},
    {jsonrpc: '2.0', id: 3, method: 'tools/list'},
  ];
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('../server.mjs', import.meta.url))], {
    input: messages.map((v) => JSON.stringify(v)).join('\n') + '\n',
    encoding: 'utf8', timeout: 5000,
    // No inherited provider credential; an accidental HTTP request could reach only a closed loopback port.
    env: {PATH: process.env.PATH, SystemRoot: process.env.SystemRoot || '', APIFY_TOKEN: '', APIFY_API_BASE: 'http://127.0.0.1:1'},
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  const replies = result.stdout.trim().split('\n').map((v) => JSON.parse(v));
  assert.equal(replies.length, 3);
  const byId = new Map(replies.map((v) => [v.id, v]));
  assert.equal(byId.get(1).result.protocolVersion, '2025-06-18');
  assert.equal(byId.get(1).result.serverInfo.name, toolConfig.serverName);
  assert.equal(byId.get(1).result.serverInfo.version, manifest.version);
  assert.deepEqual(byId.get(2).result, {});
  assert.equal(byId.get(3).result.tools.length, 8);
  assert.deepEqual(byId.get(3).result.tools.map((v) => v.name), toolConfig.tools.map((v) => v.name));
});
