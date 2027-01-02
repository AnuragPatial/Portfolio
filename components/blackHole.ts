import { cosmos, flight } from "./cosmos";
import * as THREE from "three";

// Screen-space lens model. The distant half of the disk wraps around the
// shadow, while the near half spreads into a nearly edge-on plane.
const fragmentShader = `
varying vec2 screen;
${flight}
uniform sampler2D universe;
float hash(vec2 p) {
 vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float stars(vec2 p,float scale){
 vec2 cell=p*scale;
 float key=hash(floor(cell));
 float d=length(fract(cell)-.5);
 return smoothstep(.91,1.,key)*exp(-d*d*180.)*(.5+.28*sin(key*153.+clockTime));
}
float gas(float radius,float angle){
 float a=angle-clockTime*.38/(.5+radius*radius);
 vec2 flow=vec2(cos(a),sin(a))*2.7;
 float r=radius+.018*noise(flow*2.+radius*7.)+.009*sin(7.*a+radius*15.);
 float f=noise(vec2(r*19.,flow.x+flow.y));
 f+=.62*noise(vec2(r*69.,flow.y*3.));
 f+=.44*noise(vec2(r*211.,flow.x*7.));
 return .16+f*f*.8;
}
void main(){
 vec2 center=hole();
 vec2 p=(screen-center)*frame()/shadow();
 float tilt=.115+.018*sin(clockTime*.16)+.044*shift+.51*(1.-closeUp())-.9*smoothstep(.24,.59,approach)*(1.-closeUp());
 p=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p;
 float r=max(.0001,length(p)), a=atan(p.y,p.x);
 vec2 uv=screen-(screen-center)*(.72/(r*r+.1));
 vec2 sky=(uv-.5)*frame()*3.+vec2(approach*.63+clockTime*.009,approach*.42);
 sky.y-=sky.x*.42;
 float cloud=noise(sky*1.6)+.55*noise(sky*3.7)+.27*noise(sky*9.)+.14*noise(sky*24.)+.07*noise(sky*64.);
 float haze=pow(max(.0,cloud-.41),3.)*exp(-abs(sky.y-.8*approach)*1.45);
 vec3 color=vec3(.008,.013,.032)+haze*mix(vec3(.053,.15,.36),vec3(.19,.08,.29),noise(sky));
 color+=texture2D(universe,uv).rgb*1.55;
 float side=clamp(.93-.46*p.x/r,.38,1.5);
 float rim=r-1.;
 float height=abs(p.y)/r;
 float belt=abs(p.y)/(.06+.038*abs(p.x));
 float band=exp(-belt*1.5)*exp(-max(0.,abs(p.x)-1.)*.52);
 float bend=abs(rim)/(.035+height*(p.y>0.?.23:.092));
 float arc=exp(-bend*1.65)*(.5+.75*height);
 float plasma=gas(abs(rim)*1.6+.7,a)*arc+gas(.7+belt*.33+abs(p.x)*.08,a+p.x*.35)*band;
 float ring=exp(-abs(rim)*175.)*3.+.43*exp(-abs(rim)*32.);
 float flare=exp(-pow(abs(approach-.61)*21.,2.));
 float luminous=(plasma*2.+ring)*side*(1.+.68*flare);
 float glow=.24*exp(-abs(rim)*3.)+.18*exp(-belt*.27)*exp(-.28*abs(p.x));
 color+=vec3(1.,.33,.085)*glow*side;
 color+=vec3(1.55,.58,.155)*luminous+vec3(.2,.12,.046)*pow(luminous,2.);
 // Sparse spiralling embers outside the photon ring.
 float spiral=log(r)+clockTime*.045;
 vec2 dust=vec2(spiral*32.,(a+spiral*2.-clockTime*.085)*50.);
 color+=vec3(1.,.63,.28)*stars(dust,1.)*exp(-abs(rim)*.7);
 color=1.-exp(-color);
 color*=smoothstep(.955,.997,r);
 gl_FragColor=vec4(color,1.);
}`;

export function createHole(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    alpha: false,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  const uniforms = {
    pixels: { value: 1 },
    universe: { value: null as THREE.Texture | null },
    aspect: { value: 1 },
    clockTime: { value: 0 },
    approach: { value: 1 },
    shift: { value: 0 },
    mobile: { value: 0 },
    pointer: { value: 0 },
  };
  const field = cosmos(uniforms);
  uniforms.universe.value = field.target.texture;
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    fragmentShader,
    vertexShader: `
 varying vec2 screen;
 void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  const camera = new THREE.Camera();
  let resolution = 1,
    slow = 0;
  return {
    draw(time: number, approach: number, shift: number, x: number, dt: number) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const mobile = w <= 800;
      if (dt > 42 && ++slow > 16) {
        resolution = Math.max(0.55, resolution * 0.8);
        slow = 0;
      }
      const rate =
        resolution *
        Math.min(
          mobile ? 1.2 : 1.5,
          Math.sqrt((mobile ? 560000 : 1400000) / (w * h)),
        );
      const width = Math.round(w * rate),
        height = Math.round(h * rate);
      if (canvas.width !== width || canvas.height !== height)
        renderer.setSize(width, height, false);
      uniforms.aspect.value = w / h;
      uniforms.mobile.value = Number(mobile);
      uniforms.approach.value = approach;
      uniforms.shift.value = shift;
      uniforms.clockTime.value = time;
      uniforms.pointer.value = x;
      uniforms.pixels.value = height / Math.sqrt(resolution);
      field.target.setSize(width, height);
      field.points.geometry.setDrawRange(
        0,
        Math.floor((mobile ? 21000 : 70000) * resolution),
      );
      renderer.setRenderTarget(field.target);
      renderer.render(field.points, camera);
      renderer.setRenderTarget(null);
      renderer.render(mesh, camera);
    },
    dispose() {
      field.dispose();
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
