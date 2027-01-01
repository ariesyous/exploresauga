precision highp float;
varying float level;
varying vec4 vCol;
varying vec3 relativePos,light,smoothN;
varying vec2 tex;
uniform vec3 eye, vehicle, shadowRect;
uniform float time,shadowPixel,braking,eyeHeight,exchangeConstruction,clarity;
uniform sampler2D shadowMap, atmosphere, reflections, asphalt, grass, foliage, signs, groundShadow, localSigns;
const vec3 sun=vec3(-.495,.785,-.374);
// Evening and darkness from 0 to 1. See mood.ts.
uniform vec2 mood;
// Light given off by the surface itself. Only visible as the day fades.
vec3 emission=vec3(0.);
const vec3 lamplight=vec3(1.,.73,.41);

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
#ifdef BAKED_SHADOWS
  return 0.;
#else
  float fade=1.-smoothstep(.37,.5,max(abs(light.x-.5),abs(light.y-.5)));
  if(fade<=0.)return 0.;
  float b=(.00019+.00064*(1.-ndl))*(1.+min(3.,eyeHeight*.028));
  return fade*.25*(occ(vec2(-.48,-.22),b)+occ(vec2(.21,-.48),b)+occ(vec2(-.21,.48),b)+occ(vec2(.48,.22),b));
#endif
}
float edge(vec2 p,float scale){
  vec2 w=max(fwidth(p),vec2(.0001));
  vec2 d=abs(fract(p-.5)-.5);
  vec2 f=1.-smoothstep(vec2(0.),w+scale,d);
  return max(f.x,f.y)*(1.-smoothstep(.15,.65,max(w.x,w.y)));
}
// Integrate a repeating strip over a pixel footprint. Maintain a stable
// balcony-to-glass ratio when several storeys fit inside the same pixel.
float bandIntegral(float x,float width) {
  return floor(x)*width + min(fract(x),width);
}
float bands(float coord,float width){
  float pixel=max(.001,fwidth(coord));
  float end=coord+.5*(pixel+width);
  return clamp((bandIntegral(end,width)-bandIntegral(end-pixel,width))/pixel,0.,1.);
}
vec2 uvSphere(vec3 dir) {
  return vec2(atan(dir.x,dir.z)*.159155,asin(clamp(dir.y,-1.,1.))*.31831)+.5;
}
vec3 sky(vec3 dir) {
  vec2 uv=uvSphere(dir);
  uv.x+=.946;
  // Keep both sets of texture derivatives continuous on their visible half of the sky.
  vec2 opposite=vec2(fract(uv.x-.446)+.446,uv.y);
  vec3 col=mix(texture2D(atmosphere,uv).rgb,texture2D(atmosphere,opposite).rgb,step(dir.z,0.));
  col=pow(col,vec3(1.32,1.01,.86))*vec3(.96,1.047,1.09);
  return mix(vec3(.893,.917,.949),col,smoothstep(-.025,.14,dir.y));
}
vec3 env(vec3 r) {
  vec3 town=texture2D(reflections,uvSphere(r)).rgb;
  float clear=smoothstep(.72,.99,town.b);
  return mix(town*vec3(.76,.87,1.),sky(r),clear);
}
float grain(vec2 p) {
  return texture2D(asphalt,p*.154).r;
}
// Filter the lit windows to an even glow once they are smaller than a pixel.
float occupied(vec2 cell,float salt,float share,float footprint){
  return mix(step(1.-share,hash(cell+salt)),share,smoothstep(.35,1.2,footprint));
}
vec3 skyMood(vec3 col,vec3 dir){
  float low=1.-smoothstep(-.03,.5,dir.y);
  vec2 flat2=normalize(dir.xz+vec2(1e-5,0.));
  float west=pow(max(0.,dot(flat2,vec2(-.93,.36))),2.);
  vec3 dusk=col*vec3(.74,.58,.66)+low*mix(vec3(.17,.06,.05),vec3(.52,.2,.0),west);
  vec3 dark=vec3(.011,.019,.045)+col*col*vec3(.035,.045,.07)+low*low*vec3(.085,.071,.075);
  vec2 star=dir.xz/(abs(dir.y)+.35)*96.;
  float seed=hash(floor(star));
  float point=1.-smoothstep(.05,.34,length(fract(star)-.5));
  dark+=step(.984,seed)*point*smoothstep(.08,.4,dir.y)*(seed-.97)*26.;
  return mix(mix(col,dusk,mood.x),dark,mood.y);
}
vec3 landMood(vec3 col,float d){
  float luma=dot(col,vec3(.3,.56,.14));
  vec3 dusk=mix(col,vec3(luma),.12)*vec3(.91,.68,.62)+vec3(.035,.012,.0);
  vec3 dark=mix(col,vec3(luma),.42)*vec3(.17,.205,.31)+vec3(.006,.009,.018);
  // Distance fades toward the glow over the city instead of a white haze.
  dark=mix(dark,vec3(.085,.088,.115),smoothstep(300.,1330.,d)*.75);
  float lit=mood.x*.32+mood.y;
  return mix(mix(col,dusk,mood.x),dark,mood.y)+emission*lit*exp(-d*.0011);
}
#ifdef GLAZING_PASS
// The interior and mullions have already filled the depth buffer. At shallow
// angles the skyline reflection gradually overtakes the view through the pane.
void main(){
  vec3 ray=normalize(relativePos);
  vec3 n=normalize(cross(dFdy(relativePos),dFdx(relativePos)));
  float edge=pow(1.-abs(dot(n,ray)),3.);
  vec3 reflection=env(reflect(ray,n));
  vec3 tint=mix(vCol.rgb*vec3(.52,.76,.6),reflection,.41+.49*edge);
  gl_FragColor=vec4(mood.x+mood.y>0.?landMood(tint,length(relativePos)):tint,.3+.49*edge*(1.-.6*mood.y));
}
#else
// Babylon declares its output just above main, so helpers cannot write to it.
vec4 shaded;
void shadeSurface(){
  float k=floor(vCol.a+.5);
  vec3 c=vCol.rgb;
  vec3 dir=normalize(relativePos);
  float d=length(relativePos);
  vec3 pos=relativePos+eye;
  if(k==6.){
    vec3 above=sky(dir);
    shaded=vec4(mood.x+mood.y>0.?skyMood(above,dir):above,1.);
    return;
  }
  vec3 n=normalize(cross(dFdy(relativePos),dFdx(relativePos)));
  if(k==37.){
    vec3 tower=c*(.92+.17*abs(dot(n,sun)));
    float mist=.48+.26*(1.-smoothstep(-.009,.004,dir.y));
    shaded=vec4(mix(tower,vec3(.862,.894,.936),mist),1.);
    return;
  }
  if(k==36. || k==41. || k==44.){
    if(d<505.)discard;
    // The four current Exchange towers are absent from the 2022 comparison.
    if(exchangeConstruction>.5 && pos.x>305. && pos.x<422. && pos.z>0. && pos.z<76.)discard;
    if(dot(n,dir)>0.)n=-n;
    float light=.75+.31*max(dot(n,sun),0.);
    vec3 tower=c*light;
    vec3 reflection=texture2D(reflections,uvSphere(reflect(dir,n))).rgb;
    if(k==41.) {
      float roof=pos.z<57.?175.6:157.9;
      float floorNumber=level/(roof-6.5)*(pos.z<57.?56.:50.);
      float ribbon=bands(floorNumber-.033,.18);
      float railing=bands(floorNumber-.30,.31);
      float fringe=bands(floorNumber-.47,.044);
      float variation=hash(vec2(floor(floorNumber),floor(tex.x*3.)));
      vec3 pane=vec3(.065,.122,.174)+reflection*vec3(.17,.23,.275);
      pane*=.76+.4*mix(.5,variation,1.-smoothstep(.15,.53,fwidth(floorNumber)));
      emission=lamplight*.5*occupied(vec2(floor(floorNumber),floor(tex.x*3.)),5.,.34,fwidth(floorNumber))*(1.-ribbon);
      vec3 balcony=mix(pane,vec3(.46,.566,.612),railing*.64);
      tower=mix(balcony,vec3(.988,.978,.941),min(1.,ribbon+fringe*.7))*light;
      if(level>roof-6.5)tower=(vec3(.61,.674,.71)+reflection*.22)*light;
    } else if(abs(n.y)<.72) {
      // Use metres along each individual mapped facade so a turn in a
      // footprint changes the window bays without skewing the floor bands.
      bool office=k==44.;
      float row=level/(office?3.74:3.03);
      float col=tex.x/(office?1.66:2.08);
      float pier=bands(col,office?.083:.133);
      float spandrel=bands(row-.073,office?.24:.186);
      float changed=hash(floor(vec2(col,row)));
      float clarity=1.-smoothstep(.28,.95,max(fwidth(col),fwidth(row)));
      vec3 glazing=(office?vec3(.124,.187,.269):vec3(.084,.131,.166))+reflection*vec3(.21,.27,.326);
      glazing*=.76+.48*mix(.5,changed,clarity);
      vec3 face=mix(glazing,c*(office?.747:.84),pier);
      if(!office) {
        float bay=bands(col*.245,.56);
        float glassRail=bands(row-.361,.355);
        face=mix(face,c*.694,bay*glassRail*.54);
        face=mix(face,c,bands(col*.245,.075));
      }
      tower=mix(face,c,spandrel)*light;
      emission=lamplight*.62*occupied(floor(vec2(col,row)),5.,office?.22:.36,max(fwidth(col),fwidth(row)))*(1.-pier)*(1.-spandrel);
    }
    float haze=1.-exp(-.00037*d);
    // Fade distant silhouettes into the same horizon as their bases.
    // A horizontal band of white at the foot looks detached from the ground in flight.
    float high=smoothstep(30.,110.,eyeHeight);
    float farFade=mix(smoothstep(2170.,2420.,d),smoothstep(995.,1470.,d),high);
    haze=mix(haze,1.,max(farFade,(1.-high)*(1.-smoothstep(0.,45.,level))));
    shaded=vec4(mix(tower,vec3(.87,.903,.939),haze),1.);
    return;
  }
  if(k==12. || k==13.) n=normalize(smoothN);
  if(dot(n,dir)>0.)n=-n;
  float ndl=max(dot(n,sun),0.);
  float shadow=shade(ndl);
  if(level<7.){
    vec2 groundUV=(pos.xz-shadowRect.xy)/shadowRect.z+.5;
    vec2 shades=texture2D(groundShadow,groundUV).rg;
    float building=mix(shades.r,shades.g,exchangeConstruction);
    if(any(greaterThan(abs(groundUV-.5),vec2(.5))))building=0.;
    shadow=max(shadow,building*.82*(1.-smoothstep(.15,7.,level)));
  }
  vec3 refl=reflect(dir,n);
  float fresnel=pow(1.-max(0.,dot(-dir,n)),3.);
  vec3 ambient=vec3(.48,.55,.66)+vec3(.064,.078,.073)*n.y;
  vec3 lighting=ambient+vec3(.75,.616,.43)*ndl*(1.-shadow);
  lighting*=1.-shadow*.12;
  vec3 lit=c*lighting;
  if(k==1. || k==7.){
    vec2 p=pos.xz*(k==1.?vec2(.94,1.62):vec2(.5));
    if(k==1.)p.x+=mod(floor(p.y),2.)*.5;
    lit*=.671+.046*hash(floor(p))+grain(pos.xz)*.56-.265*edge(p,.009);
  } else if(k==2.){
    vec2 brick=tex*vec2(4.25,12.15);
    brick.x+=mod(floor(brick.y),2.)*.5;
    float seam=edge(brick,.047);
    float clay=hash(floor(brick));
    lit*=.822+.24*clay+.093*hash(floor(tex*47.));
    lit=mix(lit,vec3(.68,.63,.565)*lighting,.53*seam);
  } else if(k==3.||k==4.||k==14.||k==15.||k==19.||k==20.){
    bool tower=k==14.||k==15.||k==19.;
    vec2 f=tower?tex:tex/vec2(k==4.?1.58:1.72,3.13);
    vec2 t=fract(f);
    vec2 cell=floor(f);
    float seed=hash(cell+floor(pos.xz*.28));
    vec3 r=refl;
    r.y+=.034*(seed-.4);
    vec3 gl=env(normalize(r));
    vec3 glass=mix(vec3(.027,.104,.148),vec3(.65,.806,.902)*gl,.58+.3*fresnel);
    glass*=.76+.30*seed;
    if(seed>.82) glass=mix(glass,vec3(.72,.725,.676),.47*step(.12,t.x));
    if(seed<.12) glass*=.56;
    float grid=edge(f,.028);
    emission=lamplight*(.5+.5*seed)*.7*occupied(cell+floor(pos.xz*.28),9.,k==3.?.24:.38,max(fwidth(f.x),fwidth(f.y)))*(1.-grid)*step(.14,t.y);
    if(k==3.||k==20.){
      if(k==20.)glass*=vec3(.65,.84,.91);
      lit=mix(glass,lit,grid*.82);
      if(t.y<.13)lit=mix(lit,c*.41,.48);
    }else if(k==4.){
      float side=step(.815,hash(vec2(cell.x,1.)));
      float wall=max(side,1.-step(.2,t.y));
      emission*=1.-wall;
      vec3 front=mix(glass,c*lighting,max(wall,grid*.74));
      front*=.62+.38*smoothstep(.0,.4,1.-t.y);
      if(t.y<.315)front=mix(glass*.83,front,.29);
      if(t.y<.053 || (t.y>.305&&t.y<.328))front=lighting*c;
      lit=mix(front,glass,.26*smoothstep(.23,1.,fwidth(f.y)));
    }else if(k==15.){
      lit=mix(mix(glass,vec3(.68,.82,.86),.58),vec3(.19,.25,.31),grid*.69);
    }else{
      if(k==14.)glass*=.62+.36*smoothstep(.0,.75,1.-t.y);
      if(k==19.)glass=mix(glass,gl*vec3(.55,.65,.73),.46);
      lit=mix(glass,vec3(.72,.769,.782)*lighting,grid*.56);
    }
    lit*=.74+.26*smoothstep(0.,8.,level);
  } else if(k==5.){
    vec2 p=pos.xz*2.;
    float ripple=sin(p.x+p.y+time*2.)*.5+cos(3.*p.y+2.*p.x-.7*time)*.28;
    lit=mix(vec3(.071,.308,.348),env(normalize(refl+vec3(ripple,0.,0.)*.13)),.29+fresnel*.52)+.062*ripple;
  } else if(k==8.){
    vec3 turf=texture2D(grass,pos.xz*.375).rgb;
    vec3 field=texture2D(grass,pos.zx*.023).rgb;
    float blades=turf.g*.8+field.g*.42;
    lit=vec3(.58,.775,.288)*lighting*(.145+blades*1.09);
    lit*=1.+.14*(field.r-.38);
  } else if(k==43.){
    vec3 meadow=texture2D(grass,pos.xz*.091).rgb;
    vec3 rushes=texture2D(grass,pos.zx*.013).rgb;
    float dry=smoothstep(.28,.64,rushes.g*.86+meadow.r*.31);
    vec3 stem=mix(vec3(.39,.49,.202),vec3(.77,.671,.386),dry);
    lit=stem*lighting*(.47+.93*meadow.g+.34*rushes.r);
  } else if(k==42.){
    // Angular fragments of rock between sleepers. Blend into the
    // aggregate colour before individual stones shrink below a pixel.
    vec2 cell=pos.xz*vec2(21.3,24.1);
    cell.x+=.37*cell.y;
    float farMix=smoothstep(.33,1.34,length(fwidth(cell)));
    float fragment=hash(floor(cell));
    vec2 part=fract(cell);
    float facet=step(part.x+part.y,1.)*.21-.08;
    float sparkle=(fragment-.5)*.97+facet;
    float grainVariation=grain(pos.zx*2.7);
    lit=c*lighting*(.75+.54*grainVariation+(1.-farMix)*sparkle);
  } else if(k==9. || k==21. || k==32. || k==40.){
    float v=grain(pos.xz*.56)*.76+grain(pos.zx*1.4)*.38;
    float lane=sin(tex.x*1.933);
    float worn=smoothstep(.15,.94,abs(lane));
    lit=vec3(.798,.822,.862)*lighting*(v*(1.04-.136*worn));
    lit+=vec3(.093,.113,.15)*fresnel;
    if(k==21.) lit=mix(lit,lighting*c,smoothstep(.155,.44,v)*.9);
    if(k==40.){
      // The outer shoulders and striped HOV buffer follow the actual
      // width of each direction, independent of the number of lanes.
      float count=floor(c.g*255.+.5);
      float w=count*3.25;
      float x=tex.x-2.;
      float stripe=abs(fract(x/3.25+.5)-.5)*3.25;
      bool side=abs(w-x)<.083;
      bool yellow=abs(x)<.084;
      bool hov=pos.x> -7480.;
      bool dash=x>.45&&x<w-.45&&stripe<.085&&mod(tex.y,11.)<3.52;
      if(hov&&count>=4.){
        if(abs(x-3.25)<.6)dash=abs(abs(x-3.25)-.33)<.079;
        float diamond=abs(x-1.46)*1.45+abs(mod(tex.y+30.,116.)-58.)*.34;
        if(abs(diamond-1.)<.124)dash=true;
      }
      if(x<0.||x>w)lit*=.81;
      if(yellow||side||dash)lit=mix(lit,lighting*(yellow?vec3(1.,.69,.08):vec3(.946)),.92*(1.-smoothstep(100.,245.,d)));
    }
    if(k==32.){
      float width=floor(c.r*255.+.5)*.1;
      float lanes=max(1.,floor(c.g*255.+.5));
      float median=abs(tex.x-width*.5);
      float kerb=min(tex.x,width-tex.x);
      float stripe=abs(fract(tex.x/width*lanes+.5)-.5)*width/lanes;
      bool yellow=c.b<.5 && lanes>=2. && median<.075;
      bool lane=kerb>.4 && stripe<.07 && mod(tex.y,9.)<3.;
      bool side=width>7. && abs(kerb-.21)<.056;
      if (yellow||side||lane) lit=mix(lit,lighting*(yellow?vec3(1.,.75,.2):vec3(.96)),.88*(1.-smoothstep(50.,150.,d)));
      // Pools of light beneath the lamps along named streets.
      float pool=.5+.5*cos(tex.y*.19635);
      emission=lamplight*lit*(.14+.75*pool*pool);
    }
  } else if(k==10.){lit=c;emission=c*1.1;}
  else if(k==12. || k==13.) {
    vec3 reflectance=env(refl);
    float spec=pow(max(0.,dot(refl,sun)),113.)*(1.-shadow);
    if(k==12.) {
      lit=c*lighting*(.51+.47*ndl);
      lit+=reflectance*reflectance*(.28+.68*fresnel)+spec;
      lit=mix(lit,reflectance,.31*fresnel);
    } else {
      lit=vec3(.018,.038,.058)+reflectance*vec3(.46,.532,.603)*(.74+.46*fresnel)+spec;
    }
    lit*=.56+.44*smoothstep(.06,.84,level);
  }else if(k==16.) {
    vec4 leaves=texture2D(foliage,tex);
    if(leaves.a<.38)discard;
    lit=c*(.54+leaves.r*leaves.r*1.33)*(.78+ndl*.41)*(.62+.38*tex.y)*(1.-.45*shadow);
  }else if(k==17.) {
    // Numbers past 255 carry over into green. See packColors.
    float row=floor(vCol.r*255.+.5)+256.*floor(vCol.g*255.+.5);
    bool badge=(row>=25. && row<32.) || row==50.;
    float u=badge?.5+(tex.x-.5)*.154:tex.x;
    vec2 st=vec2(.5*(floor(row/32.)+clamp(u,.001,.999)),1.-(mod(row,32.)+1.-tex.y)/32.);
    if(row>=64.)st=vec2((1.+clamp(tex.x,0.,1.)*402.)/2048.,1.-(row-64.+26.-tex.y)/32.);
    float column=floor((row-71.)/64.);
    float sx=320.*column+(column>2.?128.:0.)+(column==2.?448.:320.)*clamp(tex.x,.003,.997);
    float sy=48.*(mod(row-71.,64.)+1.-clamp(tex.y,.006,.994));
    if(row>=455.){
      sx=256.*(floor((row-455.)/16.)+clamp(tex.x,.004,.996));
      sy=3072.+64.*(mod(row-455.,16.)+1.-clamp(tex.y,.006,.994));
    }
    vec3 label=row>=71. ? texture2D(localSigns,vec2(sx/2048.,1.-sy/4096.)).rgb
                       : texture2D(signs,st).rgb;
    if((row==80. || row==280. || row==287. || row==292. || (row>=210. && row<=212.)) && label.r<.33)discard;
    if((row==237. || row==255. || row==310. || row==324.) && label.r>.58)discard;
    if(((row>=327.&&row<=343.)||(row>=345.&&row<=347.)||(row>=366.&&row<=369.))&&max(max(label.r,label.g),label.b)<.24)discard;
    if(((row>=426.&&row<=431.)||(row>=455.&&row<=458.))&&max(max(label.r,label.g),label.b)<.15)discard;
    bool letters=row==14.||row==17.||row==18.||row==19.;
    if(letters&&label.r<.37)discard;
    lit=letters?vec3(.97):label*(.51+.56*lighting);
    emission=lit*.62;
  }else if(k==18.){lit=c+braking*vec3(.39,.29,.17);emission=lit*(.55+.5*braking);}
  else if(k==22.)lit*=.76+.45*grain(tex);
  else if(k==23.){
    // Continuous tinted curtain wall. Keep adjacent panes in the same reflection.
    vec2 panel=tex/vec2(1.65,2.7);
    vec3 gl=env(refl);
    float cell=hash(floor(panel));
    vec3 interior=c*(.37+.19*cell);
    float ceiling=step(.96,fract(panel.y))*step(.76,cell);
    interior+=ceiling*vec3(.21,.14,.08);
    vec3 pane=mix(interior,gl*c*1.26,.44+.46*fresnel);
    lit=mix(pane,vec3(.63,.69,.68)*lighting,edge(panel,.016)*.89);
    emission=lamplight*.5*occupied(floor(panel),3.,.45,max(fwidth(panel.x),fwidth(panel.y)))*(1.-edge(panel,.016));
    lit*=.83+.17*smoothstep(.0,4.,level);
  }else if(k==24.){
    vec2 panel=tex/vec2(1.7,1.1);
    lit*=.87+.044*hash(floor(panel))+.2*grain(tex)-.32*edge(panel,.007);
    lit*=.76+.24*smoothstep(.0,2.,level);
  }else if(k==25.){
    vec2 roofTile=pos.xz/vec2(6.,9.);
    lit*=.64+.12*hash(floor(roofTile))+.48*grain(pos.xz*.23)-.058*edge(roofTile,.004);
  }
  if(k==27.||k==28.){
    // Neighbouring panes reflect the same sky, with a slight warp at the seams.
    vec2 uv=tex/vec2(1.55,2.);
    float cell=hash(floor(uv));
    vec3 r=normalize(refl+vec3(cell-.5,fract(uv.y)-.5,.0)*.018);
    vec3 reflected=mix(env(r),sky(r),smoothstep(-.21,.04,r.y));
    float skyline=.08+.31*hash(vec2(floor(atan(r.x,r.z)*6.),.33));
    float low=1.-smoothstep(skyline-.008,skyline+.006,r.y+level*.003);
    reflected=mix(reflected,env(normalize(vec3(r.x,r.y-.16,r.z)))*.65,low);
    float frame=edge(uv,.013);
    vec3 silver=c*(.2+reflected*.99)*(.95+.1*cell);
    vec3 dark=c*(.34+.72*reflected+.18*cell);
    emission=lamplight*.42*occupied(floor(uv),3.,.3,max(fwidth(uv.x),fwidth(uv.y)))*(1.-frame);
    lit=k==27.?mix(silver,vec3(.47,.53,.6),frame):mix(dark,c*.27,frame);
  }
  if(k==34.) {
    // Cooksville garage, expanded aluminium. Two interleaved diamonds
    // per repeat. Filter to a continuous tint below the pixel threshold.
    vec2 grid=tex/vec2(.2032,.0889);
    float footprint=max(fwidth(grid).x,fwidth(grid).y);
    vec2 folded=abs(fract(grid)-.5);
    float weave=folded.x+folded.y;
    float gap=abs(weave-.5);
    if(footprint<.18 && gap>.16)discard;
    vec3 sheet=mix(lit,vec3(.86,.869,.873),.54)+env(refl)*.105;
    lit=mix(sheet*(.81+.31*step(.5,weave)),sheet*.93,smoothstep(.05,.23,footprint));
  }
  if(k==35.){
    vec2 tile=pos.xz/vec2(.28,.52);
    float id=hash(floor(tile));
    float grooves=edge(tile,.013);
    lit*=.55+.39*id+.21*grain(pos.xz)-.188*grooves-.26*step(.87,id);
  }
  if(k==30.){
    vec2 panel=tex/vec2(3.4,3.);
    vec2 cell=fract(panel);
    float seed=hash(floor(panel));
    vec3 glass=(vec3(.082,.109,.124)+env(refl)*.36)*(.5+seed*.49);
    float sill=step(cell.y,.13);
    float pier=max(step(cell.x,.094),step(.87,hash(vec2(floor(panel.x),.2))));
    lit=mix(glass,lit,max(pier,sill));
    emission=lamplight*.6*occupied(floor(panel),3.,.35,max(fwidth(panel.x),fwidth(panel.y)))*(1.-max(pier,sill));
    if(cell.y>.13 && cell.y<.39 && pier<.5)lit=mix(glass,lit,.43)+.046;
    if(cell.y>.38 && cell.y<.409)lit=c*lighting*.72;
    lit*=.74+.26*smoothstep(.0,.33,1.-cell.y);
  }
  if(k==29.){
    vec2 wire=abs(fract(tex*vec2(9.,6.)+.5)-.5);
    bool border=min(min(tex.x,3.-tex.x),min(tex.y,1.8-tex.y))<.039;
    if(!border && min(wire.x,wire.y)>.045) discard;
  }
  if(k==26.){
    vec2 hub=tex-.5;
    float r=length(hub);
    if(r>.5)discard;
    float spoke=step(.45,cos(8.*atan(hub.y,hub.x)));
    float alloy=r<.31?max(max(spoke,step(.277,r)),1.-step(.09,r)):0.;
    lit=mix(vec3(.067,.072,.084),vec3(.72,.75,.79),alloy)*lighting;
  }
  if(k==31.||k==38.||k==39.){
    // UVs count whole window bays and storeys on each footprint edge.
    // Keep mortar in world metres so it meets around the corners.
    vec2 wall=vec2(dot(pos.xz,vec2(n.z,-n.x)),level);
    vec2 t=fract(tex);
    vec2 brick=wall*vec2(4.25,12.15);
    brick.x+=.5*mod(floor(brick.y),2.);
    float mortar=edge(brick,.048);
    float closeUp=1.-smoothstep(14.,54.,d);
    lit*=.94+.12*hash(floor(brick))*closeUp;
    lit=mix(lit,vec3(.71,.645,.54)*lighting,.43*mortar);
    float seed=hash(floor(tex)+c.rg);
    bool store=k==38. && tex.y<1.;
    float x=abs(t.x-.5);
    float sill=store?.112:.282;
    float top=store?.742:.804;
    float outer=store?.446:(k==31.?.278:.324);
    bool doorway=store && seed>.71;
    if(store && t.y>.762 && t.y<.948)
      lit=mix(vec3(.095,.114,.114),c*.48,step(.5,seed))*lighting;
    if(doorway && x<.143)sill=.018;
    if(x<outer+.018 && t.y>sill-.026 && t.y<top+.027){
      vec3 casing=mix(vec3(.9,.864,.806),vec3(.165,.178,.183),step(.64,c.r)*.88);
      if(store)casing=vec3(.19,.215,.218);
      lit=casing*lighting;
      if(x<outer && t.y>sill && t.y<top){
        float bar=store?min(abs(x-.145),abs(t.y-.594)):min(x,abs(t.y-.621));
        if(bar>.009){
          vec3 glass=env(refl)*(.20+.44*seed+.19*fresnel)+vec3(.039,.064,.081);
          if(!store && seed>.65 && t.y>.362+1.1*(seed-.65))
            glass=mix(glass,vec3(.607,.591,.555)*lighting,.61);
          lit=glass*(.79+.21*smoothstep(.0,.071,top-t.y));
          emission=lamplight*(store?.95:.72)*step(store?.12:.5,hash(floor(tex)+c.gb+4.));
        }
      }else if(t.y<sill)lit=lighting*vec3(.68,.65,.6);
    }
    lit*=.76+.24*smoothstep(.1,1.84,level);
    if(level<.19 && !doorway)lit=lighting*.445;
  }
  if(level<.15 && vehicle.z<100.) {
    vec2 axis=vec2(sin(vehicle.z),cos(vehicle.z));
    vec2 v=pos.xz-vehicle.xy;
    vec2 uv=vec2(dot(v,vec2(axis.y,-axis.x)),dot(v,axis));
    float ao=length(max(abs(uv)-vec2(.71,1.95),vec2(0.)));
    lit*=.29+.71*smoothstep(.0,.65,ao);
  }
  if(mood.x+mood.y>0. && vehicle.z<100. && d<75.) {
    // Two headlights merge into one wedge a few metres ahead of the bumper.
    vec2 axis=vec2(sin(vehicle.z),cos(vehicle.z));
    vec2 v=pos.xz-vehicle.xy;
    float ahead=dot(v,axis)-2.1;
    float across=abs(dot(v,vec2(axis.y,-axis.x)));
    float beam=smoothstep(.0,3.5,ahead)*exp(-ahead*.052)*(1.-smoothstep(.55,1.,across/(1.4+.36*max(0.,ahead))));
    emission+=lit*vec3(1.,.95,.83)*beam*1.15*(1.-smoothstep(2.,6.,level));
  }
  float aerial=smoothstep(15.,100.,eyeHeight);
  float fog=1.-exp(-(.00039*d+.0000007*d*d)*mix(1.,.43,aerial));
  fog=mix(fog,1.,smoothstep(690.+170.*aerial,1330.+165.*aerial,d/clarity));

  shaded=vec4(mix(lit,mix(vec3(.76,.832,.915),vec3(.893,.917,.949),smoothstep(800.,1310.,d)),fog),1.);
}
void main(){
  shadeSurface();
  gl_FragColor=shaded;
  if(mood.x+mood.y>0. && floor(vCol.a+.5)!=6.)gl_FragColor.rgb=landMood(gl_FragColor.rgb,length(relativePos));
}

#endif
