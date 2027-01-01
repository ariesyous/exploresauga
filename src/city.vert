precision highp float;
attribute vec3 position;
attribute vec4 color;
attribute vec2 uv;
uniform mat4 world;
#ifdef DEPTH_PASS
uniform mat4 viewProjection;
#else
uniform mat4 view,projection;
#endif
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
  // Four bytes per colour. The last one is the surface finish.
  float finish=floor(color.a*255.+.5);
  if(finish==11.) p.z+=.17*uv.x*sin(4.*time-3.6*p.x+p.y);
  vCol=vec4(color.rgb,finish);
  tex=uv;
  #ifdef DEPTH_PASS
    gl_Position=viewProjection*p;
  #else
    // Project points relative to the camera. At Meadowvale and Pearson the
    // city origin is kilometres away. Multiplying by the combined matrix
    // directly can swap the depth order of signs and the walls behind them.
    relativePos=p.xyz-eye;
    gl_Position=projection*vec4(mat3(view)*relativePos,1.);
    level=aboveGround;
    light=(sunVP*p).xyz*.5+.5;
    if(finish==12.||finish==13.){
      vec3 n=vec3(uv,1.-abs(uv.x)-abs(uv.y));
      n.xy+=mix(vec2(1.),vec2(-1.),step(vec2(0.),n.xy))*max(0.,-n.z);
      smoothN=mat3(model)*normalize(n);
    } else smoothN=vec3(0.);
  #endif
}
