/* Five original, procedural flower studies. No images, libraries, or requests. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const stage = $('#garden-stage');
  let canvas = $('#garden');
  const note = $('#love-note');
  const motionButton = $('#motion-toggle');
  const announcement = $('#announcement');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  const themes = {
    'red-lily': { name: 'Red lilies', color: '#f06c80', middle: [205, 29, 72], outer: [250, 92, 116], rim: [255, 190, 190], spot: [98, 14, 42] },
    'pink-lily': { name: 'Pink lilies', color: '#eda7ce', middle: [201, 71, 137], outer: [246, 155, 197], rim: [255, 228, 230], spot: [125, 36, 83] },
    'white-lily': { name: 'White lilies', color: '#eae4cf', middle: [213, 217, 163], outer: [244, 242, 219], rim: [255, 252, 238], spot: [157, 165, 107] },
    sunflower: { name: 'Sunflowers', color: '#f9c44c', middle: [235, 128, 11], outer: [255, 204, 58], rim: [255, 229, 122], spot: [113, 61, 22] },
    'blue-orchid': { name: 'Blue orchids', color: '#93adff', middle: [78, 79, 186], outer: [130, 167, 250], rim: [211, 226, 255], spot: [51, 42, 121] }
  };
  if (params.get('to')) $('#recipient').textContent = `For you, ${params.get('to').slice(0, 60)}`;
  if (params.get('message')) $('[data-note-body]').textContent = params.get('message').slice(0, 1200);
  $('#open-note').addEventListener('click', () => note.showModal());
  $('#close-note').addEventListener('click', () => note.close());
  note.addEventListener('click', event => {
    const r = note.getBoundingClientRect();
    if (event.target === note && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) note.close();
  });

  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const unit = a => { const length = Math.hypot(...a); return a.map(v => v / length); };
  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
  const cache = new Map();

  function makeBouquet(type) {
    if (cache.has(type)) return cache.get(type);
    const theme = themes[type];
    let seed = 1827;
    const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
    const dots = [], veins = [];
    function point(p, color, size = 1, delay = .1, list = dots) {
      const light = .86 + random() * .2;
      list.push(...p, ...color.map(v => Math.min(1, v*light/255)), size, delay);
    }
    function line(a, b, color, delay = .1) {
      point(a, color, 1, delay, veins); point(b, color, 1, delay, veins);
    }
    function tube(path, radius, color, count = 1300, delay = .06) {
      for (let i = 0; i < count; i++) {
        const t = random(), p = path(t), a = random()*Math.PI*2, r = radius*Math.sqrt(random());
        point([p[0]+Math.cos(a)*r, p[1], p[2]+Math.sin(a)*r], lerp(color, [165, 191, 98], random()*.25), 1.1, delay+t*.2);
      }
      let previous = path(0);
      for (let i = 1; i < 60; i++) { const p=path(i/59);line(previous,p,color,delay);previous=p; }
    }
    function stem(end) {
      tube(t => [end[0]*t*t, -2.15+(end[1]+2.15)*t, -.06+(end[2]+.06)*t], .022, [72, 139, 65]);
    }
    function leaf(base, end, width) {
      const forward = end.map((v,i)=>v-base[i]);
      const side = unit(cross(forward, [0,0,1]));
      function surface(t,v) {
        const w = width*Math.pow(Math.sin(t*Math.PI), .8)*v;
        return base.map((n,i) => n+forward[i]*t+side[i]*w+(i===2?.17*Math.sin(Math.PI*t)+.05*v*v:0));
      }
      for(let i=0;i<1500;i++) {
        const t=random(),v=random()*2-1;
        const c=lerp([32,74,44],[105,158,88],Math.max(0,.8-Math.abs(v)*.3)+random()*.12);
        point(surface(t,v),c,1.1,.2+t*.2);
      }
      for(let rib=-1;rib<=1;rib++) {
        let previous=surface(0,rib);
        for(let j=1;j<65;j++) { const p=surface(j/64,rib);line(previous,p,[101,152,80],.2);previous=p; }
      }
    }
    const foliage = [
      [[-.05,-1.75,0],[-.95,-.55,.23],.14], [[.06,-1.5,-.05],[1.02,-.16,.12],.16],
      [[-.25,-.55,-.12],[-1.43,.46,-.04],.14], [[.3,-.5,-.12],[1.45,.92,-.12],.15],
      [[-.3,.32,-.32],[-1.02,1.65,-.2],.12], [[.25,.4,-.3],[.89,2.12,-.4],.13],
      [[-.08,-1.0,.12],[-.65,.2,.42],.14], [[.12,-1.1,.02],[.55,.18,.42],.13]
    ];
    foliage.forEach(args => leaf(...args));

    // Closed buds share the same curved stems and subtly ribbed green surface.
    function bud(base, direction, scale) {
      stem(base);
      const n=unit(direction), a=unit(cross([0,0,1],n)), b=cross(n,a);
      for(let i=0;i<3000;i++) {
        const t=random(), angle=random()*Math.PI*2;
        const r=.14*Math.pow(Math.sin(Math.PI*t),.65)*(1+.09*Math.sin(angle*6));
        const p=base.map((v,j)=>v+scale*(n[j]*t*.67+a[j]*r*Math.cos(angle)+b[j]*r*Math.sin(angle)));
        point(p,lerp([61,102,44],[170,190,82],t*.65+random()*.2),1.15,.3+t*.2);
      }
    }
    if(type !== 'sunflower') {
      bud([.69,1.55,-.32],[.3,1,-.08],.9);
      bud([-.92,1.04,-.18],[-.4,.85,.1],.64);
    }

    function flower(center, facing, scale, rotation, index) {
      stem(center);
      const n=unit(facing), a=unit(cross([0,1,0],n)), b=cross(n,a);
      const world=(x,y,z)=>center.map((v,i)=>v+scale*(a[i]*x+b[i]*y+n[i]*z));
      const baseDelay=.25+index*.045;
      const sunflower=type==='sunflower', orchid=type==='blue-orchid';
      const petals=sunflower?34:orchid?5:6;
      const samples=sunflower?450:2500;
      function surface(petal,u,v) {
        const angle=rotation+petal*Math.PI*2/petals+(sunflower?(petal%2)*.024:0);
        const length=sunflower?.96+(petal%2)*.16:orchid?(petal===0?.67:.94):(petal%2?.93:1.08);
        const start=sunflower?.35:.04;
        const w=(sunflower?.10:orchid?.40:.32)*Math.pow(Math.sin(Math.PI*u),orchid?.55:.8);
        const r=start+length*u;
        const fold=(1-v*v)*.055*Math.sin(u*9+petal*.3);
        const z=sunflower?.075*Math.sin(u*Math.PI):orchid?-.10*Math.sin(Math.PI*u)+v*v*.13:-.31*Math.sin(Math.PI*u)+.12*Math.pow(u,5)+v*v*.11+fold;
        return world(Math.cos(angle)*r-Math.sin(angle)*w*v,Math.sin(angle)*r+Math.cos(angle)*w*v,z);
      }
      for(let petal=0;petal<petals;petal++) {
        for(let i=0;i<samples;i++) {
          const u=random(),v=random()*2-1;
          let color=lerp(theme.middle,theme.outer,smooth(u));
          const rim=Math.pow(Math.abs(v),7)*.67+Math.pow(u,15)*.35;
          color=lerp(color,theme.rim,Math.min(.9,rim));
          if(!sunflower && u<.25)color=lerp([139,165,64],color,u*4);
          if(!sunflower&&u>.18&&u<.72&&Math.abs(v)<.76&&random()<.08)color=theme.spot;
          if(orchid)color=lerp(color,theme.rim,Math.pow(Math.abs(Math.sin(v*14+u*3)),18)*.4);
          point(surface(petal,u,v),color,1.45+random()*.35,baseDelay+u*.24);
        }
        // Fine luminous filaments trace each petal, like the reference's light trails.
        for(let rib=0;rib<13;rib++) {
          const v=rib/6-1;
          let previous=surface(petal,.015,v);
          for(let segment=1;segment<28;segment++) {
            const u=segment/27, p=surface(petal,u,v);
            line(previous,p,lerp(theme.outer,theme.rim,rib===0||rib===12?.84:.18),baseDelay+u*.24);
            previous=p;
          }
        }
        if(!sunflower) {
          for(let i=0;i<110;i++) {
            const u=random(),v=random()>.5?1:-1;
            const p=surface(petal,u,v),q=p.map((value,j)=>value+(random()-.5)*(j===2?.035:.028));
            line(p,q,lerp(theme.rim,[255,246,228],.35),baseDelay+u*.24);
          }
        }
      }
      if(sunflower) {
        const goldenAngle=Math.PI*(3-Math.sqrt(5));
        for(let i=0;i<3000;i++) {
          const r=.43*Math.sqrt(i/3000),angle=i*goldenAngle;
          const x=r*Math.cos(angle),y=r*Math.sin(angle),z=.13*(1-r*r/.19);
          point(world(x,y,z),lerp([66,37,22],[174,108,38],random()*.6+(r>.35?.2:0)),1.5,baseDelay+.2);
        }
      } else if(orchid) {
        // A ruffled, two-lobed lip gives orchids a different silhouette from lilies.
        for(let i=0;i<3200;i++) {
          const theta=random()*Math.PI*2,r=Math.sqrt(random());
          const x=Math.cos(theta)*r*.32,y=-.18+Math.sin(theta)*r*.25,z=.22+.13*r*r*Math.sin(theta*5);
          point(world(x,y,z),lerp([237,199,241],[113,74,194],Math.min(1,r*.8)),1.35,baseDelay+.3);
        }
        for(let i=0;i<280;i++) {
          point(world((random()-.5)*.09,(random()-.5)*.07,.33),[252,232,178],1.5,baseDelay+.3);
        }
      } else {
        for(let stamen=0;stamen<6;stamen++) {
          const angle=stamen*Math.PI/3+.12;
          const path=t=>world(Math.cos(angle)*.24*t,Math.sin(angle)*.24*t,.05+.44*t);
          let previous=path(0);
          for(let j=1;j<32;j++){const p=path(j/31);line(previous,p,[206,201,106],baseDelay+.22);previous=p;}
          for(let j=0;j<100;j++) {
            point(world(Math.cos(angle)*.24+(random()-.5)*.09,Math.sin(angle)*.24+(random()-.5)*.035,.49+(random()-.5)*.04),[244,173,72],1.6,baseDelay+.3);
          }
        }
      }
    }
    const arrangement=type==='sunflower' ? [
      [[-.65,1.12,-.13],[-.25,.15,1],.85,.15],[[.7,.78,.08],[.25,.05,1],.72,.15],[[0,.03,.48],[0,-.1,1],.62,.2]
    ] : type==='blue-orchid' ? [
      [[-.35,1.55,-.1],[-.12,.1,1],.75,.3],[[.53,.86,.05],[.25,.1,1],.77,.3],
      [[-.7,.48,.16],[-.3,.0,1],.71,.15],[[.09,-.12,.39],[0,-.1,1],.72,.4]
    ] : [
      [[-.32,1.36,-.14],[-.13,.32,1],.86,.25],[[.81,.62,-.08],[.32,.12,1],.82,.25],
      [[-.86,.35,.09],[-.35,.08,1],.77,-.06],[[.0,.13,.48],[0,-.05,1],.85,.3]
    ];
    arrangement.forEach((args,i)=>flower(...args,i));
    // A small, quiet ivory ribbon at the stems.
    for(let side of [-1,1]) {
      for(let i=0;i<1100;i++) {
        const t=random()*Math.PI*2,w=(random()-.5)*.045;
        point([side*(.03+.20*(1-Math.cos(t))/2)+w,-1.69+.085*Math.sin(t)+w,.13+.04*Math.sin(t)], [218,215,170],1.1,.1);
      }
      for(let i=0;i<350;i++) {
        const t=random();point([side*(.04+t*.16)+(random()-.5)*.05,-1.72-t*.27,.13], [206,204,162],1,.1);
      }
    }
    const result={dots:new Float32Array(dots),veins:new Float32Array(veins)};
    cache.set(type,result);return result;
  }

  let gl, ctx, program, dotBuffer, veinBuffer, uniforms;
  let lost=false;
  let width=1,height=1,dpr=1;
  let turn=-.10,tilt=-.025,targetTurn=turn,targetTilt=tilt,turnOffset=0;
  let paused=reduce.matches,dragging=false,pointerX=0,pointerY=0;
  let frame=0,last=performance.now(),time=0;
  let bloomStart=last-(reduce.matches?6000:0),visible=!document.hidden;
  let active=Object.hasOwn(themes,params.get('flower'))?params.get('flower'):'red-lily';
  let geometry;
  try { gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'}); } catch(_) {}
  function setupGL() {
    const vertex=`attribute vec3 aPosition,aColor; attribute float aSize,aDelay;
      uniform float uTurn,uTilt,uAspect,uDpr,uScale,uBloom; varying vec3 vColor; varying float vAlpha;
      void main(){float g=smoothstep(aDelay,aDelay+.42,uBloom); vec3 p=aPosition;
        p.xz*=.12+.88*g; p.y=-2.16+(p.y+2.16)*g;
        p=vec3(p.x*cos(uTurn)+p.z*sin(uTurn),p.y,-p.x*sin(uTurn)+p.z*cos(uTurn));
        p=vec3(p.x,p.y*cos(uTilt)-p.z*sin(uTilt),p.y*sin(uTilt)+p.z*cos(uTilt));
        float perspective=7./(7.-p.z);
        gl_Position=vec4(p.x*perspective*uScale/uAspect,(p.y-.12)*perspective*uScale,-p.z*.14,1.);
        gl_PointSize=aSize*uDpr*perspective;
        vColor=aColor*(.83+smoothstep(-1.,1.,p.z)*.22);vAlpha=g;}`;
    const fragment=`precision mediump float; uniform float uLines;varying vec3 vColor; varying float vAlpha;
      void main(){float alpha=.30; if(uLines<.5){float d=length(gl_PointCoord-vec2(.5)); if(d>.5)discard;alpha=1.-smoothstep(.23,.5,d);}
        gl_FragColor=vec4(vColor,alpha*vAlpha);}`;
    function compile(type,source) {
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error('Shader unavailable');return shader;
    }
    program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Renderer unavailable');
    gl.useProgram(program);dotBuffer=gl.createBuffer();veinBuffer=gl.createBuffer();
    uniforms=Object.fromEntries(['uTurn','uTilt','uAspect','uDpr','uScale','uBloom','uLines'].map(name=>[name,gl.getUniformLocation(program,name)]));
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  }
  function setupFallback() {
    const replacement=document.createElement('canvas');
    replacement.id=canvas.id;replacement.setAttribute('role','img');replacement.setAttribute('aria-label',canvas.getAttribute('aria-label'));replacement.textContent=canvas.textContent;
    canvas.replaceWith(replacement);canvas=replacement;gl=null;ctx=canvas.getContext('2d');
  }
  if(gl){try{setupGL();}catch(_){setupFallback();}}else{setupFallback();}
  function upload() {
    if(!gl||lost)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,dotBuffer);gl.bufferData(gl.ARRAY_BUFFER,geometry.dots,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,veinBuffer);gl.bufferData(gl.ARRAY_BUFFER,geometry.veins,gl.STATIC_DRAW);
  }
  function bind(buffer) {
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    [['aPosition',3,0],['aColor',3,3],['aSize',1,6],['aDelay',1,7]].forEach(([name,size,offset])=>{
      const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,offset*4);
    });
  }
  function draw() {
    if(!geometry||lost)return;
    const growth=Math.min(2,(performance.now()-bloomStart)/2300);
    const scale=Math.min(.40,.49*width/height);
    if(gl) {
      gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      Object.entries({uTurn:turn,uTilt:tilt,uAspect:width/height,uDpr:dpr,uScale:scale,uBloom:growth}).forEach(([key,value])=>gl.uniform1f(uniforms[key],value));
      bind(dotBuffer);gl.uniform1f(uniforms.uLines,0);gl.drawArrays(gl.POINTS,0,geometry.dots.length/8);
      bind(veinBuffer);gl.uniform1f(uniforms.uLines,1);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.LINES,0,geometry.veins.length/8);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
    } else if(ctx) {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const s=height*scale*.5*dpr,data=geometry.dots;
      const sin=Math.sin(turn),cos=Math.cos(turn),st=Math.sin(tilt),ct=Math.cos(tilt);
      for(let i=0;i<data.length;i+=16) {
        const g=smooth((growth-data[i+7])/.42);if(g===0)continue;
        const px=data[i]*(.12+.88*g),pz=data[i+2]*(.12+.88*g),py=-2.16+(data[i+1]+2.16)*g;
        const x=px*cos+pz*sin,rz=-px*sin+pz*cos,y=py*ct-rz*st,z=py*st+rz*ct,p=7/(7-z);
        ctx.globalAlpha=g;ctx.fillStyle=`rgb(${data[i+3]*255} ${data[i+4]*255} ${data[i+5]*255})`;
        ctx.fillRect(canvas.width*.5+x*s*p,canvas.height*.5-(y-.12)*s*p,data[i+6]*dpr,data[i+6]*dpr);
      }
    }
  }
  function updateMotion() {
    const span=motionButton.querySelector('span');
    if(span)span.textContent=paused?'Play motion':'Pause motion';else motionButton.textContent=paused?'Play motion':'Pause motion';
    motionButton.setAttribute('aria-pressed',String(paused));
    const path=motionButton.querySelector('path');if(path)path.setAttribute('d',paused?'m8 5 10 7-10 7Z':'M9 5v14M15 5v14');
  }
  function choose(type,notify=true) {
    if(!Object.hasOwn(themes,type))return;
    active=type;geometry=makeBouquet(type);upload();
    document.documentElement.style.setProperty('--flower-accent',themes[type].color);
    document.querySelectorAll('[data-flower]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.flower===type)));
    canvas.setAttribute('aria-label',`A glowing, three-dimensional bouquet of ${themes[type].name.toLowerCase()}.`);
    const label=$('#flower-name');if(label)label.textContent=themes[type].name;
    bloomStart=performance.now()-(reduce.matches?6000:0);
    if(notify)announcement.textContent=`${themes[type].name}, just for you.`;
    draw();start();
  }
  document.querySelectorAll('[data-flower]').forEach(button=>button.addEventListener('click',()=>choose(button.dataset.flower)));
  motionButton.addEventListener('click',()=>{paused=!paused;updateMotion();start();});
  $('#bloom-again').addEventListener('click',()=>{bloomStart=performance.now()-(reduce.matches?6000:0);announcement.textContent='Your flowers are blooming again.';start();});
  stage.addEventListener('pointerdown',event=>{
    if(event.target.closest('button,a'))return;
    dragging=true;pointerX=event.clientX;pointerY=event.clientY;stage.setPointerCapture(event.pointerId);stage.classList.add('is-dragging');start();
  });
  stage.addEventListener('pointermove',event=>{
    if(!dragging)return;
    const dx=(event.clientX-pointerX)*.008;targetTurn+=dx;turnOffset+=dx;
    targetTilt=Math.max(-.45,Math.min(.45,targetTilt+(event.clientY-pointerY)*.003));pointerX=event.clientX;pointerY=event.clientY;
  });
  const release=()=>{dragging=false;stage.classList.remove('is-dragging');};
  stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
  stage.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='ArrowLeft'){targetTurn-=.2;turnOffset-=.2;}if(event.key==='ArrowRight'){targetTurn+=.2;turnOffset+=.2;}
    if(event.key==='ArrowUp')targetTilt=Math.max(-.45,targetTilt-.1);if(event.key==='ArrowDown')targetTilt=Math.min(.45,targetTilt+.1);start();
  });
  function tick(now) {
    frame=0;const dt=Math.min((now-last)/1000,.06);last=now;
    if(!paused&&!dragging){time+=dt;targetTurn=turnOffset-.10+Math.sin(time*.28)*.29;}
    const easing=1-Math.exp(-dt*9);turn+=(targetTurn-turn)*easing;tilt+=(targetTilt-tilt)*easing;draw();
    if(visible&&!lost&&(!paused||dragging||now-bloomStart<3500||Math.abs(targetTurn-turn)>.001||Math.abs(targetTilt-tilt)>.001))frame=requestAnimationFrame(tick);
  }
  function start(){if(!frame&&visible&&!lost){last=performance.now();frame=requestAnimationFrame(tick);}}
  function resize() {
    const r=stage.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw();
  }
  if(gl) {
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;cancelAnimationFrame(frame);frame=0;announcement.textContent='Your flowers will return when the display is ready.';});
    canvas.addEventListener('webglcontextrestored',()=>{lost=false;setupGL();upload();draw();start();});
  }
  reduce.addEventListener('change',event=>{paused=event.matches;if(paused)bloomStart=performance.now()-6000;updateMotion();start();});
  document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)start();else{cancelAnimationFrame(frame);frame=0;}});
  choose(active,false);updateMotion();new ResizeObserver(resize).observe(stage);resize();
})();
