/* Login page: validates input and checks it against the stored accounts. */
(function () {
  'use strict';

  var S = window.MercerStore;
  var $ = function (id) { return document.getElementById(id); };

  var form = $('login-form');
  var emailInput = $('login-email');
  var passwordInput = $('login-password');
  var toggleBtn = $('toggle-password');
  var toggleIcon = $('toggle-password-icon');
  var emailError = $('login-email-error');
  var passwordError = $('login-password-error');
  var alertBox = $('login-alert');
  var alertText = $('login-alert-text');
  var submitBtn = $('login-submit');
  var btnText = $('login-btn-text');
  var spinner = $('login-spinner');
  var rememberMe = $('remember-me');
  var nextPage = S.safeNext(new URLSearchParams(window.location.search).get('next'), 'home.html');

  function showAlert(message) {
    alertText.textContent = message;
    alertBox.classList.remove('hidden');
  }
  function hideAlert() { alertBox.classList.add('hidden'); }
  function setBusy(busy) {
    submitBtn.disabled = busy;
    btnText.textContent = busy ? 'Signing in...' : 'Sign In to Mercer';
    spinner.classList.toggle('hidden', !busy);
  }
  function completeLogin(user, remember) {
    if (!S.setSession(user, remember)) {
      setBusy(false);
      showAlert('Could not sign you in. Please enable browser storage and try again.');
      return;
    }
    window.setTimeout(function () { window.location.href = nextPage; }, 500);
  }

  toggleBtn.addEventListener('click', function () {
    var show = passwordInput.type === 'password';
    passwordInput.type = show ? 'text' : 'password';
    toggleIcon.textContent = show ? 'visibility_off' : 'visibility';
    toggleBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  $('forgot-password-btn').addEventListener('click', function () {
    S.showToast('toast', 'toast-text', 'Password reset is not available in this demo.', 3500);
  });

  // Social sign-in is not wired up in this build.
  window.handleSocialLogin = function (provider) {
    S.showToast('toast', 'toast-text', provider + ' sign-in is not available here. Please use email and password.', 3500);
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideAlert();
    emailError.classList.add('hidden');
    passwordError.classList.add('hidden');
    emailInput.removeAttribute('aria-invalid');
    passwordInput.removeAttribute('aria-invalid');

    var email = emailInput.value.trim();
    var password = passwordInput.value;
    var valid = true;

    if (email.length < 3) {
      emailError.classList.remove('hidden');
      emailInput.setAttribute('aria-invalid', 'true');
      valid = false;
    }
    if (password.length < 6) {
      passwordError.classList.remove('hidden');
      passwordInput.setAttribute('aria-invalid', 'true');
      valid = false;
    }
    if (!valid) {
      showAlert('Please check your credentials and try again.');
      return;
    }

    var user = S.verifyUser(email, password);
    if (!user) {
      passwordInput.setAttribute('aria-invalid', 'true');
      showAlert('Invalid email or password. Please try again.');
      return;
    }

    setBusy(true);
    completeLogin(user, rememberMe.checked);
  });

  S.renderNav();
})();
