/**
 * SmartCRM - Login Authorization (login.js)
 */

document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, redirect to app
  if (localStorage.getItem('smartcrm_auth') === 'true') {
    window.location.href = 'index.html';
    return;
  }

  const loginForm = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const loginBtn = document.querySelector('.login-btn');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!emailInput.value || !passwordInput.value) {
      alert("Please enter both email and password.");
      return;
    }

    // UX: Button loading state
    const originalText = loginBtn.textContent;
    loginBtn.textContent = 'Authenticating...';
    loginBtn.style.opacity = '0.8';
    loginBtn.disabled = true;

    // Simulate network request
    setTimeout(() => {
      // In a real app, verify against backend. Here we grant access to any standard credentials.
      localStorage.setItem('smartcrm_auth', 'true');
      
      // Store dummy user profile
      localStorage.setItem('smartcrm_user', JSON.stringify({
        name: 'CRM Manager',
        email: emailInput.value,
        role: 'Administrator'
      }));

      // Redirect to main app
      window.location.href = 'index.html';
    }, 800);
  });
});
