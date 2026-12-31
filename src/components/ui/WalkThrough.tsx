import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';

import { Photo } from '@/components/ui/Photo';
import { photos, type PhotoId } from '@/data/photos';
import { css } from '@/theme/tokens';

const vertex = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

/*
  A street photographed straight on is two walls and the ground, so how far a point sits from the vanishing
  point tells you how near it is. Walking forward therefore moves near walls quickly and leaves the
  distance almost still. For a pixel at distance r from the vanishing point, the picture is read at
  r / (1 + walk * r).
*/
const fragment = `
precision highp float;
uniform sampler2D picture;
uniform vec2 screen, size, vanish, focus;
uniform float walk;
void main() {
  vec2 pixel = vec2(gl_FragCoord.x, screen.y - gl_FragCoord.y);
  float cover = max(screen.x / size.x, screen.y / size.y);
  vec2 full = size * cover;
  vec2 p = (pixel + (full - screen) * focus) / full;
  vec2 d = p - vanish;
  // Walls to either side and ground below, but no ceiling: rooflines belong to the walls.
  vec2 q = vec2(abs(d.x) / 0.52, max(d.y, 0.0) / 0.64);
  float r = pow(pow(q.x, 7.0) + pow(q.y, 7.0) + 1e-7, 1.0 / 7.0);
  vec2 from = vanish + d / ((1.0 + 0.3 * walk) * (1.0 + 1.2 * walk * r));
  vec3 c = texture2D(picture, from).rgb;
  float edge = length((pixel / screen - 0.5) * vec2(1.0, 1.1));
  c *= 1.0 - smoothstep(0.42, 0.95, edge) * (0.35 + 0.35 * walk);
  gl_FragColor = vec4(c, 1.0);
}`;

type Camera = { draw: (walk: number) => void; dispose: () => void };

function createCamera(canvas: HTMLCanvasElement, image: HTMLImageElement, vanish: [number, number], focus: [number, number]): Camera | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [name, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);

  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform2f(at('size'), image.naturalWidth, image.naturalHeight);
  gl.uniform2f(at('vanish'), ...vanish);
  gl.uniform2f(at('focus'), ...focus);
  const screen = at('screen');
  const walkAt = at('walk');

  return {
    draw: (walk) => {
      const scale = Math.min(window.devicePixelRatio, 1.5);
      const width = Math.round(canvas.clientWidth * scale);
      const height = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(screen, width, height);
      gl.uniform1f(walkAt, walk);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

type Props = {
  id: PhotoId;
  /** Where the street disappears to, as fractions of the picture. */
  vanish: [number, number];
  /** 0 is the photograph as taken, 1 is a good way down the street. */
  progress: SharedValue<number>;
  enabled: boolean;
};

/** Walks into a photograph as the page scrolls. Without WebGL or motion it is simply the photograph. */
export function WalkThrough({ id, vanish, progress, enabled }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const steer = useRef<(target: number) => void>(() => {});
  const [vanishX, vanishY] = vanish;

  useEffect(() => {
    const element = canvas.current;
    if (!enabled || !element) return;
    let camera: Camera | null = null;
    let frame = 0;
    let target = progress.value;
    let current = target;
    let cancelled = false;

    // Follow the scroll with a little weight, then stop drawing once settled.
    const step = () => {
      frame = 0;
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.0004) current = target;
      camera?.draw(current);
      if (current !== target) frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (camera && !frame) frame = requestAnimationFrame(step);
    };
    steer.current = (next) => {
      target = next;
      wake();
    };

    const load = () => {
      const image = new Image();
      const { widths } = photos[id];
      const needed = Math.max(element.clientWidth, element.clientHeight * 1.5) * Math.min(window.devicePixelRatio, 1.5);
      image.src = `/photos/${id}-${widths.find((width) => width >= needed) ?? widths[widths.length - 1]}.webp`;
      image.decode().then(() => {
        if (cancelled) return;
        camera = createCamera(element, image, [vanishX, vanishY], [0.5, 0.6]);
        if (!camera) return;
        camera.draw(current);
        element.style.opacity = '1';
        wake();
      }, () => { /* The photograph underneath stays in view. */ });
    };

    // The picture is large, so wait until the street is about a screen away.
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      load();
    }, { rootMargin: '100% 0px' });
    near.observe(element);
    window.addEventListener('resize', wake);

    return () => {
      cancelled = true;
      steer.current = () => {};
      near.disconnect();
      window.removeEventListener('resize', wake);
      cancelAnimationFrame(frame);
      camera?.dispose();
    };
  }, [enabled, id, progress, vanishX, vanishY]);

  useAnimatedReaction(() => progress.value, (value) => steer.current(value));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Photo id={id} sizes="100vw" style={{ flex: 1 }} focus="50% 60%" />
      {enabled ? (
        <canvas ref={canvas} aria-hidden style={css({ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, transition: 'opacity .8s' })} />
      ) : null}
    </View>
  );
}
