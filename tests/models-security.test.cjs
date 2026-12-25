const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Aluno } = require('../src/models/Aluno');
const { Disciplina } = require('../src/models/Disciplina');
const { Nota } = require('../src/models/Nota');

test('modelos aceitam registros sintéticos válidos e rejeitam campos ausentes', async () => {
  const aluno = new Aluno({ nome: 'Aluno teste', matricula: 'TEST-001', dataNascimento: new Date('2000-01-01'), curso: 'Teste' });
  const disciplina = new Disciplina({ nome: 'Disciplina teste', codigo: 'TEST', professor: 'Professor teste' });
  const nota = new Nota({ aluno: aluno._id, disciplina: disciplina._id, nota: 9, dataAvaliacao: new Date('2026-01-01') });
  for (const [Model, doc] of [[Aluno, aluno], [Disciplina, disciplina], [Nota, nota]]) {
    await doc.validate();
    await assert.rejects(new Model({}).validate(), { name: 'ValidationError' });
  }
  assert.ok(Nota.find().populate('aluno').populate('disciplina'));
});
