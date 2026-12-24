(function () {
  const $ = (s, r) => [...(r || document).querySelectorAll(s)], ls = (v) => { try { return v ? localStorage.setItem('hyze-movimento', v) : localStorage.getItem('hyze-movimento'); } catch (e) {} };
  // vídeos tocando sozinhos: segue o "reduzir movimento" do aparelho, a menos que a pessoa escolha no rodapé ou abra com ?movimento=1 ou 0 (a classe "mov" é posta no topo da página)
  const mov = document.documentElement.classList.contains('mov'), parado = !mov, mv = document.getElementById('mv');
  mv.textContent = parado ? 'Ligar movimento' : 'Parar movimento'; mv.onclick = () => { ls(parado ? 'on' : 'off'); location.href = location.pathname; };
  if (parado) document.documentElement.style.scrollBehavior = 'auto';

  // cada palavra vira um pedaço, para entrar uma por uma. "dentro" = a palavra sobe por trás de uma linha (títulos)
  const parte = (el, dentro) => {
    const L = [], T = document.createTreeWalker(el, 4), N = []; while (T.nextNode()) N.push(T.currentNode);
    N.forEach(x => { const f = document.createDocumentFragment(); x.data.split(/(\s+)/).forEach(p => { if (!p.trim()) { if (p) f.append(' '); return; } const w = document.createElement('span'); w.className = 'w'; w.style.setProperty('--n', L.length); if (dentro) { const d = document.createElement('span'); d.textContent = p; w.append(d); } else w.textContent = p; L.push(w); f.append(w); }); x.replaceWith(f); });
    return L;
  };
  // a frase de quem somos acende com a rolagem
  const fr = mov && $('.acende')[0], ap = fr ? parte(fr) : [];
  const acende = () => { if (!fr) return; const b = fr.getBoundingClientRect(), k = (innerHeight * .86 - b.top) / (innerHeight * .2 + b.height); ap.forEach((w, i) => w.classList.toggle('on', k * ap.length > i)); };

  // a linha do topo é a timeline da página: um trecho por seção, a agulha anda com a rolagem
  const tl = $('.tl')[0], ag = tl.querySelector('b'), se = $('main > section');
  // widget do topo: o marcador mostra em que parte da página a pessoa está (e quanto já andou nela); com o mouse ou o foco, a caixa abre a prévia
  const hu = $('.hub')[0], mq = $('.mq', hu)[0], hp = $('.hp', hu)[0], HB = $('.hb > a', hu), alvo = HB.map(a => document.getElementById(a.dataset.p)); let sobre = null, fecha = 0;
  const marca = a => { if (a && !a.matches('.b') && a.offsetWidth) { mq.style.width = a.offsetWidth + 'px'; mq.style.transform = 'translateX(' + a.offsetLeft + 'px)'; mq.style.opacity = 1; } else mq.style.opacity = 0; };
  const onde = () => { let em = null, q = 0, mais = -1e9; const l = innerHeight * .4; HB.forEach((a, i) => { const x = alvo[i]; if (x) { const b = x.getBoundingClientRect(); if (b.top <= l && b.top > mais) { mais = b.top; em = a; q = Math.max(0, Math.min(1, (l - b.top) / b.height)); } } }); HB.forEach(a => a.classList.toggle('em', a === em)); hu._em = em; mq.style.setProperty('--q', sobre ? 0 : q.toFixed(3)); if (!sobre) marca(em); };
  const abreHub = n => { clearTimeout(fecha); const v = $('.pp', hu).find(x => x.dataset.p === n); if (!v) return; $('.pp', hu).forEach(x => x.classList.toggle('ve', x === v)); HB.forEach(a => a.classList.toggle('ve', a.dataset.p === n)); hp.style.setProperty('--k', v.offsetHeight + 'px'); hu.classList.add('ab'); $('.mn', hu)[0].setAttribute('aria-expanded', n === 'menu'); };
  const fechaHub = () => { hu.classList.remove('ab'); sobre = null; $('.pp', hu).forEach(x => x.classList.remove('ve')); HB.forEach(a => a.classList.remove('ve')); $('.mn', hu)[0].setAttribute('aria-expanded', 'false'); onde(); };
  HB.forEach(a => { const vai = () => { sobre = a; marca(a); mq.style.setProperty('--q', 0); abreHub(a.dataset.p); }; a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') vai(); }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) vai(); }); });
  hu.addEventListener('pointerenter', () => clearTimeout(fecha)); hu.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { clearTimeout(fecha); fecha = setTimeout(fechaHub, 220); } });
  hu.addEventListener('focusout', e => { if (!hu.contains(e.relatedTarget) && hu.classList.contains('ab') && e.relatedTarget) fechaHub(); }); hu.addEventListener('click', e => { if (e.target.closest('a')) fechaHub(); });
  $('.mn', hu)[0].addEventListener('click', () => hu.classList.contains('ab') ? fechaHub() : abreHub('menu')); addEventListener('keydown', e => { if (e.key === 'Escape' && hu.classList.contains('ab')) fechaHub(); }); document.addEventListener('pointerdown', e => { if (hu.classList.contains('ab') && !hu.contains(e.target)) fechaHub(); });

  const mk = $('.marca')[0];   // a logo do topo entra quando a da abertura sai
  const anda = () => { const y = scrollY, m = document.documentElement.scrollHeight - innerHeight; const f = m > 0 ? Math.min(1, y / m) : 0, x = f * (tl.clientWidth - 3); ag.style.transform = 'translateX(' + x + 'px)'; $('i', tl).forEach(i => i.style.setProperty('--k', Math.max(0, Math.min(1, (x - i.offsetLeft) / i.offsetWidth)).toFixed(3))); acende(); onde(); document.body.classList.toggle('desceu', y > (mk ? mk.offsetTop + mk.offsetHeight - 90 : 0)); };
  se.forEach(x => { const i = document.createElement('i'); i.style.flexGrow = x.offsetHeight; tl.append(i); });
  addEventListener('scroll', () => requestAnimationFrame(anda), { passive: true }); addEventListener('resize', anda); anda();

  // vídeos curtos: só carregam e tocam quando aparecem na tela
  const vs = $('video[data-src]').filter(v => !v.closest('.q:not(.hf)'));   // os quadros dos trabalhos têm a vez deles, mais abaixo
  if (!parado && 'IntersectionObserver' in window) {
    const o = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: i }) => { if (i) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else if (v.src) v.pause(); }), { rootMargin: '300px 0px' });
    vs.forEach(v => o.observe(v));
  }

  // entradas: títulos com a agulha pulando de palavra em palavra, textos palavra por palavra, quadros revelados pela agulha
  if (mov) {
    const agulha = x => { const a = document.createElement('u'); a.className = 'ag'; a.setAttribute('aria-hidden', 'true'); x.append(a); return a; };
    const pula = x => {   // a agulha para no fim de cada palavra
      const P = x._w, a = x._a, n = P.length, d = n * 110 + 420, K = [{ transform: `translate(${P[0].offsetLeft}px,${P[0].offsetTop}px)`, height: P[0].offsetHeight + 'px', opacity: 1, offset: 0 }];
      P.forEach((w, i) => K.push({ transform: `translate(${w.offsetLeft + w.offsetWidth + 5}px,${w.offsetTop}px)`, height: w.offsetHeight + 'px', opacity: 1, offset: ((i + 1) * 110 + 60) / d, easing: 'cubic-bezier(.3,0,.1,1)' })); K.push({ ...K[n], opacity: 0, offset: 1 });
      a.animate(K, { duration: d, delay: parseFloat(getComputedStyle(x).getPropertyValue('--d')) * 1000 || 0 });
    };
    $('.t').forEach(x => { x._w = parte(x.querySelector('span'), 1); x._a = agulha(x); x.classList.add('esc'); });
    $('.diz h1,.diz h1+p,.cab p:not(.acende),.pn .quem,.pn .nome,.pn .t~p,.varal p,.c0 p,.cp legend,.op>span,.tx dd,.lugar,.nm b').forEach(x => { parte(x); x.classList.add('pal'); });
    $('.q,.tr,.pn,.sv,.frs .foto').forEach(x => { const b = x.getBoundingClientRect(); if (!x.matches('.tr')) x.classList.add('ent'); const e = x.matches('.tr') ? x.querySelector('.md') : x; e.classList.add('ent'); if (!x.matches('.pn')) agulha(e); e.style.setProperty('--d', (b.left / innerWidth * .4).toFixed(2) + 's'); });
    const atraso = (s, v) => $(s).forEach(x => x.style.setProperty('--d', v)); atraso('.diz h1', '1.3s'); atraso('.diz h1+p', '1.6s'); atraso('.c0 p', '.45s');
    $('.diz h1').forEach(x => x.style.setProperty('--v', '70ms')); $('.pn').forEach(p => { const d = parseFloat(p.style.getPropertyValue('--d')) + .35; $('.quem', p).forEach(x => x.style.setProperty('--d', d + 's')); $('.t', p).forEach(x => x.style.setProperty('--d', d + .1 + 's')); $('.t~p', p).forEach((x, i) => x.style.setProperty('--d', d + .45 + i * .2 + 's')); });
    $('.q .nm b').forEach(x => { x.style.setProperty('--d', parseFloat(x.closest('.q').style.getPropertyValue('--d')) + .5 + 's'); x.style.setProperty('--v', '90ms'); }); $('.cp legend').forEach((x, i) => x.style.setProperty('--d', .15 + i * .15 + 's')); $('.op>span').forEach((x, i) => x.style.setProperty('--d', .2 + (i % 4) * .09 + (i >> 2) * .15 + 's')); $('.varal p').forEach((x, i) => x.style.setProperty('--d', .9 + i * .17 + 's'));
    // pela posição, e não pelo IntersectionObserver: um quadro ainda recortado conta como invisível e nunca entraria
    let falta = $('.ent,.esc,.pal'), marcado = 0;
    const entra = () => { marcado = 0; falta = falta.filter(x => { const b = x.getBoundingClientRect(); if (b.top > innerHeight - Math.min(120, b.height * .3)) return 1; x.classList.add('vai'); if (x._w) pula(x); return 0; }); };
    const pede = () => { if (falta.length && !marcado) marcado = requestAnimationFrame(entra); };
    addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); requestAnimationFrame(pede);
  }

  // abertura: as cenas passam por dentro das letras. Primeiro as três, depois uma de cada vez; com o mouse, a letra de baixo dele
  const mc = $('.marca')[0], jv = mc && $('.jan video', mc)[0];
  if (mov && jv) {
    const lt = $('.lt', mc); let vez = 0, dentro = -1, visto = 1, pronto = 0; const so = k => lt.forEach((l, i) => l.classList.toggle('vaza', k === 3 || i === k));
    new IntersectionObserver(([e]) => { visto = e.isIntersecting; }).observe(mc);
    const segue = () => { if (dentro < 0 && visto && !document.hidden) { vez++; so(vez % 2 ? [3, 0, 1, 2][(vez >> 1) % 4] : -1); } setTimeout(segue, vez % 2 ? 3000 : 900); };
    // chegada: espera as cenas da rajada (ou 0,9 s), a agulha corta e, quando o Z bate, a tinta cobre
    let foi = 0; const chega = () => { if (foi) return; foi = 1; mc.classList.add('vai'); setTimeout(() => mc.classList.add('tinta'), 1300); setTimeout(() => { fim = 1; abre(); }, 2900); };
    const ra = new Image(); ra.src = 'assets/v/chegada.webp'; ra.decode().then(chega, chega); setTimeout(chega, 900);
    let fim = 0, toca = 0; const abre = () => { if (pronto || !fim || !toca) return; pronto = 1; $('.jan', mc)[0].classList.add('ok'); segue(); }; jv.addEventListener('playing', () => { toca = 1; abre(); });
    mc.addEventListener('pointermove', e => { if (!pronto || e.pointerType === 'touch') return; const b = mc.getBoundingClientRect(), x = (e.clientX - b.left) / b.width; dentro = x < .267 ? 0 : x < .5 ? 1 : x > .73 ? 2 : 3; so(dentro); }); mc.addEventListener('pointerleave', () => { if (dentro < 0) return; dentro = -1; so(-1); });
  }

  // o que entrega: o nome escolhido troca a cena, a frase e o botão. A cena corre até o fim e passa para o próximo; com o mouse em cima ou depois do clique, fica repetindo
  const sr = $('.srv')[0];
  if (sr) {
    const A = $('.sb', sr), T = $('.vz', sr), P = $('.pe', sr); let k = 0, preso = 0, fixo = 0, ve = 0, ti = 0, n0 = 0;
    const carrega = i => { const v = $('video', T[i])[0]; if (v && !v.src) { v.preload = 'auto'; v.src = v.dataset.s; } return v; }, anda = x => A[k].style.setProperty('--an', x.toFixed(3));
    const roda = () => { clearInterval(ti); T.forEach((x, i) => { const v = $('video', x)[0]; if (v && i !== k) v.pause(); }); if (parado) return; const v = $('video', T[k])[0]; if (!ve) { if (v) v.pause(); return; }
      if (v) { carrega(k); v.play().catch(() => {}); } else { const I = $('img', T[k]); ti = setInterval(() => { n0++; anda(n0 / (I.length * 20)); if (n0 >= I.length * 20) return fim(); const f = Math.floor(n0 / 20); I.forEach((x, i) => x.classList.toggle('on', i === f)); }, 110); } };
    const poe = n => { if (n === k) return; A[k].style.removeProperty('--an'); T.forEach((x, i) => { x.classList.toggle('foi', i === k); x.classList.toggle('on', i === n); x.classList.toggle('vem', i === n); }); k = n; n0 = 0; $('img', T[n]).forEach((x, i) => x.classList.toggle('on', i === 0)); const v = $('video', T[n])[0]; if (v && v.src) v.currentTime = 0; A.forEach((x, i) => { x.classList.toggle('on', i === n); x.setAttribute('aria-pressed', i === n); }); P.forEach((x, i) => x.classList.toggle('on', i === n)); roda(); };
    const fim = () => { if (preso || fixo) { n0 = 0; const v = $('video', T[k])[0]; if (v) { v.currentTime = 0; v.play().catch(() => {}); } } else poe((k + 1) % A.length); };
    T.forEach((x, i) => { const v = $('video', x)[0]; if (v) { v.addEventListener('timeupdate', () => { if (i !== k || !v.duration) return; anda(v.currentTime / v.duration); if (v.currentTime > v.duration / 2) carrega((k + 1) % A.length); }); v.addEventListener('ended', () => { if (i === k) fim(); }); } });
    A.forEach((a, i) => { a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') poe(i); }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { fixo = 1; poe(i); } }); a.addEventListener('click', () => { fixo = 1; poe(i); }); });
    sr.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') preso = 1; }); sr.addEventListener('pointerleave', () => { preso = 0; });
    if ('IntersectionObserver' in window) new IntersectionObserver(([x]) => { ve = x.isIntersecting; roda(); }, { threshold: .3 }).observe(sr);
  }
  // na prévia deste Mac, mostra o lugar das fotos que ainda vão chegar
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) $('[data-previa]').forEach(x => x.hidden = false);
  if (!$('.ped')[0]) $('[data-m]').forEach(a => a.addEventListener('click', () => { try { sessionStorage.setItem('hyze-pedido', a.dataset.m); } catch (e) {} }));
  // pedido: o que a pessoa marca vira a mensagem do WhatsApp (nada é guardado nem enviado pelo site)
  const pd = $('.ped')[0];
  if (pd) {
    const bt = $('#manda')[0], hoje = new Date(); pd.data.min = new Date(hoje - hoje.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const monta = () => { const d = new FormData(pd), l = [['Tipo', d.get('tipo')], ['Serviço', d.getAll('servico').join(', ')], ['Data', (d.get('data') || '').split('-').reverse().join('/')], ['Cidade', (d.get('cidade') || '').trim()]]; bt.href = bt.href.split('?')[0] + '?text=' + encodeURIComponent('Oi, HYZE. Vim pelo site e quero um orçamento.\n\n' + l.map(([a, b]) => a + ': ' + (b || '')).join('\n')); };
    pd.addEventListener('input', monta); const poe = m => { new URLSearchParams(m).forEach((v, n) => { [...pd.elements].forEach(x => { if (x.name === n && x.value === v) x.checked = true; }); }); monta(); }; $('[data-m]').forEach(a => a.addEventListener('click', () => poe(a.dataset.m)));
    try { const g = sessionStorage.getItem('hyze-pedido'); if (g) { sessionStorage.removeItem('hyze-pedido'); poe(g); } } catch (e) {}
    pd.addEventListener('submit', e => { e.preventDefault(); monta(); bt.click(); }); monta();
  }

  // crachás: caem do varal um por um, giram, e depois ficam pendurados de verdade (pêndulo). O mouse e o dedo empurram, o clique gira, a rolagem sacode
  const vr = $('.varal')[0];
  if (mov && vr) {
    const C = $('li', vr).map((li, i) => ({ li, p: li.querySelector('.pend'), g: li.querySelector('.gir'), d: i % 2 ? -1 : 1, i, a: 0, va: 0, b: 0, vb: 0, y: -1.1, vy: 0, s: (i % 2 ? -1 : 1) * 540, vs: 0, al: 0, on: 0 }));
    const lim = (v, m) => Math.max(-m, Math.min(m, v)); let roda = 0, ini = 0, antes = 0, ys = scrollY;
    const passo = (c, T, h) => {
      const aa = -24 * (c.a - .35 * Math.sin(T * 1.05 + c.i * 1.9)) - 1.9 * c.va; c.va += aa * h; c.a += c.va * h;               // cordão
      c.vb += (-70 * c.b - 4.2 * c.vb - .55 * aa) * h; c.b = lim(c.b + c.vb * h, 24);                                             // o crachá atrasa em relação ao cordão
      c.vy += (-95 * c.y - 8.5 * c.vy) * h; c.y += c.vy * h;                                                                       // queda, com o tranco da fita
      c.vs += (-13 * (c.s - c.al - 2 * Math.sin(T * .8 + c.i * 2.3)) - 3 * c.vs) * h; c.s += c.vs * h;                             // giro
    };
    const quadro = (t) => {
      if (!roda) return; t /= 1000; ini = ini || t; const T = t - ini, dt = Math.min(.05, antes ? t - antes : .016); antes = t;
      const ds = lim(scrollY - ys, 90); ys = scrollY;
      C.forEach(c => {
        if (!c.on) { if (T < .45 + c.i * .17) return; c.on = 1; c.va = 30; c.p.classList.add('on'); }
        if (ds) { c.va += ds * .1; c.vy -= ds * .0035; }
        for (let k = 0; k < 6; k++) passo(c, T, dt / 6);
        c.p.style.transform = 'translateY(' + (c.y * 100).toFixed(2) + '%) rotate(' + c.a.toFixed(2) + 'deg)'; c.g.style.transform = 'rotate(' + c.b.toFixed(2) + 'deg) rotateY(' + c.s.toFixed(2) + 'deg)';
      }); requestAnimationFrame(quadro);
    };
    C.forEach(c => {
      c.li.addEventListener('pointermove', e => { c.va = lim(c.va - e.movementX * .7, 62); c.vs = lim(c.vs + e.movementX * 2.2, 190); });   // empurrar para a direita leva o crachá para a direita
      c.li.addEventListener('click', () => { c.al += 360 * c.d; c.va += 55 * c.d; });
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (e.isIntersecting && !roda) { roda = 1; vr.classList.add('cai'); antes = 0; ys = scrollY; requestAnimationFrame(quadro); } else if (!e.isIntersecting) roda = 0; }, { rootMargin: '-90px 0px' }).observe(vr);
    else C.forEach(c => c.p.classList.add('on'));
  }

  // frames: trocam sozinhos em corte seco quando estão na tela; com o mouse em cima, a agulha escolhe o frame (vale também com o movimento desligado)
  const FR = $('.fr').map((m, i) => ({ m, G: $('.gp', m).map(g => $('img', g)), F: $('.fx i', m), u: m.querySelector('u'), k: 0, i, visto: 0, mao: 0 }));
  const poe = (c, k) => { if (c.G.some(g => !g[k].complete || !g[k].naturalWidth)) return; c.k = k; c.G.forEach(g => g.forEach((x, i) => x.classList.toggle('on', i === k))); c.F.forEach((x, i) => x.classList.toggle('on', i <= k)); };
  FR.forEach(c => { c.F[0].classList.add('on'); const x = c.m.closest('a');
    x.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = c.m.getBoundingClientRect(), p = Math.max(0, Math.min(.999, (e.clientX - b.left) / b.width)); c.mao = 1; x.classList.add('toca'); c.u.style.left = p * 100 + '%'; const k = Math.floor(p * c.F.length); if (k !== c.k) poe(c, k); });
    x.addEventListener('pointerleave', () => { c.mao = 0; x.classList.remove('toca'); }); });
  // um quadro por vez: o da vez passa os frames ou o vídeo até o fim e entrega para o próximo que está na tela; com o mouse em cima, a vez é daquele
  if (mov && 'IntersectionObserver' in window) {
    const M = $('.q:not(.hf),.tr').map(x => ({ x, v: x.querySelector('video'), c: FR.find(c => x.contains(c.m)), visto: 0 })).filter(a => a.v || a.c); let at = null, t0 = 0;
    const o = new IntersectionObserver(es => es.forEach(e => { const a = M.find(b => b.x === e.target); a.visto = e.isIntersecting; if (a.v && a.visto && !a.v.src) a.v.src = a.v.dataset.src; }), { threshold: .3 }); M.forEach(a => { o.observe(a.x); if (a.v) a.v.loop = false; });
    const da = a => { if (at) { at.x.classList.remove('vez'); if (at.v) at.v.pause(); } at = a; t0 = 0; if (!a) return; a.x.classList.add('vez'); if (a.v) { a.v.currentTime = 0; a.v.play().catch(() => {}); } };
    setInterval(() => { if (document.hidden) return; const V = M.filter(a => a.visto), h = V.find(a => a.x.matches(':hover')); if (!V.length) { if (at) da(null); return; }
      if (h && h !== at) return da(h); if (!at || !at.visto) return da(V[0]);
      const passa = () => { const n = h || V[(V.indexOf(at) + 1) % V.length]; da(n); };
      if (at.v) { if (at.v.ended) passa(); } else if (!at.c.mao && ++t0 % 5 === 0) { if (at.c.k + 1 >= at.c.F.length && V.length > 1 && !h) passa(); else poe(at.c, (at.c.k + 1) % at.c.F.length); } }, 250);
  }

  // na sequência em vídeo a agulha mostra onde ela está; no clique, a capa vira o quadro da página
  $('.tr,.q').forEach(x => {
    const m = x.querySelector('.md'), v = m.querySelector('video'); let on = 0;
    const corre = () => { if (!on) return; if (v.duration) m.style.setProperty('--x', v.currentTime / v.duration * 100 + '%'); requestAnimationFrame(corre); };
    if (v && !parado && matchMedia('(hover: hover)').matches) { x.onpointerenter = () => { on = 1; x.classList.add('toca'); corre(); }; x.onpointerleave = () => { on = 0; x.classList.remove('toca'); }; }
    x.addEventListener('click', () => { $('.filme,.md').forEach(f => f.style.viewTransitionName = 'none'); m.style.viewTransitionName = 'capa'; });
  });

  // foto ampliada
  const d = document.getElementById('amplia'), fo = $('.foto'); let i = 0;
  if (d) {
  const abre = n => { i = (n + fo.length) % fo.length; const f = fo[i], m = d.querySelector('img'); m.src = f.dataset.g; m.alt = f.dataset.l; d.querySelector('p').textContent = f.dataset.l; if (!d.open) d.showModal(); };
  fo.forEach((f, n) => f.onclick = () => abre(n));
  d.querySelector('.x').onclick = () => d.close(); d.querySelector('.ant').onclick = () => abre(i - 1); d.querySelector('.pro').onclick = () => abre(i + 1);
  d.onclick = e => { if (e.target === d) d.close(); }; d.onkeydown = e => { if (e.key === 'ArrowLeft') abre(i - 1); if (e.key === 'ArrowRight') abre(i + 1); };
  }

  // um filme por vez
  $('video.filme').forEach(v => v.onplay = () => $('video[data-src]').forEach(x => x.pause()));
})();
