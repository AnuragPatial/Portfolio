import * as THREE from "three";

// Coordinate system is in viewport heights, shared with the lens pass.
export const flight = `
uniform float aspect, clockTime, approach, shift, mobile, pointer;
vec2 frame(){return vec2(aspect,1.);}
float closeUp(){return smoothstep(.61,.735,approach);}
vec2 hole(){
 float travel=smoothstep(.14,.64,approach);
 vec2 start=mix(vec2(.82,.77),vec2(.66,.41),travel);
 if(mobile>.5) start=mix(vec2(.77,.84),vec2(.57,.62),travel);
 vec2 end=mix(vec2(.5,.51),vec2(.245,.58),shift);
 if(mobile>.5) end=vec2(.5,mix(.72,.78,shift));
 return mix(start,end,closeUp())+vec2(sin(clockTime*.2)*.015+pointer*.024,cos(clockTime*.16)*.012);
}
float shadow(){
 float finalSize=mix(min(.35,.33*aspect),min(.19,.34*aspect),mobile);
 float size=min(.135,aspect*.145)*smoothstep(.14,.39,approach)*(1.+.32*smoothstep(.39,.63,approach));
 return max(.0001,mix(size,finalSize,closeUp())*(1.+.15*shift));
}
`;

const vertexShader =
  flight +
  `
uniform float pixels;
varying vec3 light;
vec2 orbit(float a){return vec2(cos(a),sin(a));}
void main(){
 float u=position.x,v=position.y,w=position.z;
 float t=clockTime;
 vec2 c=hole()*frame(), pos;
 float size=1.;
 if(u<1.){
   // Project stars through a repeating depth volume. Wrap only at zero brightness.
   float z=fract(w-t*.013-approach*.56);
   float depth=.43+z;
   pos=(vec2(u,v)-.5)*frame()*1.65/depth+frame()*.5;
   pos+=vec2(.22*approach-pointer*.12,-.18*approach)/depth;
   float power=smoothstep(0.,.19,z)*(1.-smoothstep(.74,1.,z));
   float key=fract(w*137.+v*57.);
   light=mix(vec3(.43,.64,1.),vec3(1.,.87,.74),key)*power*(.38+pow(key,12.)*1.9);
   size=(1.14+pow(key,12.)*2.3)/depth;
 }else if(u<2.){
   // Stagger infall so individual streams keep feeding the disk while idle.
   float phase=fract(v+t*.057+approach*.95);
   float distance=1.-phase*phase;
   float a=(u-1.)*6.283+phase*phase*4.2+t*.064;
   pos=c+orbit(a)*(shadow()*.74+distance*(.19+w*.75));
   light=mix(vec3(.3,.56,1.),vec3(1.,.5,.18),phase)*smoothstep(0.,.3,phase)*smoothstep(.15,.32,approach)*(.17+.55*w);
   size=1.+w;
 }else{
   float group=floor(u)-2., r=fract(u);
   float a=v*6.283+6.9*r+t*(.06+.014*group);
   vec2 arm=orbit(a)*r;
   arm.y=arm.y*.56+(w-.5)*.055;
   float tilt=.44+group*1.8;
   arm=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*arm;
   float heat=0.;
   if(group<.5){
     vec2 origin=mix(vec2(.29,.51),vec2(.36,.65),smoothstep(.2,.58,approach));
     if(mobile>.5)origin=vec2(.42,.36);
     pos=origin*frame()+arm*min(.30,.39*aspect);
     // The outer arms detach first. Rotate each star about the moving
     // attractor as its orbit shrinks, retaining a coherent core until last.
     float pull=smoothstep(.51-.16*r-.035*w,.65-.086*r,approach);
     vec2 delta=pos-c;
     float angle=pull*pull*(4.+r*2.);
     float squeeze=1.-mobile*.42*sin(pull*3.14159);
     pos=c+squeeze*mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*delta*(1.-pull*pull);
     heat=smoothstep(.46,.91,pull);
   }else{
     vec2 anchor=group<1.5?vec2(.14,.83):group<2.5?vec2(.85,.26):vec2(.82,.85);
     pos=(anchor+orbit(t*.044+group)*.035)*frame()+arm*min(.115,.15*aspect);
     pos+=vec2(.12,-.07)*(approach-.5);
   }
   float core=1.-smoothstep(.0,.32,r);
   light=mix(vec3(.21,.48,1.)+vec3(.42,.14,.26)*w,vec3(1.,.89,.72),core);
   light=mix(light,vec3(1.,.41,.12),heat);
   light*=(.08+.37*w*w+core*.11)*(1.-smoothstep(.65,1.,r))*(group<.5?smoothstep(.09,.29,approach):.44);
   size=group<.5?2.+w*2.7:2.4;
   // A diffuse population fills the space between individual stars.
   if(w<.21){
     size*=group<.5?5.:3.;
     light*=.091;
   }
   if(group>2.5 && mobile>.5) light=vec3(0.);
 }
 gl_Position=vec4(2.*pos/frame()-1.,0.,1.);
 gl_PointSize=max(1.,size*pixels/800.);
}`;

export function cosmos(uniforms: Record<string, THREE.IUniform>) {
  const target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const geometry = new THREE.BufferGeometry();
  let seed = 7143;
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  // Interleave the populations so reducing draw range preserves all layers.
  const data = new Float32Array(70000 * 3);
  for (let i = 0; i < 70000; i++) {
    const k = i % 70;
    const group = k < 64 ? 0 : 1 + ((k - 64) % 3);
    const arm =
      Math.floor(rand() * 3) / 3 + (rand() + rand() + rand() - 1.5) * 0.075;
    data.set(
      k < 40
        ? [rand() + (k < 35 ? 0 : 1), rand(), rand()]
        : [2 + group + rand(), arm, rand()],
      i * 3,
    );
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(data, 3));
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: `
 varying vec3 light;
 void main(){
 vec2 d=gl_PointCoord-.5;
 gl_FragColor=vec4(light*exp(-dot(d,d)*21.),1.);
 }`,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return {
    target,
    points,
    dispose() {
      target.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
