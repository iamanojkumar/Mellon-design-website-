// Subscribe block at the bottom of the control panel. Posts the email to the
// site's /api/subscribe (same pipeline as the site's SubscribeForm component:
// honeypot, Cloudflare Turnstile, validation, stored in Supabase, nothing
// sent). The host page passes ?locale= and ?sitekey= in the iframe URL.
(() => {
  const form = document.getElementById('subscribe-form');
  if (!form) return;

  const params = new URLSearchParams(location.search);
  const locale = /^[a-z]{2}-[A-Z]{2}$/.test(params.get('locale') || '') ? params.get('locale') : 'en-US';
  const sitekey = params.get('sitekey') || '';
  const slug = location.pathname.split('/').filter(Boolean)[1] || '';
  const email = document.getElementById('subscribe-email');
  const submit = document.getElementById('subscribe-submit');
  const status = document.getElementById('subscribe-status');
  const privacy = document.getElementById('subscribe-privacy');
  privacy.href = `/${locale}/privacy`;

  const text = {
    sending: 'Subscribing…',
    submit: 'Subscribe',
    success: "You're on the list. We'll email you when a new app is ready.",
    invalid: 'Enter a valid email address.',
    error: "That didn't go through. Please try again.",
  };

  let token = null;
  let checkFailed = false;
  let widgetId = null;
  let sending = false;

  const render = () => {
    submit.disabled = sending || (!token && !checkFailed);
    submit.textContent = sending ? text.sending : text.submit;
  };

  function loadTurnstile() {
    if (!sitekey) return Promise.reject(new Error('no sitekey'));
    if (window.turnstile) return Promise.resolve(window.turnstile);
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile missing')));
      script.onerror = () => reject(new Error('turnstile failed to load'));
      document.head.appendChild(script);
    });
  }

  loadTurnstile()
    .then((api) => {
      widgetId = api.render('#subscribe-turnstile', {
        sitekey,
        action: 'subscribe',
        appearance: 'interaction-only',
        theme: 'auto',
        callback: (value) => { token = value; checkFailed = false; render(); },
        'expired-callback': () => { token = null; render(); },
        'timeout-callback': () => { token = null; render(); },
        'error-callback': () => { checkFailed = true; render(); },
      });
    })
    // The check can't run: let the visitor submit; the server will reject it
    // with the generic error rather than leave a dead button.
    .catch(() => { checkFailed = true; render(); });

  render();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    status.textContent = '';
    status.classList.remove('is-error');
    if (!email.checkValidity() || !email.value.trim()) {
      status.textContent = text.invalid;
      status.classList.add('is-error');
      email.setAttribute('aria-invalid', 'true');
      email.focus();
      return;
    }
    email.removeAttribute('aria-invalid');
    sending = true;
    render();

    let result = { status: 'error', error: 'delivery_failed' };
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.value,
          website: form.elements.website.value,
          token,
          locale,
          source: slug ? `app:${slug}` : 'app',
        }),
      });
      result = await response.json();
    } catch {
      // Network failure: show the generic error below.
    }

    sending = false;
    if (result.status === 'success') {
      const done = document.createElement('p');
      done.className = 'subscribe-success';
      done.setAttribute('role', 'status');
      done.textContent = text.success;
      form.replaceWith(done);
      return;
    }

    // Tokens are single use: get a fresh one for the next attempt.
    token = null;
    if (widgetId !== null && window.turnstile) window.turnstile.reset(widgetId);
    status.textContent = result.error === 'invalid_email' ? text.invalid : text.error;
    status.classList.add('is-error');
    if (result.error === 'invalid_email') {
      email.setAttribute('aria-invalid', 'true');
      email.focus();
    }
    render();
  });
})();
