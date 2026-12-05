/* Registration page: validates the form, prevents duplicate emails, creates the account. */
(function () {
  'use strict';

  var S = window.MercerStore;
  var $ = function (id) { return document.getElementById(id); };
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PHONE_RE = /^\+?[\d\s().-]+$/;
  var DEFAULT_ALERT = 'Please fix the highlighted fields below.';

  var form = $('register-form');
  var fields = {
    name: $('reg-name'),
    email: $('reg-email'),
    phone: $('reg-phone'),
    password: $('reg-password'),
    confirm: $('reg-confirm'),
    terms: $('reg-terms')
  };
  var alertBox = $('reg-alert');
  var alertText = $('reg-alert-text');
  var submitBtn = $('reg-submit');
  var btnText = $('reg-btn-text');
  var spinner = $('reg-spinner');

  // Remember each error's default message so it can be restored later.
  document.querySelectorAll('[id$="-error"]').forEach(function (el) {
    el.dataset.default = el.textContent;
  });

  window.toggleField = function (inputId, iconId) {
    var input = $(inputId);
    var icon = $(iconId);
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    icon.textContent = show ? 'visibility_off' : 'visibility';
  };

  function setError(input, errId, invalid, message) {
    var err = $(errId);
    err.textContent = invalid && message ? message : err.dataset.default;
    err.classList.toggle('hidden', !invalid);
    if (input) {
      input.classList.toggle('border-light-error', invalid);
      input.classList.toggle('border-light-outline-variant', !invalid);
      if (invalid) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }

  function validate() {
    var name = fields.name.value.trim();
    var email = fields.email.value.trim();
    var phone = fields.phone.value.trim();
    var pass = fields.password.value;
    var confirm = fields.confirm.value;

    var checks = [
      [fields.name, 'reg-name-error', name.length < 2],
      [fields.email, 'reg-email-error', !EMAIL_RE.test(email)],
      [fields.phone, 'reg-phone-error', !(PHONE_RE.test(phone) && phone.replace(/\D/g, '').length >= 7)],
      [fields.password, 'reg-password-error', pass.length < 8],
      [fields.confirm, 'reg-confirm-error', confirm !== pass || pass.length < 8],
      [null, 'reg-terms-error', !fields.terms.checked]
    ];

    var ok = true;
    checks.forEach(function (c) {
      setError(c[0], c[1], c[2]);
      if (c[2]) ok = false;
    });

    if (ok && S.findUser(email)) {
      setError(fields.email, 'reg-email-error', true, 'An account with this email already exists.');
      ok = false;
    }
    return ok;
  }

  function showAlert(message) {
    alertText.textContent = message;
    alertBox.classList.remove('hidden');
  }
  function resetButton() {
    submitBtn.disabled = false;
    btnText.textContent = 'Create Account';
    spinner.classList.add('hidden');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    alertBox.classList.add('hidden');

    if (!validate()) {
      showAlert(DEFAULT_ALERT);
      return;
    }

    submitBtn.disabled = true;
    btnText.textContent = 'Creating account...';
    spinner.classList.remove('hidden');

    var result = S.createUser({
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      password: fields.password.value
    });

    if (!result.ok) {
      resetButton();
      showAlert(result.error);
      return;
    }

    if (!S.setSession(result.user, true)) {
      resetButton();
      showAlert('Your account was created, but we could not sign you in. Please enable browser storage and sign in.');
      return;
    }

    window.setTimeout(function () { window.location.href = 'home.html'; }, 600);
  });

  S.renderNav();
})();
