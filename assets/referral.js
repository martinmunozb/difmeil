const codeParam = new URLSearchParams(location.search).get('c');
const code = codeParam?.trim().toUpperCase().slice(0, 32);

if (code) {
  const controls = document.getElementById('referral-code');
  const button = document.getElementById('copy-code');
  const status = document.getElementById('copy-status');

  document.getElementById('code').textContent = code;
  controls.hidden = false;

  for (const link of document.querySelectorAll('[data-referral-language]')) {
    const target = new URL(link.href);
    target.searchParams.set('c', codeParam);
    link.href = target.href;
  }

  let clearStatus;
  button.addEventListener('click', async () => {
    clearTimeout(clearStatus);
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(code);
      status.textContent = button.dataset.copied;
      clearStatus = setTimeout(() => { status.textContent = ''; }, 2500);
    } catch {
      status.textContent = button.dataset.copyFailed;
    }
  });
}
