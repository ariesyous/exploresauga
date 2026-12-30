precision highp float;
varying vec4 vCol;
varying vec3 pos;
varying vec2 tex;
varying vec3 light;
uniform vec3 eye;
uniform float time,shadowPixel;
uniform sampler2D shadowMap;
const vec3 sun=vec3(-.495,.785,-.374);
float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*.1031);
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float occ(vec2 o,float bias){
  vec2 packedZ=texture2D(shadowMap,light.xy+o*shadowPixel).rg;
  return step(dot(packedZ,vec2(1.,1./255.))+bias,light.z);
}
float shade(float ndl){
  float fade=1.-smoothstep(.38,.5,max(abs(light.x-.5),abs(light.y-.5)));
  if(fade<=0.)return 0.;
  float b=.00019+.00052*(1.-ndl);
  return fade*.25*(occ(vec2(-.48,-.22),b)+occ(vec2(.21,-.48),b)+occ(vec2(-.21,.48),b)+occ(vec2(.48,.22),b));
}
float edge(vec2 p,float scale){
  vec2 w=max(fwidth(p),vec2(.0001));
  vec2 d=abs(fract(p-.5)-.5);
  vec2 f=1.-smoothstep(vec2(0.),w+scale,d);
  return max(f.x,f.y)*(1.-smoothstep(.15,.65,max(w.x,w.y)));
}
vec3 sky(float height) {
  return mix(vec3(.92,.964,1.),mix(vec3(.30,.77,.986),vec3(.115,.53,.935),smoothstep(.18,.88,height)),smoothstep(-.07,.34,height));
}
void main(){
  float k=vCol.a;
  vec3 c=vCol.rgb;
  vec3 dir=normalize(pos-eye);
  float d=length(pos-eye);
  vec3 n=normalize(cross(dFdy(pos),dFdx(pos)));
  if(dot(n,dir)>0.)n=-n;
  float ndl=max(dot(n,sun),0.);
  if(k>5.5 && k<7.5){
    vec3 base=sky(dir.y);
    if(k>6.5){
      float level=.91+.075*n.y+.065*ndl;
      c=mix(base,vec3(level,level+.037,level+.067),.95*smoothstep(.01,.18,dir.y));
    } else c=base;
    gl_FragColor=vec4(c,1.);
    return;
  }
  float shadow=shade(ndl);
  if(k>.5 && k<1.5){
    vec2 p=pos.xz*vec2(.94,1.62);
    p.x+=mod(floor(p.y),2.)*.5;
    float v=hash(floor(p));
    c*=.955+v*.075-.18*edge(p,.014);
    c=mix(c,c*vec3(.94,.955,.98),step(.83,v));
  } else if(k>1.5&&k<2.5){
    vec2 brick=tex*vec2(1.75,4.);
    brick.x+=mod(floor(brick.y),2.)*.5;
    c*=.96+.075*hash(floor(brick))-.105*edge(brick,.025);
  } else if(k>2.5&&k<4.5){
    vec2 f=tex/vec2(k>3.5?2.65:1.85,3.25);
    vec2 t=fract(f);
    float section=hash(floor(f));
    float wall=(k>3.5?.12:.03);
    vec3 glazing=mix(vec3(.14,.31,.43),vec3(.57,.83,.93),clamp(.26+dir.y+.26*section+.12*sin(pos.y*.21+dir.x*3.5),0.,1.));
    if(t.y<.12 || t.y>.94) glazing*=.84;
    if(t.x<.03 || t.x>.97) glazing*=.78;
    if(section>.88)glazing=mix(glazing,vec3(1.,.86,.67),.36);
    float window=step(wall,t.x)*step(t.x,1.-wall)*step(k>3.5?.26:.075,t.y)*step(t.y,.94);
    c=mix(c,glazing,window*(1.-smoothstep(.33,1.,fwidth(f.y))*.38));
    if(k>3.5&&t.y>.21&&t.y<.25)c*=.72;
    c=mix(c,glazing,.18*smoothstep(110.,440.,d));
  } else if(k>4.5&&k<5.5){
    vec2 p=pos.xz*2.;
    float ripple=sin(p.x+p.y+time*2.)*.5+cos(3.*p.y+2.*p.x-.7*time)*.28;
    c+=.22*step(.62,ripple)+.07*ripple;
  } else if(k>7.5&&k<9.5){
    c*=.976+.045*hash(floor(pos.xz*7.));
  }
  vec3 ambient=vec3(.64,.71,.84)+vec3(.07,.06,.035)*n.y;
  vec3 lit=c*(ambient+vec3(.39,.315,.19)*ndl*(1.-shadow));
  lit*=1.-shadow*.085;
  if(k>9.5&&k<10.5)lit=c;
  float fog=1.-exp(-.00087*d-.0000016*d*d);
  gl_FragColor=vec4(mix(lit,vec3(.79,.898,.975),fog),1.);
}
