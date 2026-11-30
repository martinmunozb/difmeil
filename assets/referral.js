const OFFER_URL = 'https://ldmojxjlwyagqegyfeph.supabase.co/functions/v1/referral-offer';
const codeParam = new URLSearchParams(location.search).get('c');

function showOffer({ percent, monthly, lifetime }) {
  const box = document.getElementById('referral-offer');
  const text = box.dataset;
  const plans = [];
  if (monthly) {
    if (monthly.duration === 'once' || monthly.months === 1) plans.push(text.monthlyOnce);
    else if (monthly.duration === 'forever') plans.push(text.monthlyForever);
    else plans.push(text.monthlyMonths.replace('{n}', monthly.months));
  }
  if (lifetime) plans.push(text.lifetime);

  const number = new Intl.NumberFormat(document.documentElement.lang).format(percent);
  document.getElementById('offer-title').textContent = text.title.replace('{percent}', number);
  document.getElementById('offer-terms').textContent = text.terms.replace('{plans}', plans.join(text.join));
  box.hidden = false;
}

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

  // El descuento sale de Stripe en cada visita (lo que se promete aquí es lo
  // que aplicará el checkout). Sin cupón, o si la consulta falla, la página
  // se queda en la invitación normal.
  fetch(`${OFFER_URL}?c=${encodeURIComponent(code)}`)
    .then((response) => (response.ok ? response.json() : null))
    .then((body) => { if (body?.offer) showOffer(body.offer); })
    .catch(() => {});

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
