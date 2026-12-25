const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');

async function withApi(run) {
  const port = 18345;
  const db = 'audit_test_' + randomUUID().replaceAll('-', '');
  const uri = 'mongodb://127.0.0.1:27017/' + db;
  const child = spawn(process.execPath, ['-r','ts-node/register','src/index.ts'], {
    env: { ...process.env, MONGODB_URI: uri, PORT: String(port), HOST: '127.0.0.1' },
    stdio: ['ignore','pipe','pipe']
  });
  let output = '';
  child.stdout.on('data', chunk => output += chunk);
  child.stderr.on('data', chunk => output += chunk);
  try {
    for (let i=0; i<100 && !output.includes('API pronta'); i++) {
      if (child.exitCode !== null) throw Error('API saiu antes de iniciar');
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    assert.ok(output.includes('API pronta'), 'API não iniciou no prazo');
    async function request(method, path, body, status) {
      const response = await fetch('http://127.0.0.1:' + port + path, {
        method, headers: { 'Content-Type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      });
      assert.equal(response.status, status, method + ' ' + path);
      return response.json();
    }
    await run(request);
  } finally {
    if (child.exitCode === null) { child.kill('SIGTERM'); await once(child,'exit'); }
  }
}

test('CRUD de notas e referências no MongoDB descartável', {timeout: 40000}, async () => withApi(async req => {
  const a = await req('POST','/alunos',{nome:'Aluno teste',matricula:'TEST-A',dataNascimento:'2000-01-01',curso:'Teste'},201);
  const d = await req('POST','/disciplinas',{nome:'Disciplina teste',codigo:'TEST-D',professor:'Professor teste'},201);
  const n = await req('POST','/notas',{alunoId:a._id,disciplinaId:d._id,nota:8,dataAvaliacao:'2026-01-01'},201);
  let notas = await req('GET','/notas',undefined,200);
  assert.equal(notas.length,1);
  assert.equal(notas[0].aluno._id,a._id);
  assert.equal(notas[0].disciplina._id,d._id);
  await req('PUT','/notas/'+n._id,{nota:9,dataAvaliacao:'2026-01-01'},200);
  notas = await req('GET','/notas',undefined,200);
  assert.equal(notas[0].nota,9);
  await req('DELETE','/notas/'+n._id,undefined,200);
  assert.deepEqual(await req('GET','/notas',undefined,200),[]);
  await req('DELETE','/alunos/'+a._id,undefined,200);
  await req('DELETE','/disciplinas/'+d._id,undefined,200);
}));
