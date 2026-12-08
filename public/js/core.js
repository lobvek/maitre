// Utilidades compartidas por todas las pantallas de Maitre.

// La transición entre páginas (@view-transition) se descarta sola cuando la navegación
// es demasiado rápida o se interrumpe, y deja una promesa rechazada que ensucia la consola.
// La recogemos aquí: la animación es un extra, nunca un error.
for (const ev of ['pagereveal', 'pageswap']) {
  addEventListener(ev, (e) => {
    e.viewTransition?.finished?.catch(() => {});
    e.viewTransition?.ready?.catch(() => {});
  });
}

export async function api(path, { method = 'GET', body, raw, headers = {} } = {}) {
  const opts = { method, headers: { ...headers }, credentials: 'same-origin' };
  if (body !== undefined) {
    if (raw) { opts.body = body; }
    else { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  }
  const res = await fetch(path, opts);
  const type = res.headers.get('content-type') || '';
  const data = type.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const err = new Error(data?.message || data?.error || `Error ${res.status}`);
    err.status = res.status; err.data = data;
    throw err;
  }
  return data;
}

export const money = (cents, currency = 'EUR') =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency }).format((Number(cents) || 0) / 100);

export const num = (n) => new Intl.NumberFormat('es-ES').format(Number(n) || 0);

export function timeAgo(iso) {
  if (!iso) return '';
  const then = new Date(iso.replace(' ', 'T') + (iso.includes('Z') ? '' : 'Z'));
  const secs = Math.max(0, Math.round((Date.now() - then.getTime()) / 1000));
  if (secs < 60) return `${secs}s`;
  if (secs < 3600) return `${Math.floor(secs / 60)} min`;
  if (secs < 86400) return `${Math.floor(secs / 3600)} h`;
  return `${Math.floor(secs / 86400)} d`;
}

export function fmtDate(iso, opts = { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) {
  if (!iso) return '—';
  return new Date(iso.replace(' ', 'T')).toLocaleString('es-ES', opts);
}

/** Icono del juego propio de Maitre. Nunca un emoji en la interfaz. */
export const icon = (name, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="/assets/icons.svg?v=2#i-${name}"/></svg>`;

/**
 * Pantalla de carga: la cafetera llenando la barra. Aparece con un retardo de
 * 350 ms (en el CSS) para que las esperas cortas no parpadeen.
 */
export function loader(msg = 'Poniendo la cafetera…') {
  return `<div class="loader">
    <svg viewBox="0 0 168 142" role="img" aria-label="Cargando">
      <g class="moka-steam" stroke="var(--ink-3)" stroke-width="2.4" stroke-linecap="round" fill="none">
        <path d="M30 16c2.5-3 2.5-6 0-9"/><path d="M40 12c2.5-3 2.5-6 0-9"/>
      </g>
      <g class="moka-pot" fill="none" stroke="var(--g-900)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path d="M30 32c-12 4-17 8-17 14s5 10 17 15"/>
        <path d="M70 26l12 6-12 6z" fill="var(--g-900)"/>
        <path d="M35 92h30l5-32H30z" fill="#CFCAC0"/>
        <path d="M30 56h42" stroke-width="4"/>
        <path d="M36 22h28l6 34H30z" fill="#EFEDE6"/>
        <path d="M41 22l1-7h16l1 7z" fill="var(--g-900)"/>
        <circle cx="50" cy="11" r="4.5" fill="var(--g-900)"/>
      </g>
      <path class="moka-stream" d="M91 52c-2 9 2 15 0 22v34" stroke="var(--coffee)" stroke-width="5" stroke-linecap="round" fill="none"/>
      <rect x="36" y="112" width="112" height="15" rx="7.5" fill="var(--surface)" stroke="var(--line)" stroke-width="1.8"/>
      <clipPath id="moka-clip"><rect x="36" y="112" width="112" height="15" rx="7.5"/></clipPath>
      <rect class="moka-fill" x="36" y="112" height="15" width="0" fill="var(--coffee)" clip-path="url(#moka-clip)"/>
    </svg>
    <div class="msg">${esc(msg)}</div>
  </div>`;
}

/** Escapa texto para interpolarlo en HTML. */
// El pase de prototipado se engancha solo donde haga falta: ?tour en cualquier
// pantalla del software lo arranca, y se mantiene al saltar de una a otra.
try {
  const hayTour = new URLSearchParams(location.search).has('tour') || sessionStorage.getItem('maitre_tour');
  if (hayTour && /^\/(m|sala|panel)/.test(location.pathname)) import('/js/tour.js');
} catch { /* sin sessionStorage: sin recorrido, y ya está */ }

// --- Soporte -----------------------------------------------------------------
// El soporte de Maitre va por WhatsApp, no por formulario: un bar en hora punta no
// rellena un ticket, manda un audio. El enlace lleva el contexto ya escrito para que
// no tengan que explicar quiénes son.
export const SOPORTE_TEL = '34618218289';

export function soporteUrl(contexto = '') {
  const texto = `Hola, soy de ${contexto || 'un local con Maitre'}. Necesito ayuda con:`;
  return `https://wa.me/${SOPORTE_TEL}?text=${encodeURIComponent(texto)}`;
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

export function toast(message, kind = '') {
  let box = document.getElementById('toasts');
  if (!box) { box = el('div', { id: 'toasts' }); document.body.append(box); }
  const t = el('div', { class: `toast ${kind}` }, message);
  box.append(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 320); }, 3200);
}

/** Modal reutilizable. Devuelve una promesa que resuelve con el resultado de onSave o null. */
export function modal({ title, body, save = 'Guardar', cancel = 'Cancelar', onSave, wide = false }) {
  return new Promise((resolve) => {
    const content = typeof body === 'string' ? el('div', { html: body }) : body;
    const close = (value) => { bg.remove(); document.removeEventListener('keydown', onKey); resolve(value); };
    const onKey = (e) => { if (e.key === 'Escape') close(null); };
    const saveBtn = el('button', { class: 'btn primary', onclick: async () => {
      if (!onSave) return close(true);
      saveBtn.disabled = true;
      try { close(await onSave(content)); }
      catch (err) { toast(err.message, 'err'); saveBtn.disabled = false; }
    } }, save);
    const box = el('div', { class: 'modal', style: wide ? 'width:min(880px,100%)' : '' },
      el('header', {}, el('h3', { style: 'margin:0' }, title),
        // El icono va como HTML: pasado como texto, se pintaba la etiqueta <svg> en pantalla.
        el('button', { class: 'btn ghost sm icon', onclick: () => close(null), 'aria-label': 'Cerrar', html: icon('x') })),
      el('div', { class: 'body' }, content),
      // Un botón con texto vacío es un botón que no dice nada: si no hay texto, no hay botón.
      (cancel || save) ? el('footer', {},
        cancel ? el('button', { class: 'btn', onclick: () => close(null) }, cancel) : null,
        save ? saveBtn : null) : null);
    const bg = el('div', { class: 'modal-bg', onclick: (e) => { if (e.target === bg) close(null); } }, box);
    document.body.append(bg);
    document.addEventListener('keydown', onKey);
    setTimeout(() => box.querySelector('input, textarea, select')?.focus(), 60);
  });
}

export function confirmDialog(title, text, save = 'Sí, continuar') {
  return modal({ title, body: el('p', {}, text), save, onSave: () => true });
}

/**
 * Conexión SSE con reintento. Si falla varias veces seguidas comprueba si es que
 * la sesión ha caducado (una tablet que lleva toda la noche abierta) y, en ese
 * caso, manda a la pantalla de entrar en vez de reintentar para siempre.
 */
/**
 * Conexión en directo (SSE), pensada para un móvil que se duerme en el bolsillo.
 *
 * El caso que nos mordió: la app instalada en un iPhone se congela al pasar a segundo
 * plano. Al volver, la conexión estaba muerta pero el navegador no siempre avisa con un
 * error, así que la pantalla se quedaba tan tranquila sin recibir nada. Por eso:
 *  - el servidor manda un latido cada 20 s y aquí se vigila que llegue;
 *  - al volver a primer plano, o al recuperar la red, se comprueba y se reconecta;
 *  - después de un corte se avisa con `onResync` para que la pantalla vuelva a pedir
 *    los datos: lo que pasó mientras dormía no lo cuenta nadie.
 */
export function stream(url, handlers = {}) {
  let source, closed = false, fallos = 0, ultimo = Date.now(), vigilante;
  const VIVO = 50000;   // si en 50 s no llega ni un latido, la conexión está muerta

  const reconectar = (porque) => {
    if (closed) return;
    try { source?.close(); } catch { /* ya estaba */ }
    connect(porque);
  };

  const connect = (resync = false) => {
    source = new EventSource(url);
    ultimo = Date.now();
    source.onopen = () => {
      fallos = 0; ultimo = Date.now();
      handlers.onopen?.();
      // Volvemos de un corte: la pantalla tiene que repescar lo que se perdió.
      if (resync) handlers.onResync?.();
    };
    source.addEventListener('ping', () => { ultimo = Date.now(); });
    for (const [event, fn] of Object.entries(handlers)) {
      if (['onopen', 'onDead', 'onResync', 'onLost'].includes(event)) continue;
      source.addEventListener(event, (e) => {
        ultimo = Date.now();
        try { fn(JSON.parse(e.data)); } catch { fn(e.data); }
      });
    }
    source.onerror = async () => {
      if (closed) return;
      source.close();
      fallos++;
      handlers.onLost?.();   // que la pantalla lo diga: «en directo» no puede mentir
      if (fallos >= 3) {
        try {
          const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
          if (res.status === 401) { closed = true; return void (handlers.onDead?.() ?? (location.href = '/entrar?next=' + location.pathname)); }
        } catch { /* sin red: seguimos intentando */ }
      }
      // Se espera cada vez un poco más, hasta 30 s, para no machacar el servidor.
      // Al volver se pide `resync`: entre el corte y la reconexión han podido entrar
      // pedidos que nadie nos va a contar, porque el evento ya pasó.
      setTimeout(() => connect(true), Math.min(2000 * fallos, 30000));
    };
  };
  connect();

  // Vigilante: si deja de latir, se reconecta aunque el navegador no haya dado error.
  // Corre también con la pantalla apagada o la app en segundo plano: la tablet de la
  // barra tiene que sonar aunque nadie la esté mirando. El navegador frena estos
  // temporizadores en segundo plano, así que tarda más, pero vuelve solo.
  vigilante = setInterval(() => {
    if (closed) return;
    if (Date.now() - ultimo > VIVO) reconectar(true);
  }, 15000);

  // Al volver a primer plano no se espera al vigilante: se comprueba al momento.
  const alVolver = () => {
    if (closed || document.visibilityState !== 'visible') return;
    if (source?.readyState === EventSource.CLOSED || Date.now() - ultimo > VIVO) reconectar(true);
  };
  document.addEventListener('visibilitychange', alVolver);
  addEventListener('focus', alVolver);
  addEventListener('online', () => reconectar(true));
  addEventListener('pageshow', (e) => { if (e.persisted) reconectar(true); });

  return {
    close: () => {
      closed = true;
      clearInterval(vigilante);
      document.removeEventListener('visibilitychange', alVolver);
      removeEventListener('focus', alVolver);
      source?.close();
    },
  };
}

/** Gráfico de líneas/barras en SVG, sin librerías. */
export const SERIES = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)'];

/**
 * Gráfico en SVG, sin librerías. Cuando hay que comparar barras entre sí se usan
 * colores distintos en tono y en claridad, para que se diferencien de un vistazo
 * (y también impresos en blanco y negro).
 */
export function chart(series, { width = 640, height = 180, kind = 'line', color = 'var(--c1)', format = (v) => v, multicolor = false } = {}) {
  const pad = { l: 44, r: 12, t: 12, b: 24 };
  const w = width - pad.l - pad.r, h = height - pad.t - pad.b;
  const max = Math.max(1, ...series.map((s) => s.value));
  const n = series.length || 1;
  const x = (i) => pad.l + (n === 1 ? w / 2 : (i * w) / (n - 1));
  const y = (v) => pad.t + h - (v / max) * h;
  const ticks = [0, max / 2, max].map((v) => `
    <line x1="${pad.l}" x2="${width - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line-2)"/>
    <text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="var(--ink-3)">${format(v)}</text>`).join('');

  let marks = '';
  if (kind === 'bar') {
    const bw = Math.min(56, Math.max(2, (w / n) * 0.62));
    marks = series.map((s, i) => {
      const bx = pad.l + (w / n) * i + (w / n - bw) / 2;
      const fill = multicolor ? SERIES[i % SERIES.length] : color;
      return `<rect x="${bx}" y="${y(s.value)}" width="${bw}" height="${Math.max(1, pad.t + h - y(s.value))}" rx="4" fill="${fill}">
        <animate attributeName="height" from="0" to="${Math.max(1, pad.t + h - y(s.value))}" dur=".5s" fill="freeze" begin="${i * 0.03}s"/>
        <animate attributeName="y" from="${pad.t + h}" to="${y(s.value)}" dur=".5s" fill="freeze" begin="${i * 0.03}s"/>
        <title>${s.label}: ${format(s.value)}</title></rect>`;
    }).join('');
  } else {
    const path = series.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(s.value).toFixed(1)}`).join(' ');
    color = color === 'var(--brand)' ? 'var(--c1)' : color;
    const area = `${path} L${x(n - 1)},${pad.t + h} L${pad.l},${pad.t + h} Z`;
    marks = `<path d="${area}" fill="${color}" opacity=".10"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      series.map((s, i) => `<circle cx="${x(i)}" cy="${y(s.value)}" r="2.5" fill="${color}"><title>${s.label}: ${format(s.value)}</title></circle>`).join('');
  }
  const labels = series.map((s, i) => (n <= 12 || i % Math.ceil(n / 8) === 0)
    ? `<text x="${x(i)}" y="${height - 6}" text-anchor="middle" font-size="10" fill="var(--ink-3)">${s.short ?? s.label}</text>` : '').join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img">${ticks}${marks}${labels}</svg>`;
}

export const debounce = (fn, ms = 300) => {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
};

export const FSE_TEXT = 'Actuación cofinanciada por el Fondo Social Europeo Plus (FSE+) y la Generalitat de Catalunya en el marco del programa de fomento del autoempleo juvenil.';

/**
 * Atajos de periodo (Hoy · 7 días · 30 días · Este mes) encima de los campos de fecha.
 * En el móvil nadie quiere teclear dos fechas para ver «esta semana».
 * Pinta los botones en `hueco`, rellena #from y #to y llama a `alCambiar`.
 */
export function atajosPeriodo(hueco, alCambiar, inicial = 30) {
  const iso = (d) => d.toISOString().slice(0, 10);
  const hoy = new Date();
  const OPC = [
    ['Hoy', 1], ['7 días', 7], ['30 días', 30],
    ['Este mes', 'mes'], ['90 días', 90],
  ];
  hueco.innerHTML = OPC.map(([t, v]) => `<button type="button" data-p="${v}" class="${v === inicial ? 'on' : ''}">${t}</button>`).join('');
  hueco.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => {
    const v = b.dataset.p;
    const desde = v === 'mes' ? new Date(hoy.getFullYear(), hoy.getMonth(), 1) : new Date(Date.now() - (Number(v) - 1) * 86400000);
    document.getElementById('from').value = iso(desde);
    document.getElementById('to').value = iso(hoy);
    hueco.querySelectorAll('[data-p]').forEach((x) => x.classList.toggle('on', x === b));
    alCambiar();
  });
  // Si se tocan las fechas a mano, ningún atajo queda encendido.
  for (const id of ['from', 'to']) {
    document.getElementById(id)?.addEventListener('change', () => hueco.querySelectorAll('[data-p]').forEach((x) => x.classList.remove('on')));
  }
}

/**
 * Reduce una foto antes de subirla. Una foto de móvil pesa 3-5 MB y 4000 px; en la carta se
 * ve a 400 px como mucho. Se deja en 1200 px (nítida en pantallas retina) y en WebP o JPEG,
 * que suele quedar en 100-200 KB: la carta del cliente carga diez veces más rápido.
 * Si algo falla, o el resultado no es más pequeño, se sube la original.
 */
export async function reducirFoto(file, max = 1200) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob = (t, q) => new Promise((ok) => c.toBlob(ok, t, q));
    let out = await blob('image/webp', 0.82);
    // Safari antiguo no sabe hacer WebP y devuelve PNG: entonces JPEG.
    if (!out || out.type !== 'image/webp') out = await blob('image/jpeg', 0.84);
    return out && out.size < file.size ? out : file;
  } catch { return file; }
}
