import * as THREE from "three";

// Each curtain is a folded sheet. Rays flare at the lower edge and
// disperse with altitude, with a second, violet band above the green.
const fragmentShader = `
varying vec2 uvSky;
uniform float seconds, pan, aspect, pointer;
float hash(float n) {
  n = fract(n * .1031);
  n *= n + 33.33;
  return fract(n * (n + n));
}
float noise(float x) {
  float i = floor(x), f = fract(x);
  return mix(hash(i),hash(i+1.), f*f*(3.-2.*f));
}
vec3 sheet(vec2 uv, float layer) {
  float t = seconds*(.19+.038*layer) + 5.13*layer;
  float x = uv.x + pan*(.42+.08*layer) + pointer*.018;
  float focus = .81-.21*layer;
  float u = (x-focus)*min(aspect,1.75);
  u += (uv.y-.5)*(.13*u+.04);
  float fold = .19*sin(u*3.8+t)+.065*sin(8.*u-.83*t)+.026*sin(u*21.+t);
  float q = u + fold;
  float edge = .37+.087*layer+.18*sin(3.6*u+layer*1.8+.7*sin(t))+
      .105*sin(7.*q+layer)+.035*noise(22.*q+t)+.016*noise(53.*q-t);
  edge += .21*(1.-smoothstep(.5,1.1,aspect));
  float h = uv.y-edge;
  float rays = noise(q*180.+t*2.)*.42+noise(q*490.-t*4.)*.25+noise(q*60.-t)*.33;
  float strength = exp(-u*u*2.6)*(.38+.9*noise(6.*q+t*.6))*(.32+1.2*rays);
  float glow = exp(-abs(h)*9.);
  float beam = smoothstep(-.024,.016,h)*exp(-max(h,0.)*(6.+4.*noise(13.*q)));
  vec3 tint = mix(vec3(.11,1.,.58),vec3(.09,.62,.74),layer*.42);
  return strength*(tint*(glow*.2+beam*.79)+vec3(.32,.16,.50)*exp(-abs(h-.23)*9.)*rays);
}
void main(){
  vec2 uv=uvSky;
  vec3 sky=mix(vec3(.028,.105,.15),vec3(.009,.024,.066),smoothstep(.05,.93,uv.y));
  sky+=vec3(.02,.13,.11)*exp(-abs(uv.y-.13)*12.);
  vec3 light=sheet(uv,0.)+sheet(uv,1.)*.67+sheet(uv,2.)*.46;
  gl_FragColor=vec4(sky+1.-exp(-light*1.6),1.);
}`;

export function createAurora(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    alpha: false,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  const uniforms = {
    seconds: { value: 0 },
    pan: { value: 0 },
    pointer: { value: 0 },
    aspect: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    fragmentShader,
    vertexShader: `
 varying vec2 uvSky;
 void main(){uvSky=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  const camera = new THREE.Camera();
  mesh.frustumCulled = false;
  let resolution = 1,
    slow = 0;
  return {
    draw(time: number, pan: number, pointer: number, elapsed: number) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      if (elapsed > 42 && ++slow >= 15) {
        resolution = Math.max(0.55, resolution * 0.8);
        slow = 0;
      }
      const rate =
        resolution *
        Math.min(1, Math.sqrt((w < 760 ? 350000 : 1000000) / (w * h)));
      const width = Math.round(w * rate),
        height = Math.round(h * rate);
      if (canvas.width !== width || canvas.height !== height)
        renderer.setSize(width, height, false);
      uniforms.seconds.value = time;
      uniforms.pan.value = pan;
      uniforms.pointer.value = pointer;
      uniforms.aspect.value = w / h;
      renderer.render(mesh, camera);
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
