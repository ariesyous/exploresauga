precision highp float;
attribute vec3 position;
attribute vec4 color;
attribute vec2 uv;
uniform mat4 world,viewProjection;
uniform float time;
#ifdef INSTANCES
attribute vec4 world0,world1,world2,world3;
#endif
varying vec4 vCol;
varying vec2 tex;
#ifndef DEPTH_PASS
attribute float aboveGround;
varying float level;
uniform mat4 sunVP;
uniform vec3 eye;
varying vec3 relativePos;
varying vec3 light;
varying vec3 smoothN;
#endif
void main(){
  mat4 model=world;
  #ifdef INSTANCES
    model=world*mat4(world0,world1,world2,world3);
  #endif
  vec4 p=model*vec4(position,1.);
  if(color.a==11.) p.z+=.17*uv.x*sin(4.*time-3.6*p.x+p.y);
  gl_Position=viewProjection*p;
  vCol=color;
  tex=uv;
  #ifndef DEPTH_PASS
    // Compute normals from camera-relative coordinates. At the shoreline
    // interpolated world positions lose precision across adjacent pixels.
    relativePos=p.xyz-eye;
    level=aboveGround;
    light=(sunVP*p).xyz*.5+.5;
    if(color.a==12.||color.a==13.){
      vec3 n=vec3(uv,1.-abs(uv.x)-abs(uv.y));
      n.xy+=mix(vec2(1.),vec2(-1.),step(vec2(0.),n.xy))*max(0.,-n.z);
      smoothN=mat3(model)*normalize(n);
    } else smoothN=vec3(0.);
  #endif
}
