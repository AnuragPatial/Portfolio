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
    pointer: { value: new THREE.Vector2() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
 uniform float clock,travel,aspect,ratio;
 uniform vec2 pointer;
 varying float light, dust;
 void main(){
 float seed=fract(position.x*2351.);
 dust=step(.999,seed);
 float z=fract(position.z-clock*.002-travel*.28);
 vec2 xy=(position.xy-.5)*vec2(4.,3.);
 xy+=pointer*.045+vec2(.07*sin(clock*.09+travel*3.),.04*cos(clock*.12));
 gl_Position=vec4(xy/vec2(aspect,1.)/(z+.15),0.,1.);
 light=(.38+.62*seed)*(.7+.3*sin(clock*1.3+seed*80.))*smoothstep(0.,.12,z)*(1.-smoothstep(.85,1.,z));
 gl_PointSize=ratio*mix(.8+pow(seed,12.)*1.35/(z+.2),340.,dust);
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
    draw(time: number, p: number, x: number, y: number, dt: number) {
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
      uniforms.travel.value = p;
      uniforms.pointer.value.set(x, y);
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
