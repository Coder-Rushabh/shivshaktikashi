// The Ganga at dusk, in three.js. Scroll progress goes from 0 (one lamp, close up) to 1 (the whole
// river lit, seen from above). Everything is drawn in shaders, so there are no models to download.
import {
  AdditiveBlending, CanvasTexture, InstancedBufferAttribute, InstancedBufferGeometry,
  LatheGeometry, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Vector2, WebGLRenderer,
} from 'three';

const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const part = (p, a, b) => ease(Math.min(1, Math.max(0, (p - a) / (b - a))));

// The same scatter on every visit
const random = (seed => () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; })(1137);

// Temple towers and ghat steps along the far bank
function bank() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 2048; c.height = 256;
  g.fillStyle = '#fff';
  for (let x = -20; x < 2048;) {
    const w = 46 + random() * 90, h = 34 + random() * 58;
    if (random() < .4) { // a curved temple tower with its finial
      const top = 256 - 60 - h * 1.35, m = x + w * .3, r = w * .3;
      g.beginPath(); g.moveTo(m - r, 230); g.lineTo(m - r, 256 - 62);
      g.quadraticCurveTo(m - r * .8, top + 34, m, top); g.quadraticCurveTo(m + r * .8, top + 34, m + r, 256 - 62);
      g.lineTo(m + r, 230); g.fill(); g.fillRect(m - 1.5, top - 14, 3, 18);
    } else {
      g.fillRect(x, 256 - 50 - h, w, h + 40);
      for (let t = x + 3; t < x + w - 5; t += 11) g.fillRect(t, 256 - 56 - h, 6, 8);
    }
    x += w * .72;
  }
  g.fillRect(0, 256 - 58, 2048, 58);
  // Lit windows are cut into the red channel only
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#000';
  for (let i = 0; i < 300; i++) g.fillRect(random() * 2048, 256 - 18 - random() * 100, 2.5, 4);
  const t = new CanvasTexture(c);
  return t;
}

const waves = `
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bob(vec2 p,float t){return sin(p.x*.7+t*.9)*.035+sin(p.y*.9-t*.7+p.x*.3)*.04;}`;

export function river(canvas, view) {
  const small = innerWidth < 720;
  const renderer = new WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x14060f);
  const scene = new Scene(), camera = new PerspectiveCamera(45, 1, .1, 200);
  const shared = { uTime: { value: 0 }, uLit: { value: 0 }, uNight: { value: 0 }, uShape: { value: new Vector2(1, 1) } };
  const material = (vertexShader, fragmentShader, more = {}, uniforms = {}) => new ShaderMaterial({ uniforms: { ...shared, ...uniforms }, vertexShader, fragmentShader, ...more });
  const add = (geometry, mat, order) => { const m = new Mesh(geometry, mat); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };

  // Sky: the last orange of dusk gives way to stars
  const sky = add(new PlaneGeometry(320, 130), material(
    'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `varying vec2 vUv;uniform float uNight,uTime;${waves}
    void main(){float y=clamp((vUv.y-.5)*2.6,0.,1.);
    vec3 dusk=mix(vec3(.93,.42,.16),mix(vec3(.45,.1,.2),vec3(.12,.03,.11),smoothstep(.25,.9,y)),smoothstep(0.,.32,y));
    vec3 night=mix(vec3(.3,.09,.13),vec3(.045,.018,.06),smoothstep(0.,.38,y));
    vec3 c=mix(dusk,night,uNight);
    vec2 g=vUv*vec2(300.,122.);vec2 id=floor(g);float s=h2(id);vec2 o=fract(g)-.5;
    c+=step(.965,s)*smoothstep(.16,.0,length(o))*uNight*smoothstep(.12,.5,y)*(.55+.45*sin(uTime*1.6+s*900.))*vec3(1.,.88,.72);
    gl_FragColor=vec4(c,1.);}`, { depthWrite: false }), 0);
  sky.position.set(0, 0, -95);

  // Far bank
  const shore = add(new PlaneGeometry(190, 15), material(
    'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `varying vec2 vUv;uniform sampler2D uMap;uniform float uNight;
    void main(){vec4 t=texture2D(uMap,vUv);if(t.a<.4)discard;
    vec3 c=mix(vec3(.2,.055,.09),vec3(.075,.022,.05),uNight);
    c=mix(c,vec3(1.,.68,.3),(1.-t.r)*mix(.25,.95,uNight));
    gl_FragColor=vec4(c,1.);}`, {}, { uMap: { value: bank() } }), 1);
  shore.position.set(0, 7, -78);

  // Water
  const water = add(new PlaneGeometry(260, 130).rotateX(-Math.PI / 2), material(
    'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
    `varying vec3 vP;uniform float uTime,uNight;${waves}
    void main(){vec2 p=vP.xz;float d=length(cameraPosition-vP);float t=uTime;
    float fine=exp(-d*.05);
    float a=sin(p.x*1.7+p.y*2.9+t*1.1)+sin(p.x*-2.3+p.y*4.1-t*1.4)+sin(p.x*.6+p.y*7.3+t*1.9)*.8+sin(p.x*5.1-p.y*9.7-t*2.3)*.5;
    float ripple=a*.18*fine+sin(p.y*1.1+t*.6+sin(p.x*.22)*2.)*.1;
    vec3 v=normalize(cameraPosition-vP);float f=pow(1.-clamp(v.y,0.,1.),4.);
    vec3 deep=mix(vec3(.10,.03,.075),vec3(.03,.01,.03),uNight);
    vec3 glow=mix(vec3(.82,.34,.16),vec3(.24,.075,.11),uNight);
    vec3 c=mix(deep,glow,clamp(f*(.75+ripple*1.6),0.,1.));
    c+=glow*smoothstep(.34,.6,ripple)*.3*fine;
    // window lights smeared across the water below the bank
    float bx=(cameraPosition.x+(p.x-cameraPosition.x)*(78.+cameraPosition.z)/(cameraPosition.z-p.y))*.8+sin(p.y*.8+t)*.12;
    float col=h2(vec2(floor(bx),3.)),mid=smoothstep(.5,.05,abs(fract(bx)-.5));float far=smoothstep(-26.,-76.,p.y);
    c+=vec3(1.,.55,.2)*step(.55,col)*mid*far*uNight*.42*(.6+.4*sin(p.y*1.1+t*2.+col*40.));
    gl_FragColor=vec4(c,1.);}`), 2);
  water.position.z = -20;

  // Lamps: x, z, a random seed, and the moment each is lit (nearest to the first lamp first)
  const count = small ? 130 : 260, lamps = [[0, 6, .5, 0]];
  for (let tries = 0; lamps.length < count && tries < 9000; tries++) {
    const z = 13.5 - random() ** .8 * 62, x = (random() - .5) * (13 + (14 - z) * (small ? .55 : .95));
    if (lamps.some(l => Math.hypot(l[0] - x, l[1] - z) < 1.05 + (14 - z) * .012) || Math.hypot(x, z - 6) < 1.7) continue;
    lamps.push([x, z, random(), 0]);
  }
  const furthest = Math.max(...lamps.map(l => Math.hypot(l[0], l[1] - 6)));
  lamps.forEach((l, i) => { if (i) l[3] = .06 + .86 * (Math.hypot(l[0], l[1] - 6) / furthest) ** .75 + random() * .06; });
  const instanced = geometry => {
    const g = new InstancedBufferGeometry();
    g.index = geometry.index;
    Object.assign(g.attributes, geometry.attributes);
    g.setAttribute('aLamp', new InstancedBufferAttribute(new Float32Array(lamps.flat()), 4));
    g.instanceCount = lamps.length;
    return g;
  };
  const lampHead = `attribute vec4 aLamp;varying vec2 vUv;varying float vOn,vSeed;uniform float uTime,uLit;${waves}
  vec3 spot(){vec2 p=aLamp.xy+vec2(sin(uTime*.23+aLamp.z*40.),cos(uTime*.19+aLamp.z*70.))*.09*step(.001,aLamp.w);return vec3(p.x,bob(p,uTime),p.y);}
  float on(){return aLamp.w==0.?1.:smoothstep(aLamp.w,aLamp.w+.05,uLit);}`;
  const billboard = (w, h, y) => `${lampHead}void main(){vUv=uv;vOn=on();vSeed=aLamp.z;vec4 c=viewMatrix*vec4(spot()+vec3(0.,${y},0.),1.);
  c.xy+=(position.xy)*vec2(${w},${h});gl_Position=projectionMatrix*c;}`;
  const light = { transparent: true, depthWrite: false, blending: AdditiveBlending };
  const quad = () => new PlaneGeometry(1, 1);

  // Reflection lying on the water, stretched towards the viewer
  add(instanced(quad().rotateX(-Math.PI / 2)), material(
    `${lampHead}void main(){vUv=uv;vOn=on();vSeed=aLamp.z;vec3 s=spot();vec2 d=normalize(cameraPosition.xz-s.xz);
    vec2 q=vec2(position.x*.95,position.z*2.5+1.1);vec3 w=vec3(s.x+d.x*q.y+d.y*q.x,.012,s.z+d.y*q.y-d.x*q.x);
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    `varying vec2 vUv;varying float vOn,vSeed;uniform float uTime;
    void main(){float y=1.-vUv.y;float wob=sin(y*26.-uTime*3.+vSeed*50.)*.07*y;float x=abs(vUv.x-.5+wob)*2.;
    float a=smoothstep(.62,0.,x)*smoothstep(1.,.12,y)*smoothstep(0.,.1,y)*(.62+.38*sin(y*34.-uTime*3.6+vSeed*90.));
    gl_FragColor=vec4(vec3(1.,.46,.13)*a*vOn*.62,1.);}`, { ...light, depthTest: false }), 3);

  // Clay bowls
  const bowl = new LatheGeometry([[0, -.03], [.13, -.02], [.23, .05], [.29, .14], [.265, .14], [.2, .075], [0, .055]].map(p => new Vector2(...p)), small ? 14 : 22);
  add(instanced(bowl), material(
    `${lampHead}varying vec3 vL;varying vec3 vN;void main(){vOn=on();vSeed=aLamp.z;vUv=uv;vL=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(spot()+position,1.);}`,
    `varying vec3 vL,vN;varying float vOn,vSeed;uniform float uNight;
    void main(){float r=length(vL.xz);float inside=step(r,.27)*step(.05,vL.y);
    vec3 clay=mix(vec3(.34,.13,.075),vec3(.13,.045,.04),uNight)*(.55+.45*vN.y+.35*smoothstep(-.03,.14,vL.y));
    vec3 lit=vec3(1.,.5,.16)*(inside*(1.25-r*2.6)+smoothstep(.115,.14,vL.y)*.55);
    gl_FragColor=vec4(clay+lit*vOn,1.);}`, { side: 2 }), 4);

  // Halo, then flame
  add(instanced(quad()), material(billboard('2.7', '2.7', '.3'),
    `varying vec2 vUv;varying float vOn,vSeed;uniform float uTime;
    void main(){float d=length(vUv-.5)*2.;float g=pow(max(0.,1.-d),2.6)*(.86+.14*sin(uTime*7.+vSeed*60.));
    gl_FragColor=vec4(vec3(1.,.42,.11)*g*vOn*.5,1.);}`, { ...light, depthTest: false }), 5);
  add(instanced(quad()), material(billboard('.34', '.5', '.31'),
    `varying vec2 vUv;varying float vOn,vSeed;uniform float uTime;
    void main(){vec2 p=vec2(vUv.x*2.-1.,vUv.y);float t=uTime*5.+vSeed*80.;
    p.x+=(sin(t)*.13+sin(t*1.7)*.07)*p.y*p.y;p.y/=mix(.25,.94+.06*sin(t*1.3),vOn);
    float w=.62*sqrt(max(0.,p.y+.02))*pow(max(0.,1.-p.y),.72)*1.45;
    float body=smoothstep(w,w*.35,abs(p.x))*step(p.y,1.);
    vec3 c=mix(vec3(1.,.36,.05),vec3(1.,.9,.6),smoothstep(w,0.,abs(p.x)*1.5)*(1.-p.y*.55));
    gl_FragColor=vec4(c*body*vOn*1.15,1.);}`, light), 6);

  const resize = () => {
    const w = view.clientWidth, h = view.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 58 : 45;
    camera.updateProjectionMatrix();
  };
  const draw = (p, t) => {
    const back = part(p, .16, .9);
    shared.uTime.value = t;
    shared.uLit.value = part(p, .2, .84);
    shared.uNight.value = part(p, .05, .7);
    camera.position.set(Math.sin(p * 2.4) * .8 * back, mix(.95, 5.4, back), mix(8.9, 16.5, back));
    camera.lookAt(0, mix(.72, 1.1, back), mix(5, -12, back));
    renderer.render(scene, camera);
  };
  resize();
  draw(0, 0);
  return { resize, draw };
}
