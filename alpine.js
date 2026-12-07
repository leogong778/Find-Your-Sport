(() => {
  const cover = document.querySelector('.cover');
  const sequence = document.querySelector('.sequence');
  const mountain = cover.querySelector('.mountains');
  const skier = cover.querySelector('.athlete');
  const copy = cover.querySelector('.copy');
  const toggle = cover.querySelector('.motion');
  const canvas = cover.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const motionSetting = matchMedia('(prefers-reduced-motion: reduce)');
  const backgrounds = cover.querySelector('.landscapes');
  const switcher = cover.querySelector('.scene-switch');
  const titleLines = Array.from(copy.querySelectorAll('h1 span'));
  const intro = copy.querySelector('.intro');
  const scenes = [
    { name: 'Skiing', key: 'skiing', title: ['Move', 'Your Way'], intro: 'Six quick questions. Two activities that fit your day.' },
    { name: 'Basketball', key: 'basketball', title: ['Find', 'Your Game'], intro: 'Shoot around solo or get a pickup game going.' },
    { name: 'Cycling', key: 'cycling', title: ['Ride', 'Your Way'], intro: 'Make time for a quick spin or a longer ride.' },
    { name: 'Hiking', key: 'hiking', title: ['Take', 'The Trail'], intro: 'Find a route that suits your pace and the time you have.' },
    { name: 'Swimming', key: 'swimming', title: ['Find', 'Your Rhythm'], intro: 'Swim a few easy laps or build up to a longer session.' },
  ];
  let selected = 0;
  let sceneTime = 0;
  let requested = 0;
  let layerOrder = 0;
  let clearLayers;
  let contentAnimations = [];
  const layers = scenes.map(({ key }, index) => {
    if (index === 0) return null;
    const layer = document.createElement('img');
    layer.className = 'scene scene-' + key;
    layer.alt = '';
    layer.decoding = 'async';
    layer.src = 'hero-' + key + '.jpg';
    backgrounds.append(layer);
    return { layer, ready: layer.decode().then(() => true, () => false) };
  });
  const buttons = scenes.map(({ name }, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.setAttribute('aria-pressed', String(index === 0));
    button.addEventListener('click', () => selectScene(index));
    switcher.append(button);
    return button;
  });

  function animateCopy(previous, next) {
    contentAnimations.forEach(animation => animation.cancel());
    contentAnimations = [];
    const { title, intro: caption, key } = scenes[next];
    titleLines.forEach((line, i) => { line.textContent = title[i]; });
    intro.textContent = caption;
    cover.dataset.scene = key;
    if (motionSetting.matches || !intro.animate) return;

    const slide = next === 1 ? 28 : previous === 1 ? -28 : 0;
    contentAnimations = [...titleLines, intro].map((element, i) => element.animate([
      { opacity: 0, transform: 'translate(' + slide + 'px, ' + (18 + i * 3) + 'px)' },
      { opacity: 1, transform: 'translate(0, 0)' },
    ], { duration: 570, delay: 60 + i * 65, easing: 'cubic-bezier(.19, 1, .22, 1)', fill: 'backwards' }));
  }

  async function selectScene(index) {
    requested = index;
    sceneTime = 0;
    if (index === selected) return;
    const next = layers[index];
    if (next && !(await next.ready)) {
      if (requested === index) requested = selected;
      return;
    }
    if (requested !== index || selected === index) return;
    const previous = selected;
    selected = index;
    clearTimeout(clearLayers);
    function hideInactive() {
      layers.forEach((entry, i) => {
        if (entry && i !== selected) entry.layer.classList.remove('shown');
      });
    }
    if (next) {
      // Keep the outgoing photo in place until the new image covers it.
      next.layer.style.zIndex = ++layerOrder;
      next.layer.classList.add('shown');
      clearLayers = setTimeout(hideInactive, 900);
    } else {
      hideInactive();
    }
    cover.classList.toggle('alternate', index !== 0);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    animateCopy(previous, selected);
  }

  let touchStart;
  cover.addEventListener('touchstart', event => { touchStart = event.touches[0]; }, { passive: true });
  cover.addEventListener('touchend', event => {
    if (!touchStart || event.target.closest('button, a')) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      selectScene((requested + (dx < 0 ? 1 : -1) + scenes.length) % scenes.length);
    }
  }, { passive: true });
  let paused = motionSetting.matches;
  let visible = true;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let width, height, size, left, top, travel;
  let mouseX = 0, mouseY = 0, aimX = 0, aimY = 0, scroll = 0;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const particles = Array.from({ length: 215 }, (_, index) => ({
    phase: Math.random(), x: Math.random(), y: Math.random(),
    depth: .2 + Math.random() * .8, spray: index < 135,
  }));

  function resize() {
    width = cover.clientWidth;
    height = cover.clientHeight;
    size = skier.offsetWidth;
    left = skier.offsetLeft;
    top = skier.offsetTop;
    travel = sequence.offsetHeight - height;
    const ratio = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (paused) paint(0);
  }

  function paint(dt) {
    const smooth = 1 - Math.exp(-dt * 6);
    const target = travel > 0 ? clamp(-sequence.getBoundingClientRect().top / travel, 0, 1) : 0;
    scroll += (target - scroll) * smooth;
    mouseX += (aimX - mouseX) * smooth;
    mouseY += (aimY - mouseY) * smooth;
    const drift = Math.sin(elapsed * .62);
    const lean = Math.sin(elapsed * .85);
    const scale = 1 + scroll * .22 + drift * .012;
    const shiftX = size * (mouseX * .046 - scroll * .16 - lean * .012);
    const shiftY = size * (mouseY * .026 + scroll * .04 + drift * .006);
    mountain.style.transform = 'translate3d(' + (-mouseX * width * .018) + 'px,' +
      (-mouseY * height * .016 - scroll * height * .03) + 'px,0) scale(' + (1.015 + scroll * .1) + ')';
    skier.style.transform = 'translate3d(' + shiftX + 'px,' + shiftY + 'px,0) scale(' + scale + ')';
    copy.style.transform = 'translate3d(' + (-mouseX * 5) + 'px,' + (-scroll * height * .115) + 'px,0)';
    copy.style.opacity = 1 - .25 * scroll;
    backgrounds.style.transform = 'translate3d(' + (-mouseX * width * .012) + 'px,' +
      (-mouseY * height * .014) + 'px,0) scale(' + (1.055 + .022 * drift + .09 * scroll) + ')';
    if (selected !== 0 || !ctx) return;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#f4fbff';
    ctx.lineCap = 'round';
    const originX = left + shiftX + size * .47;
    const originY = top + shiftY + size * .77;
    const span = size * scale;
    for (const flake of particles) {
      const depth = flake.depth;
      const speed = .65 + depth;
      let x, y, dx, dy, opacity;
      if (flake.spray) {
        // A burst starts at the ski edges, rises and falls behind the turn.
        const age = (flake.phase + elapsed * speed * .64 + scroll * .55) % 1;
        const lift = .17 + flake.y * .66;
        const push = .33 + flake.x * .61;
        x = originX + span * (-.18 + flake.y * .38 + age * push);
        y = originY + span * (.13 - flake.y * .09 - lift * age + .49 * age * age);
        dx = push * span * .009 * depth;
        dy = (.98 * age - lift) * span * .009 * depth;
        opacity = Math.sin(age * Math.PI) * .78;
      } else {
        const age = (flake.phase + elapsed * speed * .105 + scroll * .24) % 1;
        x = (flake.x * 1.6 - .35 + age * .42 - mouseX * depth * .08) * width;
        y = (age * 1.2 - .1 + mouseY * depth * .03) * height;
        dx = (2 + scroll * 8) * depth;
        dy = dx * 1.7;
        opacity = depth * (x < width * .49 ? .25 : .57);
      }
      ctx.globalAlpha = opacity;
      ctx.lineWidth = .5 + depth * depth * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
      ctx.stroke();
    }
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    elapsed += dt;
    if (requested === selected && !document.querySelector('dialog[open]') &&
        !switcher.matches(':focus-within, :hover') && !cover.querySelector('.hero-actions:focus-within')) {
      sceneTime += dt;
      if (sceneTime >= 8) selectScene((selected + 1) % scenes.length);
    }
    paint(dt);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
    toggle.dataset.paused = String(paused);
    toggle.title = paused ? 'Play motion' : 'Pause motion';
    toggle.setAttribute('aria-label', toggle.title);
    if (paused) {
      scroll = mouseX = mouseY = 0;
      paint(0);
    }
  }

  cover.addEventListener('pointermove', (event) => {
    if (paused || event.pointerType === 'touch') return;
    const bounds = cover.getBoundingClientRect();
    aimX = 2 * (event.clientX - bounds.left) / width - 1;
    aimY = 2 * (event.clientY - bounds.top) / height - 1;
  });
  cover.addEventListener('pointerleave', () => { aimX = aimY = 0; });
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  motionSetting.addEventListener('change', () => { paused = motionSetting.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(cover);
  }
  toggle.hidden = false;
  resize();
  sync();
})();
