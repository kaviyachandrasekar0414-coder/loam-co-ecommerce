function showAlert(message, type = 'error') {
  const slot = document.getElementById('alert-slot');
  slot.innerHTML = `<div class="alert alert-${type}">${escapeHtml(message)}</div>`;
}

function getNextUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('next') || '/index.html';
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = loginForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const { token, user } = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('email').value,
          password: document.getElementById('password').value,
        }),
      });
      setSession(token, user);
      window.location.href = getNextUrl();
    } catch (err) {
      showAlert(err.message);
      btn.disabled = false;
    }
  });
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = registerForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const { token, user } = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('name').value,
          email: document.getElementById('email').value,
          password: document.getElementById('password').value,
        }),
      });
      setSession(token, user);
      window.location.href = getNextUrl();
    } catch (err) {
      showAlert(err.message);
      btn.disabled = false;
    }
  });
}
