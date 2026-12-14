// A lakeside diorama. Distances in the scene are relative to the near shore.
const canvas = document.querySelector('.night-scene');
const motion = document.querySelector('.scene-motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ctx = canvas.getContext('2d', { alpha: false });
const tau = 2 * Math.PI;

function gradient(paint, colors) {
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  return paint;
}

function glow(c, x, y, radius, color) {
  c.fillStyle = gradient(c.createRadialGradient(x, y, 0, x, y, radius), [color, color.slice(0, 7) + '00']);
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function polygon(c, color, points) {
  c.fillStyle = color;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  c.fill();
}

function pine(c, x, y, height, color, random) {
  const top = y - height;
  c.fillStyle = color;
  c.fillRect(x - height * 0.009, top + height * 0.1, height * 0.018, height * 0.92);
  for (const side of [-1, 1]) {
    const boughs = [[x, top]];
    const branches = height > 60 ? 42 : 9;
    for (let i = 1; i <= branches; i++) {
      const t = i / branches;
      const branch = height * t ** 0.8 * (0.1 + random() * 0.085) * side;
      const tip = top + height * t * 0.93;
      boughs.push([x + branch, tip], [x + branch * 0.65, tip - height * 0.019]);
      if (branches > 9) {
        boughs.push([x + branch * 0.81, tip + height * 0.01], [x + branch * 0.56, tip - height * 0.02]);
      }
    }
    boughs.push([x, y - height * 0.12]);
    polygon(c, color, boughs);
  }
}

// Project the timber frame, roof and windows from the cabin's local axes.
function cabin(c, x, y, scale, eye) {
  const project = ([u, v, w]) => {
    const depth = 800 + w * 0.82 - u * 0.57;
    const perspective = 800 / depth;
    return [x + scale * (u * 0.82 + w * 0.57 - eye) * perspective, y + scale * ((52 - v) * perspective - 52)];
  };
  function face(color, ...points) {
    polygon(c, color, points.map(project));
  }
  function wall(color, u, w, du, dw, base, height) {
    face(color, [u, base, w], [u + du, base, w + dw], [u + du, base + height, w + dw], [u, base + height, w]);
  }
  const [left, right, back] = [-94, 38, 132];
  wall('#422535', left, 0, 132, 0, 0, 82);
  wall('#2c1d31', right, 0, 0, back, 0, 82);
  face('#54303b', [left, 81, 0], [-28, 154, 0], [right, 81, 0]);
  for (let j = 4; j < 80; j += 6) {
    wall('#180f2277', left, 0, 132, 0, j, 1.4);
    wall('#180f2277', right, 0, 0, back, j, 1.4);
  }
  face('#392b43', [-28, 156, -15], [-28, 156, 144], [52, 72, 144], [52, 72, -15]);
  for (let i = -14; i < 144; i += 9) {
    face('#21162938', [-28, 156, i], [-28, 156, i + 2], [52, 72, i + 2], [52, 72, i]);
  }
  for (const end of [-108, 52]) {
    face('#241929', [-28, 156, -15], [end, 72, -15], [end, 64, -15], [-28, 148, -15]);
    face('#c68073', [-28, 158, -15], [end, 74, -15], [end, 71, -15], [-28, 155, -15]);
  }
  wall('#352134', -4, 89, 19, 0, 123, 41);
  wall('#21182c', 15, 89, 0, 19, 123, 41);
  wall('#21182c', -7, 89, 26, 0, 162, 5);

  function windowPane(u, w, du, dw, base, height) {
    const [cx, cy] = project([u + du / 2, base + height / 2, w + dw / 2]);
    glow(c, cx, cy, 52 * scale, '#ff782255');
    const light = gradient(c.createLinearGradient(cx, cy - (height * scale) / 2, cx, cy + (height * scale) / 2), [
      '#ffaf4e',
      '#fff6ae',
      '#ff913d',
    ]);
    wall(light, u, w, du, dw, base, height);
    wall('#72342c', u, w, du, dw, base + height * 0.57, 2);
    wall('#72342c', u + du * 0.46, w + dw * 0.46, du * 0.08, dw * 0.08, base, height);
  }
  windowPane(-40, 0, 24, 0, 92, 24);
  windowPane(-77, 0, 28, 0, 30, 34);
  windowPane(-9, 0, 28, 0, 30, 34);
  windowPane(-39, 0, 22, 0, 12, 53);
  for (const w of [18, 60, 102]) windowPane(right, w, 0, 21, 31, 31);
  wall('#29192a', left - 8, -21, 148, 0, 7, 6);
  wall('#25162b', right + 8, -21, 0, 162, 7, 6);
  for (let u = left; u <= right; u += 11) {
    if (u < -45 || u > -11) wall('#29192a', u, -20, 2, 0, 11, 21);
  }
  for (const u of [left, -11]) wall('#2c1726', u, -20, 49, 0, 31, 3);
  for (const u of [left, right]) wall('#281729', u, -13, 4, 0, 7, 71);
  for (let step = 0; step < 4; step++) {
    wall('#925243', -45, -24 - step * 5, 34, 0, 9 - step * 3, 1.6);
  }
  // A low garland of lights across the porch.
  for (let i = 0; i <= 12; i++) {
    const [px, py] = project([left + i * 11, 79 - 8 * Math.sin((i * Math.PI) / 12), -14]);
    glow(c, px, py, 9 * scale, '#ff912581');
    c.fillStyle = '#ffda92';
    c.beginPath();
    c.arc(px, py, 1.45 * scale, 0, tau);
    c.fill();
  }
}

// Recreate the same landscape on resize.
function landscape(width, height, ratio) {
  let seed = 21;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const narrow = width <= 900;
  const s = narrow ? Math.min(width / 700, 0.85) : Math.min(width / 1430, height / 820);
  const shore = Math.round(height - (narrow ? 151 + s * 113 : 122 + s * 148));
  const moon = width * (narrow ? 0.33 : 0.655);
  const skyY = shore - s * (narrow ? 276 : 313);
  const lodge = width * (narrow ? 0.705 : 0.814);

  // Leave space at both edges for camera movement. Paint the distant sky,
  // mountain ridges and forest once, with a separate plane for the headland.
  function layer(h) {
    const buffer = document.createElement('canvas');
    buffer.width = Math.ceil((width + 64) * ratio);
    buffer.height = Math.ceil(h * ratio);
    const c = buffer.getContext('2d');
    c.setTransform(ratio, 0, 0, ratio, 32 * ratio, 0);
    return c;
  }
  const sky = layer(shore);
  const moonRadius = 49 * s;
  const colors = ['#15162f', '#312a53', '#79517a', '#e9988c', '#ffcf99'];
  sky.fillStyle = gradient(sky.createLinearGradient(0, skyY - 280 * s, 0, shore - 25 * s), colors);
  sky.fillRect(-32, 0, width + 64, shore);
  const stars = [];
  for (let i = 0; i < (width * shore) / 1250; i++) {
    const x = random() * width,
      y = random() * shore;
    const r = random() ** 5 * 1.3 + 0.35;
    sky.globalAlpha = random() * 0.88;
    if (Math.hypot(x - moon, y - skyY) < moonRadius + 4) continue;
    sky.fillStyle = '#fff4df';
    sky.beginPath();
    sky.arc(x, y, r, 0, tau);
    sky.fill();
    if (r > 1.13 && y < skyY + 35 * s && (!narrow || y > skyY - 82 * s)) stars.push({ x, y });
  }
  sky.globalAlpha = 1;
  glow(sky, moon, skyY, 310 * s, '#ffae7973');
  // Tilt the lit edge toward the lake and keep the halo on that side.
  sky.save();
  sky.translate(moon, skyY);
  sky.rotate(-0.55);
  glow(sky, -20 * s, 0, 112 * s, '#ffcf8677');
  glow(sky, -30 * s, 0, 68 * s, '#ffe1a988');
  // Join two equal-radius arcs at the tips of the crescent.
  const offset = moonRadius * 0.64;
  const tip = Math.acos(offset / (2 * moonRadius));
  sky.fillStyle = '#fff1d0';
  sky.beginPath();
  sky.arc(0, 0, moonRadius, tip, tau - tip);
  sky.arc(offset, 0, moonRadius, Math.PI + tip, Math.PI - tip, true);
  sky.fill();
  sky.restore();

  // Long wisps of mist catch the last light above the mountain peaks.
  sky.save();
  sky.scale(1, 0.08);
  for (let i = 0; i < 90; i++) {
    const x = random() * width,
      y = skyY + (random() * 215 - 77) * s;
    glow(sky, x, y / 0.08, (40 + random() * 198) * s, '#ffcbab23');
  }
  sky.restore();

  function ridge(level, amplitude, color, trees) {
    const points = [[-32, shore]];
    let drift = 0;
    for (let x = -32; x <= width + 36; x += 2) {
      const d = (x - moon) / s;
      drift = drift * 0.93 + (random() - 0.5) * 5;
      const peak = Math.sin(d / 85 + level) + 0.35 * Math.sin(d / 34) + 0.18 * Math.sin(d / 15);
      const y = shore - s * (level + Math.min(90, Math.abs(d) * 0.22) + amplitude * peak + drift);
      points.push([x, y]);
      if (trees && random() > 0.32) pine(sky, x, y + 4, s * trees * (0.25 + random()), color, random);
    }
    points.push([width + 36, shore]);
    polygon(sky, color, points);
  }
  ridge(138, 24, '#945d7a', 0);
  ridge(103, 20, '#674666', 0);
  ridge(65, 17, '#46355a', 16);
  ridge(22, 7, '#302744', 22);
  sky.fillStyle = gradient(sky.createLinearGradient(0, shore - 65 * s, 0, shore), ['#e8a2ae00', '#ebaeaa55']);
  sky.fillRect(-32, shore - 65 * s, width + 64, 65 * s);
  const bluff = layer(shore);
  const start = lodge - 197 * s;
  for (let i = 0; i < 2; i++) {
    const color = i ? '#19172b' : '#292038';
    for (let x = start; x < width + 65; x += s * (3 + random() * 13)) {
      const distance = (x - lodge) / s;
      const rise = Math.max(0, Math.min(1, (distance + 197) / 44, (Math.abs(distance) - 55) / 116));
      pine(bluff, x, shore, s * (16 + rise * (90 + random() * 235)), color, random);
    }
  }
  polygon(bluff, '#1b1426', [
    [start - 18 * s, shore],
    [start + 35 * s, shore - 19 * s],
    [lodge, shore - 26 * s],
    [lodge + 150 * s, shore - 51 * s],
    [width + 32, shore - 76 * s],
    [width + 32, shore],
  ]);
  const frame = layer(shore);
  for (let i = 0; i < 12; i++) {
    const x = width - (random() * 91 - 35) * s;
    pine(frame, x, shore + 8 * s, (155 + random() * 287) * s, '#131324', random);
  }
  for (let i = 0; i < 44; i++) {
    const d = random() * 136;
    pine(frame, width - d * s, shore, s * (5 + random() * 38), '#131324', random);
  }
  const lights = Array.from({ length: 180 }, () => ({
    x: random(),
    y: random(),
    z: random(),
    phase: random() * tau,
  }));
  const lake = gradient(ctx.createLinearGradient(0, shore, 0, height), ['#49365433', '#271f4299', '#191629']);
  // Only sample the lower strip of the landscape, at water resolution.
  const reflection = document.createElement('canvas');
  reflection.width = width;
  reflection.height = height - shore;
  const water = reflection.getContext('2d');
  return function draw(time, eye) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    function paint(c, offset) {
      ctx.drawImage(c.canvas, -32 + offset, 0, c.canvas.width / ratio, c.canvas.height / ratio);
    }
    paint(sky, 0);
    for (const { x, y } of stars) {
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 1.2 + x);
      glow(ctx, x, y, 6, '#ffe8b9');
    }
    ctx.globalAlpha = 1;
    const shift = -eye * s;
    paint(bluff, shift);
    cabin(ctx, lodge, shore - 16 * s, s, eye);
    paint(frame, shift * 1.65);
    for (let i = 0; i < 9; i++) {
      const t = (time * 0.085 + i / 9) % 1;
      ctx.globalAlpha = 1 - t;
      glow(
        ctx,
        lodge + shift + s * (54 - 64 * t + 10 * Math.sin(6 * t + time * 0.56)),
        shore - s * (195 + 125 * t),
        s * (11 + 37 * t),
        '#f6d6c230',
      );
    }
    ctx.globalAlpha = 1;

    // Mirror the shoreline in narrow, moving bands. The ripples broaden
    // toward the viewer while the distant water stays nearly still.
    water.drawImage(
      canvas,
      0,
      (shore - reflection.height) * ratio,
      canvas.width,
      reflection.height * ratio,
      0,
      0,
      width,
      reflection.height,
    );
    ctx.fillStyle = '#261b39';
    ctx.fillRect(0, shore, width, height - shore);
    for (let y = 0; y < reflection.height; ) {
      const size = 1 + Math.floor(y / 44);
      const wave = Math.sin(6 * y + time * 1.3) + 0.7 * Math.sin(0.25 * y - time * 1.5);
      const spread = 2 + Math.min(y / 14, 13);
      const dx = spread * wave;
      ctx.drawImage(
        reflection,
        0,
        reflection.height - y - size,
        width,
        size,
        dx - spread * 2,
        shore + y,
        width + spread * 4,
        size + 0.6,
      );
      y += size;
    }
    ctx.fillStyle = lake;
    ctx.fillRect(0, shore, width, height - shore);
    for (const { x, y, z, phase } of lights) {
      const near = y * y;
      const offset = Math.sin(time + phase) * 6;
      ctx.fillStyle = '#ffcfb0';
      ctx.globalAlpha = (0.08 + 0.15 * z) * (1 - near);
      ctx.fillRect(x * width + offset, shore + near * 250 * s, (5 + near * 52) * s, 0.8);
      ctx.globalAlpha = (0.22 + 0.41 * Math.sin(phase + time) ** 2) * (1 - near);
      ctx.fillRect(
        moon + (x - 0.5) * (25 + near * 146) * s + offset,
        shore + s * (6 + near * 271),
        s * (2 + z * 33),
        s * (0.8 + near * 3),
      );
    }
    ctx.globalAlpha = 1;

    // Fireflies drift just above the water.
    for (const { x, y, z, phase } of lights) {
      if (x < 0.46 || z > 0.4) continue;
      const depth = 280 + z * 1450;
      const k = 800 / depth;
      const px = x * (width + 120) - 60 + k * s * (Math.sin(time * 0.45 + phase) * 13 - eye);
      const py = shore + s * (34 - 148 * y + Math.sin(phase + time * 0.62) * 15);
      ctx.globalAlpha = 0.34 + 0.32 * Math.sin(time + phase);
      glow(ctx, px, py, k * 6 * s, '#ffa940aa');
      ctx.fillStyle = '#ffde92';
      ctx.beginPath();
      ctx.arc(px, py, k * 0.75 * s, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

if (ctx) {
  let paused = reduced.matches;
  let visible = false;
  let draw;
  let time = 0;
  let eye = 0;
  let target = 0;
  let frame;
  let last = 0;

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 30 - 1) return;
    const dt = Math.min(0.06, (now - last) / 1000);
    time += dt;
    last = now;
    eye += (target + Math.sin(time * 0.22) * 3 - eye) * dt * 2;
    draw(time, eye);
  }

  function sync() {
    cancelAnimationFrame(frame);
    motion.classList.toggle('paused', paused);
    motion.title = paused ? motion.dataset.play : motion.dataset.pause;
    motion.setAttribute('aria-label', motion.title);
    if (visible && draw && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 2, 2100 / width);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    draw = landscape(width, height, ratio);
    draw(time, eye);
    motion.hidden = false;
    sync();
  }

  motion.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  canvas.parentElement.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') target = (event.clientX / innerWidth - 0.5) * 24;
  });
  canvas.parentElement.addEventListener('pointerleave', () => {
    target = 0;
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
}
