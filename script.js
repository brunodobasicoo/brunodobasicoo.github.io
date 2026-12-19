(() => {
  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rato = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const raiz = document.documentElement;

  document.getElementById('ano').textContent = new Date().getFullYear();

  /* Luz do fundo que segue o rato */
  if (rato && !menosMovimento) {
    let alvoX = innerWidth / 2, alvoY = innerHeight * 0.3, x = alvoX, y = alvoY;
    addEventListener('pointermove', e => { alvoX = e.clientX; alvoY = e.clientY; }, { passive: true });
    const animar = () => {
      x += (alvoX - x) * 0.08;
      y += (alvoY - y) * 0.08;
      raiz.style.setProperty('--mx', x + 'px');
      raiz.style.setProperty('--my', y + 'px');
      requestAnimationFrame(animar);
    };
    animar();
  }

  /* Barra de progresso, topo com fundo e linha do percurso */
  const progresso = document.querySelector('.progresso');
  const topo = document.querySelector('.topo');
  const linha = document.querySelector('.linha');
  const aoDescer = () => {
    const max = document.body.scrollHeight - innerHeight;
    progresso.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    topo.classList.toggle('com-fundo', scrollY > 20);
    if (linha) {
      const r = linha.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / r.height));
      linha.style.setProperty('--desenho', menosMovimento ? 1 : p);
    }
  };
  addEventListener('scroll', aoDescer, { passive: true });
  addEventListener('resize', aoDescer);
  aoDescer();

  /* Elementos que aparecem ao descer */
  const revelar = document.querySelectorAll('.revelar');
  const intro = document.querySelector('.intro');
  if ('IntersectionObserver' in window && !menosMovimento) {
    const obs = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('visivel');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    // atraso em cascata para os cartões lado a lado
    document.querySelectorAll('.grelha-projetos .projeto').forEach((c, i) => {
      if (!intro.contains(c)) c.style.setProperty('--atraso', (i % 2) * 0.12 + 's');
    });
    revelar.forEach(el => obs.observe(el));
  } else {
    revelar.forEach(el => el.classList.add('visivel'));
  }

  /* Palavra que vai mudando no título */
  const rot = document.querySelector('.rot-texto');
  const frases = ['negócios reais.', 'restaurantes.', 'pessoas reais.', 'o dia a dia.'];
  if (rot && !menosMovimento) {
    let i = 0;
    setInterval(() => {
      rot.classList.add('sair');
      setTimeout(() => {
        i = (i + 1) % frases.length;
        rot.textContent = frases[i];
        rot.classList.remove('sair');
        rot.classList.add('preparar');
        void rot.offsetWidth; // força o navegador a aplicar o estado inicial
        rot.classList.remove('preparar');
      }, 380);
    }, 2800);
  }

  /* Números a contar */
  const contadores = document.querySelectorAll('.contador');
  const contar = el => {
    const alvo = +el.dataset.alvo;
    if (menosMovimento) { el.textContent = alvo; return; }
    const inicio = performance.now(), dur = 1400;
    const passo = t => {
      const p = Math.min(1, (t - inicio) / dur);
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  setTimeout(() => contadores.forEach(contar), menosMovimento ? 0 : 1300);

  /* Terminal que "liga" quando aparece */
  const terminal = document.querySelector('.terminal');
  if (terminal) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((e, o) => {
        if (e[0].isIntersecting) { terminal.classList.add('ligado'); o.disconnect(); }
      }, { threshold: 0.6 }).observe(terminal);
    } else terminal.classList.add('ligado');
  }

  /* Cartões: luz que segue o rato e inclinação 3D */
  if (rato && !menosMovimento) {
    document.querySelectorAll('.projeto').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--px', px * 100 + '%');
        card.style.setProperty('--py', py * 100 + '%');
        const forca = card.classList.contains('grande') ? 2 : 4;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * forca}deg) rotateY(${(px - 0.5) * forca}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });

    /* Botões "magnéticos" */
    document.querySelectorAll('.magnetico').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* Menu: marca a secção onde estamos */
  const ligacoes = [...document.querySelectorAll('.topo nav a')];
  const indicador = document.querySelector('.indicador');
  const moverIndicador = a => {
    if (!a) { indicador.style.opacity = 0; return; }
    indicador.style.opacity = 1;
    indicador.style.width = a.offsetWidth + 'px';
    indicador.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const seccoes = ligacoes.map(a => document.querySelector(a.getAttribute('href')));
  const marcarAtiva = () => {
    let atual = null;
    seccoes.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) atual = ligacoes[i]; });
    if (innerHeight + scrollY >= document.body.scrollHeight - 4) atual = ligacoes[ligacoes.length - 1];
    ligacoes.forEach(a => a.classList.toggle('ativo', a === atual));
    moverIndicador(atual);
  };
  addEventListener('scroll', marcarAtiva, { passive: true });
  addEventListener('resize', marcarAtiva);
  marcarAtiva();
})();
