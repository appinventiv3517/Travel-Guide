import { loadPicture } from '@/film/loadPicture';
import { photos, type PhotoId } from '@/data/photos';

export type Shot = {
  photo: PhotoId;
  focus: [number, number];
  /** 0 is the photograph as taken, 1 is as far down the street as the camera goes. */
  walk: number;
};

const vertex = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

/*
  A street is two walls and the ground, so distance from the vanishing point says how near something
  is, and walking moves near things far more than distant ones.
*/
const fragment = `
precision highp float;
uniform sampler2D picture;
uniform vec2 screen, size, towards, focus;
uniform float walk, unit;

const vec3 ink = vec3(0.078, 0.071, 0.059);

vec2 look(vec2 pixel) {
  vec2 full = size * max(screen.x / size.x, screen.y / size.y);
  vec2 d = (pixel + (full - screen) * focus) / full - towards;
  vec2 q = vec2(abs(d.x) / 0.52, max(d.y, 0.0) / 0.64);
  float near = pow(pow(q.x, 7.0) + pow(q.y, 7.0) + 1e-7, 1.0 / 7.0);
  return towards + d / ((1.0 + 0.3 * walk) * (1.0 + 1.2 * walk * near));
}

float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, screen.y - gl_FragCoord.y);
  vec2 p = pixel / screen;
  float light = (1.0 - 0.72 * smoothstep(0.3, 1.0, p.y)) * (1.0 - 0.3 * smoothstep(0.42, 0.0, p.y));
  light *= 1.0 - 0.4 * smoothstep(0.45, 1.0, length((p - 0.5) * vec2(1.0, 1.1)));
  vec3 c = mix(ink, texture2D(picture, look(pixel)).rgb, light);
  c += (grain(floor(pixel / unit)) - 0.5) * 0.035;
  gl_FragColor = vec4(c, 1.0);
}`;

type Picture = { texture: WebGLTexture; size: [number, number] };

/** Draws one photograph of a street with a camera that can walk down it. */
export class Projector {
  /** Called when a picture arrives or fails. */
  onPicture: () => void = () => {};

  private pictures = new Map<PhotoId, Picture | 'loading' | 'failed'>();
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
  }

  /** Whether the photograph arrived and can be drawn. */
  shows(id: PhotoId): boolean {
    return typeof this.pictures.get(id) === 'object';
  }

  /** Starts loading a photograph if it is not here yet. */
  async prepare(id: PhotoId): Promise<void> {
    if (this.pictures.has(id)) return;
    this.pictures.set(id, 'loading');
    const { width, height } = photos[id];
    // The camera ends up close to the walls, so load more than the screen strictly needs.
    const needed = Math.max(this.canvas.clientWidth, this.canvas.clientHeight * (width / height)) * this.density();
    try {
      const image = await loadPicture(id, needed);
      const { gl } = this;
      const texture = gl.createTexture();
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

  draw({ photo, focus, walk }: Shot) {
    const { gl, canvas } = this;
    const picture = this.pictures.get(photo);
    if (typeof picture !== 'object') return;
    const density = this.density();
    const width = Math.round(canvas.clientWidth * density);
    const height = Math.round(canvas.clientHeight * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.bindTexture(gl.TEXTURE_2D, picture.texture);
    gl.uniform2f(this.at('screen'), width, height);
    gl.uniform1f(this.at('unit'), density);
    gl.uniform2f(this.at('size'), ...picture.size);
    gl.uniform2f(this.at('towards'), ...photos[photo].towards);
    gl.uniform2f(this.at('focus'), focus[0] / 100, focus[1] / 100);
    gl.uniform1f(this.at('walk'), walk);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private density() {
    return Math.min(window.devicePixelRatio, 1.5);
  }
}
