#version 300 es
precision highp float;
uniform vec3 size;  // framebuffer width, height, pixel ratio
uniform vec3 clock; // idle time, continuous colour phase, loading progress
out vec4 pixel;

void main() {
  vec2 p = (gl_FragCoord.xy - size.xy * .5) / size.z;
  vec2 halfSize = size.xy / (2. * size.z) - 16.;
  float r = halfSize.y;
  float d = length(vec2(max(0., abs(p.x) - halfSize.x + r), p.y)) - r;
  vec2 q = p / halfSize;
  float t = clock.z;
  float phase = clock.y * 3.141593;
  float pulse = mod(clock.x, 3.);
  float idle = smoothstep(0., .6, pulse) * (1. - smoothstep(1.4, 2., pulse));
  float activeFill = smoothstep(0., .12, t) * (1. - smoothstep(.87, 1., t));
  float fill = smoothstep(.055, .61, t) * (1. - smoothstep(.73, .98, t));

  // Use one physical scale for both axes. Only the glass edge follows the capsule.
  vec2 uv = p / 58.;
  vec2 flow = uv + .32 * vec2(
    sin(1.7*uv.y + .8*uv.x + phase*.72),
    cos(1.6*uv.x - phase*.63)
  );
  float ripple = sin(flow.x*1.35 - flow.y + phase*.56)
               + .52*cos(1.9*flow.y + flow.x + phase*.74);
  float hue = 1.24*flow.x + .83*flow.y - phase + .77*ripple;
  vec3 color = .57 + .48*cos(hue + vec3(0., -2.12, 2.12));
  color += .1 * pow(max(0., cos(2.*hue + ripple)), 6.);

  // Overlapping blooms open across the face, including the centre from the start.
  float spread = halfSize.x * .64;
  float bloom = 0.;
  for (int i = -1; i <= 1; ++i) {
    float k = float(i);
    vec2 origin = vec2(k * spread, 0.) +
      vec2(17., 21.) * sin(vec2(phase*.55 + k*2.4, phase*.7 + k*2.1));
    vec2 delta = (p - origin) / (38. + 48.*fill);
    bloom += exp(-dot(delta, delta));
  }
  float coverage = 1. - exp(-1.6*bloom);
  float ink = smoothstep(0., 1., fill + 1.7*fill*(1. - fill)*(coverage - .46));
  float rim = mix(idle, 1., activeFill) * (1. - .82*fill);
  float edge = smoothstep(-1., .4, d) * (1. - smoothstep(3., 4.1, d));
  float glow = exp(-abs(d - 2.)*.19) * (1. - smoothstep(10., 16., d));
  float alpha = max(.92*ink * (1. - smoothstep(-.7, .3, d)), .86*edge*rim);
  alpha = max(alpha, glow * (.22*rim + .25*activeFill));
  color += vec3(.28) * smoothstep(.48, 1., q.y) * edge;
  pixel = vec4(clamp(color, 0., 1.) * alpha, alpha);
}
