import * as THREE from "three";

// One instanced strip per meteor. Local x runs from the luminous head to the tail.
export function createSky(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(54, 1, 0.1, 100);
  const uniforms = {
    clockTime: { value: 0 },
    progress: { value: 0 },
    aspect: { value: 1 },
    pointer: { value: new THREE.Vector2() },
    density: { value: 1 },
  };
  const stars = new THREE.BufferGeometry();
  const positions = new Float32Array(2700 * 3);
  for (let i = 0; i < positions.length; i += 3) {
    const depth = 3 + Math.random() * 22;
    positions[i] = (Math.random() - 0.5) * depth * 3;
    positions[i + 1] = (Math.random() - 0.5) * depth * 1.65;
    positions[i + 2] = -depth;
  }
  stars.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const starMaterial = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
   uniform float clockTime,density;
   varying float light;
   void main(){
    vec4 view=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*view;
    float seed=fract(position.x*29.7);
    light=(.24+.16*sin(clockTime*1.3+position.y*11.))*seed;
    gl_PointSize=density*(1.1+pow(seed,9.)*3.8+2./abs(view.z));
   }`,
    fragmentShader: `varying float light;
   void main(){float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.89,.94,1.,light*(1.-smoothstep(.0,.5,d)));}`,
  });
  scene.add(new THREE.Points(stars, starMaterial));
  const strip = new THREE.PlaneGeometry(1, 1);
  const streakMaterial = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
   uniform float clockTime,aspect,progress;
   uniform vec2 pointer;
   varying vec2 local;
   varying float strength;
   float hash(float x){return fract(sin(x*12.45)*4375.37);}
   void main(){
    float id=float(gl_InstanceID);
    bool mainTrail=id<3.;
    float seed=mainTrail?0.:id;
    float cycle=clockTime/(mainTrail?10.8:3.1+hash(seed)*3.)+.09+seed*.324;
    float age=fract(cycle)*(mainTrail?4.1:2.5);
    float index=floor(cycle)+seed*18.;
    float angle=mix(.57,.99,1.-smoothstep(.55,1.6,aspect))+.14*hash(index);
    vec2 axis=vec2(cos(angle),sin(angle));
    vec2 normal=vec2(-axis.y,axis.x);
    float size=mainTrail?1.:.25+.45*hash(seed+2.);
    vec2 head=vec2(mainTrail?.92:.12+hash(index+6.),mainTrail?.93:.53+.49*hash(index+1.));
    head-=axis*age*vec2(.85,.84);
    head+=pointer*.014*size+vec2(.0,.05*sin(progress*8.+seed));
    if(mainTrail&&id>0.){
     head+=axis*.036*id+normal*(id-1.5)*age*.065;
     size=.18;
    }
    local=vec2(uv.x*1.2-.1,uv.y-.5);
    vec2 delta=axis*local.x*.57+normal*local.y*.105;
    head+=delta*size/vec2(max(.82,aspect*.8),max(1.,1./aspect));
    gl_Position=vec4(head*2.-1.,0.,1.);
    strength=smoothstep(.0,.11,age)*(1.-smoothstep(.63,1.,age));
    if(!mainTrail)strength*=.77;
   }`,
    fragmentShader: `
   uniform float progress;
   varying vec2 local;
   varying float strength;
   void main(){
    float x=local.x,y=abs(local.y);
    float tail=smoothstep(-.006,.006,x)*pow(max(0.,1.-x),2.);
    float r=length(vec2(x*5.4,y));
    float core=exp(-r*55.)*2.8+tail*exp(-y*125.);
    float glow=tail*exp(-y*16.)*.42+exp(-r*9.)*.89;
    float cool=smoothstep(.44,.59,progress)*(1.-smoothstep(.69,.78,progress));
    vec3 tint=mix(vec3(1.,.42,.13),vec3(.47,.76,1.),cool);
    gl_FragColor=vec4((core*vec3(1.,.9,.74)+glow*tint)*strength,1.);
   }`,
  });
  const streaks = new THREE.InstancedMesh(strip, streakMaterial, 11);
  streaks.frustumCulled = false;
  scene.add(streaks);
  let w = 0,
    h = 0;
  return {
    paint(time: number, p: number, x: number, y: number) {
      if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        if (!w || !h) return;
        const ratio = Math.min(devicePixelRatio, 1.65, 2000 / Math.max(w, h));
        renderer.setPixelRatio(ratio);
        renderer.setSize(w, h, false);
        uniforms.density.value = ratio;
        camera.aspect = uniforms.aspect.value = w / h;
        camera.updateProjectionMatrix();
        stars.setDrawRange(0, w < 700 ? 1500 : 2700);
        streaks.count = w < 700 ? 8 : 11;
      }
      uniforms.clockTime.value = time;
      uniforms.progress.value = p;
      uniforms.pointer.value.set(x, y);
      camera.position.set(
        x * 0.23,
        Math.sin(p * 5) * 0.4 + y * 0.18,
        -p * 1.65,
      );
      camera.rotation.set(
        p * 0.1 + y * 0.015,
        x * 0.025 + Math.sin(p * 6) * 0.06,
        p * 0.12,
      );
      renderer.render(scene, camera);
    },
    dispose() {
      strip.dispose();
      stars.dispose();
      streaks.dispose();
      starMaterial.dispose();
      streakMaterial.dispose();
      renderer.dispose();
    },
  };
}
