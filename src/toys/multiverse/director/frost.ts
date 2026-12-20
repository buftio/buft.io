export const underfoot = `
varying vec3 spot;
uniform float seconds;
float hash(vec2 p) {
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 k=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(k),hash(k+vec2(1,0)),f.x),
            mix(hash(k+vec2(0,1)),hash(k+vec2(1)),f.x),f.y);
}
float mark(vec2 q,float side) {
 q.x+=side*.113*q.y;
 float toe=length((q-vec2(0,.090))*vec2(1.,.617))-.072;
 float heel=length(max(abs(q-vec2(-side*.006,-.121))-vec2(.031,.023),vec2(0)))-.021;
 float arch=length((q-vec2(-side*.017,-.003))*vec2(1.,.583))-.044;
 return min(heel,min(toe,arch));
}
void main(){
 vec2 p=spot.xz;
 float d=distance(cameraPosition,spot);
 float m=noise(p*3.);
 float f=noise(p*47.);
 float n=noise(p*184.);
 float g=noise(p*449.);
 float flake=hash(floor(p*413.));
 float b=pow(max(.01,noise(vec2(19.,3.)*p+f*.085)),6.);
 float moon=exp(-pow((p.x+.17+f*.33)*1.06,2.));
 float vein=1.-smoothstep(.0,.029,abs(noise(p*4.+m*1.7+f*.081)-.45));
 float water=.43*m+.22*f+.086*n+.101*g+vein*.17+.1;
 vec3 c=mix(vec3(.004,.018,.066),vec3(.128,.29,.57),water*water);
 c+=vec3(.14,.29,.63)*b*(1.-smoothstep(.3,3.,abs(p.x)));
 c+=vec3(.21,.54,.91)*pow(flake,35.)*water;
 c*=.21+moon*.693;
 #ifdef TWO_TRAILS
 c*=.621;
 for(int i=-2;i<7;i++){
 #else
 for(int i=0;i<7;i++){
 #endif
   float j=float(i);
   for(int k=0;k<2;k++){
     #ifndef TWO_TRAILS
     if(k==1&&i<2)continue;
     #endif
     float side=k==0?-1.:1.;
     float stride=mod(j+float(k),2.)*2.-1.;
     float t=seconds-.5*j-float(k)*.083333;
     vec2 q=p-vec2(side*.412+stride*.107,-1.735+.488*j);
     if(t<-.02||dot(q,q)>.4)continue;
     vec3 light=k==0?vec3(1.54,.797,.321):vec3(.13,1.264,2.597);
     float sole=mark(q,stride)+.006*(n-.51)+.004*(g-.5);
     float cut=abs(fract((q.y-abs(q.x+stride*.111*q.y)*.688)*27.51)-.5);
     float treadMark=(1.-smoothstep(.071,.12,cut))*smoothstep(-.036,.012,q.y);
     float strike=smoothstep(-.02,.088,t-q.y*.141);
     float rim=1.-smoothstep(.001,.009,abs(sole));
     float inner=1.-smoothstep(-.01,.004,sole);
     float ripple=length(q*vec2(1.,.812))-.131-t*.797;
     float flash=exp(-max(0.,t)*3.25);
     #ifdef TWO_TRAILS
     flash+=.27*exp(-max(0.,t)*1.08);
     #endif
     float grit=smoothstep(.16,.71,n)*.49+.5*flake;
     vec3 tread=vec3(.005,.009,.036)+grit*(.003+.044*flash+.103*treadMark)*light;
     c=mix(c,tread,inner*strike);
     c+=light*strike*(rim*(.14+.89*flash)*(.23+.91*grit)
       +.18*flash*exp(-65.*abs(ripple))+.098*flash*exp(-6.*length(q)));
     #ifdef TWO_TRAILS
     c+=light*strike*(.08*exp(-16.*abs(sole))+.22*rim);
     #endif
     c+=light*.417*pow(flake,14.)*strike*flash*exp(-6.*abs(sole));
   }
 }
 float together=smoothstep(2.55,3.09,seconds);
 c*=1.-.91*together*exp(-8.*abs(p.y-1.392))*(1.-smoothstep(.51,.963,abs(p.x)));
 vec3 haze=vec3(.019,.043,.119)+vec3(.194,.641,1.4)*moon*.45;
 gl_FragColor=vec4(mix(c,haze,smoothstep(2.,10.,d)),1.);
}`
