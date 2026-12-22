/* Shared pieces for the Jonathan & Angie samples */
window.J = (() => {
  const $ = id => document.getElementById(id);
  const WA = '573015835290';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* each guest's link carries their name and seats: #i=<base64url of {"n":"Tía Marta y Carlos","c":2}> (made with generador.html) */
  function fromLink() {
    const h = (location.hash || '').slice(1);
    if (!h.startsWith('i=')) return null;
    try {
      const b = atob(h.slice(2).replace(/-/g, '+').replace(/_/g, '/'));
      const j = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, ch => ch.charCodeAt(0))));
      const n = String(j.n || '').trim().slice(0, 80), c = Math.max(0, Math.min(20, parseInt(j.c, 10) || 0));
      return n ? [n, c] : null;
    } catch (e) { return null; }
  }
  const g = () => fromLink() || ['ti', 0];          // a plain link (no name) still works: "Para ti", no seat count
  const guest = () => g()[0], seats = () => g()[1];

  /* ----- envelope ----- */
  function envelope({addressed = false} = {}) {
    const name = esc(guest());
    const front = addressed
      ? `<div class="stamp"><div><span>Copacabana</span></div></div>
         <svg class="postmark" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="pmc" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0"/></defs>
           <circle cx="50" cy="50" r="44" fill="none" stroke="#2a3527" stroke-width="2"/><circle cx="50" cy="50" r="28" fill="none" stroke="#2a3527" stroke-width="1.2"/>
           <text font-family="Garamond,serif" font-size="11" fill="#2a3527" letter-spacing="1"><textPath href="#pmc">COPACABANA · ANTIOQUIA ·</textPath></text>
           <text x="50" y="47" text-anchor="middle" font-family="Garamond,serif" font-size="11" fill="#2a3527">27 FEB</text>
           <text x="50" y="60" text-anchor="middle" font-family="Garamond,serif" font-size="11" fill="#2a3527">2027</text></svg>
         <div class="addr"><small>Para</small><b>${name}</b></div>`
      : `<span class="to">Jonathan &amp; Angie</span>`;
    return `
    <div class="env${addressed?' addressed':''}" id="env" role="button" tabindex="0" aria-label="Abrir la invitación">
      <div class="contact"></div><div class="back"></div>
      <div class="inner-card" id="innerCard"><img src="img/mountains.webp" alt=""><p>Jonathan &amp; Angie</p></div>
      <div class="pocket"><img class="print" src="img/pine.webp" alt="">${front}</div>
      <div class="flap" id="flap">
        <svg class="front" viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aab79e"/><stop offset="1" stop-color="#bcc7b1"/></linearGradient>
          <linearGradient id="fold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2a1c" stop-opacity="0"/><stop offset="1" stop-color="#1e2a1c" stop-opacity=".55"/></linearGradient></defs>
          <path class="fp" fill="url(#fg)"/><path class="fp" id="foldShade" fill="url(#fold)" opacity="0"/>
          <path class="fe" fill="none" stroke="#b69657" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>
        <svg class="lining" viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true">
          <defs><pattern id="lin" width="7" height="6" patternUnits="userSpaceOnUse"><rect width="7" height="6" fill="#f1ede3"/><path d="M3.5 .8 4.7 3.6H2.3Z M1.7 4.2 2.8 2.4 3.9 4.2Z" fill="#9aab8c" opacity=".7"/></pattern>
          <linearGradient id="linShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a1c" stop-opacity=".18"/><stop offset=".5" stop-color="#2a2a1c" stop-opacity="0"/></linearGradient></defs>
          <path class="fp" fill="url(#lin)"/><path class="fp" fill="url(#linShade)"/>
          <path class="fe" fill="none" stroke="#b69657" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>
      </div>
      <i class="twine h" id="t1"></i><i class="twine h h2" id="t2"></i><i class="twine v" id="t3"></i><i class="twine v v2" id="t4"></i>
      <img class="seal" id="seal" src="img/seal.webp" alt="">
    </div>
    <p class="hint" id="hint"><span>Toca el sello para abrir</span></p>`;
  }

  function shapeFlap() {
    const pts = [];
    const seg = (a, b, n) => { for (let i = 0; i < n; i++) { const t1 = (i + 1) / n, tm = (i + .5) / n, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L, s = a[0] < b[0] ? -1 : 1;
      pts.push(`Q${(a[0] + dx * tm + nx * 1.8 * s).toFixed(2)} ${(a[1] + dy * tm + ny * 1.8 * s).toFixed(2)} ${(a[0] + dx * t1).toFixed(2)} ${(a[1] + dy * t1).toFixed(2)}`); } };
    seg([0, 0], [50, 60], 5); seg([50, 60], [100, 0], 5);
    document.querySelectorAll('.fp').forEach(p => p.setAttribute('d', 'M0 0 ' + pts.join(' ') + ' L100 0Z'));
    document.querySelectorAll('.fe').forEach(p => p.setAttribute('d', 'M0 0 ' + pts.join(' ')));
  }

  /* mount the envelope in #intro and call onDone after it opens */
  function mountEnvelope(opts, onDone) {
    const intro = $('intro'); intro.innerHTML = envelope(opts); shapeFlap();
    let opened = false;
    const done = () => { intro.style.display = 'none'; document.body.classList.remove('locked'); window.scrollTo(0, 0); onDone && onDone(); };
    const open = () => {
      if (opened) return; opened = true;
      if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) { intro.style.transition = 'opacity .6s'; intro.style.opacity = 0; setTimeout(done, 620); return; }
      const tl = gsap.timeline({onComplete: done});
      tl.to('#hint', {opacity: 0, duration: .25})
        .to('#seal', {scale: 1.1, duration: .16, ease: 'power1.out'}, 0)
        .to('#seal', {y: -46, x: 18, rotation: 34, opacity: 0, duration: .5, ease: 'power2.in'}, .16)
        .to(['#t1', '#t2'], {xPercent: 115, opacity: 0, duration: .6, ease: 'power2.in', stagger: .05}, .2)
        .to(['#t3', '#t4'], {yPercent: 115, opacity: 0, duration: .6, ease: 'power2.in', stagger: .05}, .26)
        .to('#flap', {scaleY: 0, duration: .42, ease: 'power2.in'}, .78)
        .to('#foldShade', {opacity: 1, duration: .42, ease: 'power2.in'}, .78)
        .set('#flap .front', {visibility: 'hidden'}, 1.2)
        .set('#flap .lining', {visibility: 'visible'}, 1.2)
        .set('#flap', {zIndex: 1}, 1.2)
        .to('#flap', {scaleY: -1, duration: .55, ease: 'power2.out'}, 1.2)
        .to('#innerCard', {yPercent: -74, duration: 1.1, ease: 'power3.inOut'}, 1.6)
        .to('#env', {y: innerHeight * .6, rotation: -6, duration: 1, ease: 'power2.in'}, 2.6)
        .to('#env', {opacity: 0, duration: .45, ease: 'power1.in'}, 3.15);
    };
    $('env').addEventListener('click', open);
    $('env').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  }

  /* ----- content blocks (same words in every sample) ----- */
  const blocks = {
    invite: () => `
      <img class="scene" src="img/mountains.webp" alt="Acuarela de montañas con niebla y bosque de pinos" width="1600" height="800">
      <p class="kicker lp">Con la alegría de compartirlo contigo,</p>
      <p class="names lp">Jonathan</p><p class="and">&amp;</p><p class="names lp" style="margin-top:0">Angie</p>
      <p class="kicker lp" style="margin-top:14px">te invitamos a celebrar nuestro matrimonio</p>
      <hr class="rule"><p class="date lp">Sábado 27 de febrero de 2027</p><p class="time lp">a las cuatro de la tarde</p>
      <p class="place lp">Finca en la vereda El Llano<br>Copacabana, Antioquia</p>`,
    count: () => `<p class="count lp">Faltan <b data-days>—</b> <span data-days-txt>días</span></p>`,
    place: () => `
      <h2 class="lp">El lugar</h2>
      <p class="lp body">Finca en la vereda El Llano, Copacabana, cerca al peaje por la autopista Medellín–Bogotá.</p>
      <p class="lp body hours">De 3:30 p. m. a 9:00 p. m.</p>
      <div class="btns"><a class="btn" href="https://maps.app.goo.gl/91y49u6mtrJPeEza6" target="_blank" rel="noopener">Cómo llegar</a>
      <a class="btn" data-cal href="#" target="_blank" rel="noopener">Agregar al calendario</a></div>`,
    wear: () => `
      <h2 class="lp">Qué ponerse</h2>
      <p class="lp body">Nuestro código es casual elegante. Igual se verán bonitos. Ten en cuenta que la ceremonia será sobre el pasto y los tacones de punta se hunden.</p>
      <p class="lp note-it">Solo te pedimos no usar estos dos colores, que son de los novios:</p>
      <div class="sw"><span><i style="background:#800020"></i>Burgundy</span><span><i style="background:#fdfcf8"></i>Blanco</span></div>`,
    gift: () => `<div class="giftnote lp"><svg class="gico" viewBox="0 0 36 36" aria-hidden="true"><rect x="6" y="15" width="24" height="15" rx="1.5"/><rect x="4" y="10" width="28" height="6" rx="1.2"/><path d="M18 10v20"/><path d="M18 10c-2.5-5-8.5-6-8.5-2.2 0 2.6 4.4 2.2 8.5 2.2zM18 10c2.5-5 8.5-6 8.5-2.2 0 2.6-4.4 2.2-8.5 2.2z"/></svg><p>Tu presencia es nuestro mejor regalo. Si deseas tener un detalle, tendremos lluvia de sobres.</p></div>`,
    rsvp: () => `
      <h2 class="lp big-h">¿Nos ${seats() > 1 ? 'acompañan' : 'acompañas'}?</h2>
      <p class="kicker lp" style="margin-top:6px">Confírmanos antes del 31 de enero de 2027</p>
      
      <a class="btn solid wa-btn" data-wa href="https://wa.me/573015835290" target="_blank" rel="noopener">Confirmar por WhatsApp</a>`
  };

  /* ----- behaviour for whatever blocks are on the page ----- */
  function wire({prefillName = false} = {}) {
    // calendar days left, counted on Colombia's date (not hours), so it drops by one every midnight
    let today;
    try { today = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date()); }
    catch (e) { const n = new Date(); today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; }
    const d = Math.round((Date.UTC(2027, 1, 27) - Date.parse(today + 'T00:00:00Z')) / 864e5);
    document.querySelectorAll('[data-days]').forEach(el => {
      const p = el.closest('.count'); if (!p) return;
      if (d < 0) { p.style.display = 'none'; return; }
      p.innerHTML = d > 1 ? `Faltan <b data-days>${d}</b> <span data-days-txt>días para celebrar juntos</span>`
        : d === 1 ? `Falta <b data-days>1</b> <span data-days-txt>día. ¡Es mañana!</span>`
        : `<b data-days>¡Hoy!</b> <span data-days-txt>es el gran día</span>`;
    });
    const cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Boda de Jonathan y Angie') +
      '&dates=20270227T203000Z/20270228T020000Z&location=' + encodeURIComponent('Finca vereda El Llano, Copacabana, Antioquia') +
      '&details=' + encodeURIComponent('Cómo llegar: https://maps.app.goo.gl/91y49u6mtrJPeEza6');
    document.querySelectorAll('[data-cal]').forEach(a => a.href = cal);
    document.querySelectorAll('[data-wa]').forEach(a => a.href = `https://wa.me/${WA}`);
    document.querySelectorAll('[data-rsvp]').forEach(f => {
      if (prefillName) f.nombre.value = guest();
      const N = seats(), sel = f.cuantos;
      if (sel) { for (let i = N; i >= 1; i--) sel.add(new Option(i === 1 ? '1 persona' : `${i} personas`, i)); if (N === 1) f.querySelector('.howmany').hidden = true; }
      const upd = () => {
        const n = f.nombre.value.trim() || '(tu nombre)', si = f.va.value === 'si', c = sel ? +sel.value : 1, m = f.msg.value.trim();
        if (sel) f.querySelector('.howmany').style.display = si && N > 1 ? '' : 'none';
        let t = si ? (c > 1 ? `¡Hola, Angie! Somos ${n}. Con mucha alegría confirmamos que asistiremos ${c} personas a la celebración de ustedes el 27 de febrero. ¡Nos vemos allá!`
                            : `¡Hola, Angie! Soy ${n}. Con mucha alegría confirmo que asistiré a la celebración de ustedes el 27 de febrero. ¡Nos vemos allá!`)
                   : (N > 1 ? `¡Hola, Angie! Somos ${n}. Lamentablemente no podremos acompañarlos el 27 de febrero, pero les enviamos todo nuestro cariño a ti y a Jonathan.`
                           : `¡Hola, Angie! Soy ${n}. Lamentablemente no podré acompañarlos el 27 de febrero, pero les envío todo mi cariño a ti y a Jonathan.`);
        if (m) t += `\n\n${(si ? c : N) > 1 ? 'Les dejamos este mensaje' : 'Les dejo este mensaje'}:\n“${m}”`;
        f.querySelector('[data-wa]').href = `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
      };
      f.addEventListener('input', upd); f.addEventListener('submit', e => e.preventDefault()); upd();
    });
  }
  return {$, esc, guest, seats, mountEnvelope, blocks, wire};
})();
