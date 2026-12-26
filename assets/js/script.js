document.addEventListener('DOMContentLoaded', () => {
  const { generate, getTips } = window.PasswordTools;
  const HISTORY_LIMIT = 5;

  const passwordOutput = document.getElementById('password-output');
  const copyBtn = document.getElementById('copy-btn');
  const copyFeedback = document.getElementById('copy-feedback');
  const passwordLength = document.getElementById('password-length');
  const lengthValue = document.getElementById('length-value');
  const strengthBar = document.getElementById('strength-bar');
  const strengthText = document.getElementById('strength-text');
  const generateBtn = document.getElementById('generate-btn');
  const passwordHistory = document.getElementById('password-history');
  const securityTips = document.getElementById('security-tips');
  const userPasswordInput = document.getElementById('user-password');
  const checkUserPasswordBtn = document.getElementById('check-user-password');
  const userPasswordFeedback = document.getElementById('user-password-feedback');
  const categoryCheckboxes = ['uppercase', 'lowercase', 'numbers', 'symbols'].map(
    (id) => document.getElementById(id)
  );

  let currentPassword = '';
  // Só em memória: o histórico some ao fechar ou recarregar a página.
  let history = [];

  function refreshPassword() {
    const categories = categoryCheckboxes.filter((box) => box.checked).map((box) => box.id);
    currentPassword = generate(Number(passwordLength.value), categories);
    passwordOutput.textContent =
      currentPassword || 'Selecione pelo menos um tipo de caractere!';
    copyFeedback.textContent = '';
    updatePasswordStrength(currentPassword);
  }

  function updatePasswordStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const tips = getTips(password);
    renderList(securityTips, tips.length ? tips : ['Sua senha está excelente!']);

    strengthBar.style.width = Math.min(score * 16, 100) + '%';
    strengthBar.classList.remove('weak', 'medium', 'strong');

    if (score <= 2) {
      strengthBar.classList.add('weak');
      strengthText.textContent = 'Fraca';
      strengthText.style.color = '#dc3545';
    } else if (score <= 4) {
      strengthBar.classList.add('medium');
      strengthText.textContent = 'Média';
      strengthText.style.color = '#ffc107';
    } else {
      strengthBar.classList.add('strong');
      strengthText.textContent = 'Forte';
      strengthText.style.color = '#28a745';
    }
  }

  function renderList(list, texts) {
    list.replaceChildren(
      ...texts.map((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      })
    );
  }

  function addToHistory(password) {
    if (!password || history[0] === password) return;
    history = [password, ...history].slice(0, HISTORY_LIMIT);
    renderHistory();
  }

  function renderHistory() {
    passwordHistory.replaceChildren(
      ...history.map((password) => {
        const li = document.createElement('li');
        li.className = 'history-item';

        const text = document.createElement('span');
        text.textContent = password; // nunca innerHTML: a senha pode conter < e >

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'copy-history-btn';
        button.textContent = 'Copiar';
        button.addEventListener('click', () => copyPassword(password, text));

        li.append(text, button);
        return li;
      })
    );
  }

  // Sem permissão (ou fora de HTTPS), seleciona o texto para copiar à mão.
  async function copyPassword(password, element) {
    try {
      await navigator.clipboard.writeText(password);
      copyFeedback.textContent = 'Senha copiada!';
    } catch {
      window.getSelection().selectAllChildren(element);
      copyFeedback.textContent =
        'Não foi possível copiar automaticamente. A senha está selecionada: use Ctrl+C.';
    }
  }

  passwordLength.addEventListener('input', () => {
    lengthValue.textContent = passwordLength.value;
    refreshPassword(); // só pré-visualiza; não entra no histórico
  });

  generateBtn.addEventListener('click', () => {
    refreshPassword();
    addToHistory(currentPassword);
  });

  copyBtn.addEventListener('click', () => {
    if (!currentPassword) return;
    addToHistory(currentPassword);
    copyPassword(currentPassword, passwordOutput);
  });

  checkUserPasswordBtn.addEventListener('click', () => {
    const tips = getTips(userPasswordInput.value);
    userPasswordFeedback.style.color = tips.length ? '#dc3545' : '#28a745';
    userPasswordFeedback.replaceChildren(
      ...(tips.length ? tips : ['Senha forte! Você pode usá-la.']).map((text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div;
      })
    );
  });

  refreshPassword();
});
