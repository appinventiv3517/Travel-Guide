import { loadPicture } from '@/film/loadPicture';
import { photos, type PhotoId } from '@/data/photos';

/** How dark a shot is, so the words over it stay readable. Each value runs 0 to 1. */
export type Tone = { bottom: number; top: number; left: number; flat: number };

export type Shot = {
  /** Null is plain black, used before the first picture. */
  photo: PhotoId | null;
  focus: [number, number];
  /** 0 is the photograph as taken, 1 is as far in as the camera goes. */
  walk: number;
  tone: Tone;
};

export type Frame = {
  from: Shot;
  /** The next shot, seen through a lens that opens from `origin` as `open` goes from 0 to 1. */
  to: Shot | null;
  open: number;
  origin: [number, number];
  /** The visitor's loupe, in CSS pixels. A radius of 0 puts it away. */
  loupe: { x: number; y: number; radius: number };
  /** Scroll speed, roughly 0 to 1. Pulls the colours apart slightly at the edges. */
  rush: number;
};

const vertex = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const fragment = `
precision highp float;
uniform sampler2D pictureA, pictureB;
uniform vec2 screen, sizeA, sizeB, towardsA, towardsB, focusA, focusB, origin;
uniform float walkA, walkB, streetA, streetB, haveA, haveB, open, rush, unit;
uniform vec3 colorA, colorB, loupe;
uniform vec4 toneA, toneB;

const vec3 ink = vec3(0.078, 0.071, 0.059);

/*
  Where in the photograph a pixel looks. A street is two walls and the ground, so distance from the
  vanishing point says how near something is, and walking moves near things far more than distant
  ones. Everything else gets the same treatment, gently and evenly, as a slow lean inwards.
*/
vec2 look(vec2 pixel, vec2 size, vec2 towards, vec2 focus, float walk, float street) {
  vec2 full = size * max(screen.x / size.x, screen.y / size.y);
  vec2 d = (pixel + (full - screen) * focus) / full - towards;
  float reach;
  if (street > 0.5) {
    vec2 q = vec2(abs(d.x) / 0.52, max(d.y, 0.0) / 0.64);
    float r = pow(pow(q.x, 7.0) + pow(q.y, 7.0) + 1e-7, 1.0 / 7.0);
    reach = (1.0 + 0.3 * walk) * (1.0 + 1.2 * walk * r);
  } else {
    reach = (1.0 + 0.26 * walk) * (1.0 + 0.3 * walk * length(d * vec2(size.x / size.y, 1.0)));
  }
  return towards + d / reach;
}

vec3 pull(sampler2D picture, vec2 uv, vec2 split) {
  return vec3(texture2D(picture, uv + split).r, texture2D(picture, uv).g, texture2D(picture, uv - split).b);
}

vec3 grade(vec3 c, vec2 pixel, vec4 tone, float bare) {
  vec2 p = pixel / screen;
  float light = (1.0 - tone.x * smoothstep(0.25, 1.0, p.y)) * (1.0 - tone.y * smoothstep(0.42, 0.0, p.y))
    * (1.0 - tone.z * smoothstep(0.75, 0.0, p.x)) * (1.0 - tone.w);
  light *= 1.0 - 0.4 * smoothstep(0.45, 1.0, length((p - 0.5) * vec2(1.0, 1.1)));
  return mix(ink, c, mix(light, 1.0, bare));
}

float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, screen.y - gl_FragCoord.y);
  vec2 at = pixel;
  float bare = 0.0;
  vec2 outward = (pixel - 0.5 * screen) / screen;
  vec2 split = outward * rush * 0.012;

  // The loupe: magnified, a little brighter, with colour fringing where the glass curves away.
  float ring = 0.0;
  if (loupe.z > 1.0) {
    vec2 d = pixel - loupe.xy;
    float k = length(d) / loupe.z;
    if (k < 1.0) {
      at = loupe.xy + d * mix(0.56, 0.98, pow(k, 5.0));
      split += normalize(d + 1e-4) * 0.0028 * pow(k, 4.0);
      bare = 0.7 * smoothstep(1.0, 0.94, k);
    }
    ring = smoothstep(2.2 * unit, 0.0, abs(length(d) - loupe.z)) * 0.55;
  }

  vec2 centre = origin * screen;
  float far = length(max(centre, screen - centre));
  float edge = open * far * 1.12;
  float reach = length(pixel - centre);
  float glass = 0.2 * min(screen.x, screen.y) * smoothstep(0.0, 0.25, open);

  vec3 c = colorA;
  if (open < 1.0) {
    vec2 seen = centre + (at - centre) / (1.0 + 0.3 * open * open);
    if (haveA > 0.5) c = pull(pictureA, look(seen, sizeA, towardsA, focusA, walkA, streetA), split);
    c = grade(c, pixel, toneA, bare) * (1.0 - 0.55 * open);
  }
  if (open > 0.0 && reach < edge) {
    // Inside the opening lens. Its rim bends the picture and fringes it.
    float k = glass > 0.0 ? clamp((reach - (edge - glass)) / glass, 0.0, 1.0) : 0.0;
    float still = 1.0 - open;
    vec2 seen = centre + (at - centre) * (1.0 - 0.34 * still) * (1.0 - 0.3 * k * k * k * min(1.0, still * 3.0));
    vec3 b = colorB;
    if (haveB > 0.5) b = pull(pictureB, look(seen, sizeB, towardsB, focusB, walkB, streetB), split + normalize(at - centre + 1e-4) * 0.0032 * k * k * still);
    b = grade(b, pixel, toneB, max(bare, 0.35 * still));
    c = mix(b, c, smoothstep(-1.5 * unit, 0.0, reach - edge));
    ring = max(ring, smoothstep(2.6 * unit, 0.0, abs(reach - edge)) * 0.6 * min(1.0, still * 4.0));
  }

  c += ring;
  c += (grain(floor(pixel / unit)) - 0.5) * 0.035;
  gl_FragColor = vec4(c, 1.0);
}`;

type Picture = { texture: WebGLTexture; size: [number, number] };

const hex = (value: string) => [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16) / 255) as [number, number, number];
const black: [number, number, number] = [0.078, 0.071, 0.059];

/** Draws the site's one continuous film onto a full-window canvas. */
export class Projector {
  /** Called when a picture arrives, so a still screen can be redrawn. */
  onPicture: () => void = () => {};

  private pictures = new Map<PhotoId, Picture | 'loading' | 'failed'>();
  private recent: PhotoId[] = [];
  private at: (name: string) => WebGLUniformLocation | null;

  static create(canvas: HTMLCanvasElement): Projector | null {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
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
    const corner = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    return new Projector(canvas, gl, program);
  }

  private constructor(private canvas: HTMLCanvasElement, private gl: WebGLRenderingContext, program: WebGLProgram) {
    const known = new Map<string, WebGLUniformLocation | null>();
    this.at = (name) => {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(program, name));
      return known.get(name) ?? null;
    };
    gl.uniform1i(this.at('pictureA'), 0);
    gl.uniform1i(this.at('pictureB'), 1);
  }

  has(id: PhotoId) {
    const picture = this.pictures.get(id);
    return !!picture && picture !== 'loading';
  }

  /** Starts loading a photograph if it is not here yet. */
  async prepare(id: PhotoId): Promise<void> {
    if (this.pictures.has(id)) return;
    this.pictures.set(id, 'loading');
    const { width, height } = photos[id];
    const needed = Math.max(this.canvas.clientWidth, this.canvas.clientHeight * (width / height)) * this.density();
    try {
      const image = await loadPicture(id, needed);
      const { gl } = this;
      const texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      for (const [name, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ]) gl.texParameteri(gl.TEXTURE_2D, name, value);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      this.pictures.set(id, { texture, size: [image.naturalWidth, image.naturalHeight] });
    } catch {
      this.pictures.set(id, 'failed');
    }
    this.onPicture();
  }

  draw({ from, to, open, origin, loupe, rush }: Frame) {
    const { gl, canvas } = this;
    const density = this.density();
    const width = Math.round(canvas.clientWidth * density);
    const height = Math.round(canvas.clientHeight * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(this.at('screen'), width, height);
    gl.uniform1f(this.at('unit'), density);
    gl.uniform1f(this.at('open'), to ? open : 0);
    gl.uniform2f(this.at('origin'), ...origin);
    gl.uniform3f(this.at('loupe'), loupe.x * density, loupe.y * density, loupe.radius * density);
    gl.uniform1f(this.at('rush'), rush);
    this.place('A', from, gl.TEXTURE0);
    this.place('B', to ?? from, gl.TEXTURE1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.forget();
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  private density() {
    return Math.min(window.devicePixelRatio, 1.5);
  }

  private place(side: 'A' | 'B', shot: Shot, unit: number) {
    const { gl } = this;
    const id = shot.photo;
    const found = id ? this.pictures.get(id) : undefined;
    const picture = found && typeof found === 'object' ? found : null;
    if (id && !found) void this.prepare(id);
    if (id) this.recent = [id, ...this.recent.filter((other) => other !== id)];
    if (picture) {
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, picture.texture);
    }
    const photo = id ? photos[id] : null;
    gl.uniform1f(this.at(`have${side}`), picture ? 1 : 0);
    gl.uniform3f(this.at(`color${side}`), ...(photo ? hex(photo.color) : black));
    gl.uniform2f(this.at(`size${side}`), ...(picture?.size ?? [3, 2]));
    gl.uniform2f(this.at(`towards${side}`), ...(photo?.towards ?? [0.5, 0.5]));
    gl.uniform2f(this.at(`focus${side}`), shot.focus[0] / 100, shot.focus[1] / 100);
    gl.uniform1f(this.at(`street${side}`), photo?.street ? 1 : 0);
    gl.uniform1f(this.at(`walk${side}`), shot.walk);
    gl.uniform4f(this.at(`tone${side}`), shot.tone.bottom, shot.tone.top, shot.tone.left, shot.tone.flat);
  }

  /** Keeps the dozen most recently shown pictures and frees the rest. */
  private forget() {
    for (const id of this.recent.splice(12)) {
      const picture = this.pictures.get(id);
      if (picture && typeof picture === 'object') this.gl.deleteTexture(picture.texture);
      this.pictures.delete(id);
    }
  }
}
