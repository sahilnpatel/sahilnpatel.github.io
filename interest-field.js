(() => {
  window.cleanupInterestField?.();
  const canvas = document.getElementById('interest-field');
  const map = canvas?.closest('.constellation-map');
  const ctx = canvas?.getContext('2d');
  if (!map || !ctx) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = ['#3582c7', '#67a5da', '#3b72ad'];
  const spacing = 12;
  const lifetime = 420;
  const stars = [];
  let last = null;
  let distanceToNext = 0;
  let index = 0;
  let frame = 0;

  function addStar(x, y, now) {
    stars.push({ x, y, born: now, radius: index % 3 === 0 ? 3.7 : 2.5, color: palette[index % palette.length] });
    index++;
    if (stars.length > 16) stars.shift();
  }

  function paint(now) {
    frame = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    while (stars.length && now - stars[0].born >= lifetime) stars.shift();
    for (const star of stars) {
      const remaining = 1 - Math.max(0, now - star.born) / lifetime;
      const r = star.radius * (.5 + .5 * remaining);
      const { x, y } = star;
      ctx.fillStyle = star.color;
      ctx.globalAlpha = remaining * .85;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
    }
    if (stars.length) frame = requestAnimationFrame(paint);
  }

  function follow(event) {
    if (event.pointerType === 'touch' || motion.matches) return;
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(bounds.width * scale);
    const height = Math.round(bounds.height * scale);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(width / bounds.width, 0, 0, height / bounds.height, 0, 0);
      last = null;
    }
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const now = performance.now();
    if (last) {
      const dx = x - last.x;
      const dy = y - last.y;
      const length = Math.hypot(dx, dy);
      while (distanceToNext <= length && length > 0) {
        const t = distanceToNext / length;
        addStar(last.x + t * dx, last.y + t * dy, now);
        distanceToNext += spacing;
      }
      distanceToNext -= length;
    } else {
      addStar(x, y, now);
      distanceToNext = spacing;
    }
    last = { x, y };
    if (!frame && stars.length) frame = requestAnimationFrame(paint);
  }

  function leave() { last = null; }

  function clear() {
    leave();
    cancelAnimationFrame(frame);
    frame = 0;
    stars.length = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  const events = new AbortController();
  const options = { passive: true, signal: events.signal };

  // Follow the chart's actual x coordinates, including on narrow screens.
  function prepareTrace() {
    const root = document.documentElement;
    if (motion.matches || root.hasAttribute('data-cassiopeia-seen') ||
        !window.IntersectionObserver || !CSS.supports('clip-path', 'inset(0)')) return;
    const line = map.querySelector('.constellation-lines');
    const nodes = Array.from(map.querySelectorAll('.constellation-node'));
    if (!line || nodes.length !== 5) return;
    nodes.forEach((node, i) => {
      line.style.setProperty('--point' + i, node.style.getPropertyValue('--x'));
      node.style.setProperty('--arrival', i * 360 + 'ms');
    });

    let visible = false;
    let ready = window.scrollY > 0;
    let timer;
    function stopWatching() {
      observer.disconnect();
      clearTimeout(timer);
      window.removeEventListener('scroll', allowTrace);
    }
    function finish() {
      stopWatching();
      delete map.dataset.trace;
    }
    function start() {
      if (!visible || !ready || map.dataset.trace !== 'waiting') return;
      stopWatching();
      root.dataset.cassiopeiaSeen = '';
      map.dataset.trace = 'playing';
    }
    function allowTrace() {
      ready = true;
      start();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .82;
      start();
    }, { threshold: .82 });
    map.dataset.trace = 'waiting';
    observer.observe(map);
    // On tall screens give the name animation time to finish unless the reader scrolls.
    if (!ready) {
      window.addEventListener('scroll', allowTrace, { ...options, once: true });
      timer = setTimeout(allowTrace, 4200);
    }
    map.addEventListener('animationend', event => {
      if (event.animationName === 'star-halo' && event.target === nodes.at(-1)) finish();
    }, options);
    motion.addEventListener('change', finish, options);
    events.signal.addEventListener('abort', finish, { once:true });
  }
  prepareTrace();

  map.addEventListener('pointermove', follow, options);
  map.addEventListener('pointerleave', leave, options);
  map.addEventListener('pointercancel', leave, options);
  motion.addEventListener('change', clear, options);
  document.addEventListener('visibilitychange', clear, options);
  window.cleanupInterestField = () => {
    events.abort();
    clear();
    delete window.cleanupInterestField;
  };
})();
