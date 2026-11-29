/**
 * Mlha jako setřená tuš, počítaná grafickou kartou (WebGL2, bez knihovny). ZKUŠEBNÍ: zatím ji používá jen
 * vzorník stylů `/navrh-mapy/styly/` (panel C+). Stavba podle docs/mapa-pohledy-a-grafika.md, oddíl B12:
 *
 *   hustotní pole (malý obrázek: R = stín, G = světlo)  →  tento shader  →  zrnitá monotypie
 *
 * Shader sám neví nic o ostrovech ani o podnebí. Dostane pole, ohne souřadnice, ze kterých ho čte, šumem
 * (šum křiví šum, takže vznikají záhyby, ne kulaté skvrny), okraj prahuje a tón rozloží do zrna papíru.
 * Zrno papíru stojí, mlha pluje plynule a jen shluky pigmentu se 9× za sekundu drobně pohnou.
 *
 * Základ shaderu (trojúhelník přes plátno bez bufferu, ohýbání šumu, zrnění, lem z rozdílu hustoty nad
 * sebou) vychází z vnějšího podkladu z 2026-11-29; změněno: hustotní pole místo natvrdo zadaných buněk,
 * celočíselný hash (původní se na celých pixelech zčásti opakoval po 50 px), ztráta kontextu, překreslení
 * jen na vyžádání.
 */

export type MistRGB = [number, number, number];
export type MistColors = { dark: boolean; shade: MistRGB; mist: MistRGB; rim: MistRGB };
export type MistFrame = { time: number; flash: number; colors: MistColors };
export type Mist = {
  /** nové hustotní pole (plátno nebo obrázek; R = stín, G = světlo) */
  setField(source: TexImageSource): void;
  /** velikost plátna v jeho vlastních bodech */
  resize(width: number, height: number): void;
  draw(frame: MistFrame): void;
  /** telefon může plátnu grafiku kdykoli vzít; dokud ji nevrátí, kreslí se záložní cestou */
  readonly lost: boolean;
  dispose(): void;
};

const VS = `#version 300 es
void main() {
  vec2 pos[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  gl_Position = vec4(pos[gl_VertexID], 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;

uniform sampler2D u_field;
uniform vec2  u_res;
uniform vec2  u_scene;   // rozměr scény v jednotkách mapy
uniform float u_time;    // plynulý čas
uniform float u_tick;    // čas po devítinách sekundy (chvění pigmentu)
uniform float u_dark;
uniform float u_flash;
uniform vec3  u_shade;
uniform vec3  u_mist;
uniform vec3  u_rim;

out vec4 outColor;

// celočíselný hash: stejný na všech kartách a bez opakování na celých pixelech
float hash21(vec2 p) {
  uvec2 q = uvec2(ivec2(p)) * uvec2(1597334673u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334673u;
  return float(n) * (1.0 / 4294967295.0);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v / 0.9375;
}

// tón → zrno: pigment se drží v prohlubních papíru, okraj je tvrdší než u rozmazané skvrny
float granulate(float density, float grain) {
  return smoothstep(0.16, 0.70, density + grain * 0.44);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / u_res.x, 1.0 - gl_FragCoord.y / u_res.y);
  vec2 s = uv * u_scene;
  vec2 np = s / 90.0 + 40.0;
  vec2 drift = vec2(u_time * 0.05, -u_time * 0.014);

  // ohnutí: dva šumy posunou místo, odkud se čte pole i třetí šum
  vec2 q = vec2(fbm(np + drift * 0.6), fbm(np + vec2(5.2, 1.3) - drift * 0.4)) - 0.5;
  float n = fbm(np + 2.9 * q + drift) - 0.5;
  vec2 wuv = uv + q * vec2(0.17, 0.22);
  vec2 field = texture(u_field, wuv).rg;
  vec2 above = texture(u_field, wuv - vec2(0.0, 4.0 / u_scene.y)).rg;

  // zrno papíru stojí; shluky pigmentu se chvějí po devítinách sekundy
  vec2 px = floor(gl_FragCoord.xy);
  float tooth = 0.5 * hash21(px) + 0.5 * noise(px * 0.42 + 7.3);
  float boil = noise(px * 0.25 + vec2(u_tick * 53.0, u_tick * 29.0));
  float grain = mix(tooth, boil, 0.24) - 0.5;
  // stopy po hadru: dlouhé vodorovné, tenké svisle
  float rag = 0.78 + 0.22 * noise(vec2(s.x * 0.03 + q.x * 3.0, s.y * 0.5));

  // STÍN (bouře, dusno): ztmavuje. Široký náběh nechá okraj rozpadnout do zrna, uvnitř zůstávají
  // světlejší a tmavší místa; na horní hraně se pigment sbírá (lem z rozdílu hustoty nad sebou).
  float st = smoothstep(0.16, 0.74, field.r + n * 0.75);
  float stUp = smoothstep(0.16, 0.74, above.r + n * 0.75);
  float rim = clamp((st - stUp) * 4.0 - mix(0.0, 0.3, u_dark), 0.0, 1.0);
  float tone = 0.66 + 0.34 * smoothstep(-0.16, 0.16, q.x * 1.4 + n * 0.6);
  float ink = granulate(st * rag * tone * 0.98 + rim * mix(0.3, 0.1, u_dark), grain);
  float rimInk = granulate(rim * 0.8, grain) * u_dark;
  float shadeA = max(ink * mix(0.86, 0.92, u_dark), rimInk * 0.85) * mix(1.0, 0.42, smoothstep(0.4, 0.6, u_flash));
  vec3 shadeC = mix(u_shade, u_rim, rimInk * 0.62);
  vec4 shade = vec4(shadeC * shadeA, shadeA);

  // SVĚTLO (mlha): vodorovné pásy, které se pomalu sunou
  float bands = fbm(vec2(np.x * 0.8 - u_time * 0.035, np.y * 3.2) + q * 1.6) - 0.5;
  float mi = smoothstep(0.24, 0.68, field.g + bands * 0.9);
  float mistA = granulate(mi * 0.8, grain) * mix(0.86, 0.5, u_dark);
  vec4 mist = vec4(u_mist * mistA, mistA);

  outColor = mist + shade * (1.0 - mist.a);
}`;

export function mountMist(canvas: HTMLCanvasElement, scene: [number, number]): Mist | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  let program: WebGLProgram | null = null;
  let texture: WebGLTexture | null = null;
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  let fieldSource: TexImageSource | null = null;
  let lost = false;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader');
    return sh;
  };

  const upload = () => {
    if (!fieldSource || !texture) return;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fieldSource);
  };

  const init = () => {
    const prog = gl.createProgram()!;
    const vs = compile(gl.VERTEX_SHADER, VS);
    const fs = compile(gl.FRAGMENT_SHADER, FS);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
    program = prog;
    gl.useProgram(prog);
    uniforms = {};
    for (const name of ['u_field', 'u_res', 'u_scene', 'u_time', 'u_tick', 'u_dark', 'u_flash', 'u_shade', 'u_mist', 'u_rim']) {
      uniforms[name] = gl.getUniformLocation(prog, name);
    }
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uniforms.u_field, 0);
    gl.uniform2f(uniforms.u_scene, scene[0], scene[1]);
    gl.viewport(0, 0, canvas.width, canvas.height);
    upload();
  };

  try {
    init();
  } catch {
    return null;
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  const onRestored = () => {
    try {
      init();
      lost = false;
    } catch {
      lost = true;
    }
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  const unit = (c: MistRGB): [number, number, number] => [c[0] / 255, c[1] / 255, c[2] / 255];

  return {
    get lost() {
      return lost;
    },
    setField(source) {
      fieldSource = source;
      if (!lost) upload();
    },
    resize(width, height) {
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      if (!lost) gl.viewport(0, 0, width, height);
    },
    draw({ time, flash, colors }) {
      if (lost || !program) return;
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform2f(uniforms.u_res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.u_time, time);
      gl.uniform1f(uniforms.u_tick, Math.floor(time * 9) % 512);
      gl.uniform1f(uniforms.u_dark, colors.dark ? 1 : 0);
      gl.uniform1f(uniforms.u_flash, flash);
      gl.uniform3fv(uniforms.u_shade, unit(colors.shade));
      gl.uniform3fv(uniforms.u_mist, unit(colors.mist));
      gl.uniform3fv(uniforms.u_rim, unit(colors.rim));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
