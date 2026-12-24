// Бездна: винтовая библиотека без дна. Один проход, без моделей: луч пересекает цилиндры и винтовой пол аналитически.
const VS = `#version 300 es
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`;
const FS = `#version 300 es
precision highp float;
uniform vec2 uC,uCam;uniform float uR,uT,uSpin,uDive,uPx;uniform vec3 uL;
out vec4 o;
const float TAU=6.2831853,H=.62,R0=1.,R1=1.17,Z0=.66,NB=132.,TH=.075,HR=.2,SH=2.;
float h1(float n){n=mod(n,8448.);return fract(sin(n*12.9898+4.1)*43758.547);}
float tri(float u){return abs(fract(u)*2.-1.);}
// Штрихи, у которых толщина это тень, а частота сама держит шаг на экране.
float hatch(float u,float du,float ink){
  float l=log2(max(du*uPx,1e-6)),n=floor(l),f=exp2(-n),k=l-n;
  float w=u*f,d=du*f*1.1,i=floor(w),odd=mod(i,2.);
  float a=ink*mix(1.,1.-k*.98,odd);
  a=mix(a,ink,smoothstep(.72,1.,ink));
  return smoothstep(-d,d,a-tri(w)*.985-.012);
}
float line(float d,float w){return 1.-smoothstep(w-.6,w+.6,abs(d));}
float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
// Фигура в капюшоне с фонарём: x вбок, y вверх от пола, рост 1.
float cloak(vec2 p){float w=mix(.27,.12,smoothstep(0.,.78,p.y));float b=max(abs(p.x)-w,max(-p.y,p.y-.8));float hd=length((p-vec2(0.,.82))*vec2(1.,.78))-.145;float arm=length(p-vec2(.08,.6)-vec2(.27,.05)*clamp(dot(p-vec2(.08,.6),vec2(.27,.05))/.0754,0.,1.))-.045;return min(min(b,hd),arm);}
void main(){
  vec2 p=(gl_FragCoord.xy-uC)/uR;float px=1./uR,rr=length(p);
  vec2 q0=uCam+p*Z0;float m0=length(q0);
  float an=atan(p.y,p.x)/TAU;
  if(m0>R0){
    // каменный край и лучи вокруг него
    float d=(m0-R0)/Z0,aq=atan(q0.y,q0.x)/TAU,ink=0.;
    if(d<.125){
      float s=aq*44.,j=floor(s),e=fract(s)-.5,r=h1(j+300.);
      float tone=.28+.3*r+.5*smoothstep(.09,.0,d);
      ink=hatch(aq*360.+d*9.,360./(TAU*rr*uR),tone);
      float ex=(.5-abs(e))/44.*TAU*rr*uR;
      ink=max(ink,1.-smoothstep(1.2,2.4,ex));
      ink=max(ink,line((d-.125)*uR,2.));ink=max(ink,line(d*uR,3.5));ink=max(ink,line((d-.028)*uR,1.2));
    }else{
      float n=220.,s=(an+uSpin)*n,j=floor(s),r=h1(j+900.),r2=h1(floor(j/4.)+77.);
      float len=.02+.1*r+.2*r2*r2*step(.5,h1(j+31.)),t=(d-.14)/len;
      float w=(1.-t)*.34;ink=t>0.&&t<1.?smoothstep(-.12,.12,w-abs(fract(s)-.5)):0.;
    }
    o=vec4(0.,0.,0.,ink);return;
  }
  float a=dot(p,p)+1e-7,b=dot(uCam,p),k0=dot(uCam,uCam);
  float zi=(-b+sqrt(b*b-a*(k0-R0*R0)))/a;
  vec2 q=uCam+p*zi;float ph=atan(q.y,q.x)/TAU,u=zi/H+uT-ph,k=floor(u),f=u-k;
  float ink=0.,z=zi,tone=0.,lamp=0.;
  float arc=TAU*R0/zi*uR; // пикселей в полном обороте
  float dz=zi*zi/R0*px;   // глубины в пикселе
  // фонари фигур: по три на два витка
  float gx=(k+ph)*1.5,gi=floor(gx),gc=(gi+.2+.6*h1(gi+500.));
  float has=step(.25,h1(gi+61.));
  vec2 fp=vec2((gx-gc)/1.5*TAU*R0/(H*.62),(1.-f)/.62);
  float fd=1e3;if(has>.5&&fp.y<1.15)fd=cloak(fp);
  vec2 lp=fp-vec2(.37,.47);float ld=length(lp);
  lamp=has*exp(-ld*ld*1.6);
  float hit=0.;
  if(f<TH){ // торец перекрытия
    float t=f/TH,dn=fract((k+ph)*160.);
    tone=.12+.5*smoothstep(.55,1.,t)*step(.5,dn);
    ink=hatch((k+ph)*900.,900./arc,tone);
    ink=max(ink,line(f*H/dz,1.6));ink=max(ink,line((f-TH)*H/dz,1.8));ink=max(ink,line((f-TH*.5)*H/dz,.7));hit=1.;
  }
  if(hit<.5&&f>1.-HR){ // перила
    float t=(f-1.+HR)/HR,bx=fract((k+ph)*NB*1.5)-.5,bw=.13+.1*sin(t*9.)*step(.2,t);
    float bp=abs(bx)-bw,sp=arc/(NB*1.5);
    if(t<.17||t>.93){tone=.1;ink=hatch((k+ph)*900.,900./arc,.16);ink=max(ink,line(min(abs(t-.0),abs(t-.17))*HR*H/dz,1.2));hit=1.;}
    else if(sp<5.){ink=hatch((k+ph)*NB*1.5,NB*1.5/arc,.5);hit=1.;}
    else if(bp*sp<.6){ink=smoothstep(-1.6,.2,bp*sp)+smoothstep(-.05,.16,bx)*.75;hit=1.;}
  }
  if(hit<.5&&has>.5&&(fd<.012||ld<.13)){
    float s=arc/TAU*H*.62; // пикселей в росте фигуры
    if(fd<.012){
      float w=mix(.27,.12,smoothstep(0.,.78,fp.y)),nx=fp.x/w,lit=exp(-ld*ld*9.);
      ink=hatch(fp.y*30.+nx*nx*1.2,30./s,clamp(.97-.75*lit*step(-.2,fp.x),0.,1.));
      for(float c=-1.;c<2.;c++){float x=(nx-c*.5-.09*sin(fp.y*7.+c*2.))*w;ink=mix(ink,0.,line(x*s,.35+.012*s*(1.-fp.y))*step(fp.y,.6));}
      vec2 m=(fp-vec2(0.,.81));float hood=length(m*vec2(1.12,.86))-.095,msk=length(m*vec2(1.5,1.))-.078;
      ink=mix(ink,1.,1.-smoothstep(-.8,.8,hood*s));
      float eye=length((vec2(abs(m.x)-.024,m.y-.012))*vec2(1.,1.5))-.013;
      ink=mix(ink,smoothstep(1.,-1.,eye*s)+line((m.x+.0)*s,.35)*step(abs(m.y+.018),.02),1.-smoothstep(-.8,.8,msk*s));
      ink=mix(ink,0.,1.-smoothstep(.0,1.4,abs(fd)*s-.6)); // белый контур отделяет плащ от полок
      hit=1.;
    }
    if(ld<.13){float bl=max(abs(lp.x)-.05,abs(lp.y)-.065);
      if(bl<.012){ink=max(line(bl*s,1.3),max(line((abs(lp.x)-.02)*s,.5),step(.052,lp.y)));if(bl>.0)ink=1.;hit=1.;}
      else if(abs(lp.x)*s<1.&&lp.y>0.){ink=1.;hit=1.;}}
  }
  if(hit<.5){
    float zw=(-b+sqrt(b*b-a*(k0-R1*R1)))/a;vec2 qw=uCam+p*zw;float pw=atan(qw.y,qw.x)/TAU,dp=pw-ph;dp-=floor(dp+.5);pw=ph+dp;
    float uw=zw/H+uT-pw,fw=uw-k;
    if(fw<1.){ // полки
      z=zw;float ar=TAU*R1/zw*uR,dw=zw*zw/R1*px,y=clamp((fw-TH)/(1.-TH),0.,.9999)*SH,row=floor(y),g=y-row;
      float X=(k+pw)*NB+row*37.,i=floor(X),e=X-i;
      float jl=(h1(i+row*811.)-.5)*.5,jr=(h1(i+1.+row*811.)-.5)*.5;
      if(e<jl){i-=1.;}else if(e>1.+jr){i+=1.;}
      jl=(h1(i+row*811.)-.5)*.5;jr=(h1(i+1.+row*811.)-.5)*.5;
      float wd=1.+jr-jl,x=(X-i-jl)/wd,id=i*1.7+row*97.,r=h1(id),r2=h1(id+13.),top=.1+.3*r2*r2;
      float pst=fract((k+pw)*22.),sw=ar/NB*wd,sy=(1.-TH)/SH*H/dw;
      if(pst<.055){tone=.35+.5*smoothstep(.0,.055,pst);ink=hatch(zw*70.,70.*dw,tone);ink=max(ink,line(min(pst,.055-pst)/22.*ar,1.2));}
      else if(g>.945){ink=hatch((k+pw)*700.,700./ar,.3);ink=max(ink,line(min(g-.945,1.-g)*sy,1.1));}
      else if(g<top||r<.045){ink=.97;}
      else{
        float c=x*2.-1.,v=(g-top)/(.945-top),rnd=sqrt(max(0.,1.-c*c*.92));
        float dark=step(.7,r);tone=mix(.2+.35*r,.82,dark)+.42*smoothstep(.1,1.,c)+.1*smoothstep(-.6,-1.,c)+.3*smoothstep(.12,0.,g-top)*0.;
        float bnd=0.;float n=floor(1.+r2*3.);
        for(float s=0.;s<3.;s++){if(s>n)break;float yb=mix(.14,.86,s/max(n,1.));bnd=max(bnd,line((v-yb)*(.945-top)*sy,1.1+.8*r));}
        float lab=step(.5,h1(id+29.))*step(abs(v-.33),.1)*step(abs(c),.62);
        ink=hatch(zw*95.+rnd*1.6,95.*dw,clamp(tone,0.,.95));
        ink=mix(ink,dark,lab);ink=mix(ink,lab>.5?ink:1.-dark,bnd);
        if(lab>.5)ink=mix(ink,1.-dark,step(.45,fract(v*42.))*step(abs(c),.42)*smoothstep(7.,14.,sw));
        ink=max(ink,line(min(x,1.-x)*sw,1.));ink=max(ink,line((g-top)*sy,1.));
      }
      // лестница
      float lx=(k+pw)*3.,li=floor(lx),le=(lx-li-.5)/3.*TAU*R1/.12;
      if(h1(li+221.)>.45&&abs(le)<.62&&fw>TH){float rail=abs(abs(le)-.5)-.07,rg=abs(fract(fw*9.)-.5)-.09;float s=ar/TAU/R1*.12;
        if(rail<0.){ink=smoothstep(-2.,.4,rail*s)+.25;}else if(rg<0.&&abs(le)<.5){ink=smoothstep(-2.,.4,rg/9.*H/dw);}}
      ink=max(ink,hatch((k+pw)*600.,600./ar,.9*smoothstep(.17,.0,fw-TH)));
    }else{ // пол
      float zf=zi,pf=ph;for(int n=0;n<3;n++){zf=(k+1.-uT+pf)*H;vec2 qf=uCam+p*zf;float x=atan(qf.y,qf.x)/TAU-ph;x-=floor(x+.5);pf=ph+x;}
      z=zf;float rf=length(uCam+p*zf),ar=TAU*rf/zf*uR,pl=fract((k+pf)*NB*.75);
      tone=.16+.5*smoothstep(R0+.05,R1,rf);
      ink=hatch(rf*260.,260.*zf*px,tone);ink=max(ink,line(min(pl,1.-pl)/(NB*.75)*ar,.9));ink=max(ink,line((rf-R1)/zf*uR,2.));
    }
  }
  // глубина съедает свет, фонари и курсор возвращают
  float dk=smoothstep(1.02,2.7,z-uDive*-1.4);
  float cur=uL.z*exp(-dot(p-uL.xy,p-uL.xy)*16.);
  dk=clamp(dk-lamp*.75*(1.-smoothstep(1.8,3.6,z))-cur*.6,0.,1.);
  float deep=hatch(zi*34.,34.*zi*zi*px,clamp(dk*1.25,0.,1.));
  float keep=1.-smoothstep(.45,.98,dk);
  ink=max(ink,deep*step(.02,dk));ink=mix(1.,ink,keep);
  ink=max(ink,1.-smoothstep(1.,3.,(R0-m0)/Z0*uR));
  o=vec4(vec3(1.-clamp(ink,0.,1.)),1.);
}`;
export function start(cv, { still = false } = {}) {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('нет WebGL2');
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
  const U = Object.fromEntries(['uC', 'uCam', 'uR', 'uT', 'uSpin', 'uDive', 'uPx', 'uL'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  let W = 0, HH = 0, q = 1, T = 3.2, v = .11, push = 0, dive = 0, diveTo = 0, on = true, raf = 0, last = 0, slow = 0, n = 0;
  const cam = [0, 0], to = [0, 0], lp = [0, 0, 0]; let lt = 0;
  const size = () => { const b = cv.getBoundingClientRect(); W = b.width; HH = b.height; const max = 1.7e6, d = Math.min(devicePixelRatio || 1, 2), s = Math.min(d, Math.sqrt(max / (W * HH))) * q; cv.width = Math.round(W * s); cv.height = Math.round(HH * s); if (still || !raf) draw(); };
  const geo = () => { const c = getComputedStyle(cv), r = parseFloat(c.getPropertyValue('--r')) || .6; const vh = Math.min(innerHeight, HH); return { cy: vh * .5, R: r * vh * .66 }; };
  function draw() {
    if (!W) return; const s = cv.width / W, g = geo();
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uC, cv.width / 2, cv.height - g.cy * s); gl.uniform1f(U.uR, g.R * s);
    gl.uniform2f(U.uCam, cam[0], cam[1]); gl.uniform1f(U.uT, T % 64); gl.uniform1f(U.uSpin, (T * .012) % 1); gl.uniform1f(U.uDive, dive); gl.uniform1f(U.uPx, 4.6 * Math.max(1, s)); gl.uniform3f(U.uL, lp[0], lp[1], lp[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(t) {
    raf = on ? requestAnimationFrame(tick) : 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    // слабая видеокарта: сначала режем пиксели
    if (++n > 20 && !document.hidden) { slow = slow * .95 + dt * .05; if (slow > .024 && q > .55 && n > 60) { q -= .12; n = 0; size(); } }
    push *= Math.exp(-dt * 2.6); dive += (diveTo - dive) * (1 - Math.exp(-dt * 7)); T += dt * (v + push + dive * 2.2);
    for (const i of [0, 1]) { cam[i] += (to[i] - cam[i]) * (1 - Math.exp(-dt * 2.6)); }
    lp[2] += (lt - lp[2]) * (1 - Math.exp(-dt * 6)); draw();
  }
  const run = (x) => { on = x; if (x && !raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const g = geo(), b = cv.getBoundingClientRect(), x = (e.clientX - b.left - W / 2) / g.R, y = -(e.clientY - b.top - g.cy) / g.R; to[0] = Math.max(-1, Math.min(1, x)) * .13; to[1] = Math.max(-1, Math.min(1, y)) * .13; lp[0] = x; lp[1] = y; lt = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { lt = 0; });
  new ResizeObserver(size).observe(cv); let vis = true;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; run(vis && !document.hidden); }).observe(cv);
  document.addEventListener('visibilitychange', () => run(vis && !document.hidden));
  size(); draw(); run(true);
  return { kick: (x = .8) => { push = Math.min(3.5, push + x); }, dive: (x) => { diveTo = x; }, draw, set: (o) => { if (o.T != null) T = o.T; if (o.cam) { cam[0] = to[0] = o.cam[0]; cam[1] = to[1] = o.cam[1]; } draw(); }, stop: () => run(false), info: () => ({ q, slow, w: cv.width, h: cv.height }) };
}
