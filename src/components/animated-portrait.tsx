"use client";

import { useEffect, useRef } from "react";

const W = 1152;
const H = 864;
const LOOP = 8.0;
const BOATS = [
  [0, 105, 128, 356, 60, 345],
  [398, 112, 532, 346, 465, 338],
  [534, 198, 572, 312, 552, 305],
  [698, 258, 752, 314, 725, 305],
  [816, 262, 856, 306, 836, 300],
  [1036, 60, 1152, 392, 1100, 380],
];
const FINGERS = [
  [428, 546],
  [470, 528],
  [505, 515],
  [522, 510],
  [550, 508],
];

const VS = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const FS = `#version 300 es
  precision highp float;
  uniform sampler2D uImg, uW, uShoe, uShoeM;
  uniform float uT;
  uniform vec4 uBox[6]; uniform vec3 uBoat[6];
  uniform vec2 uFing[5]; uniform float uPress[5];
  uniform vec3 uShoeF, uShoeB;
  uniform float uSqF, uSqB, uPremul;
  out vec4 o;
  const vec2 S = vec2(${W}.,${H}.);
  const float TAU = 6.2831853;
  vec4 wt(int k, vec2 p){
    vec2 uv = p / S; uv.x = clamp(uv.x/3., 0.5/1728., 1./3. - 0.5/1728.) + float(k)/3.;
    return texture(uW, uv);
  }
  vec2 rotOff(vec2 p, vec2 piv, float ang, float sq, vec2 axis){
    vec2 v = p - piv; float c = cos(-ang), s = sin(-ang);
    v = vec2(c*v.x - s*v.y, s*v.x + c*v.y);
    v += axis * dot(v, axis) * sq;
    return piv + v - p;
  }
  const vec4 CROP = vec4(690.,200.,1152.,864.);
  bool inCrop(vec2 q){ return q.x>=CROP.x && q.y>=CROP.y && q.x<CROP.z && q.y<CROP.w; }
  vec2 cuv(vec2 q){ return clamp((q-CROP.xy)/(CROP.zw-CROP.xy), vec2(0.5/462.,0.5/664.), vec2(1.-0.5/462.,1.-0.5/664.)); }
  vec4 shoeM(vec2 q){ return inCrop(q) ? texture(uShoeM, cuv(q)) : vec4(0.); }
  vec3 bgFull(vec2 q){ vec2 u=cuv(q); return texture(uShoe, vec2(u.x*.5, u.y)).rgb; }
  vec3 backExt(vec2 q){ vec2 u=cuv(q); return texture(uShoe, vec2(.5+u.x*.5, u.y)).rgb; }
  vec3 orig(vec2 q){ return texture(uImg, q/S).rgb; }
  float boxW(vec2 p, vec4 b){ float f = 10.;
    return smoothstep(b.x-f,b.x,p.x)*(1.-smoothstep(b.z,b.z+f,p.x))*smoothstep(b.y-f,b.y,p.y)*(1.-smoothstep(b.w,b.w+f,p.y)); }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, S.y - gl_FragCoord.y);
    vec4 w1 = wt(0,p), w2 = wt(1,p); float wWater = wt(2,p).r;
    float wF = w1.r, wB = w1.g, wS = w1.b, wGlow = w2.b, bA = w2.r;
    float t = uT * TAU;
    // Shoe offset and background offset stay separate. A sneaker tap must not
    // force the rest of the crop to draw as an opaque rectangle.
    vec2 shoeOff = vec2(0.);
    vec2 bgOff = vec2(0.);
    if (wF > 0.) shoeOff += wF * rotOff(p, uShoeF.xy, uShoeF.z, uSqF, normalize(vec2(160.,-335.)));
    if (wB > 0.) shoeOff += wB * rotOff(p, uShoeB.xy, uShoeB.z, uSqB, normalize(vec2(50.,-365.)));
    float bsum = 0.;
    if (bA > 0.) for (int i=0;i<6;i++){
      float bw = boxW(p, uBox[i]); if (bw <= 0.) continue; bsum += bw;
      float ph = uBoat[i].z;
      // Hero card is ~320–380px wide, about a third of the 1152 source.
      float ang = 0.055*sin(t*2. + ph);
      vec2 o2 = rotOff(p, uBoat[i].xy, ang, 0., vec2(0.,1.));
      o2.y += 14.*sin(t*2. + ph + 1.3);
      bgOff += bA * bw * o2;
    }
    if (wS > 0.){
      float dx = 16.*sin(TAU*p.x/420. - t + 0.9*sin(p.y/41. + t)) + 6.*sin(TAU*p.x/170. - 2.*t + p.y/23.);
      float dy = 4.5*sin(TAU*p.x/300. - t + p.y/30.);
      bgOff += wS * vec2(dx, dy);
    }
    if (wWater > 0.){
      float dx = 12.*sin(p.y*0.28 + 3.*t + 2.2*sin(p.x*0.021 - 2.*t)) + 5.*sin(p.y*0.12 - 5.*t + p.x*0.016);
      float dy = 3.5*sin(p.x*0.02 + 4.*t + p.y*0.12);
      bgOff += wWater * vec2(dx, dy);
    }
    for (int i=0;i<5;i++){
      vec2 d = p - uFing[i];
      float r = length(d);
      // Whole fingertip travels, then eases out so neighboring fingers stay put.
      float g = 1. - smoothstep(12., 36., r);
      bgOff.y -= uPress[i] * 28. * g;
    }
    vec2 off = shoeOff + bgOff;
    bool shoesMoving = inCrop(p) && (uShoeF.z != 0. || uShoeB.z != 0.);
    if (dot(off,off) < 1e-8 && wGlow <= 0. && wWater <= 0. && !shoesMoving) { o = vec4(0.); return; }
    vec2 s = p + off;
    vec3 col = dot(off,off) < 1e-8 ? texelFetch(uImg, ivec2(p), 0).rgb : orig(s);
    float alpha = 1.;
    if (shoesMoving){
      vec3 col0 = col;
      bool other = dot(bgOff, bgOff) >= 1e-8 || wGlow > 0. || wWater > 0.;
      // Follow the tap itself. The old threshold (0.004 rad) jumped to
      // fully on within a single frame, and that fade covered the whole crop.
      float k = clamp(max(abs(uShoeF.z) / 0.036, abs(uShoeB.z) / 0.026), 0., 1.);
      float hole = shoeM(s).b;
      col = mix(col, bgFull(s), hole);
      vec2 qB = p + rotOff(p, uShoeB.xy, uShoeB.z, uSqB, normalize(vec2(50.,-365.)));
      vec4 mB = shoeM(qB);
      if (mB.g > 0.) col = mix(col, mix(orig(qB), backExt(qB), mB.r), mB.g);
      vec2 qF = p + rotOff(p, uShoeF.xy, uShoeF.z, uSqF, normalize(vec2(160.,-335.)));
      float aF = shoeM(qF).r;
      if (aF > 0.) col = mix(col, orig(qF), aF);
      // Only the sneaker silhouette may replace the still. The rest of the
      // crop stays transparent so a missed or partial frame cannot flash a rectangle.
      float gate = smoothstep(0.02, 0.2, max(hole, max(mB.g, aF)));
      if (other) col = mix(col0, col, k * gate); else alpha = k * gate;
    }
    if (wWater > 0.){
      float l = dot(col, vec3(.299,.587,.114));
      float n = sin(p.x*0.075 + 6.*t) * sin(p.y*0.22 - 4.*t + p.x*0.02);
      col += wWater * smoothstep(.45,.80,l) * smoothstep(.35,.95,n) * vec3(.38,.30,.16);
    }
    if (wGlow > 0.) col *= 1. + wGlow * (0.10 + 0.10*sin(t)) * vec3(1.,.85,.6);
    o = uPremul > 0.5 ? vec4(col * alpha, alpha) : vec4(col, alpha);
  }`;

export function AnimatedPortrait() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let gl: WebGL2RenderingContext | null = null;
    let raf = 0;
    let running = false;
    let visible = false;
    let alive = true;
    let started = false;
    let ready = false;
    let startLoop = () => {};
    let resizeObserver: ResizeObserver | null = null;

    const hide = () => root.classList.remove("is-live");

    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const loseContext = () => {
      ready = false;
      const context = gl;
      gl = null;
      context?.getExtension("WEBGL_lose_context")?.loseContext();
      hide();
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      ready = false;
      started = false;
      stopLoop();
      gl = null;
      hide();
    };
    const onRestored = () => {
      if (alive && visible && !reduceMq.matches) begin();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const begin = () => {
      if (!alive || started || reduceMq.matches) return;
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
        preserveDrawingBuffer: true,
      });
      if (!context) return;
      gl = context;
      started = true;

      const sh = (type: number, src: string) => {
        const shader = context.createShader(type);
        if (!shader) throw new Error("shader");
        context.shaderSource(shader, src);
        context.compileShader(shader);
        if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
          throw new Error(context.getShaderInfoLog(shader) || "shader");
        }
        return shader;
      };

      let prog: WebGLProgram;
      try {
        const program = context.createProgram();
        if (!program) throw new Error("program");
        prog = program;
        context.attachShader(prog, sh(context.VERTEX_SHADER, VS));
        context.attachShader(prog, sh(context.FRAGMENT_SHADER, FS));
        context.linkProgram(prog);
        if (!context.getProgramParameter(prog, context.LINK_STATUS)) {
          throw new Error(context.getProgramInfoLog(prog) || "link");
        }
      } catch (error) {
        console.warn(error);
        loseContext();
        return;
      }

      context.useProgram(prog);
      const buf = context.createBuffer();
      context.bindBuffer(context.ARRAY_BUFFER, buf);
      context.bufferData(
        context.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        context.STATIC_DRAW,
      );
      const loc = context.getAttribLocation(prog, "a");
      context.enableVertexAttribArray(loc);
      context.vertexAttribPointer(loc, 2, context.FLOAT, false, 0, 0);
      const U = (name: string) => context.getUniformLocation(prog, name);

      const load = (src: string) =>
        fetch(src)
          .then((response) => {
            if (!response.ok) throw new Error(src);
            return response.blob();
          })
          .then((blob) =>
            createImageBitmap(blob, {
              colorSpaceConversion: "none",
              premultiplyAlpha: "none",
            }),
          );

      const tex = (unit: number, image: ImageBitmap) => {
        const texture = context.createTexture();
        context.activeTexture(context.TEXTURE0 + unit);
        context.bindTexture(context.TEXTURE_2D, texture);
        context.pixelStorei(context.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        context.texImage2D(
          context.TEXTURE_2D,
          0,
          context.RGBA8,
          context.RGBA,
          context.UNSIGNED_BYTE,
          image,
        );
        context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
        context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);
        context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
        context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);
      };

      const BEAT = LOOP / 12;
      const tapCurve = (x: number) =>
        x < 0
          ? 0
          : x < 0.09
            ? Math.sin((x / 0.09) * Math.PI / 2)
            : x < 0.36
              ? Math.cos(((x - 0.09) / 0.27) * Math.PI / 2) ** 2
              : 0;
      const tap = (time: number, offset: number, every: number) => {
        const span = BEAT * every;
        const tt = (((time - offset) % span) + span) % span;
        return tapCurve(tt);
      };
      // Busy, uneven typing for the whole loop. One press is in motion
      // across the restart, so the seam continues that key instead of doubling it.
      const strokes: Array<[number, number]> = [
        [0.05, 0],
        [0.16, 4],
        [0.3, 1],
        [0.4, 0],
        [0.55, 2],
        [0.64, 4],
        [0.77, 0],
        [0.93, 1],
        [1.05, 0],
        [1.15, 2],
        [1.29, 4],
        [1.4, 0],
        [1.54, 1],
        [1.64, 4],
        [1.79, 0],
        [1.88, 2],
        [2.01, 1],
        [2.17, 0],
        [2.29, 4],
        [2.39, 2],
        [2.53, 0],
        [2.75, 1],
        [2.86, 4],
        [3.0, 0],
        [3.11, 2],
        [3.27, 1],
        [3.37, 0],
        [3.51, 4],
        [3.68, 0],
        [3.81, 1],
        [3.92, 2],
        [4.07, 0],
        [4.19, 4],
        [4.34, 1],
        [4.45, 0],
        [4.61, 2],
        [4.71, 4],
        [4.85, 0],
        [5.02, 1],
        [5.15, 2],
        [5.26, 0],
        [5.41, 2],
        [5.63, 1],
        [5.75, 0],
        [5.9, 4],
        [6.01, 2],
        [6.17, 0],
        [6.27, 1],
        [6.41, 0],
        [6.58, 4],
        [6.71, 1],
        [6.82, 0],
        [6.97, 2],
        [7.09, 4],
        [7.24, 0],
        [7.35, 1],
        [7.51, 2],
        [7.61, 0],
        [7.75, 4],
        [7.92, 1],
      ];
      const DOWN = 0.03;
      const UP = 0.06;
      const ease = (u: number) => u * u * (3 - 2 * u);
      const press = new Float32Array(5);
      const fingerPress = (time: number) => {
        press.fill(0);
        for (const [st, finger] of strokes) {
          let delta = time - st;
          if (delta < 0) delta += LOOP;
          if (delta >= DOWN + UP) continue;
          const amount =
            delta < DOWN ? ease(delta / DOWN) : 1 - ease((delta - DOWN) / UP);
          press[finger] = Math.max(press[finger], amount);
        }
        return press;
      };

      const start = () => {
        if (!ready || running || !alive || reduceMq.matches) return;
        running = true;
        draw(((performance.now() - t0) / 1000) % LOOP);
        raf = requestAnimationFrame(frame);
      };

      let t0 = performance.now();
      const draw = (time: number) => {
        if (!alive || gl !== context || !ready) return;
        const front = tap(time, 0, 1);
        const back = tap(time, BEAT * 0.5, 2);
        context.viewport(0, 0, W, H);
        context.uniform1f(U("uT"), time / LOOP);
        context.uniform3f(U("uShoeF"), 900, 825, 0.036 * front);
        context.uniform3f(U("uShoeB"), 915, 600, 0.026 * back);
        context.uniform1f(U("uSqF"), 0.025 * front);
        context.uniform1f(U("uSqB"), 0.02 * back);
        context.uniform1fv(U("uPress"), fingerPress(time));
        context.drawArrays(context.TRIANGLES, 0, 3);
        root.classList.add("is-live");
      };

      const frame = (now: number) => {
        if (!alive || gl !== context || !ready) {
          running = false;
          return;
        }
        draw(((now - t0) / 1000) % LOOP);
        if (alive && visible && !document.hidden && !reduceMq.matches && ready) {
          raf = requestAnimationFrame(frame);
        } else {
          running = false;
        }
      };

      const onResize = () => {
        if (!ready || gl !== context) return;
        draw(((performance.now() - t0) / 1000) % LOOP);
      };
      resizeObserver?.disconnect();
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(canvas);

      Promise.all([
        load("/portrait/still.jpg"),
        load("/portrait/weights.png"),
        load("/portrait/shoes.jpg"),
        load("/portrait/shoemask.png"),
      ])
        .then(([image, weights, shoes, mask]) => {
          if (!alive || gl !== context) return;
          try {
            tex(0, image);
            tex(1, weights);
            tex(2, shoes);
            tex(3, mask);
          } catch (error) {
            console.warn(error);
            return;
          }
          context.uniform1i(U("uImg"), 0);
          context.uniform1i(U("uW"), 1);
          context.uniform1i(U("uShoe"), 2);
          context.uniform1i(U("uShoeM"), 3);
          context.uniform4fv(
            U("uBox"),
            BOATS.flatMap((boat) => boat.slice(0, 4)),
          );
          context.uniform3fv(
            U("uBoat"),
            BOATS.flatMap((boat, index) => [boat[4], boat[5], index * 1.9]),
          );
          context.uniform2fv(
            U("uFing"),
            FINGERS.flat(),
          );
          const premul = context.getContextAttributes()?.premultipliedAlpha !== false;
          context.uniform1f(U("uPremul"), premul ? 1 : 0);
          context.viewport(0, 0, W, H);
          context.clearColor(0, 0, 0, 0);
          ready = true;
          t0 = performance.now();
          if (visible && !document.hidden) start();
        })
        .catch((error) => console.warn(error));

      startLoop = start;
    };

    const onVisible = (entries: IntersectionObserverEntry[]) => {
      visible = Boolean(entries[0]?.isIntersecting);
      if (!visible || reduceMq.matches) return;
      if (!started) begin();
      else {
        startLoop();
      }
    };

    const observer = new IntersectionObserver(onVisible, { threshold: 0.2 });
    observer.observe(root);

    const onHide = () => {
      if (!document.hidden && visible && !reduceMq.matches) {
        if (!started) begin();
        else startLoop();
      }
    };
    document.addEventListener("visibilitychange", onHide);

    const onReduce = () => {
      if (reduceMq.matches) {
        stopLoopish();
        loseContext();
        started = false;
      } else if (visible) {
        begin();
      }
    };
    const stopLoopish = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    reduceMq.addEventListener("change", onReduce);

    return () => {
      alive = false;
      ready = false;
      reduceMq.removeEventListener("change", onReduce);
      document.removeEventListener("visibilitychange", onHide);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      resizeObserver?.disconnect();
      observer.disconnect();
      stopLoop();
      loseContext();
    };
  }, []);

  return (
    <div className="portrait" ref={rootRef}>
      <img
        src="/portrait/still.jpg"
        width={1152}
        height={864}
        alt="Cartoon self-portrait of John Mariano typing at his laptop with his feet up, harbor sunset behind"
      />
      <canvas ref={canvasRef} width={W} height={H} aria-hidden="true" />
    </div>
  );
}
