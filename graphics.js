/* Decorative project illustrations. One clock for all visible canvases. */
const artwork = (() => {
  const tau=2*Math.PI, {cos,sin,exp,PI}=Math;
  const ice='#57e8ff', hot='#ffae60', white='#efffff';
  const scenes=new Map();
  let enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf=0, last=0, time=0;

  function pen(c) {
    const line=(x,y,u,v,color=ice,alpha=.6,weight=1)=>{
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stroke(color,alpha,weight)
    };
    function stroke(color=ice,alpha=.6,weight=1){
      c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=weight;c.stroke();
    }
    function curve(steps,fn,color,alpha,weight) {
      c.beginPath();
      for(let i=0;i<=steps;i++){const [x,y]=fn(i/steps);if(i)c.lineTo(x,y);else c.moveTo(x,y)}
      stroke(color,alpha,weight)
    }
    function ring(x,y,r,color=ice,alpha=.6,weight=1,from=0,to=tau){
      c.beginPath();c.arc(x,y,r,from,to);stroke(color,alpha,weight)
    }
    function dot(x,y,r,color=ice,alpha=1,glow=0) {
      c.globalAlpha=alpha;c.fillStyle=color;
      if(glow){c.shadowColor=color;c.shadowBlur=glow}
      c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.shadowBlur=0;
    }
    function band(x,y,w,h,color,alpha){c.fillStyle=color;c.globalAlpha=alpha;c.fillRect(x,y,w,h)}
    return {line,curve,ring,dot,band};
  }
  function project(c,mode,t){
    const {line,curve,ring,dot,band}=pen(c);
    for(let i=0;i<=600;i+=25)line(i,0,i,225,ice,.075);
    for(let i=0;i<=225;i+=25)line(0,i,600,i,ice,.075);
    if(mode===0){
      // Perspective terrain with a contour that sweeps from far to near.
      function surface(u,v){
        const x=(u-.5)*1.22;
        const rise=exp(-12*x*x)*(1-.6*v*v);
        const hills=54+24*sin(16*x+v*5+t*.48)+14*cos(25*x-v*6+t*.32);
        return [300+x*(475+235*v),100+v*117-rise*hills+7*sin(x*15+v*4+t*.4)];
      }
      for(let i=0;i<=44;i++)curve(40,v=>surface(i/44,v),ice,.13,.9);
      for(let i=0;i<38;i++)curve(110,u=>surface(u,i/38),ice,.22+.52*sin(i/38*PI),1);
      const v=(t*.17+.34)%1;
      curve(160,u=>surface(u,v),hot,.95,1.8);
      for(const u of [.34,.516,.69]){
        const [x,y]=surface(u,v);
        dot(x,y,2.8,white,1,7);ring(x,y,6,hot,.9);line(x,y-8,x,y-23,hot,.6)
      }
    }else if(mode===1){
      const sig=x=>Math.sin(.06*x)*4+Math.sin(.18*x)*3+Math.sin(.49*x)*1.4+Math.sin(.14*x)*exp(-(((x%220)-110)**2)/690)*64;
      for(let j=0;j<21;j++)curve(320,u=>[600*u,108+sig(600*u+t*45+j*.72)*(1-j*.023)+j*1.65],ice,j===0?1:.22,j===0?2:1);
      const x=(98*t+280)%600;
      for(let i=0;i<42;i++)band(x-i*2,0,2,225,ice,.13*(1-i/42));
      line(x,0,x,225,ice,.74);dot(x,108+sig(x+t*45),4,hot,1,12);
      for(let i=0;i<6;i++){
        const a=(110+i*220-(t*45)%1320+1320)%1320;
        if(a<605){ring(a,112,36,hot,.6,1);ring(a,112,41,hot,.26)}
      }
    }else if(mode===2){
      const pts=Array.from({length:51},(_,i)=>[300+244*sin(i*4.6)*cos(i*.5)+16*sin(t*.54+i),112+86*cos(i*2.2)+13*cos(t*.68+i)]);
      pts.forEach(([x,y],i)=>{
        for(let j=i+1;j<pts.length;j++){
          const [a,b]=pts[j],d=Math.hypot(a-x,b-y);
          if(d>=119)continue;
          const alpha=1-d/119,lit=i%9===0;
          line(x,y,a,b,lit?hot:ice,alpha*.73);
          if((i+j)%3===0){const u=(t*.5+i*.37+j*.04)%1;dot(x+u*(a-x),y+u*(b-y),1.8,lit?hot:white,alpha)}
        }
        if(i%9===0)ring(x,y,8+6*sin(t*2+i),hot,.6);
        dot(x,y,i%9?2.2:4,i%9?ice:hot,1,6)
      })
    }else if(mode===3){
      const y=112+76*sin(t*1.2);
      for(let i=3;i>=0;i--){
        c.strokeStyle=ice;c.globalAlpha=.82/(i+1);c.lineWidth=1.2;
        c.strokeRect(221-i*8,26-i*4,140,176)
      }
      band(222,27,138,174,'#062034',.98);
      for(let i=0;i<14;i++){
        const yy=42+i*11,len=68+36*cos(1.6*i);
        band(236,yy,len,3,yy<y?ice:'#54758d',.9);
        if([2,6,10].includes(i)){
          const a=yy<y?.95:.2;
          line(238+len,yy,383,yy,hot,a);dot(383,yy,3,hot,a,4);band(394,yy-3,48+i*3,6,hot,a);
        }
      }
      for(let i=0;i<26;i++)band(177,y-i,220,1,ice,.24*(1-i/26));
      line(158,y,425,y,ice,1,2);dot(192,y,3,white,1,12)
    }else if(mode===4){
      for(let i=0;i<54;i++){
        const x=62+i*9,h=7+139*(.52+.25*sin(i*.49+t*1.4)+.21*sin(i*.74-t*2.1))*(.7+.3*sin(i*.63+t*1.7));
        band(x,185-h,5,h,ice,.36+h/240);band(x,180-h,5,2,hot,.95)
      }
      line(42,186,558,186,ice,.72);
    }else if(mode===5){
      for(let j=0;j<28;j++){
        curve(240,u=>{
          const a=u*tau,r=66+13*sin(3*a+j*.13+t*1.55)+9*cos(5*a-j*.11-t);
          return [300+cos(a)*r,112+sin(a)*r]
        },j===19?hot:ice,j===19?.95:.34,1.2)
      }
      for(let i=0;i<17;i++){
        const y=3+22*(1+sin(t*2-i*.8))*(i/17);
        for(const s of [-1,1])line(300+s*(224-i*8),112-y,300+s*(224-i*8),112+y,ice,.62,3)
      }
    }else if(mode===6){
      for(let j=0;j<10;j++)curve(128,u=>[300+(106+j*22)*cos(tau*u)+23*sin(24*u+j*.27),112+(56+j*13)*sin(tau*u)+18*cos(33*u+j*.26)],ice,.26);
      const x=300+131*cos(t*.65),y=113+53*sin(t*1.3);
      curve(126,u=>[300+131*cos(tau*u),113+53*sin(2*tau*u)],hot,.7);
      for(let i=0;i<3;i++){const p=(t*.58+i/3)%1;ring(x,y,7+p*58,ice,1-p,1.5)}
      line(x,0,x,225,ice,.5);line(0,y,600,y,ice,.5);dot(x,y,4,white,1,12)
    }else{
      for(let i=0;i<22;i++)curve(340,u=>[300+190*sin(3*tau*u+.58*t+i*.026),112+76*sin(4*tau*u+i*.02)],i===0?hot:ice,i===0?1:.25,1.2)
    }
    for(const x of [18,582])for(const y of [18,207]){
      line(x,y,x+(x<300?10:-10),y,ice,.74);line(x,y,x,y+(y<100?10:-10),ice,.74)
    }
  }
  function radar(c,t){
    const {line,ring,dot}=pen(c);
    c.translate(250,250);
    const angle=t*.82-.85;
    for(let r=40;r<=208;r+=40)ring(0,0,r,ice,.25);
    for(let i=0;i<120;i++){
      const a=tau*i/120,r=i%5?205:211;
      line(201*cos(a),201*sin(a),r*cos(a),r*sin(a),ice,i%5?.37:.91);
      if(i%15===0)line(0,0,200*cos(a),200*sin(a),ice,.19);
    }
    ring(0,0,220,ice,.28);
    for(let i=0;i<4;i++){const a=i*PI/2-t*.23;ring(0,0,218,ice,.7,2,a,a+.62)}
    for(let i=0;i<82;i++){
      c.beginPath();c.moveTo(0,0);c.arc(0,0,200,angle-i*.013-.014,angle-i*.013);
      c.globalAlpha=.25*(1-i/82);c.fillStyle=ice;c.fill()
    }
    line(0,0,200*cos(angle),200*sin(angle),white,.84,1.25);
    for(const [a,r] of [[-.75,135],[.5,76],[1.3,158],[2.67,117],[3.9,95],[5.15,164]]){
      const x=r*cos(a),y=r*sin(a),age=((angle-a)%tau+tau)%tau;
      dot(x,y,3,hot,.54+.46*exp(-age),10);ring(x,y,6+19*age,hot,exp(-age*2.9),1.5)
    }
    dot(0,0,4,ice,1,10);ring(0,0,11,ice,.8)
  }
  function render(el){
    const state=scenes.get(el), c=state.ctx;
    const [w,h]=state.contact?[500,500]:[600,225];
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,el.width,el.height);
    c.setTransform(el.width/w,0,0,el.height/h,0,0);
    if(state.contact)radar(c,time);else project(c,state.mode,time)
  }
  const resize=new ResizeObserver(entries=>{
    for(const {target:el,contentRect:box} of entries){
      if(!scenes.has(el)||!box.width||!box.height)continue;
      const scale=Math.min(devicePixelRatio,2);
      el.width=Math.round(box.width*scale);el.height=Math.round(box.height*scale);render(el)
    }
  });
  const observe=new IntersectionObserver(entries=>{
    for(const e of entries)if(scenes.has(e.target))scenes.get(e.target).visible=e.isIntersecting;
    refresh()
  });
  function tick(now){
    if(now-last>32){
      time+=Math.min(.08,(now-last)/1000);last=now;
      for(const [el,s] of scenes)if(s.visible)render(el)
    }
    raf=requestAnimationFrame(tick)
  }
  function refresh(){
    cancelAnimationFrame(raf);
    if(enabled&&!document.hidden&&[...scenes.values()].some(s=>s.visible)){
      last=performance.now();raf=requestAnimationFrame(tick)
    }
  }
  document.addEventListener('visibilitychange',refresh);
  function attach(el,mode){
    const contact=mode==='radar';
    for(const [node,s] of scenes)if(s.contact===contact){
      resize.unobserve(node);observe.unobserve(node);scenes.delete(node)
    }
    scenes.set(el,{contact,mode,ctx:el.getContext('2d'),visible:false});
    resize.observe(el);observe.observe(el);render(el)
  }
  return {attach,motion(value){enabled=value;refresh()}}
})();
