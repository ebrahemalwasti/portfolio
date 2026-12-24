// Sample three closed curves in 3D, wrapping fine, rotating elliptical
// cross-sections around each spine. No network assets or GPU context needed.
const tau = 2 * Math.PI;
const { sin, cos } = Math;
const names = ["Trefoil knot", "Orbital wave", "Torus link"];
const strands = 144,
  steps = 320;
function makeForm(type: number) {
  const points = new Float32Array(strands * (steps + 1) * 3);
  let k = 0;
  for (let j = 0; j < strands; j++) {
    const a = (tau * j) / strands;
    for (let i = 0; i <= steps; i++) {
      const t = (tau * i) / steps;
      let x = sin(t) + 2 * sin(2 * t),
        y = cos(t) - 2 * cos(2 * t) + 0.36,
        z = -1.2 * sin(3 * t);
      if (type === 1) {
        x = 2.42 * cos(t);
        y = 2.42 * sin(t);
        z = 1.5 * sin(4 * t);
      }
      if (type === 2) {
        x = (2.15 + 0.91 * cos(5 * t)) * cos(2 * t);
        y = (2.15 + 0.91 * cos(5 * t)) * sin(2 * t);
        z = 1.1 * sin(5 * t);
      }
      const winding = type === 1 ? t : 2 * t;
      const twist = (type === 1 ? 3 : 4) * t + 0.42 * cos(3 * t);
      const w = (type === 2 ? 0.65 : 1.14) * cos(a + 0.26 * sin(3 * t + a));
      const h = (type === 1 ? 0.88 : 0.57) * sin(a);
      const radial = w * cos(twist) - h * sin(twist);
      points[k++] = x + radial * (type === 0 ? sin(winding) : cos(winding));
      points[k++] = y + radial * (type === 0 ? -cos(winding) : sin(winding));
      points[k++] = z + w * sin(twist) + h * cos(twist);
    }
  }
  return points;
}
export function initForms() {
  const canvas = document.querySelector<HTMLCanvasElement>("#weave");
  const ctx = canvas?.getContext("2d");
  const button = document.querySelector<HTMLButtonElement>("#motion");
  const title = document.getElementById("figure-title"),
    number = document.getElementById("figure-no");
  if (!canvas || !ctx || !button || !title || !number) return;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !media.matches,
    visible = true,
    frame = 0,
    angle = 0,
    index = 0,
    last = 0,
    px = 0,
    py = 0,
    ax = 0,
    ay = 0;
  let points = makeForm(0);
  const projected = new Float32Array(points.length);
  const draw = () => {
    const { width: w, height: h } = canvas;
    if (!w || !h) return;
    const light = document.documentElement.dataset.theme === "light";
    const yaw = 0.18 + 0.37 * sin(angle * 0.72) + ax,
      pitch = (index === 1 ? 1.01 : 0.36) + 0.31 * sin(angle * 0.83) + ay;
    const roll = (index === 0 ? -0.43 : 0.38) + 0.21 * sin(angle * 0.46);
    const cy = cos(yaw),
      sy = sin(yaw),
      cx = cos(pitch),
      sx = sin(pitch),
      cr = cos(roll),
      sr = sin(roll);
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity;
    for (let i = 0; i < points.length; i += 3) {
      const x = points[i] ?? 0,
        y = points[i + 1] ?? 0,
        z = points[i + 2] ?? 0;
      const X = x * cy - z * sy,
        Z = x * sy + z * cy,
        Y = y * cx - Z * sx,
        depth = y * sx + Z * cx;
      const scale = 1 / (1 - 0.062 * depth);
      const u = (X * cr - Y * sr) * scale,
        v = (X * sr + Y * cr) * scale;
      x0 = Math.min(x0, u);
      x1 = Math.max(x1, u);
      y0 = Math.min(y0, v);
      y1 = Math.max(y1, v);
      projected[i] = u;
      projected[i + 1] = v;
      projected[i + 2] = depth;
    }
    const size = Math.min((0.89 * w) / (x1 - x0), (0.89 * h) / (y1 - y0));
    ctx.resetTransform();
    ctx.clearRect(0, 0, w, h);
    ctx.translate(w / 2 - (size * (x0 + x1)) / 2, h / 2 - (size * (y0 + y1)) / 2);
    const ink = ctx.createLinearGradient(x0 * size, y0 * size, x1 * size, y1 * size);
    const colors = light
      ? ["#36247f", "#4d36be", "#8359d4", "#3549c7", "#6853c6"]
      : ["#768dff", "#9e85ff", "#f4d4ff", "#ab7afe", "#577dfa"];
    colors.forEach((color, i) => ink.addColorStop(i / 4, color));
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    ctx.strokeStyle = ink;
    const pixel = w / 690;
    // Segments at different depths catch different levels of light.
    for (let j = 0; j < strands; j++) {
      const phase = (j / strands) * tau + angle;
      const bright = 0.6 + 0.4 * cos(phase * 4);
      ctx.lineWidth = (j % 9 === 0 ? 1.07 : 0.61) * pixel;
      for (let start = 0; start < steps; start += 20) {
        const offset = (j * (steps + 1) + start) * 3;
        const z = projected[offset + 32] ?? 0;
        ctx.globalAlpha = Math.min(
          0.93,
          (0.15 + bright * 0.28) * (light ? 1.44 : 1) * Math.max(0.18, 1 + 0.27 * z),
        );
        ctx.beginPath();
        for (let n = offset; n <= offset + 60; n += 3)
          ctx.lineTo((projected[n] ?? 0) * size, (projected[n + 1] ?? 0) * size);
        ctx.stroke();
      }
    }
    // Deterministic particles, some tracing the curve and others dispersing.
    ctx.fillStyle = light ? "#45239e" : "#dfcfff";
    let seed = 7821;
    const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
    for (let j = 0; j < 6500; j++) {
      const id = Math.floor(random() * strands);
      const t = Math.floor(random() * steps + angle * (6 + (id % 8))) % steps;
      const i = 3 * (id * (steps + 1) + t);
      const d = (j % 4 === 0 ? 1.07 : 0.19) * random() ** 2;
      const x = (projected[i] ?? 0) + d * (random() - 0.5) * 2;
      const y = (projected[i + 1] ?? 0) + d * (random() - 0.5) * 2;
      const r = (0.5 + 1.75 * random() ** 4) * pixel;
      ctx.globalAlpha = Math.max(
        0.05,
        0.3 + 0.35 * random() + 0.12 * (projected[i + 2] ?? 0) - d * 0.28,
      );
      ctx.fillRect(x * size, y * size, r, r);
    }
    ctx.globalAlpha = 1;
  };
  const resize = () => {
    const ratio = Math.min(1.8, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    draw();
    canvas.classList.add("ready");
  };
  const tick = (now: number) => {
    if (!visible || document.hidden || !playing) return;
    if (now - last >= 40) {
      angle += Math.min(now - last, 75) * 0.00038;
      last = now;
      ax += (px - ax) * 0.09;
      ay += (py - ay) * 0.09;
      draw();
    }
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    button.classList.toggle("paused", !playing);
    button.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  };
  const change = (step: number) => {
    index = (index + step + names.length) % names.length;
    title.textContent = names[index] ?? "";
    number.textContent = "FIG. 0" + (index + 1);
    points = makeForm(index);
    angle = 0;
    ax = ay = 0;
    draw();
  };
  document.getElementById("previous-form")?.addEventListener("click", () => change(-1));
  document.getElementById("next-form")?.addEventListener("click", () => change(1));
  button.addEventListener("click", () => {
    playing = !playing;
    sync();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    px = (e.offsetX / canvas.clientWidth - 0.5) * 1.45;
    py = (e.offsetY / canvas.clientHeight - 0.5) * 1.45;
  });
  canvas.addEventListener("pointerleave", () => {
    px = py = 0;
  });
  media.addEventListener("change", () => {
    playing = !media.matches;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    sync();
  }).observe(canvas);
  resize();
  sync();
}
