/* The particle scene behind the hero and topics.
   One cloud of points holds six shapes. Scrolling opens the keyhole, then
   moves the points from one shape to the next. Plain WebGL, no libraries. */
(function () {
  const canvas = document.getElementById('scene');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { document.documentElement.classList.add('no-gl'); return; }

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 860;
  const N = small ? 9000 : 17000;
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const jit = a => (rnd() - .5) * a;

  /* ---------- shapes: each returns [x, y, z], roughly within -1..1 ---------- */
  const onBall = (r) => { const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u); return [r * s * Math.cos(a), r * u, r * s * Math.sin(a)]; };
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const along = (a, b, t, j) => [a[0] + (b[0] - a[0]) * t + jit(j), a[1] + (b[1] - a[1]) * t + jit(j), a[2] + (b[2] - a[2]) * t + jit(j)];

  // 0. The logo: a globe of wires with a node at every crossing
  const LAT = [-.62, 0, .62], MER = 6;
  const globeNodes = [[0, 1, 0], [0, -1, 0]];
  for (const y of LAT) for (let m = 0; m < MER; m++) { const a = m / MER * TAU, s = Math.sqrt(1 - y * y); globeNodes.push([s * Math.cos(a), y, s * Math.sin(a)]); }
  function globe() {
    const r = rnd();
    if (r < .3) { const n = pick(globeNodes), b = onBall(.052); return [n[0] + b[0], n[1] + b[1], n[2] + b[2]]; }
    const a = rnd() * TAU, j = .016;
    if (r < .52) { const y = pick(LAT), s = Math.sqrt(1 - y * y); return [s * Math.cos(a) + jit(j), y + jit(j), s * Math.sin(a) + jit(j)]; }
    const m = Math.floor(rnd() * MER / 2) / MER * TAU;
    return [Math.cos(a) * Math.cos(m) + jit(j), Math.sin(a) + jit(j), Math.cos(a) * Math.sin(m) + jit(j)];
  }
  // 1. Network: the seven OSI layers, with links running through them
  const posts = []; for (let i = 0; i < 9; i++) posts.push([(i % 3 - 1) * .42, 0, (Math.floor(i / 3) - 1) * .42]);
  function layers() {
    const y = (Math.floor(rnd() * 7) - 3) * .215, r = rnd(), e = .62;
    if (r < .1) { const p = pick(posts); return [p[0] + jit(.012), (rnd() - .5) * 1.29, p[2] + jit(.012)]; }
    if (r < .74) { const t = (rnd() * 2 - 1) * e, s = rnd() < .5 ? -e : e; return rnd() < .5 ? [t, y + jit(.03), s + jit(.015)] : [s + jit(.015), y + jit(.03), t]; }
    if (r < .86) { const p = pick(posts), b = onBall(.045); return [p[0] + b[0], y + b[1] * .5, p[2] + b[2]]; }
    const g = Math.round((rnd() * 2 - 1) * 6) / 6 * e, t = (rnd() * 2 - 1) * e;
    return rnd() < .5 ? [g, y, t] : [t, y, g];
  }
  // 2. Linux: a shell prompt in a window
  function prompt() {
    const r = rnd(), z = jit(.22);
    if (r < .34) { // window frame
      const w = 1.05, h = .74, t = rnd() * 2 - 1, zz = rnd() < .5 ? -.13 : .13, q = rnd();
      if (q < .2) return [t * w, .5 + jit(.012), zz];
      return q < .62 ? [t * w, (rnd() < .5 ? -h : h) + jit(.012), zz] : [(rnd() < .5 ? -w : w) + jit(.012), t * h, zz];
    }
    if (r < .39) { const b = onBall(.035); return [-.92 + Math.floor(rnd() * 3) * .13 + b[0], .62 + b[1], .13 + b[2]]; }
    if (r < .78) { const t = rnd(), up = rnd() < .5 ? 1 : -1; return [-.66 + t * .5 + jit(.09), -.1 + up * (1 - t) * .4 + jit(.09), z]; }
    return [.08 + rnd() * .56, -.5 + jit(.12), z];
  }
  // 3. Threats: a virus
  const spikes = []; for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 26 * 2, s = Math.sqrt(1 - y * y), a = i * 2.39996; spikes.push([s * Math.cos(a), y, s * Math.sin(a)]); }
  function virus() {
    const r = rnd();
    if (r < .46) return onBall(.6 + jit(.02));
    const d = pick(spikes);
    if (r < .66) { const t = .6 + rnd() * .3; return [d[0] * t + jit(.035), d[1] * t + jit(.035), d[2] * t + jit(.035)]; }
    const b = onBall(.085); return [d[0] * .94 + b[0], d[1] * .94 + b[1], d[2] * .94 + b[2]];
  }
  // 4. Cloud: the outer skin of overlapping balls, cut flat underneath
  const puffs = [[-.62, -.12, 0, .36], [-.2, .2, .05, .48], [.32, .1, -.03, .42], [.72, -.16, 0, .31], [0, -.12, .28, .36], [.1, -.12, -.3, .34]];
  function cloud() {
    if (rnd() < .16) { const t = rnd() * 2 - 1; const p = pick(puffs), a = rnd() * TAU, q = Math.sqrt(rnd()) * p[3]; return [p[0] + Math.cos(a) * q, -.42, p[2] + Math.sin(a) * q * .9 + t * 0]; }
    for (let k = 0; k < 60; k++) {
      const p = pick(puffs), b = onBall(p[3]), v = [p[0] + b[0], p[1] + b[1], p[2] + b[2]];
      if (v[1] < -.42) continue;
      if (puffs.every(o => o === p || Math.hypot(v[0] - o[0], v[1] - o[1], v[2] - o[2]) > o[3])) return v;
    }
    return [0, -.42, 0];
  }
  // 5. AI: a small neural network, every neuron wired to the next column
  const cols = [4, 6, 6, 3].map((n, c) => Array.from({ length: n }, (_, i) => [(c - 1.5) * .62, (i - (n - 1) / 2) * .33, (i % 2 ? .16 : -.16)]));
  function neurons() {
    const c = Math.floor(rnd() * 4);
    if (rnd() < .42) { const n = pick(cols[c]), b = onBall(.082); return [n[0] + b[0], n[1] + b[1], n[2] + b[2]]; }
    const k = Math.floor(rnd() * 3); return along(pick(cols[k]), pick(cols[k + 1]), rnd(), .008);
  }
  const SHAPES = [globe, layers, prompt, virus, cloud, neurons];

  /* ---------- shaders ---------- */
  // The keyhole, in units of the globe's radius. Negative inside.
  const KEY = `
    uniform vec2 uC; uniform float uKey;
    float key(vec2 px){
      vec2 p=(px-uC)/uKey; p.x=abs(p.x);
      float c=length(p-vec2(0.,.10))-.185;
      float t=max(max(p.y-.05,-.36-p.y),dot(p-vec2(.075,.05),normalize(vec2(1.,.24))));
      return min(c,t)*uKey;
    }`;
  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p);
    const cache = {};
    return { p, u: n => cache[n] || (cache[n] = gl.getUniformLocation(p, n)), a: n => gl.getAttribLocation(p, n) };
  };
  const back = program(
    `attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}`,
    `precision highp float;${KEY}
     void main(){ float k=smoothstep(.8,-.8,key(gl_FragCoord.xy)); gl_FragColor=vec4(mix(vec3(1.,.894,.078),vec3(0.),k),1.); }`);
  const dots = program(
    `precision highp float;
     attribute vec3 s0,s1,s2,s3,s4,s5; attribute vec4 r;
     uniform vec2 uRes,uMouse; uniform float uS,uR,uT,uDpr,uYaw,uPitch,uMove;${KEY}
     varying vec3 vCol; varying float vA;
     vec3 shape(float i){ return i<.5?s0:i<1.5?s1:i<2.5?s2:i<3.5?s3:i<4.5?s4:s5; }
     void main(){
       float i=min(floor(uS),4.), f=uS-i;
       float d=r.x*.42; f=smoothstep(d,d+.58,f);
       vec3 p=mix(shape(i),shape(i+1.),f);
       // on the way between shapes, points swing out and swirl
       float mid=sin(f*3.14159)*uMove;
       float a=mid*(1.1+r.y*1.4); float c0=cos(a),s0_=sin(a);
       p.xz=mat2(c0,-s0_,s0_,c0)*p.xz;
       p+=(r.xyz-.5)*mid*1.25;
       p+=sin(uT*(.6+r.y)+r.xyz*6.283)*.006*uMove;
       float cy=cos(uYaw),sy=sin(uYaw),cx=cos(uPitch),sx=sin(uPitch);
       p.xz=mat2(cy,-sy,sy,cy)*p.xz; p.yz=mat2(cx,sx,-sx,cx)*p.yz;
       float per=1./(1.-p.z*.26);
       vec2 px=uC+p.xy*uR*per;
       vec2 m=px-uMouse; float md=length(m)/uR;
       px+=normalize(m+.001)*uR*.16*exp(-md*md*22.)*uMove;
       gl_Position=vec4(px/uRes*2.-1.,0.,1.);
       float near=clamp((p.z+1.1)/2.2,0.,1.);
       gl_PointSize=(1.15+near*1.75+r.z*.5)*uDpr*clamp(uR/uDpr/300.,.72,1.7);
       float k=key(px)<0.?1.:0.;
       vCol=mix(vec3(0.),mix(vec3(1.,.894,.078),vec3(1.,.985,.86),r.w>.86?1.:0.),k);
       vA=mix(.22,1.,near*near*(3.-2.*near));
     }`,
    `precision mediump float; varying vec3 vCol; varying float vA;
     void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vCol,vA*smoothstep(.5,.32,d)); }`);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const STRIDE = 22, data = new Float32Array(N * STRIDE);
  for (let i = 0; i < N; i++) {
    SHAPES.forEach((f, k) => data.set(f(), i * STRIDE + k * 3));
    for (let k = 0; k < 4; k++) data[i * STRIDE + 18 + k] = rnd();
  }
  const cloudBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cloudBuf);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  /* ---------- scroll position to scene position ---------- */
  const hero = document.getElementById('hero');
  const copy = document.querySelector('.hero-copy');
  const topics = [...document.querySelectorAll('.topic')];
  const library = document.getElementById('library');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x));
  let W, H, D, heroLen, tops, end;
  function measure() {
    D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    canvas.width = W * D; canvas.height = H * D;
    heroLen = hero.offsetHeight - H; tops = topics.map(t => t.offsetTop); end = library.offsetTop;
  }
  function target() {
    const y = scrollY, h = clamp(y / heroLen);
    let s = ease((h - .5) / .5);
    for (let i = 1; i < tops.length; i++) s += clamp((y + H * .5 - tops[i]) / (H * .7) + .5);
    return { h, s };
  }
  const now = { h: 0, s: 0, mx: 0, my: 0, spin: 0 };
  const mouse = { x: -1e4, y: -1e4, nx: 0, ny: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.nx = e.clientX / W - .5; mouse.ny = e.clientY / H - .5; }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });

  let last = 0, first = true;
  function frame(t) {
    requestAnimationFrame(frame);
    if (scrollY > end || document.hidden) { last = t; return; }   // hidden behind the library
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    const g = target(), k = first || still ? 1 : 1 - Math.exp(-dt * 8);
    first = false;
    now.h += (g.h - now.h) * k; now.s += ((still ? Math.round(g.s) : g.s) - now.s) * k;
    now.mx += (mouse.nx - now.mx) * k * .6; now.my += (mouse.ny - now.my) * k * .6;
    draw(t / 1000, dt);
  }
  function draw(time, dt) {
    const { h, s } = now, phone = W < 860;
    if (!still && s < .05) now.spin += dt * .22;
    const rest = TAU * Math.round(now.spin / TAU), sway = still ? .35 : .42 * Math.sin(time * .45);
    const w0 = 1 - ease(s);
    const yaw = now.spin * w0 + (rest + sway + (s < 2 ? .5 * ease(2 - s) : 0)) * (1 - w0) + now.mx * .7;
    const onLayers = clamp(1 - Math.abs(s - 1));
    const pitch = .16 * w0 + .6 * onLayers + now.my * .5 + .05;
    // the globe rushes past the camera as you go through, then settles as the first shape
    const fly = Math.sin(clamp(h) * Math.PI);
    const base = phone ? Math.min(W * .37, H * .152) : Math.min(W * .235, H * .37);
    const R = base * D * (1 + fly * 1.7);
    const cx = (phone ? .5 : .735) * W * D, cy = (phone ? 1 - (64 + (H - 64) * .2) / H : .48) * H * D;
    const keySize = base * D * 1.05 * Math.pow(75, ease(h * 1.12));

    copy.style.opacity = clamp(1 - (h - .06) / .2);
    copy.style.visibility = h > .26 ? 'hidden' : '';

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(back.p);
    gl.uniform2f(back.u('uC'), cx, cy); gl.uniform1f(back.u('uKey'), keySize);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const a = back.a('a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(a);

    gl.useProgram(dots.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, cloudBuf);
    ['s0', 's1', 's2', 's3', 's4', 's5', 'r'].forEach((n, i) => { const l = dots.a(n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, i < 6 ? 3 : 4, gl.FLOAT, false, STRIDE * 4, i * 12); });
    const U = dots.u;
    gl.uniform2f(U('uC'), cx, cy); gl.uniform1f(U('uKey'), keySize);
    gl.uniform2f(U('uRes'), canvas.width, canvas.height);
    gl.uniform2f(U('uMouse'), mouse.x * D, (H - mouse.y) * D);
    gl.uniform1f(U('uS'), clamp(s, 0, 5)); gl.uniform1f(U('uR'), R); gl.uniform1f(U('uT'), time); gl.uniform1f(U('uDpr'), D);
    gl.uniform1f(U('uYaw'), yaw); gl.uniform1f(U('uPitch'), pitch); gl.uniform1f(U('uMove'), still ? 0 : 1);
    gl.drawArrays(gl.POINTS, 0, N);
  }
  measure();
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.add('no-gl'));
  requestAnimationFrame(frame);
})();
