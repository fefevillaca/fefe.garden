// A onda da noite no visor de luz: a noite inteira como energia, fria embaixo e quente em cima, com cada música no seu momento.
// Pedido da galera é uma capa que boia na onda. Música do DJ é o tracinho aceso em cima da coluna.
window.criarOnda = (caixa, { hora, nome, tocar, escolher }) => {
  const mar = caixa.querySelector('.mar'), tela = caixa.querySelector('canvas'), c = tela.getContext('2d'), nomes = caixa.querySelector('.nomes'), bolhas = caixa.querySelector('.bolhas')
  const MIN = 60000, calmo = matchMedia('(prefers-reduced-motion: reduce)'), PE = 30, TOPO = 36
  let furos = null
  let E = null, W = 0, H = 0, ult = 0, mira = null, tinta = null, sujo = true, alvo = null
  const N = () => E.noite, X = t => (t - N().inicio) / (N().visto - N().inicio) * W, T = x => N().inicio + x / W * (N().visto - N().inicio)
  const Y = e => H - PE - (e - 1) / 9 * (H - PE - TOPO), relogio = () => E.hora + (performance.now() - E.chegou)
  const energia = t => { const k = N().curva, i = Math.min(k.length - 1, Math.max(0, (t - N().inicio) / N().passo)), a = Math.floor(i), b = Math.min(k.length - 1, a + 1); return k[a] + (k[b] - k[a]) * (i - a) }

  function medir() {
    const d = Math.min(2, devicePixelRatio || 1), w = mar.clientWidth, h = mar.clientHeight; if (!w || w === W && h === H) return
    W = w; H = h; tela.width = w * d; tela.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); sujo = true
    // o visor de luz: colunas de tracinhos, frio embaixo e âmbar em cima
    tinta = c.createLinearGradient(0, TOPO, 0, H - PE); for (const [p, q] of [[0, '#ffe0ae'], [.16, '#ffb35c'], [.42, '#ff7a22'], [.66, '#b8441a'], [.8, '#1d6a70'], [1, '#12474d']]) tinta.addColorStop(p, q)
    const f = document.createElement('canvas'); f.width = 8; f.height = 5 * d; const q = f.getContext('2d'); q.fillRect(0, 3 * d, 8, 2 * d); furos = c.createPattern(f, 'repeat'); furos.setTransform(new DOMMatrix().scale(1 / d))
    if (E) arrumar()
  }
  new ResizeObserver(medir).observe(mar)

  function visor(z) {
    const base = Math.floor((H - PE) / 5) * 5, P = 7, h = X(relogio()), dj = new Map(E.dj.map(m => [Math.floor(X(m.t) / P), 1])); c.globalAlpha = 1
    c.fillStyle = 'rgba(255,190,120,.05)'; for (let x = 0; x < W; x += P) c.fillRect(x + 1, 0, P - 2, base)
    for (let x = 0, k = 0; x < W; x += P, k++) {
      const e = energia(T(x + P / 2)), y = Y(e) + Math.sin(k * 1.7 + z * .0021) * 3 + Math.sin(k * .53 - z * .0013) * (2 + e * .7), t = Math.round(y / 5) * 5; c.fillStyle = tinta; c.globalAlpha = x < h ? .3 : mira ? .6 : 1; c.fillRect(x + 1, t, P - 2, base - t)
      if (dj.has(k) && x > h) { c.fillStyle = '#fff3dc'; c.fillRect(x + 1, t - 10, P - 2, 3) }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; c.fillStyle = furos; c.fillRect(0, 0, W, base); c.globalCompositeOperation = 'source-over'
    c.fillStyle = '#eef0ea'; c.fillRect(X(N().virada) - .75, 12, 1.5, base - 12); if (E.festa && h > 0) { c.fillStyle = '#ff5a00'; c.fillRect(h - 1, 12, 2, base - 12) }
    c.fillStyle = '#ffb35c'; for (let t = Math.ceil(N().inicio / (10 * MIN)) * 10 * MIN; t < N().visto; t += 10 * MIN) { const m = new Date(t).getMinutes(); c.globalAlpha = m ? .5 : 1; c.fillRect(X(t) - .5, H - PE + 2, 1, m === 30 ? 6 : m ? 3 : 8) }
    if (alvo) { c.globalAlpha = 1; c.fillRect(X(alvo) - 1, 20, 2, base - 20) } c.globalAlpha = 1
  }
  function desenhar(ms) {
    requestAnimationFrame(desenhar); if (!E || !W || document.hidden || ms - ult < 32 || calmo.matches && !sujo) return; ult = ms; sujo = false
    c.clearRect(0, 0, W, H); visor(calmo.matches ? 0 : ms)
  }
  requestAnimationFrame(desenhar)

  let chave = ''
  function escrever() {
    const n = N(), k = [n.inicio, n.visto, W].join(); if (k === chave) return; chave = k; nomes.replaceChildren()
    const poe = (cl, t, x) => { const s = document.createElement('span'); s.className = cl; s.textContent = t; s.style.left = x + 'px'; nomes.append(s) }
    const h0 = new Date(n.inicio); h0.setMinutes(0, 0, 0)
    for (let t = +h0; t < n.visto; t += 60 * MIN) if (X(t) > 14 && X(t) < W - 14) poe('hora', hora(t), X(t))
  }

  // cada capa procura um lugar livre perto da linha; quando enche, elas mergulham na onda
  const vivas = new Map(), capa = v => `https://i.ytimg.com/vi/${v}/mqdefault.jpg`, foto = m => m.capa ?? capa(m.video)
  function arrumar() {
    if (!W) return; escrever(); const ped = [...E.pedidos.map(m => ({ ...m, x: m.t ?? m.lugar })), ...E.tocadas.filter(m => m.dono).map(m => ({ n: 't' + m.t, video: m.v, titulo: m.n, artista: m.a, dono: m.dono, x: m.t, foi: true, apoios: [] }))].filter(m => m.x).sort((a, b) => a.x - b.x)
    const S = ped.length > 110 ? 32 : ped.length > 60 ? 38 : 46, postas = []; const agora = Math.max(0, X(relogio()))
    caixa.style.setProperty('--s', S + 'px'); if (E.festa && E.atual) postas.push([Math.max(34, agora), Y(energia(relogio())), 34])
    const lados = [0, 1, -1, 2, 3, -2, 4, 5, 6, -3, 7, 8], fica = new Set()
    for (const m of ped) {
      const x = Math.min(W - S / 2 - 4, Math.max(S / 2 + 4, X(m.x))), y0 = Y(energia(m.x)), pode = lados.map(k => y0 + k * S * .92).filter(y => y > TOPO + S / 2 - 4 && y < H - PE - S / 2)
      const livre = y => Math.min(...postas.map(([a, b, r]) => Math.hypot(a - x, b - y) - r - S / 2), 99), y = pode.find(y => livre(y) > -3) ?? pode.reduce((a, b) => livre(b) > livre(a) ? b : a, pode[0] ?? y0); postas.push([x, y, S / 2])
      let b = vivas.get(m.n); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'bolha'; const i = new Image(); i.alt = ''; i.src = foto(m); b.append(i); bolhas.append(b); vivas.set(m.n, b) }
      if (b.dataset.v !== foto(m)) b.firstChild.src = b.dataset.v = foto(m)
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; b.classList.toggle('foi', !!m.foi); b.classList.toggle('ouvindo', !!m.ouvindo); b.classList.toggle('minha', m.dono === E.eu); b.dataset.apoios = m.apoios?.length || ''
      b.ariaLabel = `${m.titulo}, pedido de ${nome(m.dono)}, ${m.foi ? 'já tocou' : 'por volta de ' + hora(m.x)}`; b.onclick = e => { e.stopPropagation(); tocar(m, b) }; fica.add(m.n)
    }
    for (const [n, b] of vivas) if (!fica.has(n)) { b.remove(); vivas.delete(n) }
    let a = bolhas.querySelector('.tocando'); if (E.festa && E.atual) { if (!a) { a = document.createElement('div'); a.className = 'tocando'; a.append(new Image()); bolhas.append(a) } if (a.dataset.v !== E.atual.video) { a.dataset.v = E.atual.video; a.firstChild.src = capa(E.atual.video) } a.style.transform = `translate(${Math.max(34, agora)}px, ${Y(energia(relogio()))}px)` } else a?.remove()
    if (mira) por(mira.t); sujo = true
  }

  // ---------- escolher o momento ----------
  const bola = document.createElement('div'); bola.className = 'mira'; bola.tabIndex = 0; bola.setAttribute('role', 'slider'); bola.ariaLabel = 'Momento da música'; bola.append(new Image(), document.createElement('b'))
  // a hora mais perto do dedo em que cabe música: nem no passado, nem na contagem, nem nos votos
  const cabe = t => { const n = N(), cedo = Math.max(n.inicio + 2 * MIN, relogio() + 5 * MIN); t = Math.min(n.visto - 10 * MIN, Math.max(cedo, t)); return t > n.virada - 5 * MIN && t < n.volta + MIN ? t < n.virada - 2.5 * MIN && n.virada - 5 * MIN > cedo ? n.virada - 5 * MIN : n.volta + MIN : t }
  function por(t) {
    const n = N(); t = cabe(t)
    mira.t = t; const x = Math.min(W - 40, Math.max(40, X(t))); bola.style.transform = `translate(${x}px, ${Y(energia(t))}px)`; const s = t >= n.volta && t < n.volta + 4 * MIN ? 'logo depois da virada' : hora(Math.round(t / (5 * MIN)) * 5 * MIN); bola.lastChild.textContent = s; bola.setAttribute('aria-valuetext', s); mira.mudou(t, s)
  }
  let dedo = null
  const seguir = e => { const r = mar.getBoundingClientRect(); por(T(e.clientX - r.left)) }
  mar.addEventListener('pointerdown', e => { if (!mira) return; dedo = e; mar.setPointerCapture(e.pointerId); seguir(e); e.preventDefault() })
  mar.addEventListener('pointermove', e => { if (mira && dedo) { dedo = e; seguir(e) } })
  for (const f of ['pointerup', 'pointercancel']) mar.addEventListener(f, () => { dedo = null })
  setInterval(() => { if (!mira || !dedo) return; const r = caixa.getBoundingClientRect(), p = dedo.clientX - r.left, d = p < 44 ? -9 : p > r.width - 44 ? 9 : 0; if (d && caixa.scrollWidth > r.width) { caixa.scrollLeft += d; seguir(dedo) } }, 16)
  bola.onkeydown = e => { const d = { ArrowLeft: -5, ArrowRight: 5, ArrowDown: -30, ArrowUp: 30 }[e.key]; if (d) { e.preventDefault(); por(mira.t + d * MIN) } }
  // tocar num horário: aparece o ponteiro com a hora, dá para escorregar até acertar e ao soltar abre a busca
  const placa = document.createElement('b'); placa.className = 'alvo'; placa.hidden = true; mar.append(placa); let mirando = false
  const apontar = e => { const r = mar.getBoundingClientRect(), t = cabe(T(e.clientX - r.left)), x = X(t); alvo = t; sujo = true; placa.hidden = false; placa.textContent = hora(Math.round(t / (5 * MIN)) * 5 * MIN); placa.style.left = Math.min(W - 44, Math.max(44, x)) + 'px' }
  const apagar = () => { alvo = null; mirando = false; placa.hidden = true; sujo = true }, corre = () => caixa.scrollWidth > caixa.clientWidth + 4
  mar.addEventListener('pointerdown', e => { if (mira || !E || e.target.closest('.bolha') || corre()) return; mirando = true; mar.setPointerCapture(e.pointerId); apontar(e) })
  mar.addEventListener('pointermove', e => { if (mirando) apontar(e); else if (E && !mira && e.pointerType === 'mouse' && !document.querySelector('dialog[open]')) { if (e.target.closest('.bolha')) apagar(); else apontar(e) } })
  mar.addEventListener('pointerleave', () => { if (!mirando && !document.querySelector('dialog[open]')) apagar() }); mar.addEventListener('pointercancel', apagar)
  mar.addEventListener('pointerup', () => { if (mirando) { mirando = false; escolher(alvo) } })
  mar.addEventListener('click', e => { if (mira || !E || e.target.closest('.bolha') || !corre()) return; apontar(e); escolher(alvo) })
  const focar = (t, s = 'smooth') => caixa.scrollTo({ left: X(t) - caixa.clientWidth / 2, behavior: calmo.matches ? 'auto' : s })
  return {
    pintar(e) { const primeira = !E; E = e; medir(); arrumar(); if (primeira) focar(e.hora, 'auto') },
    mirar(m, t, mudou) { mira = { t, mudou }; bola.firstChild.src = capa(m.video); bolhas.append(bola); caixa.classList.add('mirando'); por(t); focar(mira.t) },
    sugerir(t) { if (mira && !dedo) { por(t); focar(mira.t) } },
    soltar() { mira = null; bola.remove(); caixa.classList.remove('mirando'); sujo = true },
    mexeu: () => !!dedo, focar, apagar,
    // a vibe daquele horário, na mesma cor da onda, e as músicas que estão em volta dele
    clima(t) {
      const e = energia(t), d = document.createElement('div'), luz = document.createElement('div'); d.className = 'clima'; luz.setAttribute('role', 'img'); luz.ariaLabel = `Vibe ${Math.round(e)} de 10`
      for (let i = 0; i < 20; i++) { const x = document.createElement('i'), f = i / 19; if (i / 2 < e) x.style.background = f < .3 ? '#1d6a70' : f < .5 ? '#b8441a' : f < .8 ? '#ff7a22' : '#ffb35c'; luz.append(x) }
      d.append('acalma', luz, 'ferve'); return d
    },
    vizinhas: t => [...E.pedidos, ...E.dj.map(m => ({ n: 'd' + m.t, video: m.v, titulo: m.n, artista: m.a, t: m.t, dono: null }))].filter(m => m.t ?? m.lugar).sort((a, b) => Math.abs((a.t ?? a.lugar) - t) - Math.abs((b.t ?? b.lugar) - t)).slice(0, 3).sort((a, b) => (a.t ?? a.lugar) - (b.t ?? b.lugar)),
  }
}
