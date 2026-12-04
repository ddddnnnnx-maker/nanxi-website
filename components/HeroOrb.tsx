"use client";

import { useEffect, useRef } from "react";

/* Hero: one luminous glass orb on the pure-white page.
   Rendered by a WebGL fragment shader: a glassy sphere with a deep navy core,
   flowing wispy light filaments through its volume (domain-warped ridge noise),
   a big soft white highlight on top, a hot lower-left glow, fiery orange
   swirls on the right, fresnel rim light, and a faint coloured halo spilling
   onto the white page. It spins slowly on its own. Old carousel: HeroCarousel.tsx */

const VERT = `
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

float hash(vec3 p){
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x){
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                 mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                 mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){
    s += a * noise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return s;
}
mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.0,-s, 0.0,1.0,0.0, s,0.0,c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.0,0.0,0.0, 0.0,c,s, 0.0,-s,c); }

// wispy light filaments: ridges of domain-warped noise
// streaks are stretched along longitude so they sweep around the sphere
float filaments(vec3 pos, float t){
  // twist around Y by height, then squash Y -> long latitude-like streaks, no pole seam
  // tilt the swirl axis diagonally (like the reference's sweeping light)
  float ca = 0.8, sa = 0.6;
  pos = vec3(ca * pos.x - sa * pos.y, sa * pos.x + ca * pos.y, pos.z);
  float tw = pos.y * 2.6 + t;
  float c = cos(tw), sn = sin(tw);
  vec3 q = vec3(c * pos.x - sn * pos.z, pos.y, sn * pos.x + c * pos.z);
  vec3 s = vec3(q.x * 1.0, q.y * 2.2, q.z * 1.0) * 1.2;
  vec3 w = vec3(fbm(s + vec3(0.0, 0.0, t)), fbm(s + vec3(5.2, 1.3, -t)), 0.5);
  s += 0.9 * (w - 0.5);
  float f = fbm(s * vec3(0.9, 1.4, 1.0));
  float ridge = 1.0 - abs(2.0 * f - 1.0);
  return pow(ridge, 20.0);
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;   // y up, square-ish units
  float R = 0.34;
  vec2 p = uv / R;
  float r = length(p);
  if (r > 1.75) { gl_FragColor = vec4(0.0); return; }

  float t = uTime;
  float theta = atan(p.y, p.x);
  // where orange lives: right / upper-right edge, plus a band in the left-middle interior
  float orangeW = smoothstep(0.15, 0.95, cos(theta - 0.35)) * smoothstep(0.35, 0.95, r);

  // ---------- halo onto the white page (outside the sphere)
  float d = max(r - 1.0, 0.0);
  float halo = exp(-d * 5.5);
  vec3 haloCol = mix(vec3(0.33, 0.48, 0.92), vec3(1.0, 0.55, 0.25), orangeW * 0.8);
  float haloA = halo * 0.42;
  // warm spill bottom-left, cool spill right
  haloA += exp(-length(p - vec2(-0.7, -0.75)) * 3.5) * 0.22;
  haloA *= smoothstep(1.75, 1.35, r);

  // ---------- the glass sphere
  float z = sqrt(max(0.0, 1.0 - r * r));
  mat3 rot = rotY(t * 0.12) * rotX(0.35);

  // dark navy core, bluer toward the rim
  vec3 col = mix(vec3(0.015, 0.025, 0.06), vec3(0.06, 0.14, 0.34), pow(r, 2.2));

  // soft inner blue haze
  col += vec3(0.08, 0.18, 0.45) * pow(fbm(rot * vec3(p * 1.4, z) + vec3(0.0, 0.0, t * 0.05)), 2.0) * (0.3 + 0.7 * r) * 0.8;

  // filaments sampled through the volume along the view ray (front -> back)
  vec3 fil = vec3(0.0);
  for (int k = 0; k < 3; k++){
    float fk = (float(k) + 0.5) / 3.0;
    vec3 pos = rot * vec3(p, mix(z, -z, fk));
    float f = filaments(pos, t * 0.12);
    float warm = clamp(orangeW + 0.6 * smoothstep(0.55, 0.75, fbm(pos * 2.0 + 3.0)), 0.0, 1.0);
    vec3 c = mix(vec3(0.45, 0.68, 1.0), vec3(1.0, 0.52, 0.18), warm);
    fil += c * f * (1.0 - fk * 0.6) * (0.25 + 1.1 * r * r);
  }
  col += fil * 1.3;

  // fresnel rim light
  float fr = pow(1.0 - z, 2.6);
  vec3 rimCol = mix(vec3(0.55, 0.75, 1.0), vec3(1.0, 0.6, 0.25), orangeW);
  col += rimCol * fr * 1.5;

  // big soft white highlight on top, hot glow lower-left, fiery right edge
  float spec1 = exp(-dot((p - vec2(0.02, 0.52)) / vec2(0.55, 0.32), (p - vec2(0.02, 0.52)) / vec2(0.55, 0.32)) * 1.6);
  float spec2 = exp(-dot((p - vec2(-0.32, -0.72)) / vec2(0.5, 0.28), (p - vec2(-0.32, -0.72)) / vec2(0.5, 0.28)) * 1.8);
  float fire  = exp(-dot((p - vec2(0.78, 0.25)) / vec2(0.25, 0.55), (p - vec2(0.78, 0.25)) / vec2(0.25, 0.55)) * 1.5);
  float pulse = 0.9 + 0.1 * sin(t * 1.3);
  col += vec3(0.95, 0.97, 1.0) * spec1 * 1.6 * pulse;
  col += vec3(1.0, 0.92, 0.82) * spec2 * 1.2 * pulse;
  col += vec3(1.0, 0.5, 0.15) * fire * (0.7 + 1.2 * filaments(rot * vec3(p * 2.0, z) * 1.2, t * 0.2)) * 1.6;

  // tone map
  col = 1.0 - exp(-col * 1.05);

  // antialiased edge, blend sphere over halo
  float aa = 2.0 / (R * uRes.y);
  float inside = smoothstep(1.0 + aa, 1.0 - aa, r);
  vec3 outCol = mix(haloCol, col, inside);
  float outA = mix(clamp(haloA, 0.0, 1.0), 1.0, inside);
  gl_FragColor = vec4(outCol * outA, outA); // premultiplied
}
`;

export default function HeroOrb() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!canvas || !box) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) { box.classList.add("orb-fallback"); return; }

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const w = box.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.5 : 1.75);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(w * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);


    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(box);

    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduce ? 6 : (now - t0) / 1000);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (reduce) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <section id="home" className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div
        ref={boxRef}
        className="relative aspect-square w-[min(92vw,88vh,980px)] [&.orb-fallback]:bg-[radial-gradient(circle_at_50%_50%,#0f1f4a_0%,#1d3c82_30%,#7fa2ea_34%,rgba(127,162,234,0.25)_36%,rgba(255,255,255,0)_50%)]"
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
      </div>
    </section>
  );
}
