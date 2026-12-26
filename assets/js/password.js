// Lógica pura do gerador: sem DOM, para poder ser testada no Node.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PasswordTools = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const CHARSETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-=',
  };

  // Inteiro uniforme em [0, max). Descarta valores da sobra (rejection
  // sampling), porque só aplicar % favoreceria os primeiros caracteres.
  function randomInt(max) {
    const range = 0x100000000;
    const limit = range - (range % max);
    const buffer = new Uint32Array(1);
    do {
      crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return buffer[0] % max;
  }

  const pick = (chars) => chars[randomInt(chars.length)];

  // Retorna '' se nenhuma categoria for escolhida.
  function generate(length, categories) {
    const sets = categories.map((name) => CHARSETS[name]);
    if (sets.length === 0) return '';

    // Um caractere de cada categoria marcada; o restante vem do conjunto todo.
    const result = sets.map(pick);
    const all = sets.join('');
    while (result.length < length) result.push(pick(all));

    // Fisher-Yates, para os obrigatórios não ficarem sempre no começo.
    for (let i = result.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result.join('');
  }

  function getTips(password) {
    const tips = [];
    if (password.length < 12) tips.push('Aumente o comprimento para mais segurança.');
    if (!/[A-Z]/.test(password)) tips.push('Adicione letras maiúsculas.');
    if (!/[a-z]/.test(password)) tips.push('Adicione letras minúsculas.');
    if (!/[0-9]/.test(password)) tips.push('Inclua números.');
    if (!/[^A-Za-z0-9]/.test(password)) tips.push('Inclua símbolos especiais.');
    return tips;
  }

  return { CHARSETS, randomInt, generate, getTips };
});
