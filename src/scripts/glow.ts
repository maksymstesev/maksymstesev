const vertex = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';

const fragment = `
precision highp float;
uniform vec2 size, pointer;
uniform float time, dark, away;

void main() {
  vec2 u = gl_FragCoord.xy / size;
  vec2 q = (gl_FragCoord.xy - .5 * size) / max(min(size.x, size.y), size.x * .6);
  q += (pointer - .5) * .12;

  // Bend the plane a few times, then draw one soft wave across it.
  vec2 w = q * 1.5;
  for (float i = 1.; i < 4.; i++) {
    w.x += .55 / i * sin(i * 1.5 * w.y + time * .16 + i * 1.3);
    w.y += .5 / i * cos(i * 1.3 * w.x - time * .12 + i * .7);
  }
  float v = .5 + .5 * sin(w.x * 2.1 + w.y * 1.5 + .6);
  float g = pow(v, 1.9) * .66 + pow(v, 9.) * .16;

  // Keep the glow away from the words: right side on wide screens, top on tall ones.
  float wide = smoothstep(.8, 1.3, size.x / size.y);
  float side = mix(smoothstep(.42, .72, u.y), smoothstep(.42, .96, u.x + .3 * (u.y - .4)), wide);
  g *= mix(.12 + .88 * side, .32, away);
  // And off the menu along the top edge, which takes two rows on phones.
  g *= mix(.3, 1., smoothstep(mix(.1, 0., wide), mix(.3, .2, wide), 1. - u.y));

  // A little noise hides banding in the gradient.
  float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(vec3(mix(.965 - .8 * g, .035 + .93 * g, dark) + noise * .022), 1.);
}`;

/** Seconds since the visit began, so the glow carries on from page to page. */
function visitClock(): () => number {
  let start = Date.now();
  try {
    start = Number(sessionStorage.getItem('glow-start')) || start;
    sessionStorage.setItem('glow-start', String(start));
  } catch {
    // Storage is blocked: the glow restarts on each page.
  }
  return () => (Date.now() - start) / 1000;
}

export function startGlow(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    size: uniform('size'),
    pointer: uniform('pointer'),
    time: uniform('time'),
    dark: uniform('dark'),
    away: uniform('away'),
  };

  const calm = canvas.hasAttribute('data-calm');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const night = matchMedia('(prefers-color-scheme: dark)');
  const seconds = visitClock();
  const target = { x: 0.5, y: 0.5 };
  const pointer = { x: 0.5, y: 0.5 };
  let lastDraw = 0;
  let frame = 0;

  function draw() {
    pointer.x += (target.x - pointer.x) * 0.04;
    pointer.y += (target.y - pointer.y) * 0.04;
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(at.size, canvas.width, canvas.height);
    gl!.uniform2f(at.pointer, pointer.x, pointer.y);
    gl!.uniform1f(at.time, 20 + (still.matches ? 0 : seconds()));
    gl!.uniform1f(at.dark, night.matches ? 1 : 0);
    gl!.uniform1f(at.away, calm ? 1 : Math.min(1, scrollY / (innerHeight * 0.8)));
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    // About 30 frames a second is plenty for something this slow.
    if (now - lastDraw < 30) return;
    lastDraw = now;
    draw();
  }

  function start() {
    cancelAnimationFrame(frame);
    if (still.matches) draw();
    else frame = requestAnimationFrame(loop);
  }

  // The glow is soft, so it is drawn small and stretched to save battery.
  function resize() {
    canvas.width = Math.ceil(innerWidth * 0.6);
    canvas.height = Math.ceil(innerHeight * 0.6);
    draw();
  }

  addEventListener('resize', resize);
  addEventListener('scroll', () => still.matches && draw(), { passive: true });
  addEventListener(
    'pointermove',
    (event) => {
      target.x = event.clientX / innerWidth;
      target.y = 1 - event.clientY / innerHeight;
    },
    { passive: true },
  );
  still.addEventListener('change', start);
  night.addEventListener('change', draw);
  resize();
  start();
}
