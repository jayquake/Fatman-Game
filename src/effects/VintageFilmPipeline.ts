import Phaser from 'phaser';

const FRAG_SHADER = `
precision mediump float;

uniform sampler2D uMainSampler;
varying vec2 outTexCoord;
uniform float uTime;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
  vec2 uv = outTexCoord;

  float jitter = (random(vec2(uTime * 0.45, uv.y * 0.73)) - 0.5) * 0.002;
  uv.x += jitter;

  vec4 color = texture2D(uMainSampler, uv);

  float grain = random(uv * 780.0 + vec2(uTime * 0.9, uTime * 1.7)) - 0.5;
  color.rgb += grain * 0.04;

  float scan = sin((uv.y + uTime * 0.08) * 900.0) * 0.01;
  color.rgb -= scan;

  float dist = distance(uv, vec2(0.5, 0.5));
  float vignette = smoothstep(0.45, 0.88, dist);
  color.rgb *= (1.0 - vignette * 0.2);

  gl_FragColor = color;
}
`;

export class VintageFilmPipeline extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  constructor(game: Phaser.Game) {
    super({
      game,
      renderTarget: true,
      fragShader: FRAG_SHADER,
      name: 'VintageFilm',
    });
  }

  onPreRender(): void {
    this.set1f('uTime', this.game.loop.time / 1000);
  }
}

