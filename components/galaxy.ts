import * as THREE from "three";

export function galaxy(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    powerPreference: "low-power",
  });
  const scene = new THREE.Scene(),
    camera = new THREE.Camera();
  const geometry = new THREE.BufferGeometry();
  const seeds = Float32Array.from({ length: 90000 }, () => Math.random());
  geometry.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  const uniforms = {
    clock: { value: 0 },
    travel: { value: 0 },
    aspect: { value: 1 },
    ratio: { value: 1 },
    center: { value: new THREE.Vector2() },
    angle: { value: 0 },
    zoom: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float clock, travel, aspect, ratio, angle, zoom;
      uniform vec2 center;
      varying float light, dust;
      void main() {
        float seed = fract(position.x * 2351.);
        dust = step(.999, seed);
        // Continuous depth flow. Fade stars before wrapping to the far plane.
        float z = fract(position.z - clock * .026 - travel * .14);
        float nearStar = 1. - z;
        float c = cos(angle), s = sin(angle);
        vec2 xy = (position.xy - .5) * vec2(max(1.,aspect), 1.) * 1.85;
        xy = mat2(c,s,-s,c) * xy * zoom / (.62 + .7 * z);
        vec2 uv = center + xy / vec2(aspect,1.);
        gl_Position = vec4(uv * vec2(2.,-2.) + vec2(-1.,1.),0.,1.);
        float fade = smoothstep(0.,.16,z) * (1.-smoothstep(.82,1.,z));
        light = (.43 + .54 * seed) * (.86 + .14 * sin(clock + seed*80.)) * fade;
        gl_PointSize = ratio * mix(1. + pow(seed,8.) * (1.4 + 2.8 * nearStar),340.,dust);
      }`,
    fragmentShader: `
 varying float light,dust;
 void main(){
 float r=length(gl_PointCoord-.5);
 float glow=mix(1.-smoothstep(.03,.5,r),.065*exp(-r*r*24.),dust);
 gl_FragColor=vec4(mix(vec3(.83,.9,1.),vec3(.68,.51,1.),dust),light*glow);
 }`,
  });
  const stars = new THREE.Points(geometry, material);
  stars.frustumCulled = false;
  scene.add(stars);
  let w = 0,
    h = 0,
    slow = 0,
    low = false;
  return {
    draw(
      time: number,
      pose: {
        cx: number;
        cy: number;
        angle: number;
        zoom: number;
        travel: number;
      },
      dt: number,
    ) {
      if (!low && dt > 38 && ++slow > 40) {
        low = true;
        w = 0;
      }
      if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        if (!w || !h) return;
        const mobile = w < 760;
        uniforms.aspect.value = w / h;
        uniforms.ratio.value = Math.min(
          devicePixelRatio,
          low ? 1 : mobile ? 1.25 : 1.5,
        );
        renderer.setPixelRatio(uniforms.ratio.value);
        renderer.setSize(w, h, false);
        geometry.setDrawRange(0, (mobile ? 8000 : 30000) * (low ? 0.5 : 1));
      }
      uniforms.clock.value = time;
      uniforms.travel.value = pose.travel;
      uniforms.center.value.set(pose.cx, pose.cy);
      uniforms.angle.value = pose.angle;
      uniforms.zoom.value = pose.zoom;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
