import { useEffect, useRef } from 'react';
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';

import { photos, photoUrl, type Photo as PhotoInfo, type PhotoId } from '@/data/photos';
import { css } from '@/theme/tokens';

const vertex = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

/*
  A street photographed straight on is two walls and the ground, so how far a point sits from the vanishing
  point tells you how near it is. Walking forward therefore moves near walls quickly and leaves the
  distance almost still. For a pixel at distance r from the vanishing point, the picture is read at
  r / (1 + walk * r). Other scenes use the same idea, gently and evenly, as a slow lean inwards.
*/
const fragment = `
precision highp float;
uniform sampler2D picture;
uniform vec2 screen, size, towards, focus;
uniform float walk, street;
void main() {
  vec2 pixel = vec2(gl_FragCoord.x, screen.y - gl_FragCoord.y);
  float cover = max(screen.x / size.x, screen.y / size.y);
  vec2 full = size * cover;
  vec2 p = (pixel + (full - screen) * focus) / full;
  vec2 d = p - towards;
  float reach;
  if (street > 0.5) {
    // Walls to either side and ground below, but no ceiling: rooflines belong to the walls.
    vec2 q = vec2(abs(d.x) / 0.52, max(d.y, 0.0) / 0.64);
    float r = pow(pow(q.x, 7.0) + pow(q.y, 7.0) + 1e-7, 1.0 / 7.0);
    reach = (1.0 + 0.3 * walk) * (1.0 + 1.2 * walk * r);
  } else {
    float r = length(d * vec2(size.x / size.y, 1.0));
    reach = (1.0 + 0.26 * walk) * (1.0 + 0.3 * walk * r);
  }
  vec3 c = texture2D(picture, towards + d / reach).rgb;
  float edge = length((pixel / screen - 0.5) * vec2(1.0, 1.1));
  c *= 1.0 - smoothstep(0.42, 0.95, edge) * (0.3 + 0.35 * walk);
  gl_FragColor = vec4(c, 1.0);
}`;

type View = { draw: (walk: number) => void; dispose: () => void };

function createView(canvas: HTMLCanvasElement, image: HTMLImageElement, photo: PhotoInfo, focus: [number, number]): View | null {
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
  gl.uniform2f(at('towards'), ...photo.towards);
  gl.uniform2f(at('focus'), focus[0] / 100, focus[1] / 100);
  gl.uniform1f(at('street'), photo.street ? 1 : 0);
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
  focus?: [number, number];
  /** 0 is the photograph as taken, 1 is as far in as the camera goes. */
  progress: SharedValue<number>;
};

/** Draws a photograph through a camera that moves in as the page scrolls. Sits over the plain photograph. */
export function Camera({ id, focus, progress }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const steer = useRef<(target: number) => void>(() => {});
  const photo = photos[id];
  const [focusX, focusY] = focus ?? photo.focus;

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let view: View | null = null;
    let frame = 0;
    let target = progress.value;
    let current = target;
    let cancelled = false;

    // Follow the scroll with a little weight, then stop drawing once settled.
    const step = () => {
      frame = 0;
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.0004) current = target;
      view?.draw(current);
      if (current !== target) frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (view && !frame) frame = requestAnimationFrame(step);
    };
    steer.current = (next) => {
      target = next;
      wake();
    };

    const image = new Image();
    const needed = Math.max(element.clientWidth, element.clientHeight * (photo.width / photo.height)) * Math.min(window.devicePixelRatio, 1.5);
    image.src = photoUrl(id, photo.widths.find((width) => width >= needed) ?? photo.widths[photo.widths.length - 1]);
    image.decode().then(() => {
      if (cancelled) return;
      view = createView(element, image, photo, [focusX, focusY]);
      if (!view) return;
      current = target;
      view.draw(current);
      element.style.opacity = '1';
    }).catch(() => { /* The plain photograph underneath stays in view. */ });
    window.addEventListener('resize', wake);

    return () => {
      cancelled = true;
      steer.current = () => {};
      window.removeEventListener('resize', wake);
      cancelAnimationFrame(frame);
      view?.dispose();
    };
  }, [id, photo, focusX, focusY, progress]);

  useAnimatedReaction(() => progress.value, (value) => steer.current(value));

  return (
    <canvas ref={canvas} aria-hidden style={css({ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, transition: 'opacity .5s' })} />
  );
}
