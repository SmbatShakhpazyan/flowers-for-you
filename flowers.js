/* An original, dependency-free bouquet. Every petal is a small cloud of points. */
(() => {
  'use strict';
  const canvas = document.querySelector('#bouquet');
  const stage = document.querySelector('#bouquet-stage');
  const motionButton = document.querySelector('#motion-toggle');
  const bloomButton = document.querySelector('#bloom-again');
  const note = document.querySelector('#love-note');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  const to = params.get('to');
  if (to) document.querySelector('#recipient').textContent = `For you, ${to.slice(0, 60)}`;
  const customMessage = params.get('message');
  if (customMessage) {
    const text = note.querySelector('[data-note-body]');
    if (text) text.textContent = customMessage.slice(0, 1200);
  }
  document.querySelector('#open-note').addEventListener('click', () => note.showModal());
  document.querySelector('#close-note').addEventListener('click', () => note.close());
  note.addEventListener('click', event => {
    if (event.target !== note) return;
    const box = note.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) note.close();
  });

  let seed = 4729;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const normalize = v => { const n = Math.hypot(...v); return v.map(k => k / n); };
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const vertices = [];
  function point(x, y, z, color, size = 1, delay = 0) {
    const shade = .86 + random() * .22;
    vertices.push(x, y, z, color[0]*shade/255, color[1]*shade/255, color[2]*shade/255, size, delay);
  }
  const pink = [209, 107, 143], cream = [255, 223, 222], deepPink = [163, 57, 98];
  const green = [85, 118, 78];

  // Broad folded wrapping paper, open at the top and gathered at the ribbon.
  for (let i = 0; i < 15000; i++) {
    const t = random(), a = random() * Math.PI * 2;
    const scallop = .065 * Math.sin(a * 5 + .3);
    const radius = .16 + 1.14 * Math.pow(t, 1.18) + .035 * Math.cos(a * 8) * t;
    const y = -1.62 + 1.77 * t + (scallop + .16 * Math.sin(a + .8)) * t * t;
    // The open front leaves the flowers visible above the wrap.
    const fold = .62 + .25 * Math.pow(Math.abs(Math.sin(a * 4 + t * .6)), 7);
    const color = mix([120, 64, 82], [215, 155, 168], fold);
    point(Math.cos(a)*radius, y, Math.sin(a)*radius*.63, color, 1.05 + random()*.55, .06);
  }
  // A narrow ivory edge makes the paper silhouette legible.
  for (let j = 0; j < 1700; j++) {
    const a = random()*Math.PI*2, t = .987 + random()*.013;
    const radius = .16 + 1.14*Math.pow(t,1.18) + .035*Math.cos(a*8)*t;
    point(Math.cos(a)*radius, -1.62+1.77*t+(.065*Math.sin(a*5+.3)+.16*Math.sin(a+.8))*t*t,
      Math.sin(a)*radius*.63, [242,207,208], .9, .1);
  }
  // Pleated paper tails below the bow.
  for (let i = 0; i < 1800; i++) {
    const a = random()*Math.PI*2, t = random();
    const r = .17 + t * .16 + .035 * Math.sin(a*8);
    point(Math.cos(a)*r, -1.62-t*.61, Math.sin(a)*r*.7, mix([144,83,102],[217,155,168],random()*.6), 1, .05);
  }

  function stem(target) {
    for (let i=0;i<250;i++) {
      const t=random(), r=random()*.028, a=random()*Math.PI*2;
      point(target[0]*t+Math.cos(a)*r, -1.6+(target[1]+1.6)*t, target[2]*t+Math.sin(a)*r,green,.9,.15);
    }
  }
  function leaf(origin, direction, length, width) {
    const forward=normalize(direction), side=normalize(cross(forward,[0,0,1]));
    for(let i=0;i<650;i++) {
      const t=random(), v=(random()*2-1)*Math.sin(Math.PI*t)*width;
      const bend=Math.sin(t*Math.PI)*.17;
      point(origin[0]+forward[0]*length*t+side[0]*v,
        origin[1]+forward[1]*length*t+side[1]*v,
        origin[2]+forward[2]*length*t+bend,
        mix([39,69,46],[118,149,91],.25+random()*.6+(Math.abs(v)<.01?.15:0)), .95,.2+t*.2);
    }
  }
  const leafData = [
    [[-.6,.5,-.2],[-.8,.9,.1],1.25,.16], [[.5,.4,-.1],[.8,1,0],1.4,.18],
    [[-.2,.7,-.4],[-.4,1,-.2],1.7,.16], [[.3,.8,-.5],[.5,1,-.1],1.5,.2],
    [[-.9,.55,.1],[-1,.35,.2],.7,.14], [[.8,.7,.1],[1,.5,.1],.8,.15],
    [[-.4,.9,.5],[-.7,.7,.4],.8,.13], [[.4,.8,.6],[.7,.6,.4],.8,.14]
  ];
  leafData.forEach(args=>leaf(...args));

  function lily(center, direction, scale, rotation, index) {
    stem(center);
    const normal=normalize(direction), uAxis=normalize(cross([0,1,0],normal)), vAxis=cross(normal,uAxis);
    const toWorld=(x,y,z)=>center.map((v,i)=>v+scale*(uAxis[i]*x+vAxis[i]*y+normal[i]*z));
    for(let petal=0;petal<6;petal++) {
      const a=rotation+petal*Math.PI/3, length=petal%2 ? .79 : .9;
      for(let j=0;j<1650;j++) {
        const u=random(), v=random()*2-1;
        const width=.245*Math.pow(Math.sin(Math.PI*u),.8)*(petal%2?.89:1);
        const radial=u*length+.025;
        const x=Math.cos(a)*radial-Math.sin(a)*v*width;
        const y=Math.sin(a)*radial+Math.cos(a)*v*width;
        const z=-.20*Math.sin(Math.PI*u)+.13*Math.pow(u,5)+.075*v*v;
        let color=mix(deepPink,pink,Math.min(1,u*2.5));
        const edge=Math.max(0,(Math.abs(v)-.43)/.57)*.85;
        color=mix(color,cream,Math.min(.96,edge+Math.pow(u,9)*.5));
        if(u<.20) color=mix([134,122,64],color,u*5);
        if(u>.17&&u<.65&&Math.abs(v)<.7&&random()<.10)color=[116,35,67];
        const p=toWorld(x,y,z);
        point(...p,color,1.25+random()*.35,.28+index*.025+u*.20);
      }
    }
    // Six slender stamens and warm pollen tips.
    for(let stamen=0;stamen<6;stamen++) {
      const a=stamen*Math.PI/3;
      for(let j=0;j<45;j++) {
        const t=j/45;
        point(...toWorld(Math.cos(a)*.16*t,Math.sin(a)*.16*t,.04+.29*t),[231,206,157],.9,.5);
      }
      for(let j=0;j<26;j++) {
        point(...toWorld(Math.cos(a)*.16+(random()-.5)*.075,Math.sin(a)*.16+(random()-.5)*.04,.33+(random()-.5)*.04),[172,103,59],1.3,.55);
      }
    }
  }
  [
    [[-.62,1.48,-.23],[-.3,.55,.8],.70,.2],
    [[.49,1.68,-.26],[.25,.65,.8],.70,-.1],
    [[0,2.03,.04],[0,.6,.8],.78,.35],
    [[-1.0,.88,.05],[-.7,.2,.8],.69,-.2],
    [[.98,.99,.02],[.6,.2,.8],.73,.35],
    [[-.60,.68,.69],[-.3,.1,1],.75,.1],
    [[.55,.72,.72],[.25,.15,1],.78,.3],
    [[.0,1.30,.67],[0,.25,1],.87,.48]
  ].forEach((args,i)=>lily(...args,i));

  // Airy little blossoms tucked between the lilies.
  for(let cluster=0;cluster<22;cluster++) {
    const a=random()*Math.PI*2;
    const center=[Math.cos(a)*(1+random()*.15),.6+random()*1.25,Math.sin(a)*.7];
    for(let n=0;n<8;n++) {
      const c=center.map(v=>v+(random()-.5)*.22);
      for(let j=0;j<17;j++) {
        const theta=random()*Math.PI*2, phi=Math.acos(random()*2-1), r=.025+random()*.02;
        point(c[0]+r*Math.sin(phi)*Math.cos(theta),c[1]+r*Math.cos(phi),c[2]+r*Math.sin(phi)*Math.sin(theta),[238,215,206],1.15,.45);
      }
    }
  }
  // Satin ribbon: two loops, knot, and two long folded ends.
  for(let side of [-1,1]) {
    for(let j=0;j<2000;j++) {
      const t=random()*Math.PI*2, w=(random()-.5)*.09;
      point(side*(.12+.38*(1-Math.cos(t))/2)+w, -1.56+.16*Math.sin(t)+w*.25,
        .25+.10*Math.sin(t)+w, mix([205,174,153],[255,233,208],.45+random()*.55),1.0,.1);
    }
    for(let j=0;j<800;j++) {
      const t=random(), w=(random()-.5)*.12;
      point(side*(.07+t*.25)+w,-1.6-t*.5,.23+.06*Math.sin(t*5),[224,195,174],1,.1);
    }
  }
  for(let j=0;j<600;j++) {
    const a=random()*Math.PI*2, y=(random()-.5)*.11;
    point(Math.cos(a)*.18,-1.58+y,Math.sin(a)*.13,[239,211,186],1.1,.1);
  }

  let gl;
  try { gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'}); } catch (_) {}
  const data=new Float32Array(vertices);
  let draw;
  let width=0,height=0,dpr=1;
  let turn=-.12, tilt=-.035, targetTurn=turn, targetTilt=tilt, turnOffset=0;
  let dragging=false, pointerX=0,pointerY=0, paused=reducedMotion.matches;
  let bloomStart=performance.now()- (paused?5000:0), last=performance.now(), time=0, frame=0;
  let visible=true;
  if(gl) {
    const vertexSource=`
      attribute vec3 aPosition; attribute vec3 aColor; attribute float aSize; attribute float aDelay;
      uniform float uTurn,uTilt,uAspect,uDpr,uScale,uBloom; varying vec3 vColor; varying float vAlpha;
      void main(){
        float growth=smoothstep(aDelay,aDelay+.48,uBloom);
        vec3 p=aPosition;
        p.xz *= .25+.75*growth;
        p.y=-1.8+(p.y+1.8)*growth;
        p=vec3(p.x*cos(uTurn)+p.z*sin(uTurn),p.y,-p.x*sin(uTurn)+p.z*cos(uTurn));
        p=vec3(p.x,p.y*cos(uTilt)-p.z*sin(uTilt),p.y*sin(uTilt)+p.z*cos(uTilt));
        float perspective=6.7/(6.7-p.z);
        gl_Position=vec4(p.x*perspective*uScale/uAspect,(p.y-.12)*perspective*uScale,-p.z*.12,1.0);
        gl_PointSize=aSize*uDpr*perspective*(.78+uScale*.8);
        vColor=aColor*(.80+smoothstep(-1.1,1.5,p.z)*.27);
        vAlpha=growth;
      }`;
    const fragmentSource=`precision mediump float; varying vec3 vColor; varying float vAlpha;
      void main(){float d=length(gl_PointCoord-vec2(.5)); if(d>.5)discard;
      gl_FragColor=vec4(vColor,(1.-smoothstep(.28,.5,d))*.92*vAlpha);}`;
    function shader(type,source) {
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Unable to create bouquet shader.');
      return s;
    }
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    [['aPosition',3,0],['aColor',3,3],['aSize',1,6],['aDelay',1,7]].forEach(([name,size,offset])=>{
      const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,offset*4);
    });
    const uniforms=Object.fromEntries(['uTurn','uTilt','uAspect','uDpr','uScale','uBloom'].map(n=>[n,gl.getUniformLocation(program,n)]));
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    draw=(growth)=>{
      gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      Object.entries({uTurn:turn,uTilt:tilt,uAspect:width/height,uDpr:dpr,uScale:Math.min(.37,.87*width/height),uBloom:growth}).forEach(([key,value])=>gl.uniform1f(uniforms[key],value));
      gl.drawArrays(gl.POINTS,0,data.length/8);
    };
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault(); paused=true; updateMotionButton();});
    canvas.addEventListener('webglcontextrestored',()=>location.reload());
  } else {
    // Canvas fallback keeps the gift available on browsers without WebGL.
    const fallback=document.createElement('canvas');canvas.replaceWith(fallback);
    fallback.id='bouquet';fallback.setAttribute('aria-label',canvas.getAttribute('aria-label')||'A bouquet of pink lilies');
    fallback.setAttribute('role','img');fallback.textContent=canvas.textContent;
    const ctx=fallback.getContext('2d');
    draw=(growth)=>{
      if(!ctx)return;
      fallback.width=canvas.width;fallback.height=canvas.height;ctx.clearRect(0,0,fallback.width,fallback.height);
      const s=Math.min(height*.18,width*.30)*dpr;
      for(let i=0;i<data.length;i+=16){
        let g=Math.max(0,Math.min(1,(growth-data[i+7])/.48));g=g*g*(3-2*g);
        if(g===0)continue;
        const gx=data[i]*(.25+.75*g),gz=data[i+2]*(.25+.75*g),gy=-1.8+(data[i+1]+1.8)*g;
        const x=gx*Math.cos(turn)+gz*Math.sin(turn),rz=-gx*Math.sin(turn)+gz*Math.cos(turn);
        const y=gy*Math.cos(tilt)-rz*Math.sin(tilt),z=gy*Math.sin(tilt)+rz*Math.cos(tilt);
        const p=6.7/(6.7-z);ctx.fillStyle=`rgb(${data[i+3]*255} ${data[i+4]*255} ${data[i+5]*255})`;
        ctx.globalAlpha=g;ctx.fillRect(fallback.width/2+x*s*p,fallback.height/2-(y-.12)*s*p,1.25*dpr,1.25*dpr);
      }
    };
  }
  function resize(){
    const rect=stage.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    renderOnce();
  }
  function renderOnce(){if(draw)draw(Math.min(1.6,(performance.now()-bloomStart)/2400));}
  function updateMotionButton(){
    motionButton.querySelector('span').textContent=paused?'Play motion':'Pause motion';
    motionButton.querySelector('path').setAttribute('d',paused?'m7 4 8 6-8 6Z':'M7 5v10M13 5v10');
    motionButton.setAttribute('aria-pressed',String(paused));
  }
  motionButton.addEventListener('click',()=>{paused=!paused;updateMotionButton();start();});
  bloomButton.addEventListener('click',()=>{
    bloomStart=performance.now()-(reducedMotion.matches?5000:0);
    document.querySelector('#announcement').textContent='Your bouquet is blooming again.';start();
  });
  stage.addEventListener('pointerdown',event=>{
    if(event.target.closest('button'))return;
    dragging=true;pointerX=event.clientX;pointerY=event.clientY;stage.setPointerCapture(event.pointerId);stage.classList.add('is-dragging');start();
  });
  stage.addEventListener('pointermove',event=>{
    if(!dragging)return;
    const dx=(event.clientX-pointerX)*.007;targetTurn+=dx;turnOffset+=dx;
    targetTilt=Math.max(-.4,Math.min(.4,targetTilt+(event.clientY-pointerY)*.003));
    pointerX=event.clientX;pointerY=event.clientY;
  });
  const release=()=>{dragging=false;stage.classList.remove('is-dragging');};
  stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
  stage.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='ArrowLeft'){targetTurn-=.2;turnOffset-=.2;}if(event.key==='ArrowRight'){targetTurn+=.2;turnOffset+=.2;}
    if(event.key==='ArrowUp')targetTilt=Math.max(-.4,targetTilt-.1);if(event.key==='ArrowDown')targetTilt=Math.min(.4,targetTilt+.1);start();
  });
  reducedMotion.addEventListener('change',event=>{paused=event.matches;updateMotionButton();start();});
  function tick(now){
    frame=0;const dt=Math.min((now-last)/1000,.06);last=now;
    if(!paused&&!dragging){time+=dt;targetTurn=turnOffset-.12+Math.sin(time*.32)*.28;}
    const easing=1-Math.exp(-dt*8);turn+=(targetTurn-turn)*easing;tilt+=(targetTilt-tilt)*easing;
    renderOnce();
    const growing=now-bloomStart<4000;
    if(visible&&(!paused||dragging||growing||Math.abs(targetTurn-turn)>.001||Math.abs(targetTilt-tilt)>.001))frame=requestAnimationFrame(tick);
  }
  function start(){if(!frame&&visible){last=performance.now();frame=requestAnimationFrame(tick);}}
  document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)start();else{cancelAnimationFrame(frame);frame=0;}});
  new ResizeObserver(resize).observe(stage);updateMotionButton();resize();start();
})();
