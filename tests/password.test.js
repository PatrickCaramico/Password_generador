const test = require('node:test');
const assert = require('node:assert/strict');
const { CHARSETS, randomInt, generate } = require('../assets/js/password.js');

const ALL = Object.keys(CHARSETS);

test('500 senhas de tamanho mínimo contêm todas as categorias marcadas', () => {
  for (let i = 0; i < 500; i++) {
    const password = generate(8, ALL);
    assert.equal(password.length, 8);
    for (const name of ALL) {
      assert.ok([...password].some((c) => CHARSETS[name].includes(c)), `faltou ${name}`);
    }
  }
});

test('só usa as categorias marcadas, em todos os tamanhos do slider', () => {
  for (let length = 8; length <= 32; length++) {
    assert.match(generate(length, ['numbers']), new RegExp(`^[0-9]{${length}}$`));
  }
});

test('sem categoria marcada não gera senha', () => {
  assert.equal(generate(12, []), '');
});

test('caracteres obrigatórios não ficam presos no começo', () => {
  const firsts = new Set();
  for (let i = 0; i < 500; i++) {
    const first = generate(8, ALL)[0];
    firsts.add(ALL.find((name) => CHARSETS[name].includes(first)));
  }
  assert.equal(firsts.size, ALL.length);
});

test('randomInt descarta a sobra em vez de aplicar módulo', (t) => {
  const values = [0xffffffff, 7]; // o primeiro cai na sobra de max = 10
  t.mock.method(globalThis.crypto, 'getRandomValues', (buffer) => {
    buffer[0] = values.shift();
    return buffer;
  });
  assert.equal(randomInt(10), 7);
  assert.equal(values.length, 0);
});
