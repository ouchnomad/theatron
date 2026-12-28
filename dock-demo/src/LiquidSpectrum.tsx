import { useLayoutEffect, useRef } from "react";
import fragment from "./liquid.frag?raw";

const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

type Props = { speed: number; loading: boolean; fallback: () => void };

export function LiquidSpectrum({ speed, loading, fallback }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ speed, loading, elapsed: 0 });
  useLayoutEffect(() => {
    if (loading && !state.current.loading) state.current.elapsed = 0;
    Object.assign(state.current, { speed, loading });
  }, [speed, loading]);

  useLayoutEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl2", { antialias: false, depth: false });
    if (!gl) return fallback();
    const program = createProgram(gl);
    if (!program) return fallback();
    gl.useProgram(program);
    const size = gl.getUniformLocation(program, "size");
    const clock = gl.getUniformLocation(program, "clock");
    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform3f(size, el.width, el.height, ratio);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now(), phase = 0, time = 0, frame = 0;
    function draw(now: number) {
      const s = state.current;
      const dt = Math.max(0, now - last) * s.speed / 1000;
      last = now;
      time += dt;
      if (s.loading) s.elapsed += dt;
      const t = s.loading ? Math.min(1, s.elapsed / 2) : -1;
      phase += dt * (t < 0 ? 1 : 1 + 1.3 * Math.sin(Math.PI * t) * (1 - t));
      gl!.uniform3f(clock, reduced.matches ? 1 : time, reduced.matches ? 0 : phase,
        reduced.matches && s.loading ? .6 : t);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    }
    draw(last);
    el.addEventListener("webglcontextlost", fallback);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("webglcontextlost", fallback);
      gl.deleteProgram(program);
    };
  }, [fallback]);

  return <canvas aria-hidden="true" ref={canvas} className="dock-demo__liquid" />;
}
