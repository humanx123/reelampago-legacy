import { PLANS, PACKS, FOUNDER, price, monthlyOfYear, buy } from './plans.js';
import { RECIPES, build } from './recipes.js';
import { load, save, foundersSold, sellFounder } from './account.js';
import { player } from './demo.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ── live reel in the hero ──
const demo = player($('#demo'), { scale: 0.5 });
const example = (k) => Object.fromEntries(RECIPES[k].fields.map(([id, , ph]) => [id, ph]));
function showRecipe(k) {
  const p = build(k, example(k));
  demo.show(p, { theme: p.theme, look: 'limpio' });
  document.querySelectorAll('.recetas [role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.r === k)));
  $('#demo-cap').textContent = `${RECIPES[k].name}: hecho en vivo por el motor, aquí en tu navegador.`;
}
document.querySelector('.recetas').addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) showRecipe(b.dataset.r); });
showRecipe('producto');
// Don't keep painting while the hero is off screen.
new IntersectionObserver(([e]) => (e.isIntersecting ? demo.play() : demo.pause())).observe($('#demo'));

// ── plans ──
let periodo = 'mensual';
function renderPlans() {
  $('#planes').innerHTML = Object.entries(PLANS).map(([id, p]) => {
    const anual = periodo === 'anual' && p.yearly;
    const cuanto = p.mxn ? `${price(anual ? monthlyOfYear(p) : p.mxn)}<small> /mes</small>` : `$0`;
    const detalle = !p.mxn ? 'Siempre gratis' : anual ? `${price(p.yearly)} al año` : `o ${price(monthlyOfYear(p))}/mes pagando el año`;
    const accion = p.mxn
      ? `<button class="boton${p.best ? '' : ' secundario'}" data-buy='${JSON.stringify({ plan: id })}'>Elegir ${esc(p.name)}</button>`
      : `<a class="boton secundario" href="./app/">Empezar gratis</a>`;
    return `<article class="plan${p.best ? ' destacado' : ''}">
      ${p.best ? '<span class="listón">El que más conviene</span>' : ''}
      <h3>${esc(p.name)}</h3>
      <p class="cuanto">${cuanto}</p>
      <p class="detalle">${detalle}</p>
      <div><p>${esc(p.pitch)}</p><ul style="margin-top:.8rem">${p.perks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${accion}
    </article>`;
  }).join('');
}
document.querySelectorAll('input[name=periodo]').forEach((r) => r.addEventListener('change', () => { periodo = r.value; renderPlans(); }));
renderPlans();

$('#boletos').innerHTML = PACKS.map((k) => `<button class="boleto" data-buy='${JSON.stringify({ pack: k.id })}'>
  <span class="talon"><b>${k.reels}</b><span>reels</span></span>
  <span class="que"><strong>Paquete de ${k.reels} reels</strong><small>${k.note ? `${esc(k.note)}, ` : ''}${price(Math.round((k.mxn / k.reels) * 10) / 10)} por reel</small></span>
  <span class="mxn">${price(k.mxn)}</span>
</button>`).join('');

function renderFounder() {
  const left = Math.max(0, FOUNDER.limit - foundersSold());
  $('#fundador-mxn').textContent = price(FOUNDER.mxn);
  $('#fundador-quedan').textContent = left ? `Quedan ${left} de ${FOUNDER.limit} licencias.` : 'Se agotaron las licencias de fundador.';
  $('[data-buy*=founder]').disabled = !left;
}
renderFounder();

// ── simulated checkout ──
const caja = $('#caja');
let item = null;
function describe(it) {
  if (it.plan) {
    const p = PLANS[it.plan], anual = it.billing === 'anual';
    return { que: `Plan ${p.name}: ${p.perks.slice(0, 2).join(', ').toLowerCase()}.`, mxn: anual ? p.yearly : p.mxn, periodo: anual ? 'Total por un año' : 'Total al mes' };
  }
  if (it.pack) { const k = PACKS.find((x) => x.id === it.pack); return { que: `Paquete de ${k.reels} reels. No caduca.`, mxn: k.mxn, periodo: 'Pago único' }; }
  return { que: `Licencia ${FOUNDER.name}: el plan Creador de por vida.`, mxn: FOUNDER.mxn, periodo: 'Pago único' };
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-buy]');
  if (!b) return;
  item = JSON.parse(b.dataset.buy);
  if (item.plan) item.billing = periodo;
  const d = describe(item);
  $('#caja-que').textContent = d.que;
  $('#caja-mxn').textContent = `${price(d.mxn)} MXN`;
  $('#caja-periodo').textContent = d.periodo;
  caja.showModal();
});
caja.addEventListener('close', () => {
  if (caja.returnValue !== 'pagar' || !item) return;
  save(buy(load(), item));
  if (item.founder) { sellFounder(); renderFounder(); }
  const n = Object.assign(document.createElement('p'), { className: 'listo', role: 'status', textContent: 'Compra simulada activada. Abriendo la app…' });
  document.body.append(n);
  setTimeout(() => { location.href = './app/'; }, 1300);
});
