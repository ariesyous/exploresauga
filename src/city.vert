precision highp float;
attribute vec3 position;
attribute vec4 color;
attribute vec2 uv;
uniform mat4 world,viewProjection;
uniform float time;
#ifdef INSTANCES
attribute vec4 world0,world1,world2,world3;
#endif
#ifndef DEPTH_PASS
uniform mat4 sunVP;
varying vec4 vCol;
varying vec3 pos;
varying vec2 tex;
varying vec3 light;
#endif
void main(){
  mat4 model=world;
  #ifdef INSTANCES
    model=world*mat4(world0,world1,world2,world3);
  #endif
  vec4 p=model*vec4(position,1.);
  if(color.a>10.5) p.z+=.17*uv.x*sin(4.*time-3.6*p.x+p.y);
  gl_Position=viewProjection*p;
  #ifndef DEPTH_PASS
    vCol=color;
    tex=uv;
    pos=p.xyz;
    light=(sunVP*p).xyz*.5+.5;
  #endif
}
