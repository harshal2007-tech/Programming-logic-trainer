document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const loginBtn = document.getElementById('loginBtn');
  const btnText = loginBtn.querySelector('.btn-text');
  const btnLoader = loginBtn.querySelector('.btn-loader');
  const errorMessage = document.getElementById('errorMessage');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    
    if (!username || !password) {
      showError('Please enter both username and password');
      return;
    }
    
    setLoading(true);
    hideError();
    
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await response.json();
      
      if (data.success) {
        sessionStorage.setItem('sessionId', data.sessionId);
        sessionStorage.setItem('username', username);
        window.location.href = '/dashboard';
      } else {
        showError(data.message || 'Invalid username or password');
      }
    } catch (err) {
      showError('Connection error. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  });
  
  function setLoading(loading) {
    loginBtn.disabled = loading;
    btnText.textContent = loading ? 'Logging in...' : 'Login';
    btnLoader.classList.toggle('hidden', !loading);
  }
  
  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
  }
  
  function hideError() {
    errorMessage.classList.add('hidden');
  }
  
  usernameInput.addEventListener('input', hideError);
  passwordInput.addEventListener('input', hideError);
});