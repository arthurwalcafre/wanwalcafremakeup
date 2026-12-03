// Wanessa Walcafre Makeup — interações
const menuToggle = document.getElementById('menu-toggle');
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
let anim = 0;

// Dá um leve destaque ao título da seção quando a rolagem termina
function chegar(alvo) {
  const titulo = alvo.querySelector('h1, h2');
  if (!titulo) return;
  titulo.classList.remove('chegou');
  void titulo.offsetWidth;
  titulo.classList.add('chegou');
  titulo.addEventListener('animationend', () => titulo.classList.remove('chegou'), { once: true });
}

// Rolagem suave até a seção (e fecha o menu do celular)
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const alvo = document.querySelector(link.getAttribute('href'));
    if (menuToggle) menuToggle.checked = false;
    if (!alvo) return;
    e.preventDefault();
    const topo = Math.max(0, alvo.getBoundingClientRect().top + scrollY - document.querySelector('.topo').offsetHeight);
    history.pushState(null, '', link.getAttribute('href'));
    if (reduzir) return scrollTo({ top: topo, behavior: 'instant' });
    const ini = scrollY, dist = topo - ini;
    const dur = Math.min(1200, 500 + Math.abs(dist) * 0.25);
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    let t0;
    const passo = (t) => {
      t0 = t0 ?? t;
      const p = Math.min((t - t0) / dur, 1);
      scrollTo({ top: ini + dist * ease(p), behavior: 'instant' });
      if (p < 1) anim = requestAnimationFrame(passo);
      else chegar(alvo);
    };
    cancelAnimationFrame(anim);
    anim = requestAnimationFrame(passo);
  });
});
['wheel', 'touchstart'].forEach((ev) =>
  addEventListener(ev, () => cancelAnimationFrame(anim), { passive: true })
);

// Skeleton: some quando a foto carrega; se falhar, fica uma caixa suave
document.querySelectorAll('.foto img, .hero-foto img').forEach((img) => {
  const caixa = img.closest('.foto, .hero-foto');
  const ok = () => { img.classList.add('ok'); caixa.classList.remove('skeleton'); };
  const erro = () => caixa.classList.add('sem-foto');
  if (img.complete) (img.naturalWidth ? ok : erro)();
  else { img.addEventListener('load', ok); img.addEventListener('error', erro); }
});

// Aparecer suavemente ao rolar (galeria em sequência)
document.querySelectorAll('.galeria, .servicos').forEach((grupo) =>
  grupo.querySelectorAll('.revelar').forEach((el, i) => el.style.setProperty('--i', i))
);
const itens = document.querySelectorAll('.revelar');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((lista) => lista.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add('visivel'); io.unobserve(x.target); }
  }), { threshold: 0.15 });
  itens.forEach((el) => io.observe(el));
} else {
  itens.forEach((el) => el.classList.add('visivel'));
}

// Foto ampliada ao clicar
const dialogo = document.getElementById('ampliada');
document.querySelectorAll('.foto-abrir').forEach((botao) => {
  botao.addEventListener('click', () => {
    const img = botao.querySelector('img');
    if (!img.classList.contains('ok')) return;
    const grande = dialogo.querySelector('img');
    grande.src = img.currentSrc || img.src;
    grande.alt = img.alt;
    dialogo.querySelector('p').textContent = botao.nextElementSibling.textContent;
    dialogo.showModal();
  });
});
dialogo.addEventListener('click', (e) => {
  if (e.target === dialogo || e.target.closest('.fechar')) dialogo.close();
});

// Destaca no menu a seção que está na tela
const linksMenu = [...document.querySelectorAll('.menu a')];
if ('IntersectionObserver' in window) {
  const espiao = new IntersectionObserver((lista) => lista.forEach((x) => {
    if (!x.isIntersecting) return;
    linksMenu.forEach((l) => l.toggleAttribute('aria-current', l.getAttribute('href') === '#' + x.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => espiao.observe(s));
}

// Profundidade no hero: as camadas se mexem em velocidades diferentes (mouse e rolagem)
const cena = document.getElementById('cena');
if (cena && !reduzir) {
  let alvoX = 0, alvoY = 0, x = 0, y = 0, rodando = false;
  const quadro = () => {
    x += (alvoX - x) * 0.08;
    y += (alvoY - y) * 0.08;
    cena.style.setProperty('--mx', x.toFixed(3));
    cena.style.setProperty('--my', y.toFixed(3));
    cena.style.setProperty('--sy', Math.min(scrollY, 900));
    if (Math.abs(alvoX - x) > 0.001 || Math.abs(alvoY - y) > 0.001) requestAnimationFrame(quadro);
    else rodando = false;
  };
  const acordar = () => { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };
  const hero = cena.parentElement;
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = cena.getBoundingClientRect();
    alvoX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    alvoY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    acordar();
  });
  hero.addEventListener('pointerleave', () => { alvoX = 0; alvoY = 0; acordar(); });
  addEventListener('scroll', acordar, { passive: true });
  acordar();
}
