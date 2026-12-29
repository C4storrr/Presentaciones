// Terror en primera persona · dibujado con WebGL2, sin librerías.
// Luces con sombra de verdad (linterna, lámparas y luna), materiales pintados por la tarjeta al arrancar,
// haz de luz con polvo, oclusión en los rincones, brillo y revelado de cine.
// Medidas en metros. x: derecha, y: arriba, z: hacia el sur (abajo en el plano).
(function () {
  'use strict';
  const { sin, cos, tan, hypot, PI, max, min, floor } = Math;

  // ── Matrices 4×4 por columnas ──
  const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const por = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const tras = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
  const esc = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
  const rotX = (a) => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
  const rotY = (a) => { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
  const rotZ = (a) => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const aplica = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norma = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function vista(o, d, arriba = [0, 1, 0]) { const f = norma(d); let r = cruz(f, arriba); if (hypot(...r) < 1e-4) r = [1, 0, 0]; r = norma(r); const u = cruz(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -punto(r, o), -punto(u, o), punto(f, o), 1]; }
  function persp(fovY, asp, n, f) { const t = 1 / tan(fovY / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
  const orto = (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1];
  function inversa(m) {
    const a = m, b = new Array(12); b[0] = a[0] * a[5] - a[1] * a[4]; b[1] = a[0] * a[6] - a[2] * a[4]; b[2] = a[0] * a[7] - a[3] * a[4]; b[3] = a[1] * a[6] - a[2] * a[5]; b[4] = a[1] * a[7] - a[3] * a[5]; b[5] = a[2] * a[7] - a[3] * a[6];
    b[6] = a[8] * a[13] - a[9] * a[12]; b[7] = a[8] * a[14] - a[10] * a[12]; b[8] = a[8] * a[15] - a[11] * a[12]; b[9] = a[9] * a[14] - a[10] * a[13]; b[10] = a[9] * a[15] - a[11] * a[13]; b[11] = a[10] * a[15] - a[11] * a[14];
    const d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
    return [a[5] * b[11] - a[6] * b[10] + a[7] * b[9], a[2] * b[10] - a[1] * b[11] - a[3] * b[9], a[13] * b[5] - a[14] * b[4] + a[15] * b[3], a[10] * b[4] - a[9] * b[5] - a[11] * b[3], a[6] * b[8] - a[4] * b[11] - a[7] * b[7], a[0] * b[11] - a[2] * b[8] + a[3] * b[7], a[14] * b[2] - a[12] * b[5] - a[15] * b[1], a[8] * b[5] - a[10] * b[2] + a[11] * b[1],
      a[4] * b[10] - a[5] * b[8] + a[7] * b[6], a[1] * b[8] - a[0] * b[10] - a[3] * b[6], a[12] * b[4] - a[13] * b[2] + a[15] * b[0], a[9] * b[2] - a[8] * b[4] - a[11] * b[0], a[5] * b[7] - a[4] * b[9] - a[6] * b[6], a[0] * b[9] - a[1] * b[7] + a[2] * b[6], a[13] * b[1] - a[12] * b[3] - a[14] * b[0], a[8] * b[3] - a[9] * b[1] + a[10] * b[0]].map((v) => v * d);
  }

  // ── Materiales ── nombre: [número, metros que mide el cuadro que se repite]
  const MATS = { liso: [0, 1.5], tapiz: [1, 1.8], tablas: [2, 1.92], veta: [3, 1.1], concreto: [4, 2.6], baldosa: [5, 1.4], ladrillo: [6, 1.28], tierra: [7, 2.4], corteza: [8, 0.9], metal: [9, 1.4], tela: [10, 0.5], piel: [11, 0.4], techo: [12, 2.2], alfombra: [13, 0.8], pintura: [14, 2.6], azulejo: [15, 1.2], pelo: [16, 0.35], hojas: [17, 1.6], papel: [18, 0.6], asfalto: [19, 2] };
  const N_MAT = 20, TAMS = Object.values(MATS).map((v) => v[1]), ESTATICA = 30, VIDRIO = 31, OJO = 32, LAMINA = 40, N_LAM = 10;

  const RUIDO = `
float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*1.7+p.y*3.1); }
float h1(vec3 p){ p=fract(p*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }`;
  const PINTA = `#version 300 es
precision highp float; precision highp int; in vec2 v; uniform int u_m; uniform float u_t; layout(location=0) out vec4 A; layout(location=1) out vec4 B;
${RUIDO}
float vn(vec2 p, vec2 per){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec2 a=mod(i,per), b=mod(i+1.,per); return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x), mix(h1(vec2(a.x,b.y)),h1(b),f.x), f.y); }
float fb(vec2 u, float n){ return fb_; }
float cel(vec2 p, float per, out float id){ vec2 i=floor(p), f=fract(p); float m=9.; id=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), c=mod(i+g,per); vec2 o=vec2(h1(c+3.1),h1(c+17.7)); float d=length(g+o-f); if(d<m){ m=d; id=h1(c+9.3); } } return m; }
float raya(vec2 u, float n){ float a=abs(fb(u,n)-.5); return smoothstep(.012,.0,a); }
void pinta(int m, vec2 u, out float h, out vec3 c, out float r){
  float g=fb(u,4.), f=fb(u+.37,16.), q=vn(u*256.,vec2(256.)); h=0.; c=vec3(1.); r=.7;
  if(m==0){ h=f*.0006; c=vec3(.9+.1*g); r=.55+.15*f; }
  else if(m==1){ vec2 p=u*vec2(6.,6.); p.x+=.5*step(1.,mod(p.y,2.)); vec2 k=fract(p)-.5; float an=atan(k.y,k.x), d=length(k); float fl=smoothstep(.02,-.02,d-.2-.1*cos(an*4.)-.05*cos(an*8.)); fl-=smoothstep(.02,-.02,d-.09-.03*cos(an*4.+3.14))*.8; float ta=smoothstep(.03,.0,abs(k.x+.09*sin(k.y*6.28))-.012)*step(.27,abs(k.y)); float mo=clamp(fl+ta,0.,1.);
    float man=smoothstep(.5,.8,g)*.35+smoothstep(.62,.75,fb(u+.11,3.))*.25; h=mo*.0005+f*.0008-raya(u,3.)*.0015; c=mix(vec3(.62),vec3(1.),mo*.75+.12)*(1.-man*vec3(.75,.95,1.2)); c*=.86+.14*f; r=.78-mo*.15; }
  else if(m==2){ float n=12.; float y=u.y*n, i=floor(y), of=h1(vec2(i,3.)); float x=u.x*2.+of*2., j=floor(x); float id=h1(vec2(i,mod(j,2.))); vec2 b=vec2(fract(x),fract(y)); float ve=fb(vec2(u.x*1.,u.y+id*.7)*vec2(1.,8.)+id,6.); float ve2=vn(vec2(u.x*24.+id*40.,u.y*384.),vec2(24.,384.)); float bo=min(min(b.y,1.-b.y)/n*1.92, min(b.x,1.-b.x)*.96); float ju=smoothstep(.0008,.0045,bo); float gr=smoothstep(.35,.75,ve);
    h=(ju-1.)*.004+ve2*.0004+gr*.0005; c=vec3(.55+.45*id)*mix(vec3(1.),vec3(.72,.66,.6),gr)*(.86+.14*ve2)*(.35+.65*ju)*(1.-.35*smoothstep(.55,.8,g)); r=.34+.3*g+.15*ve2+(1.-ju)*.4; }
  else if(m==3){ u=u.yx; float ve=fb(u*vec2(6.,1.),4.), v2=vn(u*vec2(160.,6.),vec2(160.,6.)); float an=sin((u.x*5.+ve*1.6)*12.)*.5+.5; h=v2*.0003+an*.0002; c=mix(vec3(1.),vec3(.7,.62,.55),an*.55+v2*.3)*(.85+.15*g); c*=1.-raya(u+.2,2.)*.35; r=.4+.25*v2; }
  else if(m==4){ float gr=raya(u,3.)+raya(u+.5,5.)*.4; float po=smoothstep(.85,.95,vn(u*90.,vec2(90.))); h=g*.005+f*.0015-gr*.004-po*.0016; c=vec3(.72+.28*g)*(1.-gr*.5)*(1.-po*.25)*(.9+.1*q); c*=1.-vec3(.3,.34,.4)*smoothstep(.55,.75,fb(u+.7,2.)); r=.82-.15*g; }
  else if(m==5){ vec2 p=u*4., i=floor(p), b=fract(p); float id=h1(i), bo=min(min(b.x,1.-b.x),min(b.y,1.-b.y))*.35; float t=smoothstep(.0015,.005,bo); h=(t-1.)*.003+f*.0002; float da=mod(i.x+i.y,2.); c=mix(vec3(.36),mix(vec3(1.),vec3(.52),da)*(.86+.14*id),t)*(1.-.4*smoothstep(.5,.8,g)); c*=1.-raya(u,3.)*.4; r=mix(.95,.16+.35*g,t); }
  else if(m==6){ vec2 p=u*vec2(5.,16.); p.x+=.5*mod(floor(p.y),2.); vec2 i=vec2(mod(floor(p.x),5.),floor(p.y)), b=fract(p); float id=h1(i); vec2 e=min(b,1.-b)*vec2(.256,.08); float bo=min(e.x,e.y)+(f-.5)*.004; float t=smoothstep(.003,.009,bo); h=t*.009+f*.002+q*.0006; c=mix(vec3(.62,.6,.57),vec3(1.,.86,.8)*(.6+.4*id)*(.8+.3*f),t)*(1.-.35*smoothstep(.5,.75,g)); r=.88; }
  else if(m==7){ float id; float pi=cel(u*22.,22.,id); float pe=smoothstep(.34,.12,pi)*step(.72,id); h=g*.05+f*.014+q*.002+pe*.012; c=vec3(.5+.5*f)*(.75+.25*q)*mix(vec3(1.),vec3(.62,.62,.6),g*.6); c=mix(c,vec3(.95),pe*.5); r=.95; }
  else if(m==8){ float a=fb(u*vec2(4.,1.),4.), b=abs(fract(u.x*9.+a*2.2+.4*fb(u*vec2(1.,2.),5.))-.5)*2.; float s=smoothstep(.1,.75,b); h=s*.016+f*.004; c=vec3(.38+.62*s)*(.7+.3*f)*mix(vec3(1.),vec3(.8,.95,.72),smoothstep(.5,.75,g)*.7); r=.95; }
  else if(m==9){ float ox=smoothstep(.48,.68,g+.25*(f-.5)); float ra=vn(u*vec2(4.,300.),vec2(4.,300.)); h=ox*f*.0016+ra*.0001; c=mix(vec3(.9+.1*ra),vec3(.62,.34,.2)*(.55+.6*f),ox); r=mix(.32+.15*ra,.95,ox); }
  else if(m==10){ vec2 p=u*96.; float w=(sin(p.x*6.2832)*sin(p.y*6.2832))*.5+.5; h=w*.0004+g*.004; c=vec3(.78+.16*w+.1*f)*(.84+.16*g); r=.95; }
  else if(m==11){ float po=vn(u*120.,vec2(120.)); float ve=smoothstep(.03,.0,abs(fb(u,4.)-.5))*.4; h=po*.00022+f*.0006; c=mix(vec3(1.),vec3(.86,.72,.7),g*.7)*(.92+.08*po); c=mix(c,vec3(.6,.62,.78),ve*.45); r=.5+.2*po; }
  else if(m==12){ h=smoothstep(.4,.8,fb(u+.2,40.))*.0018+g*.003-raya(u,2.)*.003; float ma=smoothstep(.56,.6,fb(u+.61,2.)); float an=smoothstep(.05,.0,abs(fb(u+.61,2.)-.57)); c=vec3(.9+.1*f)*(1.-ma*vec3(.12,.2,.34))*(1.-an*vec3(.25,.36,.5)); c*=1.-raya(u,2.)*.4; r=.92; }
  else if(m==13){ float a=vn(u*170.,vec2(170.)); h=a*.003+f*.002; c=vec3(.6+.4*a)*(.8+.2*g); r=1.; }
  else if(m==14){ float pe=smoothstep(.57,.585,fb(u+.23,5.)*.7+g*.35); float bo=smoothstep(.55,.57,fb(u+.23,5.)*.7+g*.35)-pe; h=-pe*.0016+bo*.0012+f*.0005; float ch=smoothstep(.55,.9,fb(u*vec2(4.,1.),3.)); c=mix(vec3(.93+.07*f),vec3(.7,.67,.6)*(.7+.3*f),pe)*(1.-ch*vec3(.2,.26,.34)); r=mix(.42+.2*f,.95,pe); }
  else if(m==15){ vec2 p=u*8., i=floor(p), b=fract(p); float id=h1(i), bo=min(min(b.x,1.-b.x),min(b.y,1.-b.y))*.15; float t=smoothstep(.001,.004,bo); float ro=step(.94,id); h=(t-1.)*.002-ro*.002; c=mix(vec3(.42,.4,.36),vec3(.9+.1*id),t*(1.-ro))*(1.-.35*smoothstep(.45,.8,g)*vec3(.7,.9,1.2)); r=mix(.95,.1+.2*f,t*(1.-ro)); }
  else if(m==16){ float a=vn(u*vec2(150.,3.),vec2(150.,3.)), b=vn(u*vec2(56.,2.)+.5,vec2(56.,2.)); h=a*.0011+b*.0026; c=vec3(.35+.65*a)*(.65+.35*b); r=.42+.2*a; }
  else if(m==17){ float id,i2; float a=cel(u*14.,14.,id), b=cel(u*23.+.5,23.,i2); float t=smoothstep(.5,.12,a), s=smoothstep(.45,.1,b); h=t*.018*id+s*.01+f*.01; c=mix(vec3(.45,.4,.34)*(.6+.4*f),mix(vec3(1.,.72,.44),vec3(.72,.6,.42),id)*(.5+.5*id),t*.8); c=mix(c,vec3(.8,.66,.42)*i2,s*.35); r=.9; }
  else if(m==18){ h=f*.0002; c=vec3(.93+.07*f)*(1.-.2*smoothstep(.5,.8,g)*vec3(.5,.8,1.4)); r=.85; }
  else { h=q*.0022+f*.002-raya(u,3.)*.004; c=vec3(.55+.45*q)*(.8+.2*g)*(1.-raya(u,3.)*.5); r=.8+.15*q; }
}
void main(){ float h,r,a,b,x; vec3 c,z; pinta(u_m,v,h,c,r); float e=1./1024.; pinta(u_m,fract(v+vec2(e,0.)),a,z,x); pinta(u_m,fract(v+vec2(0.,e)),b,z,x); vec2 d=vec2(a-h,b-h)/(e*u_t); vec3 n=normalize(vec3(-d,1.)); A=vec4(sqrt(clamp(c,0.,1.)),r); B=vec4(n.xy*.5+.5,1.,1.); }`.replace('return fb_;', 'float s=0.,a=.5; vec2 q=u*n; float p=n; for(int i=0;i<5;i++){ s+=a*vn(q,vec2(max(1.,floor(p+.5)))); q*=2.; p*=2.; a*=.5; } return s;');

  const VERT = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec3 a_p; layout(location=1) in vec3 a_n; layout(location=2) in vec2 a_u; layout(location=3) in vec3 a_c; layout(location=4) in vec2 a_m; layout(location=5) in vec3 a_h;
uniform mat4 u_vp, u_mo; uniform mat4 u_hu[20]; uniform int u_piel; out vec3 P,N,C; out vec2 U; flat out float M; out float E;
void main(){ vec4 p=vec4(a_p,1.); vec3 n=a_n; if(u_piel==1){ mat4 h=u_hu[int(a_h.x)]*(1.-a_h.z)+u_hu[int(a_h.y)]*a_h.z; p=h*p; n=mat3(h)*n; } p=u_mo*p; P=p.xyz; N=mat3(u_mo)*n; C=a_c; U=a_u; M=a_m.x; E=a_m.y; gl_Position=u_vp*p; }`;
  const SOMBRA = `#version 300 es
precision highp float; precision highp int; void main(){}`;
  const N_LAMP = 6;
  const SOMBREA = `
uniform highp sampler2DShadow u_ss, u_sl; uniform highp sampler2DArrayShadow u_sf; uniform mat4 u_svp, u_lvp; uniform vec3 u_lin, u_lid, u_lic; uniform vec2 u_lia; uniform vec3 u_lud, u_luc;
uniform vec4 u_fp[${N_LAMP}]; uniform vec3 u_fc[${N_LAMP}]; uniform int u_nf;
// lámpara: seis caras guardadas en una rejilla de 3 × 2
float sombraFoco(int i, vec3 d, float s){ vec3 a=abs(d); float m; vec2 q; float c; if(a.x>=a.y&&a.x>=a.z){ m=a.x; c=d.x>0.?0.:1.; q=d.x>0.?vec2(-d.z,-d.y):vec2(d.z,-d.y); } else if(a.y>=a.z){ m=a.y; c=d.y>0.?2.:3.; q=d.y>0.?vec2(d.x,d.z):vec2(d.x,-d.z); } else { m=a.z; c=d.z>0.?4.:5.; q=d.z>0.?vec2(d.x,-d.y):vec2(-d.x,-d.y); }
  float n=.05, f=u_fp[i].w, z=m-.02-.006*m; float dz=((f+n)/(f-n)-2.*f*n/((f-n)*z))*.5+.5; vec2 u=(q/m*.985*.5+.5); vec2 o=vec2(mod(c,3.),floor(c/3.)); float r=0.; for(int k=0;k<4;k++){ vec2 j=vec2(k<2?-.6:.6,(k==0||k==2)?-.6:.6)*s/512.; r+=texture(u_sf,vec4((clamp(u+j,.002,.998)+o)/vec2(3.,2.),float(i),dz)); } return r*.25; }
float haz(vec3 d, float dist){ float c=dot(d,u_lid); if(c<u_lia.x) return 0.; float a=acos(min(c,1.))/acos(u_lia.x); float an=atan(dot(d,vec3(u_svp[0][0],u_svp[1][0],u_svp[2][0])),dot(d,vec3(u_svp[0][1],u_svp[1][1],u_svp[2][1]))); float ani=.86+.14*sin(a*17.+sin(an*3.)*.5)*smoothstep(.25,.6,a); return (.95*exp(-a*a*7.)+.55*smoothstep(1.,.55,a)*ani+.12*smoothstep(1.,.8,a))/(4.+.11*dist*dist)*4.*mix(.42,1.,smoothstep(.4,2.6,dist))*smoothstep(27.,17.,dist); }`;
  const FRAG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray; in vec3 P,N,C; in vec2 U; flat in float M; in float E; out vec4 O;
uniform sampler2DArray u_al, u_no, u_la; uniform float u_ta[${N_MAT}]; uniform vec3 u_ojo; uniform vec3 u_am, u_ab; uniform float u_emi, u_t; uniform vec4 u_ni; uniform float u_moj; uniform vec4 u_ras;
${RUIDO}${SOMBREA}
vec3 F0; float rug;
vec3 luz(vec3 n, vec3 v, vec3 l, vec3 al, bool pi){ float nl=dot(n,l); vec3 di=al*max(nl,0.); if(pi) di=al*(max(nl,0.)*.75+vec3(.2,.1,.075)*max((nl+.45)/1.45,0.)*.6); nl=max(nl,0.); vec3 h=normalize(l+v); float nh=max(dot(n,h),0.), nv=max(dot(n,v),.02), a=rug*rug, a2=a*a, d=nh*nh*(a2-1.)+1.; float D=a2/(3.1416*d*d), k=(rug+1.)*(rug+1.)/8., G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.); vec3 F=F0+(1.-F0)*pow(1.-max(dot(h,v),0.),5.); return di+min(D*G,6.)*F*nl; }
void main(){
  vec3 v=normalize(u_ojo-P), n=normalize(N); if(dot(n,v)<-.12) n=-n; vec3 al; float r=.6; vec3 em=vec3(0.); int m=int(M+.5); bool piel=m==11;
  if(m<${N_MAT}){ vec2 q=U/u_ta[m]; vec4 A=texture(u_al,vec3(q,float(m))); vec2 B=texture(u_no,vec3(q,float(m))).xy*2.-1.; al=A.rgb*A.rgb*C; r=A.a; vec3 dx=dFdx(P), dy=dFdy(P); vec2 ux=dFdx(U), uy=dFdy(U); vec3 a=cross(dy,n), b=cross(n,dx); vec3 T=a*ux.x+b*uy.x, S=a*ux.y+b*uy.y; float k=inversesqrt(max(max(dot(T,T),dot(S,S)),1e-12)); n=normalize(n*sqrt(max(0.,1.-dot(B,B)))+(T*B.x+S*B.y)*k); em=C*E; }
  else if(m==${ESTATICA}){ vec2 q=floor(U*vec2(210.,160.)); float f=h1(vec3(q,floor(u_t*24.))), g=h1(vec2(floor(U.y*34.),floor(u_t*9.))); f=mix(f,f*.35+.1,step(.86,g)); float ba=.7+.3*sin(U.y*9.-u_t*5.); al=vec3(.02); em=C*f*ba*E; r=.12; }
  else if(m==${VIDRIO}){ al=C; r=.06; }
  else if(m==${OJO}){ al=C; r=.05; em=C*E; }
  else { vec4 t=texture(u_la,vec3(U.x,1.-U.y,float(m-${LAMINA}))); al=t.rgb*t.rgb*C; r=.75; em=al*E; }
  if(u_moj>0.&&N.y>.6&&m<${N_MAT}){ float ch=smoothstep(.45,.6,h1(floor(P.xz*2.))*.0+.5+.5*sin(P.x*1.3+sin(P.z*1.7))*sin(P.z*1.1+cos(P.x)))*u_moj; r=mix(r,.05,ch); al*=1.-.5*ch; n=normalize(mix(n,N,ch*.9)); }
  rug=clamp(r,.05,1.); F0=vec3(m==9?.18:.04)*(m==9?1.+C:vec3(1.)); vec3 o=em*u_emi+al*mix(u_ab,u_am,n.y*.5+.5);
  { vec3 l=u_lin-P; float d=length(l); l/=d; float c=haz(-l,d); if(c>0.001&&u_lic.x+u_lic.y>0.){ vec4 s=u_svp*vec4(P+N*(.012+.04*(1.-abs(dot(N,l))))*(1.+d*.2),1.); s.xyz=s.xyz/s.w*.5+.5; float z=0., g=h1(gl_FragCoord.xy)*6.28, pe=u_lia.y/(1.+d*.25); for(int i=0;i<8;i++){ float a=g+float(i)*2.4, q=sqrt((float(i)+.5)/8.)*pe; z+=texture(u_ss,vec3(s.xy+vec2(cos(a),sin(a))*q,s.z-.00035)); } o+=luz(n,v,l,al,piel)*u_lic*c*z*.125; } }
  if(u_luc.b>0.){ vec4 s=u_lvp*vec4(P+N*.03,1.); vec3 q=s.xyz*.5+.5; float z=1.; if(all(greaterThan(q,vec3(0.)))&&all(lessThan(q,vec3(1.)))){ z=0.; float g=h1(gl_FragCoord.xy+7.)*6.28; for(int i=0;i<6;i++){ float a=g+float(i)*2.4, w=sqrt((float(i)+.5)/6.)*.0011; z+=texture(u_sl,vec3(q.xy+vec2(cos(a),sin(a))*w,q.z-.0003)); } z/=6.; } o+=luz(n,v,u_lud,al,piel)*u_luc*z; }
  for(int i=0;i<u_nf;i++){ vec3 l=u_fp[i].xyz-P; float d=length(l), R=u_fp[i].w; if(d>R) continue; l/=d; float w=1.-d/R; w=w*w/(.35+d*d)*1.35; vec3 k=luz(n,v,l,al,piel)*u_fc[i]*w; if(k.r+k.g+k.b<.0004) continue; o+=k*sombraFoco(i,-(l*d)+N*.02,1.); }
  float d=length(u_ojo-P), ni=1.-exp(-d*u_ni.w); o=mix(o,u_ni.rgb,ni); O=vec4(min(o,vec3(60.)),1.); }`;
  const LLENO = `#version 300 es
precision highp float; precision highp int; out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,1.,1.); }`;
  const CIELO = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 O; uniform mat4 u_ivp; uniform vec3 u_ojo, u_ci, u_cu, u_lud, u_luc; uniform vec4 u_ni; uniform float u_t, u_nub, u_ray;
${RUIDO}
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s; }
void main(){ vec4 q=u_ivp*vec4(v*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-u_ojo); float y=max(d.y,0.); vec3 c=mix(u_cu,u_ci,pow(y,.55)); vec2 g=d.xz/(d.y+.12); float nu=smoothstep(.62-u_nub*.4,.95,fb(g*1.4+u_t*.01)+.12*u_nub)*step(0.,d.y); vec2 e=floor(vec2(atan(d.z,d.x)*160.,d.y*240.)); c+=vec3(.8,.86,1.)*step(.9975,h1(e))*(.15+.5*h1(e+3.))*(1.-nu)*smoothstep(.02,.2,d.y)*step(.01,u_ci.b)*(1.-smoothstep(.2,.3,u_ci.b))*.5;
  float l=dot(d,u_lud); float lu=smoothstep(.99955,.99968,l); vec2 k=(d.xz-u_lud.xz)*90.; c+=u_luc*(lu*(5.+2.5*vn(k*1.3))*(1.-nu*.85)+pow(max(l,0.),700.)*.7+pow(max(l,0.),40.)*.07); c=mix(c,u_cu*1.3+u_luc*.09*pow(max(l,0.),6.),nu*.75); c+=u_ray*vec3(.7,.8,1.)*(.12+nu*.6); c=mix(u_ni.rgb,c,smoothstep(-.05,.05+u_ni.w*4.,d.y)); O=vec4(c,1.); }`;
  // rincones oscuros (oclusión) y haz de luz en el aire, a media resolución
  const MEDIA = `#version 300 es
precision highp float; precision highp int; in vec2 v; layout(location=0) out vec4 O; uniform highp sampler2D u_z; uniform mat4 u_ivp, u_p; uniform vec3 u_ojo; uniform vec2 u_px; uniform float u_t, u_hu, u_cua;
${RUIDO}${SOMBREA}
vec3 pos(vec2 u, float z){ vec4 q=u_ivp*vec4(vec3(u,z)*2.-1.,1.); return q.xyz/q.w; }
void main(){ float z=texelFetch(u_z,ivec2(gl_FragCoord.xy)*2,0).r; vec3 p=pos(v,z); vec3 d=p-u_ojo; float L=length(d); d/=L; float g=h1(gl_FragCoord.xy+fract(u_cua*.618)*97.);
  float oc=0.; if(z<1.&&L<14.){ vec3 a=pos(v+vec2(u_px.x,0.),texture(u_z,v+vec2(u_px.x,0.)).r)-p, b=pos(v+vec2(0.,u_px.y),texture(u_z,v+vec2(0.,u_px.y)).r)-p, a2=p-pos(v-vec2(u_px.x,0.),texture(u_z,v-vec2(u_px.x,0.)).r), b2=p-pos(v-vec2(0.,u_px.y),texture(u_z,v-vec2(0.,u_px.y)).r); if(dot(a2,a2)<dot(a,a)) a=a2; if(dot(b2,b2)<dot(b,b)) b=b2; vec3 n=normalize(cross(a,b)); float R=.42*u_p[1][1]*.5/L; for(int i=0;i<10;i++){ float an=(float(i)+g)*2.399, r=sqrt((float(i)+.5)/10.)*R; vec2 q=v+vec2(cos(an)*u_px.x/u_px.y,sin(an))*r; vec3 e=pos(q,texture(u_z,q).r)-p; float l=length(e); oc+=max(0.,dot(n,e/l)-.12)*smoothstep(.75,.1,l); } oc=min(oc/10.*2.1,1.); }
  vec3 s=vec3(0.); float F=min(L,17.); const int K=22; float dt=F/float(K); for(int i=0;i<K;i++){ float t=(float(i)+g)*dt; vec3 q=u_ojo+d*t; float de=u_hu*(.65+.35*sin(q.x*1.9+u_t*.25+sin(q.z*1.3+q.y*2.1))*sin(q.y*2.3-u_t*.18+q.z));
    vec3 l=q-u_lin; float r=length(l); float c=haz(l/r,r); if(c>0.&&u_lic.r>0.){ vec4 k=u_svp*vec4(q,1.); k.xyz=k.xyz/k.w*.5+.5; s+=u_lic*c*texture(u_ss,vec3(k.xy,k.z-.0002))*de*dt*.011*smoothstep(.2,1.6,r); }
    if(u_luc.b>0.){ vec3 k=(u_lvp*vec4(q,1.)).xyz*.5+.5; if(all(greaterThan(k,vec3(0.)))&&all(lessThan(k,vec3(1.)))) s+=u_luc*texture(u_sl,vec3(k.xy,k.z-.0007))*de*dt*.05; }
    for(int j=0;j<u_nf;j++){ vec3 e=q-u_fp[j].xyz; float w=length(e), R=u_fp[j].w; if(w<R){ float h=1.-w/R; s+=u_fc[j]*h*h/(.35+w*w)*de*dt*.035*sombraFoco(j,e,1.); } } }
  O=vec4(s,1.-oc); }`;
  const BORRA = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 O; uniform sampler2D u_a; uniform highp sampler2D u_z; uniform vec2 u_d; float li(float z){ return .1/(1.0008-z); }
void main(){ float z=li(texture(u_z,v).r); vec4 s=vec4(0.); float w=0.; for(int i=-3;i<=3;i++){ vec2 q=v+u_d*float(i); float g=exp(-float(i*i)/6.)*max(.0001,1.-abs(li(texture(u_z,q).r)-z)/(z*.12+.05)); s+=texture(u_a,q)*g; w+=g; } O=s/w; }`;
  const BAJA = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 O; uniform sampler2D u_a; uniform vec2 u_px; uniform float u_c; void main(){ vec3 s=texture(u_a,v).rgb*4.; for(int i=0;i<4;i++) s+=texture(u_a,v+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*u_px).rgb; s/=8.; float l=max(s.r,max(s.g,s.b)); s*=mix(1.,smoothstep(.55,1.6,l),u_c); O=vec4(min(s,vec3(12.)),1.); }`;
  const SUBE = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 O; uniform sampler2D u_a; uniform vec2 u_px; void main(){ vec3 s=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) s+=texture(u_a,v+vec2(x,y)*u_px).rgb*float((2-abs(x))*(2-abs(y))); O=vec4(s/16.,1.); }`;
  const JUNTA = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 O; uniform sampler2D u_a, u_m; void main(){ vec4 m=texture(u_m,v); O=vec4(texture(u_a,v).rgb*m.a+m.rgb,1.); }`;
  const REVELA = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 O; uniform sampler2D u_a, u_b; uniform vec2 u_px; uniform float u_ex, u_cua, u_vi, u_gr, u_ab, u_t; uniform vec4 u_ef; uniform vec3 u_ton;
${RUIDO}
vec3 cine(vec3 x){ x*=.72; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 c=v-.5; float r2=dot(c*vec2(1.,1.15),c*vec2(1.,1.15)); vec2 u=v;
  if(u_ef.x>.5){ u=.5+c*(1.+.05*r2); float l=floor(u_t*7.); u.x+=(h1(vec2(floor(v.y*50.),l))-.5)*.0012*step(.93,h1(vec2(l,2.))); }
  if(u_ef.z>0.){ u=.5+(u-.5)*(1.-.03*u_ef.z*sin(u_t*7.)*r2*3.); }
  vec2 k=(u-.5)*(u_ab*r2+u_ef.z*.012); vec3 a=vec3(texture(u_a,u+k).r,texture(u_a,u).g,texture(u_a,u-k).b)+vec3(texture(u_b,u+k*2.).r,texture(u_b,u).g,texture(u_b,u-k*2.).b)*.14;
  if(u_ef.w>0.){ vec3 s=a; for(int i=1;i<10;i++) s+=texture(u_a,.5+(u-.5)*(1.-float(i)*.018*u_ef.w)).rgb; a=mix(a,s/10.,min(u_ef.w,1.)); }
  a*=u_ex; if(u_ef.y>.5){ float l=dot(a,vec3(.35,.5,.15))*3.2; a=vec3(.12,1.,.3)*l+vec3(.0,.012,.004); }
  a*=1.-u_vi*smoothstep(.08,.62,r2); a=cine(a); float l=dot(a,vec3(.3,.59,.11)); a=mix(vec3(l),a,.94); a+=(u_ton-.5)*.06*(1.-l)*l*4.; a=pow(a,vec3(1./2.2)); float g=h1(gl_FragCoord.xy+fract(u_cua*.731)*311.)+h1(gl_FragCoord.yx+fract(u_cua*.417)*173.)-1.; a+=g*u_gr*(.35+.65*(1.-l)); O=vec4(a,1.); }`;
  const VMOTA = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec4 a; uniform mat4 u_vp; uniform vec3 u_ojo; uniform float u_t, u_al; uniform int u_llu; out float I; out vec3 P;
void main(){ vec3 q=a.xyz; if(u_llu==1){ float z=float(gl_VertexID&1); q.y-=u_t*1.15*(.8+.4*a.w); vec3 c=u_ojo; q=fract(q-c/12.)*12.-6.+c; q.y+=z*.42; q.x+=z*.03; P=q; I=.5; gl_Position=u_vp*vec4(q,1.); } else { q+=vec3(sin(u_t*.21+a.w*40.),-u_t*.12+cos(u_t*.17+a.w*70.),sin(u_t*.13+a.w*90.))*.035; vec3 c=u_ojo; q=fract(q-c/5.)*5.-2.5+c; P=q; gl_Position=u_vp*vec4(q,1.); gl_PointSize=clamp(u_al*(.0016+.0022*a.w)/gl_Position.w,1.,7.); I=min(1.,.6/gl_Position.w+.25)*smoothstep(.25,.6,gl_Position.w); } }`;
  const FMOTA = `#version 300 es
precision highp float; precision highp int; in float I; in vec3 P; out vec4 O; uniform int u_llu; uniform vec3 u_am;
${RUIDO}${SOMBREA}
void main(){ float a=1.; if(u_llu==0){ vec2 q=gl_PointCoord*2.-1.; a=smoothstep(1.,.1,dot(q,q)); } vec3 l=P-u_lin; float d=length(l); vec4 s=u_svp*vec4(P,1.); s.xyz=s.xyz/s.w*.5+.5; vec3 c=u_lic*haz(l/d,d)*texture(u_ss,vec3(s.xy,s.z-.0003))*.55+u_luc*.12+u_am; for(int i=0;i<u_nf;i++){ float w=length(P-u_fp[i].xyz); if(w<u_fp[i].w) c+=u_fc[i]*(1.-w/u_fp[i].w)/(.4+w*w)*.12; } O=vec4(c*a*I*(u_llu==1?.5:1.),0.); }`;

  const LADO = 1024, S_LIN = 1536, S_LUNA = 2048, S_FOCO = 512;
  class Pantalla {
    constructor() {
      const cv = this.lienzo = document.createElement('canvas'), g = this.g = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      if (!g) throw new Error('este equipo no puede mostrar 3D (WebGL2). Prueba en Chrome o Edge, con la aceleración por hardware activada.');
      if (!g.getExtension('EXT_color_buffer_float') && !g.getExtension('EXT_color_buffer_half_float')) throw new Error('la tarjeta gráfica no admite la luz de alto rango que usa este motor.');
      g.getExtension('OES_texture_float_linear'); this.muestras = min(4, g.getParameter(g.MAX_SAMPLES)); this.P = {}; this.tam = {}; this.cacheFoco = [];
      const prog = (n, v, f) => { const p = g.createProgram(), S = [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].map(([t, s]) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); return x; }); g.linkProgram(p); this.P[n] = { p, S, n, u: new Map() }; };
      prog('pinta', LLENO, PINTA); prog('cosa', VERT, FRAG); prog('sombra', VERT, SOMBRA); prog('cielo', LLENO, CIELO); prog('media', LLENO, MEDIA); prog('borra', LLENO, BORRA); prog('baja', LLENO, BAJA); prog('sube', LLENO, SUBE); prog('junta', LLENO, JUNTA); prog('revela', LLENO, REVELA); prog('mota', VMOTA, FMOTA);
      for (const q of Object.values(this.P)) if (!g.getProgramParameter(q.p, g.LINK_STATUS)) throw new Error(`no compiló «${q.n}»: ` + (q.S.map((s) => g.getShaderInfoLog(s)).join(' ').trim() || g.getProgramInfoLog(q.p)));
      this.vacio = g.createVertexArray(); this.materiales(); this.sombras(); this.motas();
    }
    u(P, n) { let l = P.u.get(n); if (l === undefined) { l = this.g.getUniformLocation(P.p, n); P.u.set(n, l); } return l; }
    usa(n) { const P = this.P[n]; this.g.useProgram(P.p); return P; }
    tex(P, n, i, t, tipo) { const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(tipo || g.TEXTURE_2D, t); g.uniform1i(this.u(P, n), i); }
    llena() { const g = this.g; g.bindVertexArray(this.vacio); g.drawArrays(g.TRIANGLES, 0, 3); }
    materiales() {
      const g = this.g, an = g.getExtension('EXT_texture_filter_anisotropic'), arr = (n, lado, capas, rep) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, t); g.texStorage3D(g.TEXTURE_2D_ARRAY, n, g.RGBA8, lado, lado, capas); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D_ARRAY, w, rep ? g.REPEAT : g.CLAMP_TO_EDGE); if (an) g.texParameterf(g.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, min(8, g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; };
      this.albedo = arr(11, LADO, N_MAT, true); this.normal = arr(11, LADO, N_MAT, true); this.laminas = arr(11, 1024, N_LAM, false); this.lam = Array(N_LAM).fill(null);
      const f = g.createFramebuffer(), P = this.usa('pinta'); g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(0, 0, LADO, LADO); g.disable(g.DEPTH_TEST);
      for (let i = 0; i < N_MAT; i++) { g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, this.albedo, 0, i); g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, this.normal, 0, i); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]); g.uniform1i(this.u(P, 'u_m'), i); g.uniform1f(this.u(P, 'u_t'), TAMS[i]); this.llena(); }
      for (const t of [this.albedo, this.normal]) { g.bindTexture(g.TEXTURE_2D_ARRAY, t); g.generateMipmap(g.TEXTURE_2D_ARRAY); } g.deleteFramebuffer(f);
    }
    // lámina: dibujo hecho con canvas (nota, retrato, pantalla de celular, letrero). Devuelve su material
    lamina(clave, pinta) {
      let i = this.lam.indexOf(clave); if (i >= 0) return LAMINA + i; i = this.lam.indexOf(null); if (i < 0) { i = 0; this.lam.push(this.lam.shift()); this.lam = [clave, ...this.lam.slice(1)]; }
      this.lam[i] = clave; const c = document.createElement('canvas'); c.width = c.height = 1024; pinta(c.getContext('2d'), 1024); const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D_ARRAY, this.laminas); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, 1024, 1024, 1, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D_ARRAY); return LAMINA + i;
    }
    sombras() {
      const g = this.g, pon = (tipo) => { g.texParameteri(tipo, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(tipo, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(tipo, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(tipo, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(tipo, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); };
      const una = (n) => { const t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, n, n); pon(g.TEXTURE_2D); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); return { t, f, n }; };
      this.sLin = una(S_LIN); this.sLuna = una(S_LUNA); const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, t); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.DEPTH_COMPONENT24, S_FOCO * 3, S_FOCO * 2, N_LAMP); pon(g.TEXTURE_2D_ARRAY); this.sFoco = { t, f: Array.from({ length: N_LAMP }, (_, i) => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTextureLayer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, t, 0, i); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); return f; }) };
    }
    motas() { const g = this.g, haz = (n, doble) => { let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, a = new Float32Array(n * 4 * (doble ? 2 : 1)); for (let i = 0; i < n; i++) { const p = [R(), R(), R(), R()]; a.set(p, i * 4 * (doble ? 2 : 1)); if (doble) a.set(p, i * 8 + 4); } const v = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); return { v, n: n * (doble ? 2 : 1) }; }; this.polvo = haz(900); this.lluvia = haz(2600, true); }
    // malla: { v: Float32Array (16 números por vértice), i: Uint32Array }
    sube(m) { const g = this.g, v = g.createVertexArray(), b = g.createBuffer(), e = g.createBuffer(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, m.v, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.i, g.STATIC_DRAW); let o = 0; [3, 3, 2, 3, 2, 3].forEach((n, k) => { g.enableVertexAttribArray(k); g.vertexAttribPointer(k, n, g.FLOAT, false, 64, o); o += n * 4; }); g.bindVertexArray(null); m.gpu = { v, b, e, n: m.i.length }; }
    borra(m) { if (!m.gpu) return; const g = this.g; g.deleteVertexArray(m.gpu.v); g.deleteBuffer(m.gpu.b); g.deleteBuffer(m.gpu.e); m.gpu = null; }
    medida(w, h) {
      const k = w + 'x' + h; if (this.tam.k === k) return this.tam; const g = this.g, viejo = this.tam; if (viejo.T) { viejo.T.forEach((t) => g.deleteTexture(t)); viejo.F.forEach((f) => g.deleteFramebuffer(f)); viejo.R.forEach((r) => g.deleteRenderbuffer(r)); }
      this.lienzo.width = w; this.lienzo.height = h; const q = this.tam = { k, w, h, T: [], F: [], R: [], b: [] };
      const tex = (f, a, b, lin = true) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, f, a, b); for (const p of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, p, lin ? g.LINEAR : g.NEAREST); for (const p of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, p, g.CLAMP_TO_EDGE); q.T.push(t); return t; };
      const fbo = (c, z) => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, c, 0); if (z) g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, z, 0); q.F.push(f); return f; };
      const rb = (f) => { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, this.muestras, f, w, h); q.R.push(r); return r; };
      q.ms = g.createFramebuffer(); q.F.push(q.ms); const rc = rb(g.RGBA16F), rz = rb(g.DEPTH_COMPONENT24); g.bindFramebuffer(g.FRAMEBUFFER, q.ms); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, rc); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rz);
      q.c = tex(g.RGBA16F, w, h); q.z = tex(g.DEPTH_COMPONENT24, w, h, false); q.fc = fbo(q.c, q.z); q.c2 = tex(g.RGBA16F, w, h); q.fc2 = fbo(q.c2); q.mw = w >> 1; q.mh = h >> 1; q.m1 = tex(g.RGBA16F, q.mw, q.mh); q.f1 = fbo(q.m1); q.m2 = tex(g.RGBA16F, q.mw, q.mh); q.f2 = fbo(q.m2);
      for (let i = 0, a = w >> 1, b = h >> 1; i < 6 && min(a, b) > 6; i++, a >>= 1, b >>= 1) { const t = tex(g.RGBA16F, a, b); q.b.push({ t, f: fbo(t), w: a, h: b }); } return q;
    }
    // L: lista de { malla, M, emi, huesos, c: centro, r: radio, sombra }
    pinta(P, L, prueba, soloSombra) {
      const g = this.g, uM = this.u(P, 'u_mo'), uP = this.u(P, 'u_piel'), uH = this.u(P, 'u_hu'), uE = this.u(P, 'u_emi');
      for (const x of L) { if (soloSombra && x.sombra === false) continue; if (prueba && x.c && !prueba(x)) continue; const m = x.malla; if (!m.i.length) continue; if (!m.gpu) this.sube(m); g.uniformMatrix4fv(uM, false, x.M || I4()); g.uniform1i(uP, x.huesos ? 1 : 0); if (x.huesos) g.uniformMatrix4fv(uH, false, x.huesos); if (uE) g.uniform1f(uE, x.emi == null ? 1 : x.emi); g.bindVertexArray(m.gpu.v); g.drawElements(g.TRIANGLES, m.gpu.n, g.UNSIGNED_INT, 0); }
    }
    luces(P, C, i0) {   // lo que comparten las cosas, el aire y el polvo
      const g = this.g, l = C.linterna; this.tex(P, 'u_ss', i0, this.sLin.t); this.tex(P, 'u_sl', i0 + 1, this.sLuna.t); this.tex(P, 'u_sf', i0 + 2, this.sFoco.t, g.TEXTURE_2D_ARRAY); g.uniformMatrix4fv(this.u(P, 'u_svp'), false, C.svp); g.uniformMatrix4fv(this.u(P, 'u_lvp'), false, C.lvp);
      g.uniform3fv(this.u(P, 'u_lin'), l.p); g.uniform3fv(this.u(P, 'u_lid'), l.d); g.uniform3fv(this.u(P, 'u_lic'), l.c); g.uniform2f(this.u(P, 'u_lia'), cos(l.a), 0.0022); g.uniform3fv(this.u(P, 'u_lud'), C.luna.d); g.uniform3fv(this.u(P, 'u_luc'), C.luna.c); const n = C.focos.length; g.uniform1i(this.u(P, 'u_nf'), n); if (n) { g.uniform4fv(this.u(P, 'u_fp'), C.focos.flatMap((f) => [...f.p, f.r])); g.uniform3fv(this.u(P, 'u_fc'), C.focos.flatMap((f) => f.c)); }
    }
    /* C: { w, h, ojo, dir, arriba, fov, t, L, linterna:{p,d,c,a}, luna:{d,c}, focos:[{p,r,c}], amb:[arriba, abajo], niebla:[r,g,b,densidad], humo, cielo:{alto,bajo,nubes,rayo}|null, centro, radio, expo, vineta, grano, efecto:[cámara,verde,mareo,estira], lluvia, polvo, mojado, tono } */
    cuadro(C) {
      const g = this.g, { w, h } = C, q = this.medida(w, h), L = C.L; g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.CULL_FACE); C.focos = C.focos.slice(0, N_LAMP);
      // sombras
      const S = this.usa('sombra'), uV = this.u(S, 'u_vp'), li = C.linterna; g.colorMask(false, false, false, false); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.6, 3);
      C.svp = por(persp(li.a * 2.06, 1, 0.12, 28), vista(li.p, li.d)); if (li.c[0] + li.c[1] > 0) { g.bindFramebuffer(g.FRAMEBUFFER, this.sLin.f); g.viewport(0, 0, S_LIN, S_LIN); g.clear(g.DEPTH_BUFFER_BIT); g.uniformMatrix4fv(uV, false, C.svp); this.pinta(S, L, (x) => { const d = resta(x.c, li.p); return punto(d, li.d) > -x.r && hypot(...d) < 28 + x.r; }, true); }
      const R = C.radio || 14, ce = C.centro || C.ojo, paso = 2 * R / S_LUNA, V0 = vista([0, 0, 0], C.luna.d.map((v) => -v)), cc = aplica(V0, ce); cc[0] = floor(cc[0] / paso) * paso; cc[1] = floor(cc[1] / paso) * paso; C.lvp = por(orto(R, -60, 60), por(tras(-cc[0], -cc[1], -cc[2]), V0));
      if (C.luna.c[2] > 0) { g.bindFramebuffer(g.FRAMEBUFFER, this.sLuna.f); g.viewport(0, 0, S_LUNA, S_LUNA); g.clear(g.DEPTH_BUFFER_BIT); g.uniformMatrix4fv(uV, false, C.lvp); this.pinta(S, L, (x) => { const c = aplica(C.lvp, x.c); return max(Math.abs(c[0]), Math.abs(c[1])) < 1 + x.r / R; }, true); }
      const CARAS = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
      C.focos.forEach((f, i) => {   // cada lámpara guarda su sombra y solo la rehace si algo se movió cerca
        const cerca = L.filter((x) => x.sombra !== false && (!x.c || hypot(...resta(x.c, f.p)) < f.r + x.r)); let k = f.p.map((v) => v.toFixed(3)).join() + f.r + '|' + cerca.length; for (const x of cerca) if (x.mueve) { let s = 0; if (x.M) for (let j = 0; j < 16; j++) s += x.M[j] * (j * 1.7 + 1); if (x.huesos) for (let j = 0; j < x.huesos.length; j += 3) s += x.huesos[j] * (j % 23 + 1); k += ',' + s.toFixed(4); } else k += ',' + (x.malla.id || 0);
        if (this.cacheFoco[i] === k) return; this.cacheFoco[i] = k; g.bindFramebuffer(g.FRAMEBUFFER, this.sFoco.f[i]); g.viewport(0, 0, S_FOCO * 3, S_FOCO * 2); g.clear(g.DEPTH_BUFFER_BIT); const pr = persp(2 * Math.atan(1 / 0.985), 1, 0.05, f.r); CARAS.forEach(([d, up], c) => { g.viewport((c % 3) * S_FOCO, floor(c / 3) * S_FOCO, S_FOCO, S_FOCO); g.uniformMatrix4fv(uV, false, por(pr, vista(f.p, d, up))); this.pinta(S, cerca, (x) => punto(resta(x.c, f.p), d) > -x.r, true); });
      });
      g.disable(g.POLYGON_OFFSET_FILL); g.colorMask(true, true, true, true);
      // la escena
      const Pm = persp(C.fov, w / h, 0.05, 160), vp = por(Pm, vista(C.ojo, C.dir, C.arriba)), ivp = inversa(vp), pl = [0, 1, 2].flatMap((e) => (e < 2 ? [1, -1] : [1]).map((s) => { const a = [3, 7, 11, 15].map((j) => vp[j] + s * vp[j - 3 + e]), l = hypot(a[0], a[1], a[2]); return a.map((v) => v / l); })), ve = (x) => pl.every((a) => a[0] * x.c[0] + a[1] * x.c[1] + a[2] * x.c[2] + a[3] > -x.r);
      g.bindFramebuffer(g.FRAMEBUFFER, q.ms); g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); let P = this.usa('cosa'); this.tex(P, 'u_al', 0, this.albedo, g.TEXTURE_2D_ARRAY); this.tex(P, 'u_no', 1, this.normal, g.TEXTURE_2D_ARRAY); this.tex(P, 'u_la', 2, this.laminas, g.TEXTURE_2D_ARRAY); this.luces(P, C, 3);
      g.uniform1fv(this.u(P, 'u_ta'), TAMS); g.uniformMatrix4fv(this.u(P, 'u_vp'), false, vp); g.uniform3fv(this.u(P, 'u_ojo'), C.ojo); g.uniform3fv(this.u(P, 'u_am'), C.amb[0]); g.uniform3fv(this.u(P, 'u_ab'), C.amb[1]); g.uniform4fv(this.u(P, 'u_ni'), C.niebla); g.uniform1f(this.u(P, 'u_t'), C.t); g.uniform1f(this.u(P, 'u_moj'), C.mojado || 0); this.pinta(P, L, ve);
      if (C.cielo) { P = this.usa('cielo'); g.uniformMatrix4fv(this.u(P, 'u_ivp'), false, ivp); g.uniform3fv(this.u(P, 'u_ojo'), C.ojo); g.uniform3fv(this.u(P, 'u_ci'), C.cielo.alto); g.uniform3fv(this.u(P, 'u_cu'), C.cielo.bajo); g.uniform3fv(this.u(P, 'u_lud'), C.luna.d); g.uniform3fv(this.u(P, 'u_luc'), C.luna.c); g.uniform4fv(this.u(P, 'u_ni'), C.niebla); g.uniform1f(this.u(P, 'u_t'), C.t); g.uniform1f(this.u(P, 'u_nub'), C.cielo.nubes); g.uniform1f(this.u(P, 'u_ray'), C.cielo.rayo || 0); this.llena(); }
      g.depthMask(false); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); for (const [si, M, ll] of [[C.polvo !== false, this.polvo, 0], [C.lluvia, this.lluvia, 1]]) if (si) { P = this.usa('mota'); this.luces(P, C, 3); g.uniformMatrix4fv(this.u(P, 'u_vp'), false, vp); g.uniform3fv(this.u(P, 'u_ojo'), C.ojo); g.uniform1f(this.u(P, 'u_t'), C.t); g.uniform1f(this.u(P, 'u_al'), h * Pm[5]); g.uniform1i(this.u(P, 'u_llu'), ll); g.uniform3fv(this.u(P, 'u_am'), ll ? C.amb[0].map((v) => v * 1.2) : [0, 0, 0]); g.bindVertexArray(M.v); g.drawArrays(ll ? g.LINES : g.POINTS, 0, M.n); }
      g.disable(g.BLEND); g.bindFramebuffer(g.READ_FRAMEBUFFER, q.ms); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, q.fc); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.DEPTH_BUFFER_BIT, g.NEAREST); g.disable(g.DEPTH_TEST);
      // aire y rincones
      const cua = floor(C.t * 60) % 997; P = this.usa('media'); g.bindFramebuffer(g.FRAMEBUFFER, q.f1); g.viewport(0, 0, q.mw, q.mh); this.tex(P, 'u_z', 0, q.z); this.luces(P, C, 3); g.uniformMatrix4fv(this.u(P, 'u_ivp'), false, ivp); g.uniformMatrix4fv(this.u(P, 'u_p'), false, Pm); g.uniform3fv(this.u(P, 'u_ojo'), C.ojo); g.uniform2f(this.u(P, 'u_px'), 1 / w, 1 / h); g.uniform1f(this.u(P, 'u_t'), C.t); g.uniform1f(this.u(P, 'u_hu'), C.humo); g.uniform1f(this.u(P, 'u_cua'), cua); this.llena();
      P = this.usa('borra'); for (const [a, f, d] of [[q.m1, q.f2, [1 / q.mw, 0]], [q.m2, q.f1, [0, 1 / q.mh]]]) { g.bindFramebuffer(g.FRAMEBUFFER, f); this.tex(P, 'u_a', 0, a); this.tex(P, 'u_z', 1, q.z); g.uniform2fv(this.u(P, 'u_d'), d); this.llena(); }
      P = this.usa('junta'); g.bindFramebuffer(g.FRAMEBUFFER, q.fc2); g.viewport(0, 0, w, h); this.tex(P, 'u_a', 0, q.c); this.tex(P, 'u_m', 1, q.m1); this.llena();
      // resplandor
      P = this.usa('baja'); let de = q.c2, a = w, b = h; q.b.forEach((n, i) => { g.bindFramebuffer(g.FRAMEBUFFER, n.f); g.viewport(0, 0, n.w, n.h); this.tex(P, 'u_a', 0, de); g.uniform2f(this.u(P, 'u_px'), 1 / a, 1 / b); g.uniform1f(this.u(P, 'u_c'), i ? 0 : 1); this.llena(); de = n.t; a = n.w; b = n.h; });
      P = this.usa('sube'); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); for (let i = q.b.length - 1; i > 0; i--) { const n = q.b[i - 1]; g.bindFramebuffer(g.FRAMEBUFFER, n.f); g.viewport(0, 0, n.w, n.h); this.tex(P, 'u_a', 0, q.b[i].t); g.uniform2f(this.u(P, 'u_px'), 1 / q.b[i].w, 1 / q.b[i].h); this.llena(); } g.disable(g.BLEND);
      P = this.usa('revela'); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); this.tex(P, 'u_a', 0, q.c2); this.tex(P, 'u_b', 1, q.b[0].t); g.uniform2f(this.u(P, 'u_px'), 1 / w, 1 / h); g.uniform1f(this.u(P, 'u_ex'), C.expo); g.uniform1f(this.u(P, 'u_cua'), cua); g.uniform1f(this.u(P, 'u_vi'), C.vineta); g.uniform1f(this.u(P, 'u_gr'), C.grano); g.uniform1f(this.u(P, 'u_ab'), 0.0022); g.uniform1f(this.u(P, 'u_t'), C.t); g.uniform4fv(this.u(P, 'u_ef'), C.efecto); g.uniform3fv(this.u(P, 'u_ton'), C.tono || [0.42, 0.5, 0.6]); this.llena(); return this.lienzo;
    }
  }
  window.TerrorGL = { Pantalla, MATS, ESTATICA, VIDRIO, OJO, I4, por, tras, esc, rotX, rotY, rotZ, aplica, resta, cruz, punto, norma, vista, persp, inversa };
})();
