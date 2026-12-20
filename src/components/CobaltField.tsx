"use client";

import { useEffect, useRef } from "react";

/**
 * Reusable Cobalt WebGL Folded Light-Field shader matching the MediConnect Hero.
 * Optimized to render only while visible in the viewport, pause when the tab is hidden,
 * and downscale soft shader buffers for smooth 60fps performance across devices.
 */
export function CobaltField({ className = "hero-field" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    let pr: WebGLProgram | null = null;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let buf: WebGLBuffer | null = null;
    let resLoc: WebGLUniformLocation | null = null;
    let timeLoc: WebGLUniformLocation | null = null;
    let rafId = 0;
    let isVisible = false;
    let isTabVisible = !document.hidden;
    let disposed = false;
    let last = 0;
    const start = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const initWebGL = () => {
      if (gl || disposed) return Boolean(gl);
      gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
      });
      if (!gl) return false;

      const vert = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
      const frag = `precision mediump float;
uniform vec2 size;uniform float time;
vec3 light(vec2 pixel){
 vec2 p=(pixel-size*.5)/size.y;
 float t=time*.185+9.5168;
 float breath=.5+.25*(sin(time*.165+1.)-sin(time*.2475));
 vec2 v=(p-vec2(-.44,-.9))*(.8-breath*.09);
 float angle=1.292446;
 v=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v;
 mat2 fold=mat2(cos(2.1116742),sin(2.1116742),-.9693301,cos(2.1116742));
 vec3 total=vec3(0.);
 for(int j=0;j<80;j++){
 float i=float(j)+1.;
 v.x-=sin(v.y*.398990+t+i*.007)*.1570156;
 v.y-=sin(v.x*2.9631626-t+i*.02)*.02137374;
 v=fold*v*.9537881;
 vec2 q=(v-vec2(.3300638+breath*.1,.00528014))*vec2(2.0441445,.1460943);
 float g=.0022/(dot(q,q)+.0055)*(.25+breath*.4)*exp2(-length(v)*.26);
 float shade=sin(i*.1421904+t*1.2+length(v)*2.164926)*.5+.5;
 float hue=6.2831853*(.755+.01*shade),L=.6+.313817*shade,C=.17*(.75+.35*shade);
 float aa=C*cos(hue),bb=C*sin(hue);
 vec3 lms=vec3(L+.3963378*aa+.2158038*bb,L-.1055613*aa-.0638542*bb,L-.0894842*aa-1.2914855*bb);
 lms=lms*lms*lms;
 vec3 tint=vec3(dot(lms,vec3(4.0767417,-3.3077116,.2309699)),dot(lms,vec3(-1.268438,2.6097574,-.3413194)),dot(lms,vec3(-.0041961,-.7034186,1.7076147)));
 total+=g*clamp(tint,0.,1.);
 }
 total=(total*(2.51*total+.03))/(total*(2.43*total+.59)+.14);
 total=pow(clamp(total,0.,1.),vec3(.85,.92,.98));
 return total;
}
void main(){vec2 px=gl_FragCoord.xy;vec3 l=light(px);
 float gx=mod(floor(px.x/2.),4.),gy=mod(floor(px.y/2.),4.);
 float b=0.; if(gy<1.){if(gx<1.)b=.94118;else if(gx<2.)b=.47059;else if(gx<3.)b=.82353;else b=.35294;}else if(gy<2.){if(gx<1.)b=.29412;else if(gx<2.)b=.70588;else if(gx<3.)b=.11765;else b=.58824;}else if(gy<3.){if(gx<1.)b=.76471;else if(gx<2.)b=.23529;else if(gx<3.)b=.88235;else b=.41176;}else{if(gx<1.)b=.05882;else if(gx<2.)b=.52941;else if(gx<3.)b=.17647;else b=.64706;}
 float lev=dot(l,vec3(.2126,.7152,.0722));float quant=pow(floor(pow(max(lev,0.),.8)*8.+b)/8.,1.25);
 vec3 d=l*quant/max(lev,.0001);l=mix(l,d,smoothstep(.03,.14,lev)*.47);
 vec3 bg=vec3(.070588,.337255,.847059);
 gl_FragColor=vec4(bg+l*(1.-bg),1.);
}`;

      const compile = (type: number, src: string) => {
        if (!gl) return null;
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };

      vs = compile(gl.VERTEX_SHADER, vert);
      fs = compile(gl.FRAGMENT_SHADER, frag);
      pr = gl.createProgram();
      if (!vs || !fs || !pr) return false;

      gl.attachShader(pr, vs);
      gl.attachShader(pr, fs);
      gl.linkProgram(pr);
      gl.useProgram(pr);

      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW
      );
      const a = gl.getAttribLocation(pr, "p");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

      resLoc = gl.getUniformLocation(pr, "size");
      timeLoc = gl.getUniformLocation(pr, "time");
      return true;
    };

    const drawFrame = (now: number) => {
      if (!gl || !resLoc || !timeLoc) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        // Soft folded light shader looks identical at ~0.65x scale while cutting GPU fill cost dramatically
        const scale = 0.65;
        const w = Math.max(1, Math.floor(rect.width * scale));
        const h = Math.max(1, Math.floor(rect.height * scale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(resLoc, w, h);
        gl.uniform1f(timeLoc, reduced ? 1 : (now - start) / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };

    const tick = (now: number) => {
      if (disposed || !isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
      if (now - last < 42) return; // ~24fps silky drift with minimal GPU load
      last = now;
      drawFrame(now);
    };

    const syncPlayback = () => {
      if (disposed) return;
      if (isVisible && isTabVisible) {
        if (!initWebGL()) return;
        drawFrame(performance.now());
        if (!reduced && !rafId) {
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        syncPlayback();
      },
      { rootMargin: "160px 0px" }
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncPlayback();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (rafId) cancelAnimationFrame(rafId);
      if (gl) {
        if (pr) gl.deleteProgram(pr);
        if (buf) gl.deleteBuffer(buf);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
      }
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
