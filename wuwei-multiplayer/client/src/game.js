// Generated from the single-player 五位契约 build (GitHub wuwei/index.html)
// + bridge-source.js, by /tmp/extract_wq.py. Do not hand-edit.
import * as THREE from "three";
export function startGame(){
"use strict";
var $=function(id){return document.getElementById(id)};
window.addEventListener("error",function(e){
  var d=document.createElement("div");
  d.style.cssText="position:fixed;left:10px;bottom:10px;z-index:99;background:#7a1020;color:#fff;padding:10px 14px;font-size:13px;max-width:90vw";
  d.textContent="出错了："+(e.message||"未知错误");
  document.body.appendChild(d);
});
/* 只按主指针类型判断手机：带触摸屏的电脑主指针是鼠标，不能误判成手机把鼠标废掉 */
var hasFinePointer=!!(window.matchMedia&&matchMedia("(pointer:fine)").matches);
if(window.matchMedia&&matchMedia("(pointer:coarse)").matches&&!hasFinePointer) document.body.classList.add("touch");
addEventListener("touchstart",function(){document.body.classList.add("touch");},{once:true,passive:true});
var AC=null, masterGain=null;
var mouseSens=1, masterVolume=0.8; /* Esc 菜单设置：灵敏度 / 音量，真实生效 */
function audio(){
  if(!AC){ try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    masterGain=AC.createGain(); masterGain.gain.value=masterVolume;
    masterGain.connect(AC.destination);
  }catch(e){} }
  if(AC&&AC.state==="suspended")AC.resume();
  return AC;
}
function beep(freq,dur,type,vol,slide){
  var ac=AC; if(!ac)return; if(ac.state==="suspended")ac.resume();
  var o=ac.createOscillator(),g=ac.createGain();
  o.type=type||"square"; o.frequency.value=freq;
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),ac.currentTime+dur);
  g.gain.setValueAtTime(vol||0.08,ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001,ac.currentTime+dur);
  o.connect(g); g.connect(masterGain||ac.destination); o.start(); o.stop(ac.currentTime+dur);
}
function shotSound(enemy,kind){
  var ac=AC; if(!ac)return; if(ac.state==="suspended")ac.resume();
  var sniper=kind==="sniper"&&!enemy;
  var len=Math.floor(ac.sampleRate*(sniper?0.34:0.12)), buf=ac.createBuffer(1,len,ac.sampleRate), d=buf.getChannelData(0);
  for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,sniper?1.6:2.2);
  var src=ac.createBufferSource(); src.buffer=buf;
  var f=ac.createBiquadFilter(); f.type="lowpass";
  f.frequency.value=enemy?1400:kind==="pistol"?4600:kind==="smg"?3800:sniper?1500:3200;
  var g=ac.createGain(); g.gain.value=enemy?0.10:sniper?0.30:0.22;
  src.connect(f); f.connect(g); g.connect(masterGain||ac.destination); src.start();
  beep(enemy?150:kind==="pistol"?260:kind==="smg"?230:sniper?95:190,
    sniper?0.22:0.07,"triangle",enemy?0.05:sniper?0.16:0.10,sniper?-55:-110);
}
function whooshSound(){ /* 挥刀破风 */
  var ac=AC; if(!ac)return; if(ac.state==="suspended")ac.resume();
  var len=Math.floor(ac.sampleRate*0.16), buf=ac.createBuffer(1,len,ac.sampleRate), d=buf.getChannelData(0);
  for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.sin(i/len*Math.PI);
  var src=ac.createBufferSource(); src.buffer=buf;
  var f=ac.createBiquadFilter(); f.type="bandpass"; f.Q.value=1.4;
  f.frequency.setValueAtTime(500,ac.currentTime);
  f.frequency.exponentialRampToValueAtTime(2400,ac.currentTime+0.09);
  f.frequency.exponentialRampToValueAtTime(700,ac.currentTime+0.16);
  var g=ac.createGain(); g.gain.value=0.16;
  src.connect(f); f.connect(g); g.connect(masterGain||ac.destination); src.start();
}
var renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap; /* 软阴影边缘 */
/* 阴影每帧更新：隔帧更新会让影子边缘一跳一跳，看着像材质闪烁 */
/* 软件渲染（无 GPU 的环境）自动降档兜底，真机 GPU 不受影响 */
var SOFTWARE_GL=false;
try{
  var _gl=renderer.getContext(),_dbg=_gl.getExtension("WEBGL_debug_renderer_info");
  var _rname=_dbg?String(_gl.getParameter(_dbg.UNMASKED_RENDERER_WEBGL)):"";
  SOFTWARE_GL=/swiftshader|llvmpipe|software/i.test(_rname);
}catch(e){}
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.1;
renderer.domElement.className="webgl";
$("game").appendChild(renderer.domElement);
var scene=new THREE.Scene();
scene.background=new THREE.Color(0xcfe0d8);
scene.fog=new THREE.Fog(0xdce8d2,80,235);
var camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,0.08,340);
scene.add(camera);
var sun=new THREE.DirectionalLight(0xffe3b0,2.7);
sun.position.set(45,65,28); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-72; sun.shadow.camera.right=72;
sun.shadow.camera.top=72; sun.shadow.camera.bottom=-72;
sun.shadow.camera.far=180;
sun.shadow.bias=-0.00015;
sun.shadow.normalBias=0.08; /* 约 1 个阴影纹素：防痤疮又不漏光（0.55 会让墙根影子脱离闪烁） */
sun.shadow.radius=2;
scene.add(sun);
scene.add(new THREE.HemisphereLight(0xd8f0e2,0x5d7a52,0.72));
var bounce=new THREE.DirectionalLight(0xbfe0d8,0.34); /* 背阴面补光，模拟地面/水面反射 */
bounce.position.set(-42,30,-36);
scene.add(bounce);
addEventListener("resize",function(){
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
var colliders=[];
/* ===== 高清材质系统：程序化 Canvas 纹理（原创绘制，无外部素材）=====
   石墙/石板地面/石板路/木箱/木纹/瓦片/苔藓/树叶/石雕都带颜色贴图 + 凹凸贴图，
   武器金属带磨损与粗糙度贴图，手套/服装带布料织纹，水面法线反光；
   贴图按世界尺寸平铺，大墙小墙纹理密度一致，不再是纯色塑料感。
   画面质量档位真实控制贴图分辨率（重新生成）/各向异性/阴影尺寸。 */
var MAX_ANISO=renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():4;
var bootQuality="medium",_hasSavedQuality=false;
try{var _bs=JSON.parse(localStorage.getItem("fivepact-settings-v1")||"null");
  if(_bs&&(_bs.quality==="low"||_bs.quality==="medium"||_bs.quality==="high")){bootQuality=_bs.quality;_hasSavedQuality=true;}}catch(e){}
if(SOFTWARE_GL&&!_hasSavedQuality)bootQuality="low";
var TEX_SCALE=bootQuality==="low"?0.25:bootQuality==="high"?1:0.75;
var TEX_ANISO=bootQuality==="low"?1:MAX_ANISO; /* 中/高档各向异性拉满，地面斜看不闪 */
var ALL_TEX=[],HD_TEX=[];
function mat(color,rough,metal){
  var m=new THREE.MeshStandardMaterial({color:color,roughness:rough==null?0.85:rough,metalness:metal||0});
  m.envMapIntensity=0.5; return m;
}
function stdMat(opts,tile){
  var m=new THREE.MeshStandardMaterial(opts);
  if(opts.envMapIntensity==null)m.envMapIntensity=0.5;
  if(tile)m.userData.tile=tile; /* 每张贴图覆盖的世界尺寸（米），UV 按此平铺 */
  return m;
}
function canvasTex(w,h,draw,rx,ry){
  var c=document.createElement("canvas"); c.width=w; c.height=h;
  draw(c.getContext("2d"),w,h);
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1);
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=TEX_ANISO;
  ALL_TEX.push(t); return t;
}
/* 程序化高清纹理：同一份 draw(g,S,mode) 画颜色/凹凸/粗糙度三张图；
   注册进 HD_TEX，切换画质时按目标分辨率重新生成。 */
var INIT_TEX_SCALE=TEX_SCALE; /* 直接按目标分辨率生成：低清再分片升级会让材质在出生地一张张跳变闪烁 */
function hdTexture(baseSize,draw,opts){
  opts=opts||{};
  function make(mode){
    var S=Math.max(64,Math.round(baseSize*INIT_TEX_SCALE));
    var c=document.createElement("canvas"); c.width=c.height=S;
    draw(c.getContext("2d"),S,mode);
    var t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    if(opts.rx||opts.ry)t.repeat.set(opts.rx||1,opts.ry||1);
    if(mode==="map"&&!opts.linear)t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=TEX_ANISO;
    ALL_TEX.push(t);
    HD_TEX.push({tex:t,baseSize:baseSize,draw:draw,mode:mode});
    return t;
  }
  var out={map:make("map")};
  if(opts.bump)out.bump=make("bump");
  if(opts.rough)out.rough=make("rough");
  return out;
}
var _texQueue=[],_texTimer=null;
function _processTexQueue(){
  _texTimer=null;
  var t0=performance.now();
  while(_texQueue.length&&performance.now()-t0<14){ /* 每片最多占 14ms，不卡画面 */
    var e=_texQueue.shift();
    var S=Math.max(64,Math.round(e.baseSize*TEX_SCALE));
    if(e.tex.image&&e.tex.image.width===S)continue;
    var c=document.createElement("canvas"); c.width=c.height=S;
    e.draw(c.getContext("2d"),S,e.mode);
    e.tex.image=c; e.tex.needsUpdate=true;
  }
  if(_texQueue.length)_texTimer=setTimeout(_processTexQueue,24);
}
function setTextureQuality(scale,aniso){
  if(scale===TEX_SCALE&&aniso===TEX_ANISO)return; /* 与当前一致不重刷，避免无谓的贴图跳变 */
  TEX_ANISO=aniso;
  ALL_TEX.forEach(function(t){t.anisotropy=aniso; t.needsUpdate=true;});
  TEX_SCALE=scale;
  _texQueue=HD_TEX.slice(); /* 分片重新生成到目标分辨率，切换画质不卡死 */
  if(!_texTimer)_texTimer=setTimeout(_processTexQueue,24);
}
if(TEX_SCALE>INIT_TEX_SCALE){ /* 首屏后空闲升级到高清贴图 */
  _texQueue=HD_TEX.slice();
  _texTimer=setTimeout(_processTexQueue,60);
}
/* ---- 绘画工具（种子随机：每次生成图案一致；边缘补画保证无缝平铺） ---- */
function rng32(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rgb(c,a){return "rgba("+(c[0]|0)+","+(c[1]|0)+","+(c[2]|0)+","+(a==null?1:a)+")";}
function mixC(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function varyC(c,amt,rng){var d=(rng()*2-1)*amt;return [c[0]+d,c[1]+d*0.96,c[2]+d*0.9];}
function wrapXY(g,S,x,y,m,fn){
  fn(x,y);
  var xs=x<m?[x+S]:(x>S-m?[x-S]:[]),ys=y<m?[y+S]:(y>S-m?[y-S]:[]);
  xs.forEach(function(xx){fn(xx,y);});
  ys.forEach(function(yy){fn(x,yy);});
  xs.forEach(function(xx){ys.forEach(function(yy){fn(xx,yy);});});
}
function speckle(g,S,rng,n,cols,aMin,aMax,sMin,sMax){
  var k=Math.max(S/1024,0.35);
  for(var i=0;i<n;i++){
    var x=rng()*S,y=rng()*S,s=(sMin+rng()*(sMax-sMin))*k;
    g.fillStyle=rgb(cols[(rng()*cols.length)|0],aMin+rng()*(aMax-aMin));
    (function(x,y,s){wrapXY(g,S,x,y,s+2,function(xx,yy){g.fillRect(xx,yy,s,s);});})(x,y,s);
  }
}
function blotch(g,S,rng,n,col,aMax,rMin,rMax,yBias){
  for(var i=0;i<n;i++){
    var x=rng()*S,y=(yBias!=null?Math.pow(rng(),yBias):rng())*S,r=(rMin+rng()*(rMax-rMin))*S/1024;
    (function(x,y,r){
      var a=aMax*(0.5+rng()*0.5);
      wrapXY(g,S,x,y,r,function(xx,yy){
        var gr=g.createRadialGradient(xx,yy,r*0.08,xx,yy,r);
        gr.addColorStop(0,rgb(col,a)); gr.addColorStop(1,rgb(col,0));
        g.fillStyle=gr; g.beginPath(); g.arc(xx,yy,r,0,7); g.fill();
      });
    })(x,y,r);
  }
}
function cracks(g,S,rng,n,col,aMax){
  g.lineCap="round";
  for(var i=0;i<n;i++){
    var x=rng()*S,y=rng()*S,ang=rng()*Math.PI*2,steps=6+((rng()*10)|0),pts=[[x,y]];
    for(var s=0;s<steps;s++){ang+=(rng()-0.5)*1.1;x+=Math.cos(ang)*S*0.022;y+=Math.sin(ang)*S*0.022;pts.push([x,y]);}
    g.strokeStyle=rgb(col,aMax*(0.5+rng()*0.5)); g.lineWidth=Math.max(1,S/700);
    [[0,0],[-S,0],[S,0],[0,-S],[0,S]].forEach(function(off){
      g.beginPath();
      pts.forEach(function(p,pi){if(pi===0)g.moveTo(p[0]+off[0],p[1]+off[1]);else g.lineTo(p[0]+off[0],p[1]+off[1]);});
      g.stroke();
    });
  }
}
function scratches(g,S,rng,n,cols,aMax,lMin,lMax){
  g.lineCap="round";
  for(var i=0;i<n;i++){
    var x=rng()*S,y=rng()*S,ang=rng()*Math.PI*2,len=(lMin+rng()*(lMax-lMin))*S;
    g.strokeStyle=rgb(cols[(rng()*cols.length)|0],aMax*(0.35+rng()*0.65));
    g.lineWidth=Math.max(0.7,(S/512)*(0.6+rng()*0.9));
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(ang)*len,y+Math.sin(ang)*len); g.stroke();
  }
}
function bevelRect(g,x,y,w,h,S,bump){
  var t=Math.max(1.5,S*0.004);
  g.fillStyle=bump?"rgba(255,255,255,0.5)":"rgba(255,250,230,0.26)";
  g.fillRect(x,y,w,t); g.fillRect(x,y,t,h);
  g.fillStyle=bump?"rgba(0,0,0,0.55)":"rgba(24,28,20,0.34)";
  g.fillRect(x,y+h-t,w,t); g.fillRect(x+w-t,y,t,h);
}
/* ---- 石墙：石块砌缝 + 倒角 + 苔痕水渍 + 藤痕 + 裂纹 ---- */
function stoneWallDraw(base,moss,seed){
  return function(g,S,mode){
    var rng=rng32(seed),bump=mode!=="map";
    g.fillStyle=rgb(bump?[52,52,52]:mixC(base,[56,58,48],0.55)); g.fillRect(0,0,S,S);
    var rows=6,rowH=S/rows,cols=3,colW=S/cols,gap=Math.max(2,S*0.014);
    for(var r=0;r<rows;r++){
      var off=(r%2)?colW/2:0;
      for(var ci=-1;ci<cols;ci++){
        var x=ci*colW+off,y=r*rowH;
        g.fillStyle=rgb(bump?varyC([178,178,178],16,rng):varyC(base,13,rng));
        g.fillRect(x+gap/2,y+gap/2,colW-gap,rowH-gap);
        var gr=g.createLinearGradient(x,y,x,y+rowH);
        gr.addColorStop(0,bump?"rgba(255,255,255,0.20)":"rgba(255,252,235,0.15)");
        gr.addColorStop(0.5,"rgba(0,0,0,0)");
        gr.addColorStop(1,bump?"rgba(0,0,0,0.28)":"rgba(30,34,24,0.20)");
        g.fillStyle=gr; g.fillRect(x+gap/2,y+gap/2,colW-gap,rowH-gap);
        bevelRect(g,x+gap/2,y+gap/2,colW-gap,rowH-gap,S,bump);
      }
    }
    var area=(S/1024)*(S/1024);
    if(bump){
      speckle(g,S,rng,3800*area,[[150,150,150],[208,208,208],[118,118,118]],0.22,0.55,1.5,4);
    }else{
      speckle(g,S,rng,6800*area,[mixC(base,[68,70,56],0.5),mixC(base,[255,250,230],0.45),mixC(base,moss,0.4),[94,90,72]],0.10,0.30,1.2,3.6);
      blotch(g,S,rng,16,mixC(base,[78,82,64],0.5),0.20,60,180);
      blotch(g,S,rng,22,moss,0.36,36,130,0.42);
      blotch(g,S,rng,14,[50,56,42],0.22,50,150,1.9);
      for(var v=0;v<10;v++){
        var vx=rng()*S;
        g.strokeStyle=rgb(mixC(moss,[28,48,24],0.4),0.35+rng()*0.3);
        g.lineWidth=Math.max(1.2,S*0.0035);
        g.beginPath(); g.moveTo(vx,-4);
        g.bezierCurveTo(vx+S*0.03,S*0.3,vx-S*0.035,S*0.62,vx+S*0.015,S*(0.75+rng()*0.25));
        g.stroke();
      }
      cracks(g,S,rng,7,[44,46,38],0.4);
    }
  };
}
/* ---- 石板地面：大石板 + 苔藓缝 + 泥土/青苔斑 + 碎石 ---- */
function groundDraw(g,S,mode){
  var rng=rng32(7101),bump=mode!=="map",base=[154,152,130];
  g.fillStyle=rgb(bump?[46,46,46]:[72,80,58]); g.fillRect(0,0,S,S);
  var n=2,cell=S/n,gap=Math.max(3,S*0.02);
  for(var i=0;i<n;i++)for(var j=0;j<n;j++){
    var x=i*cell,y=j*cell;
    g.fillStyle=rgb(bump?varyC([174,174,174],14,rng):varyC(base,12,rng));
    g.fillRect(x+gap/2,y+gap/2,cell-gap,cell-gap);
    var gr=g.createRadialGradient(x+cell/2,y+cell/2,cell*0.1,x+cell/2,y+cell/2,cell*0.72);
    gr.addColorStop(0,bump?"rgba(255,255,255,0.15)":"rgba(255,252,238,0.12)");
    gr.addColorStop(1,bump?"rgba(0,0,0,0.30)":"rgba(38,42,30,0.22)");
    g.fillStyle=gr; g.fillRect(x+gap/2,y+gap/2,cell-gap,cell-gap);
    bevelRect(g,x+gap/2,y+gap/2,cell-gap,cell-gap,S,bump);
  }
  var area=(S/1024)*(S/1024);
  if(bump){
    speckle(g,S,rng,4400*area,[[148,148,148],[205,205,205],[115,115,115]],0.22,0.55,1.5,4.5);
  }else{
    speckle(g,S,rng,8000*area,[[110,108,88],[196,192,164],[128,138,96],[88,84,66]],0.10,0.30,1.2,3.8);
    blotch(g,S,rng,18,[96,88,62],0.22,70,200);
    blotch(g,S,rng,22,[78,116,58],0.30,40,145);
    for(var p=0;p<260*area;p++){ /* 碎石 */
      var px=rng()*S,py=rng()*S,pr=(2+rng()*4.5)*Math.max(S/1024,0.4);
      (function(px,py,pr){
        wrapXY(g,S,px,py,pr+2,function(xx,yy){
          g.fillStyle=rgb(varyC([168,164,146],22,rng),0.85);
          g.beginPath(); g.ellipse(xx,yy,pr,pr*0.72,rng()*3,0,7); g.fill();
          g.fillStyle="rgba(255,252,240,0.35)";
          g.beginPath(); g.ellipse(xx-pr*0.25,yy-pr*0.3,pr*0.45,pr*0.3,0,0,7); g.fill();
        });
      })(px,py,pr);
    }
    g.strokeStyle="rgba(74,116,54,0.55)"; g.lineWidth=Math.max(1,S/640); /* 缝里草芽 */
    for(var t=0;t<340*area;t++){
      var tx=rng()*S,ty=rng()*S,th=(5+rng()*9)*Math.max(S/1024,0.4);
      g.beginPath(); g.moveTo(tx,ty); g.quadraticCurveTo(tx+th*0.3,ty-th*0.6,tx+th*0.55,ty-th); g.stroke();
    }
    cracks(g,S,rng,9,[58,60,48],0.42);
  }
}
/* ---- 石板路：错缝石砖 + 磨损发亮的砖面 ---- */
function pathDraw(g,S,mode){
  var rng=rng32(4202),bump=mode!=="map",base=[180,172,144];
  g.fillStyle=rgb(bump?[50,50,50]:[92,100,74]); g.fillRect(0,0,S,S);
  var rows=8,cols=2,rh=S/rows,cw=S/cols,gap=Math.max(2.5,S*0.012);
  for(var r=0;r<rows;r++){
    var off=(r%2)?cw/2:0;
    for(var ci=-1;ci<cols;ci++){
      var x=ci*cw+off,y=r*rh;
      g.fillStyle=rgb(bump?varyC([180,180,180],15,rng):varyC(base,12,rng));
      g.fillRect(x+gap/2,y+gap/2,cw-gap,rh-gap);
      var gr=g.createRadialGradient(x+cw/2,y+rh/2,rh*0.15,x+cw/2,y+rh/2,cw*0.55);
      gr.addColorStop(0,bump?"rgba(255,255,255,0.18)":"rgba(255,254,244,0.16)");
      gr.addColorStop(1,bump?"rgba(0,0,0,0.26)":"rgba(44,48,36,0.20)");
      g.fillStyle=gr; g.fillRect(x+gap/2,y+gap/2,cw-gap,rh-gap);
      bevelRect(g,x+gap/2,y+gap/2,cw-gap,rh-gap,S,bump);
    }
  }
  var area=(S/1024)*(S/1024);
  if(bump)speckle(g,S,rng,3800*area,[[150,150,150],[210,210,210],[118,118,118]],0.22,0.55,1.5,4);
  else{
    speckle(g,S,rng,6800*area,[[132,126,100],[214,206,176],[140,150,104],[104,100,80]],0.10,0.28,1.2,3.6);
    blotch(g,S,rng,24,[104,96,68],0.18,60,180);
    blotch(g,S,rng,28,[80,118,58],0.26,34,120);
    cracks(g,S,rng,6,[66,68,54],0.38);
  }
}
/* ---- 木纹：木板 + 波浪年轮 + 木结 ---- */
function paintPlanks(g,S,rng,planks,base,bump){
  var ph=S/planks;
  for(var p=0;p<planks;p++){
    var y=p*ph;
    g.fillStyle=rgb(bump?varyC([152,152,152],12,rng):varyC(base,14,rng));
    g.fillRect(0,y,S,ph);
    for(var i=0;i<44;i++){ /* 年轮纹 */
      var gy=y+rng()*ph,amp=(1.5+rng()*4)*Math.max(S/512,0.5),per=S*(0.35+rng()*0.5),ph0=rng()*7;
      g.strokeStyle=bump?("rgba("+(rng()<0.5?"90,90,90":"205,205,205")+","+(0.10+rng()*0.16)+")")
        :rgb(rng()<0.62?[118,90,56]:[226,198,150],0.14+rng()*0.22);
      g.lineWidth=Math.max(0.7,(S/512)*(0.7+rng()*1.3));
      g.beginPath();
      for(var x=0;x<=S;x+=S/24){
        var yy=gy+Math.sin(x/per*Math.PI*2+ph0)*amp;
        if(x===0)g.moveTo(x,yy); else g.lineTo(x,yy);
      }
      g.stroke();
    }
    if(rng()<0.85){ /* 木结 */
      var kx=S*(0.15+rng()*0.7),ky=y+ph*(0.3+rng()*0.4);
      for(var kr=5;kr>=1;kr--){
        g.strokeStyle=bump?"rgba(80,80,80,0.5)":rgb([104,76,44],0.32+ (5-kr)*0.1);
        g.lineWidth=Math.max(1,S/360);
        g.beginPath(); g.ellipse(kx,ky,kr*S*0.011,kr*S*0.0075,0,0,7); g.stroke();
      }
      g.fillStyle=bump?"rgba(60,60,60,0.8)":rgb([84,58,32],0.9);
      g.beginPath(); g.ellipse(kx,ky,S*0.008,S*0.0055,0,0,7); g.fill();
    }
    g.fillStyle=bump?"rgba(30,30,30,0.85)":"rgba(62,42,22,0.75)";
    g.fillRect(0,y+ph-Math.max(1.5,S*0.004),S,Math.max(1.5,S*0.004));
    g.fillStyle=bump?"rgba(230,230,230,0.4)":"rgba(255,240,210,0.22)";
    g.fillRect(0,y,S,Math.max(1,S*0.003));
  }
}
function woodDraw(g,S,mode){
  var rng=rng32(777),bump=mode!=="map";
  paintPlanks(g,S,rng,4,[188,160,120],bump);
  var area=(S/512)*(S/512);
  speckle(g,S,rng,2600*area,bump?[[120,120,120],[185,185,185]]:[[140,112,76],[220,192,148]],0.10,0.26,1.2,3);
  if(!bump)blotch(g,S,rng,16,[110,88,58],0.16,50,150);
}
/* ---- 木箱：木板 + 喷字 + 交叉撑 + 边框 + 铁钉 ---- */
function crateDraw(g,S,mode){
  var rng=rng32(2024),bump=mode!=="map";
  paintPlanks(g,S,rng,5,[198,166,118],bump);
  if(!bump){
    g.fillStyle="rgba(84,60,34,0.55)";
    g.font="900 "+Math.round(S*0.17)+"px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.textAlign="center"; g.textBaseline="middle";
    g.fillText("补 给",S/2,S*0.46);
    g.font="700 "+Math.round(S*0.055)+"px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.fillText("五 位 契 约 · 莲 花 古 城",S/2,S*0.60);
  }
  function beam(x1,y1,x2,y2,w,col){
    g.strokeStyle=col; g.lineWidth=w; g.lineCap="butt";
    g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke();
  }
  var bw=S*0.085;
  beam(S*0.06,S*0.06,S*0.94,S*0.94,bw,bump?"rgba(196,196,196,0.95)":rgb([172,134,88],0.96));
  beam(S*0.94,S*0.06,S*0.06,S*0.94,bw,bump?"rgba(182,182,182,0.95)":rgb([158,120,76],0.96));
  /* 撑木纹理线 */
  for(var i=0;i<26;i++){
    var t=rng();
    scratches(g,S,rng,1,bump?[[150,150,150]]:[[128,98,60]],0.3,0.05,0.16);
    void t;
  }
  var fw=S*0.095;
  g.fillStyle=bump?"rgba(205,205,205,0.98)":rgb([176,138,92],0.98);
  g.fillRect(0,0,S,fw); g.fillRect(0,S-fw,S,fw); g.fillRect(0,0,fw,S); g.fillRect(S-fw,0,fw,S);
  g.strokeStyle=bump?"rgba(70,70,70,0.8)":"rgba(74,52,28,0.65)";
  g.lineWidth=Math.max(1.5,S*0.005);
  g.strokeRect(fw,0,S-fw*2,S); g.strokeRect(0,fw,S,S-fw*2);
  g.strokeRect(1,1,S-2,S-2);
  /* 边框木纹 */
  for(var j=0;j<40;j++){
    var horiz=rng()<0.5,pos=rng()*S,off=rng()*fw*0.8+fw*0.1;
    g.strokeStyle=bump?"rgba(160,160,160,0.5)":rgb([132,100,62],0.35);
    g.lineWidth=Math.max(0.8,S/420);
    g.beginPath();
    if(horiz){var yy=rng()<0.5?off:S-off;g.moveTo(pos,yy);g.lineTo(pos+S*(0.1+rng()*0.25),yy+(rng()-0.5)*3);}
    else{var xx=rng()<0.5?off:S-off;g.moveTo(xx,pos);g.lineTo(xx+(rng()-0.5)*3,pos+S*(0.1+rng()*0.25));}
    g.stroke();
  }
  /* 铁钉 */
  var nailPts=[[0.05,0.05],[0.95,0.05],[0.05,0.95],[0.95,0.95],[0.5,0.05],[0.5,0.95],[0.05,0.5],[0.95,0.5],[0.5,0.5]];
  nailPts.forEach(function(np){
    var nx=np[0]*S,ny=np[1]*S,nr=S*0.013;
    g.fillStyle=bump?"rgba(70,70,70,0.95)":"rgba(52,50,48,0.95)";
    g.beginPath(); g.arc(nx,ny,nr,0,7); g.fill();
    g.fillStyle=bump?"rgba(240,240,240,0.7)":"rgba(230,232,235,0.75)";
    g.beginPath(); g.arc(nx-nr*0.3,ny-nr*0.3,nr*0.38,0,7); g.fill();
  });
  var area=(S/512)*(S/512);
  speckle(g,S,rng,2200*area,bump?[[125,125,125],[190,190,190]]:[[146,116,78],[224,196,150]],0.08,0.22,1.2,3);
  if(!bump)blotch(g,S,rng,14,[104,84,54],0.15,46,140);
}
/* ---- 屋顶瓦片：筒瓦弧面 + 行行叠压阴影（浅色底，靠材质色染色） ---- */
function roofDraw(g,S,mode){
  var rng=rng32(3307),bump=mode!=="map";
  g.fillStyle=rgb(bump?[66,66,66]:[196,202,196]); g.fillRect(0,0,S,S);
  var rows=6,cols=8,rh=S/rows,cw=S/cols;
  for(var r=0;r<rows;r++){
    var off=(r%2)?cw/2:0;
    for(var ci=-1;ci<cols;ci++){
      var x=ci*cw+off,y=r*rh,tint=(rng()-0.5)*0.16;
      var gr=g.createLinearGradient(x,0,x+cw,0);
      if(bump){
        gr.addColorStop(0,"rgba(40,40,40,1)"); gr.addColorStop(0.5,"rgba(215,215,215,1)"); gr.addColorStop(1,"rgba(40,40,40,1)");
      }else{
        gr.addColorStop(0,rgb(mixC([150,158,152],[90,96,92],0.5+tint)));
        gr.addColorStop(0.5,rgb(varyC([228,232,226],8,rng)));
        gr.addColorStop(1,rgb(mixC([150,158,152],[90,96,92],0.5-tint)));
      }
      g.fillStyle=gr; g.fillRect(x,y,cw+1,rh+1);
      var sh=g.createLinearGradient(0,y+rh*0.62,0,y+rh);
      sh.addColorStop(0,"rgba(0,0,0,0)");
      sh.addColorStop(1,bump?"rgba(0,0,0,0.55)":"rgba(26,34,30,0.42)");
      g.fillStyle=sh; g.fillRect(x,y+rh*0.62,cw+1,rh*0.38);
      g.fillStyle=bump?"rgba(255,255,255,0.5)":"rgba(255,255,250,0.30)";
      g.fillRect(x,y,cw,Math.max(1.2,S*0.004));
    }
  }
  var area=(S/512)*(S/512);
  speckle(g,S,rng,3000*area,bump?[[110,110,110],[190,190,190]]:[[150,160,150],[236,240,232],[120,140,104]],0.10,0.28,1.2,3.2);
  if(!bump)blotch(g,S,rng,20,[92,128,74],0.26,30,110,0.5);
}
/* ---- 苔藓 / 树叶 ---- */
function mossDraw(g,S,mode){
  var rng=rng32(606),bump=mode!=="map";
  g.fillStyle=rgb(bump?[104,104,104]:[58,88,44]); g.fillRect(0,0,S,S);
  blotch(g,S,rng,26,bump?[78,78,78]:[38,64,30],0.4,50,160);
  blotch(g,S,rng,26,bump?[150,150,150]:[98,134,64],0.38,40,140);
  var area=(S/512)*(S/512);
  speckle(g,S,rng,5400*area,bump?[[84,84,84],[168,168,168],[128,128,128]]
    :[[44,76,36],[76,116,52],[110,148,72],[60,98,44],[140,170,92]],0.25,0.6,1.4,3.6);
}
function leafDraw(g,S,mode){
  var rng=rng32(808),bump=mode!=="map";
  g.fillStyle=rgb(bump?[82,82,82]:[34,60,30]); g.fillRect(0,0,S,S);
  var area=(S/512)*(S/512),n=Math.round(460*area);
  var palette=bump?[[140,140,140],[165,165,165],[118,118,118],[185,185,185]]
    :[[50,94,42],[72,122,52],[94,146,64],[42,78,38],[124,166,80]];
  for(var i=0;i<n;i++){
    var x=rng()*S,y=rng()*S,rx=S*(0.026+rng()*0.03),ry=rx*0.46,ang=rng()*Math.PI;
    (function(x,y,rx,ry,ang){
      wrapXY(g,S,x,y,rx+2,function(xx,yy){
        g.fillStyle=rgb(varyC(palette[(rng()*palette.length)|0],12,rng),0.96);
        g.beginPath(); g.ellipse(xx,yy,rx,ry,ang,0,7); g.fill();
        g.strokeStyle=bump?"rgba(70,70,70,0.55)":"rgba(26,48,24,0.55)";
        g.lineWidth=Math.max(0.8,S/512);
        g.beginPath();
        g.moveTo(xx-Math.cos(ang)*rx*0.9,yy-Math.sin(ang)*rx*0.9);
        g.lineTo(xx+Math.cos(ang)*rx*0.9,yy+Math.sin(ang)*rx*0.9);
        g.stroke();
        g.fillStyle=bump?"rgba(230,230,230,0.35)":"rgba(220,245,200,0.28)";
        g.beginPath(); g.ellipse(xx-rx*0.2,yy-ry*0.35,rx*0.5,ry*0.42,ang,0,7); g.fill();
      });
    })(x,y,rx,ry,ang);
  }
  blotch(g,S,rng,18,bump?[60,60,60]:[22,40,24],0.32,60,170);
  speckle(g,S,rng,2400*area,bump?[[100,100,100],[175,175,175]]:[[58,104,46],[140,180,96]],0.15,0.4,1.2,3);
}
/* ---- 石雕石材：麻点 + 雨痕 + 凿痕 ---- */
function statueDraw(g,S,mode){
  var rng=rng32(909),bump=mode!=="map",base=[160,162,152];
  g.fillStyle=rgb(bump?[150,150,150]:base); g.fillRect(0,0,S,S);
  var area=(S/512)*(S/512);
  speckle(g,S,rng,4800*area,bump?[[112,112,112],[192,192,192],[138,138,138]]
    :[[122,124,112],[198,200,188],[140,146,128],[104,108,96]],0.12,0.34,1.2,3.4);
  for(var i=0;i<30;i++){ /* 雨水垂痕 */
    var x=rng()*S,w=S*(0.008+rng()*0.026),len=S*(0.3+rng()*0.7);
    var gr=g.createLinearGradient(0,0,0,len);
    gr.addColorStop(0,bump?"rgba(90,90,90,0.4)":"rgba(84,92,76,0.34)");
    gr.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=gr; g.fillRect(x,0,w,len);
  }
  g.lineCap="round";
  for(var c=0;c<170*area;c++){ /* 凿痕 */
    var cx=rng()*S,cy=rng()*S,cl=S*(0.012+rng()*0.03);
    g.strokeStyle=bump?(rng()<0.5?"rgba(105,105,105,0.5)":"rgba(205,205,205,0.5)")
      :(rng()<0.5?"rgba(108,112,98,0.4)":"rgba(214,216,202,0.4)");
    g.lineWidth=Math.max(0.8,S/420);
    g.beginPath(); g.moveTo(cx,cy); g.lineTo(cx+cl,cy+cl*0.55); g.stroke();
  }
  if(!bump){blotch(g,S,rng,22,[86,120,66],0.3,36,130,0.45); cracks(g,S,rng,5,[80,84,72],0.4);}
}
/* ---- 布料织纹 / 手套缝线（浅色底，靠材质色染色，特工换色不丢质感） ---- */
function fabricDraw(g,S,mode){
  var rng=rng32(90210),bump=mode!=="map";
  g.fillStyle=rgb(bump?[128,128,128]:[234,234,231]); g.fillRect(0,0,S,S);
  var step=Math.max(2,S/64);
  for(var y=0;y<S;y+=step)for(var x=0;x<S;x+=step){
    var over=(((x/step)|0)+((y/step)|0))%2===0;
    g.fillStyle=bump?(over?"rgba(255,255,255,0.34)":"rgba(0,0,0,0.34)")
      :(over?"rgba(255,255,255,0.20)":"rgba(92,92,90,0.15)");
    g.fillRect(x,y,step,step*0.62);
  }
  var area=(S/256)*(S/256);
  speckle(g,S,rng,1100*area,bump?[[104,104,104],[152,152,152]]:[[212,212,207],[246,246,243]],0.14,0.3,1,2.2);
}
function gloveDraw(g,S,mode){
  fabricDraw(g,S,mode);
  var bump=mode!=="map";
  function rr(x,y,w,h,r){
    g.beginPath();
    g.moveTo(x+r,y); g.lineTo(x+w-r,y); g.quadraticCurveTo(x+w,y,x+w,y+r);
    g.lineTo(x+w,y+h-r); g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h); g.quadraticCurveTo(x,y+h,x,y+h-r);
    g.lineTo(x,y+r); g.quadraticCurveTo(x,y,x+r,y); g.closePath();
  }
  /* 掌垫轮廓 + 双道缝线 */
  g.strokeStyle=bump?"rgba(52,52,52,0.9)":"rgba(66,68,66,0.6)";
  g.lineWidth=Math.max(1.6,S*0.009);
  rr(S*0.16,S*0.20,S*0.68,S*0.58,S*0.10); g.stroke();
  g.strokeStyle=bump?"rgba(235,235,235,0.85)":"rgba(250,250,248,0.8)";
  g.lineWidth=Math.max(1.2,S*0.006);
  g.setLineDash([S*0.035,S*0.024]);
  rr(S*0.205,S*0.245,S*0.59,S*0.49,S*0.08); g.stroke();
  g.beginPath(); g.moveTo(S*0.08,0); g.quadraticCurveTo(S*0.14,S*0.5,S*0.08,S); g.stroke();
  g.beginPath(); g.moveTo(S*0.92,0); g.quadraticCurveTo(S*0.86,S*0.5,S*0.92,S); g.stroke();
  g.setLineDash([]);
  /* 指节防滑点 */
  var rng=rng32(4711);
  for(var i=0;i<130;i++){
    var x=S*(0.2+rng()*0.6),y=S*(0.26+rng()*0.46);
    g.fillStyle=bump?"rgba(210,210,210,0.65)":"rgba(120,122,120,0.4)";
    g.beginPath(); g.arc(x,y,Math.max(1,S*0.006),0,7); g.fill();
  }
}
/* ---- 武器：聚合物磨损 / 拉丝钢（颜色+凹凸+粗糙度，划痕处更亮） ---- */
function polymerDraw(g,S,mode){
  var rng=rng32(5150),area=(S/512)*(S/512);
  if(mode==="rough"){
    g.fillStyle=rgb([150,150,150]); g.fillRect(0,0,S,S);
    blotch(g,S,rng,22,[112,112,112],0.4,50,170);
    blotch(g,S,rng,16,[186,186,186],0.36,40,140);
    scratches(g,S,rng,120,[[66,66,66],[92,92,92]],0.65,0.02,0.15);
    speckle(g,S,rng,3000*area,[[128,128,128],[172,172,172]],0.2,0.45,1.2,3);
    return;
  }
  if(mode==="bump"){
    g.fillStyle=rgb([140,140,140]); g.fillRect(0,0,S,S);
    speckle(g,S,rng,3200*area,[[116,116,116],[166,166,166]],0.2,0.5,1.2,3.2);
    scratches(g,S,rng,100,[[196,196,196],[92,92,92]],0.55,0.02,0.14);
    return;
  }
  g.fillStyle=rgb([207,210,212]); g.fillRect(0,0,S,S);
  speckle(g,S,rng,5600*area,[[178,182,186],[232,234,236],[196,200,204]],0.12,0.3,1.1,2.8);
  blotch(g,S,rng,20,[228,230,232],0.3,50,170);
  blotch(g,S,rng,18,[172,176,180],0.28,44,150);
  scratches(g,S,rng,130,[[248,250,252],[138,142,148]],0.55,0.015,0.15);
  scratches(g,S,rng,26,[[252,252,254]],0.8,0.03,0.09); /* 磨亮的边角划痕 */
}
function steelDraw(g,S,mode){
  var rng=rng32(6160),area=(S/512)*(S/512);
  var base=mode==="rough"?[122,122,122]:mode==="bump"?[140,140,140]:[203,208,214];
  g.fillStyle=rgb(base); g.fillRect(0,0,S,S);
  for(var i=0;i<760*area;i++){ /* 拉丝纹 */
    var y=rng()*S,x=rng()*S*0.5,len=S*(0.25+rng()*0.75);
    var v=mode==="map"?(168+rng()*80):mode==="rough"?(74+rng()*110):(104+rng()*80);
    g.strokeStyle="rgba("+(v|0)+","+(v|0)+","+(v+4|0)+","+(0.10+rng()*0.2)+")";
    g.lineWidth=Math.max(0.6,S/640);
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+len,y+(rng()-0.5)*2); g.stroke();
  }
  if(mode==="map"){
    scratches(g,S,rng,60,[[246,250,254],[150,158,168]],0.5,0.02,0.13);
    blotch(g,S,rng,14,[226,232,238],0.26,46,150);
    speckle(g,S,rng,2600*area,[[176,184,192],[232,238,244]],0.1,0.26,1.1,2.6);
  }else if(mode==="rough"){
    scratches(g,S,rng,70,[[52,52,52],[84,84,84]],0.7,0.02,0.14);
    blotch(g,S,rng,14,[92,92,92],0.4,46,150);
  }else{
    scratches(g,S,rng,60,[[200,200,200],[96,96,96]],0.5,0.02,0.13);
  }
}
/* ---- 皮肤毛孔 / 发丝（凹凸） ---- */
function skinDraw(g,S,mode){
  var rng=rng32(3131);
  g.fillStyle=rgb([128,128,128]); g.fillRect(0,0,S,S);
  var area=(S/256)*(S/256);
  speckle(g,S,rng,4200*area,[[116,116,116],[142,142,142],[108,108,108]],0.16,0.36,1,2.4);
}
function hairDraw(g,S,mode){
  var rng=rng32(4141);
  g.fillStyle=rgb([126,126,126]); g.fillRect(0,0,S,S);
  for(var i=0;i<130;i++){
    var x=rng()*S,drift=(rng()-0.5)*S*0.08;
    g.strokeStyle=rng()<0.5?"rgba(88,88,88,0.55)":"rgba(178,178,178,0.55)";
    g.lineWidth=Math.max(0.8,S*0.005);
    g.beginPath(); g.moveTo(x,-4);
    g.bezierCurveTo(x+drift,S*0.33,x-drift,S*0.66,x+drift*0.5,S+4);
    g.stroke();
  }
}
/* ---- 水面法线：可平铺波纹，动画滚动 + 环境反射 = 莲花池反光 ---- */
function waterNormalDraw(g,S,mode){
  var img=g.createImageData(S,S),d=img.data;
  var hg=new Float32Array(S*S);
  for(var y=0;y<S;y++)for(var x=0;x<S;x++){
    var u=x/S*Math.PI*2,v=y/S*Math.PI*2;
    hg[y*S+x]=Math.sin(u*3+v*2)+Math.sin(u*5-v*3+1.7)*0.8
      +Math.sin(u*9+v*7+4.1)*0.5+Math.sin(u*14-v*11+2.3)*0.3
      +Math.sin(u*22+v*17)*0.16;
  }
  var str=1.35;
  for(var yy=0;yy<S;yy++)for(var xx=0;xx<S;xx++){
    var dx=hg[yy*S+((xx+1)%S)]-hg[yy*S+((xx-1+S)%S)];
    var dy=hg[((yy+1)%S)*S+xx]-hg[((yy-1+S)%S)*S+xx];
    var inv=1/Math.sqrt(dx*dx*str*str+dy*dy*str*str+1);
    var i=(yy*S+xx)*4;
    d[i]=(-dx*str*inv*0.5+0.5)*255;
    d[i+1]=(dy*str*inv*0.5+0.5)*255;
    d[i+2]=(inv*0.5+0.5)*255;
    d[i+3]=255;
  }
  g.putImageData(img,0,0);
}
/* ===== 材质装配 ===== */
var wallTexA=hdTexture(1024,stoneWallDraw([180,170,142],[86,122,66],101),{bump:true});
var wallTexB=hdTexture(1024,stoneWallDraw([166,158,130],[76,112,58],202),{bump:true});
var wallTexC=hdTexture(1024,stoneWallDraw([194,184,154],[96,130,72],303),{bump:true});
var stuccoMat=stdMat({map:wallTexA.map,bumpMap:wallTexA.bump,bumpScale:0.45,roughness:0.95},4);
var stuccoMat2=stdMat({map:wallTexB.map,bumpMap:wallTexB.bump,bumpScale:0.45,roughness:0.95},4);
var stuccoMat3=stdMat({map:wallTexC.map,bumpMap:wallTexC.bump,bumpScale:0.45,roughness:0.95},4);
var crateTex=hdTexture(512,crateDraw,{bump:true});
var crateMat=stdMat({map:crateTex.map,bumpMap:crateTex.bump,bumpScale:0.35,roughness:0.88});
var crateMat2=stdMat({map:crateTex.map,bumpMap:crateTex.bump,bumpScale:0.35,color:0xa9b28d,roughness:0.88});
var TEX_BY_COLOR={};
function uvScale(geo,su,sv){
  var uv=geo.attributes.uv; if(!uv)return geo;
  for(var i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv);
  return geo;
}
function boxUV(geo,w,h,d,tile){ /* BoxGeometry 六个面按真实尺寸缩放 UV，纹理密度处处一致 */
  var uv=geo.attributes.uv; if(!uv)return geo;
  var faces=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(var f=0;f<6;f++)for(var i=0;i<4;i++){
    var idx=f*4+i;
    uv.setXY(idx,uv.getX(idx)*faces[f][0]/tile,uv.getY(idx)*faces[f][1]/tile);
  }
  return geo;
}
function box(x,y,z,w,h,d,color,opts){
  opts=opts||{};
  var material=opts.mat||TEX_BY_COLOR[color]||mat(color,opts.rough,opts.metal);
  var geo=new THREE.BoxGeometry(w,h,d);
  if(material.userData&&material.userData.tile)boxUV(geo,w,h,d,material.userData.tile);
  var m=new THREE.Mesh(geo,material);
  m.position.set(x,y,z);
  m.castShadow=opts.shadow!==false; m.receiveShadow=true;
  scene.add(m);
  if(opts.collide!==false) colliders.push({x:x,z:z,hw:w/2,hd:d/2,h:y+h/2,base:y-h/2});
  return m;
}
var groundTex=hdTexture(1024,groundDraw,{bump:true,rx:22,ry:19});
var ground=new THREE.Mesh(new THREE.PlaneGeometry(116,100),
  stdMat({map:groundTex.map,bumpMap:groundTex.bump,bumpScale:0.45,roughness:0.96}));
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
var outerTex=hdTexture(512,mossDraw,{bump:true,rx:110,ry:110});
var outer=new THREE.Mesh(new THREE.PlaneGeometry(760,760),
  stdMat({map:outerTex.map,bumpMap:outerTex.bump,bumpScale:0.35,color:0xa8bc92,roughness:1}));
outer.rotation.x=-Math.PI/2; outer.position.y=-0.06; scene.add(outer);
/* ===== 原创莲花古城地图（112×96，比旧图大一圈）=====
   布局为本作原创：南边攻方家、北边守方家，A（西）/ B（中）/ C（东）三个包点，
   三条石门通道 + 两侧连接门 + 北侧回防走廊。东南亚古城风：石质建筑、莲花池、
   荷叶、藤蔓、石门、佛塔/石雕、木桥、水渠。 */
var MAP_X=56,MAP_Z=48;
var SITES={
  A:{x:-40,z:-20,color:0xff4655},
  B:{x:0,  z:-24,color:0xffd166},
  C:{x:40, z:-20,color:0x2fd6c8}
};
var SITE_KEYS=["A","B","C"];
var ATK_HOME={x:0,z:42};   /* 攻方家：地图南边 */
var DEF_HOME={x:0,z:-43};  /* 守方家：地图北边 */
var stoneMat=stuccoMat,stoneMat2=stuccoMat2,stoneMat3=stuccoMat3;
var roofTex=hdTexture(512,roofDraw,{bump:true});
var roofTeal=stdMat({map:roofTex.map,bumpMap:roofTex.bump,bumpScale:0.45,color:0x2e7a6a,roughness:0.62},3);
var roofTerra=stdMat({map:roofTex.map,bumpMap:roofTex.bump,bumpScale:0.45,color:0xa8663c,roughness:0.8},3);
var woodTex=hdTexture(512,woodDraw,{bump:true});
function woodMat(tint,rough){
  return stdMat({map:woodTex.map,bumpMap:woodTex.bump,bumpScale:0.3,color:tint,roughness:rough==null?0.88:rough});
}
var darkWood=woodMat(0x7a5a38,0.9);
var mossTex=hdTexture(512,mossDraw,{bump:true});
var mossMat=stdMat({map:mossTex.map,bumpMap:mossTex.bump,bumpScale:0.35,roughness:0.98},2);
var leafTex=hdTexture(512,leafDraw,{bump:true,rx:3,ry:2});
var leafMat=stdMat({map:leafTex.map,bumpMap:leafTex.bump,bumpScale:0.3,roughness:0.95});
var leafMat2=stdMat({map:leafTex.map,bumpMap:leafTex.bump,bumpScale:0.3,color:0xc4d8a8,roughness:0.95});
var hillMatA=stdMat({map:mossTex.map,bumpMap:mossTex.bump,bumpScale:0.4,color:0x8aa874,roughness:1},26);
var hillMatB=stdMat({map:mossTex.map,bumpMap:mossTex.bump,bumpScale:0.4,color:0x74945e,roughness:1},26);
var statueTex=hdTexture(512,statueDraw,{bump:true});
var statueMat=stdMat({map:statueTex.map,bumpMap:statueTex.bump,bumpScale:0.4,roughness:0.94},2.4);
var goldMat=stdMat({color:0xc9a24b,roughness:0.3,metalness:0.95,envMapIntensity:1.25});
var waterNormalTex=hdTexture(256,waterNormalDraw,{linear:true}).map;
var waterMat=stdMat({color:0x1e6e6c,roughness:0.07,metalness:0,transparent:true,opacity:0.9,
  normalMap:waterNormalTex,normalScale:new THREE.Vector2(0.55,0.55),envMapIntensity:1.55},6);
var pathTex=hdTexture(1024,pathDraw,{bump:true});
var pathMat=stdMat({map:pathTex.map,bumpMap:pathTex.bump,bumpScale:0.4,roughness:0.94,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1},4.5);
/* 布料 / 手套 / 皮肤 / 发丝 */
var fabricTex=hdTexture(256,fabricDraw,{bump:true,rx:3,ry:3});
var gloveTex=hdTexture(256,gloveDraw,{bump:true,rx:2,ry:2});
var skinBumpTex=hdTexture(256,skinDraw,{linear:true,rx:2,ry:2}).map;
var hairBumpTex=hdTexture(256,hairDraw,{linear:true,rx:4,ry:1}).map;
function fabricMat(color,rough){
  return stdMat({color:color,map:fabricTex.map,bumpMap:fabricTex.bump,bumpScale:0.4,
    roughness:rough==null?0.92:rough});
}
function makeGloveMats(){
  return {
    glove:stdMat({color:0x2f6f68,map:gloveTex.map,bumpMap:gloveTex.bump,bumpScale:0.55,roughness:0.85}),
    glovePad:stdMat({color:0x1c3838,map:gloveTex.map,bumpMap:gloveTex.bump,bumpScale:0.55,roughness:0.9}),
    sleeve:fabricMat(0x27514e,0.95)
  };
}
/* 武器材质：聚合物磨损 + 拉丝钢，划痕处粗糙度低、反光更亮 */
var polymerTex=hdTexture(512,polymerDraw,{bump:true,rough:true,rx:2,ry:2});
var steelTex=hdTexture(512,steelDraw,{bump:true,rough:true,rx:2,ry:2});
function weaponMats(){
  return {
    polymer:stdMat({color:0x363b41,map:polymerTex.map,bumpMap:polymerTex.bump,bumpScale:0.3,
      roughnessMap:polymerTex.rough,roughness:1,metalness:0.35,envMapIntensity:0.95}),
    polymerLight:stdMat({color:0x4d545c,map:polymerTex.map,bumpMap:polymerTex.bump,bumpScale:0.3,
      roughnessMap:polymerTex.rough,roughness:1,metalness:0.35,envMapIntensity:0.95}),
    polymerTan:stdMat({color:0xa07e54,map:polymerTex.map,bumpMap:polymerTex.bump,bumpScale:0.3,
      roughnessMap:polymerTex.rough,roughness:1,metalness:0.15,envMapIntensity:0.85}),
    steel:stdMat({color:0x99a2ab,map:steelTex.map,bumpMap:steelTex.bump,bumpScale:0.22,
      roughnessMap:steelTex.rough,roughness:0.85,metalness:0.92,envMapIntensity:1.3}),
    blade:stdMat({color:0xc3ced6,map:steelTex.map,bumpMap:steelTex.bump,bumpScale:0.18,
      roughnessMap:steelTex.rough,roughness:0.5,metalness:0.96,envMapIntensity:1.5}),
    edge:stdMat({color:0xeaf4f8,roughness:0.14,metalness:0.96,envMapIntensity:1.6})
  };
}
/* ===== 天空穹顶 + 环境反射（金属/水面/刀刃有真实反光来源） ===== */
var skyTex=canvasTex(1024,512,function(g,w,h){
  var gr=g.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,"#5f9cc8");
  gr.addColorStop(0.38,"#9cc8de");
  gr.addColorStop(0.60,"#d8ead2");
  gr.addColorStop(0.70,"#f4e9c4");
  gr.addColorStop(0.76,"#9db584");
  gr.addColorStop(1,"#5d7a52");
  g.fillStyle=gr; g.fillRect(0,0,w,h);
  var rng=rng32(1212);
  for(var i=0;i<46;i++){ /* 柔云 */
    var cx=rng()*w,cy=h*(0.06+rng()*0.4),cr=40+rng()*130;
    var cg=g.createRadialGradient(cx,cy,cr*0.1,cx,cy,cr);
    cg.addColorStop(0,"rgba(255,255,255,"+(0.10+rng()*0.16)+")");
    cg.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=cg;
    g.save(); g.translate(cx,cy); g.scale(1,0.36); g.translate(-cx,-cy);
    g.beginPath(); g.arc(cx,cy,cr,0,7); g.fill(); g.restore();
  }
  /* 太阳光晕（与方向光位置对齐） */
  [-w,0,w].forEach(function(off){
    var sg=g.createRadialGradient(421+off,113,4,421+off,113,190);
    sg.addColorStop(0,"rgba(255,248,220,0.95)");
    sg.addColorStop(0.18,"rgba(255,236,180,0.55)");
    sg.addColorStop(1,"rgba(255,236,180,0)");
    g.fillStyle=sg; g.beginPath(); g.arc(421+off,113,190,0,7); g.fill();
  });
});
var skyDome=new THREE.Mesh(new THREE.SphereGeometry(320,28,16),
  new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false}));
scene.add(skyDome);
(function buildEnvironment(){
  if(SOFTWARE_GL)return; /* 软件渲染跳过环境反射，保证能流畅打开 */
  try{
    var pmrem=new THREE.PMREMGenerator(renderer);
    var envScene=new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,14),
      new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide})));
    var sunBall=new THREE.Mesh(new THREE.SphereGeometry(4.5,12,10),
      new THREE.MeshBasicMaterial({color:0xfff2cf}));
    sunBall.position.set(45,65,28).normalize().multiplyScalar(42);
    envScene.add(sunBall);
    var gnd=new THREE.Mesh(new THREE.CircleGeometry(48,24),
      new THREE.MeshBasicMaterial({color:0x5d7a4a}));
    gnd.rotation.x=-Math.PI/2; gnd.position.y=-6;
    envScene.add(gnd);
    scene.environment=pmrem.fromScene(envScene,0.04).texture;
    if("environmentIntensity" in scene)scene.environmentIntensity=0.55;
    pmrem.dispose();
  }catch(e){}
})();
function cyl(x,y,z,rTop,rBot,h,material,seg,collide){
  var geo=new THREE.CylinderGeometry(rTop,rBot,h,seg||14);
  if(material.userData&&material.userData.tile)
    uvScale(geo,Math.PI*(rTop+rBot)/material.userData.tile,h/material.userData.tile);
  var m=new THREE.Mesh(geo,material);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; scene.add(m);
  if(collide)colliders.push({x:x,z:z,hw:rBot*0.82,hd:rBot*0.82,h:y+h/2});
  return m;
}
function cone(x,y,z,r,h,material,seg){
  var geo=new THREE.ConeGeometry(r,h,seg||14);
  if(material.userData&&material.userData.tile)
    uvScale(geo,Math.PI*2*r/material.userData.tile,Math.hypot(r,h)/material.userData.tile);
  var m=new THREE.Mesh(geo,material);
  m.position.set(x,y,z); m.castShadow=true; scene.add(m); return m;
}
function flat(x,z,w,d,material,y){
  var geo=new THREE.PlaneGeometry(w,d);
  if(material.userData&&material.userData.tile)uvScale(geo,w/material.userData.tile,d/material.userData.tile);
  var m=new THREE.Mesh(geo,material);
  m.rotation.x=-Math.PI/2; m.position.set(x,y==null?0.03:y,z);
  m.receiveShadow=true; scene.add(m); return m;
}
/* 石墙段：墙体 + 青瓦压顶 + 墙根苔痕 */
function stoneWall(x,z,w,d,h,material){
  box(x,h/2,z,w,h,d,0,{mat:material||stoneMat});
  var cap=box(x,h+0.16,z,w+(w>d?0.3:0),0.32,d+(d>=w?0.3:0),0,{mat:roofTeal,collide:false});
  cap.castShadow=true;
  return cap;
}
/* 藤蔓贴图：透明底 + 垂落的绿藤与叶 */
var vineTex=canvasTex(256,512,function(g){
  g.clearRect(0,0,256,512);
  var rng=rng32(2468);
  for(var s=0;s<11;s++){
    var x=14+s*22+rng()*10,len=380+rng()*130;
    g.strokeStyle="rgba(46,84,38,0.95)"; g.lineWidth=4.5;
    g.beginPath(); g.moveTo(x,0);
    g.bezierCurveTo(x+18,140,x-22,300,x+10,len); g.stroke();
    g.strokeStyle="rgba(96,140,72,0.7)"; g.lineWidth=1.8;
    g.beginPath(); g.moveTo(x-1.5,0);
    g.bezierCurveTo(x+16,140,x-24,300,x+8,len); g.stroke();
    for(var l=0;l<22;l++){
      var ly=20+l*(len/22)+rng()*12,lx=x+Math.sin(ly/72+s)*16+(rng()-0.5)*14;
      var lr=13+rng()*10,ang=rng()*Math.PI;
      g.fillStyle=l%3===0?"rgba(104,160,76,0.97)":l%3===1?"rgba(74,128,56,0.97)":"rgba(56,106,46,0.97)";
      g.beginPath(); g.ellipse(lx,ly,lr,lr*0.52,ang,0,7); g.fill();
      g.strokeStyle="rgba(34,64,30,0.65)"; g.lineWidth=1.4;
      g.beginPath();
      g.moveTo(lx-Math.cos(ang)*lr*0.9,ly-Math.sin(ang)*lr*0.9);
      g.lineTo(lx+Math.cos(ang)*lr*0.9,ly+Math.sin(ang)*lr*0.9);
      g.stroke();
      g.fillStyle="rgba(225,248,205,0.30)";
      g.beginPath(); g.ellipse(lx-lr*0.22,ly-lr*0.2,lr*0.48,lr*0.24,ang,0,7); g.fill();
    }
  }
});
var vineMat=stdMat({map:vineTex,transparent:true,alphaTest:0.3,side:THREE.DoubleSide,roughness:0.92});
var vineTransforms=[];
function vine(x,y,z,ry,w,h){
  vineTransforms.push({x:x,y:y,z:z,ry:ry||0,w:w||3.2,h:h||4.2});
}
/* 石门通道：双石柱 + 横梁 + 双层青瓦顶，门洞宽约 7.6 米 */
function stoneGate(x,z,ry){
  var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; scene.add(g);
  [-4.6,4.6].forEach(function(off){
    var pillar=new THREE.Mesh(boxUV(new THREE.BoxGeometry(1.7,6.2,2.1),1.7,6.2,2.1,4),stoneMat3);
    pillar.position.set(off,3.1,0); pillar.castShadow=true; pillar.receiveShadow=true; g.add(pillar);
    var base=new THREE.Mesh(boxUV(new THREE.BoxGeometry(2.1,1.0,2.5),2.1,1.0,2.5,2.4),statueMat);
    base.position.set(off,0.5,0); base.castShadow=true; g.add(base);
    var capP=new THREE.Mesh(boxUV(new THREE.BoxGeometry(2.0,0.4,2.4),2.0,0.4,2.4,3),roofTerra);
    capP.position.set(off,6.35,0); g.add(capP);
    var orb=new THREE.Mesh(new THREE.SphereGeometry(0.34,12,10),goldMat);
    orb.position.set(off,6.85,0); g.add(orb);
    var cos=Math.cos(ry||0),sin=Math.sin(ry||0);
    colliders.push({x:x+off*cos,z:z-off*sin,hw:0.95,hd:1.15,h:6.2});
  });
  var lintel=new THREE.Mesh(new THREE.BoxGeometry(11.4,0.9,1.7),darkWood);
  lintel.position.y=5.6; lintel.castShadow=true; g.add(lintel);
  var roof1=new THREE.Mesh(uvScale(new THREE.ConeGeometry(7.6,1.7,4),13,1.4),roofTeal);
  roof1.position.y=6.9; roof1.rotation.y=Math.PI/4; roof1.scale.set(1,1,0.42); roof1.castShadow=true; g.add(roof1);
  var roof2=new THREE.Mesh(uvScale(new THREE.ConeGeometry(4.6,1.3,4),8,1.1),roofTeal);
  roof2.position.y=8.15; roof2.rotation.y=Math.PI/4; roof2.scale.set(1,1,0.42); roof2.castShadow=true; g.add(roof2);
  var finial=new THREE.Mesh(new THREE.ConeGeometry(0.32,1.1,10),goldMat);
  finial.position.y=9.2; g.add(finial);
  return g;
}
/* 佛塔 / 宝塔：石基 + 层层收分的塔身 + 青瓦檐 + 金顶 */
function pagoda(x,z,scale,collide){
  var g=new THREE.Group(); g.position.set(x,0,z); g.scale.set(scale,scale,scale); scene.add(g);
  var base=new THREE.Mesh(boxUV(new THREE.BoxGeometry(5.4,1.1,5.4),5.4,1.1,5.4,2.4),statueMat);
  base.position.y=0.55; base.castShadow=true; base.receiveShadow=true; g.add(base);
  var tiers=[[4.4,2.6],[3.5,2.2],[2.7,1.9],[1.9,1.6]];
  var y=1.1;
  tiers.forEach(function(t,i){
    var body=new THREE.Mesh(uvScale(new THREE.CylinderGeometry(t[0]*0.42,t[0]*0.5,t[1],8),t[0]*0.72,t[1]/4),i%2?stoneMat2:stoneMat3);
    body.position.y=y+t[1]/2; body.castShadow=true; g.add(body);
    var eave=new THREE.Mesh(uvScale(new THREE.ConeGeometry(t[0]*0.78,0.85,8),t[0]*1.6,0.8),roofTeal);
    eave.position.y=y+t[1]+0.4; eave.castShadow=true; g.add(eave);
    y+=t[1]+0.55;
  });
  var spire=new THREE.Mesh(new THREE.ConeGeometry(0.55,2.0,10),goldMat);
  spire.position.y=y+0.9; g.add(spire);
  if(collide)colliders.push({x:x,z:z,hw:2.3*scale,hd:2.3*scale,h:9*scale});
  return g;
}
/* 石雕守卫：石座 + 躯干 + 头 + 双臂（抽象古城石像） */
function statue(x,z,ry,scale){
  var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0;
  var s=scale||1; g.scale.set(s,s,s); scene.add(g);
  var pedestal=new THREE.Mesh(boxUV(new THREE.BoxGeometry(1.5,0.7,1.5),1.5,0.7,1.5,2.4),statueMat);
  pedestal.position.y=0.35; pedestal.castShadow=true; pedestal.receiveShadow=true; g.add(pedestal);
  var legs=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.55,0.9,10),statueMat);
  legs.position.y=1.15; legs.castShadow=true; g.add(legs);
  var torso=new THREE.Mesh(uvScale(new THREE.CapsuleGeometry(0.42,0.65,4,12),1.6,1.4),statueMat);
  torso.position.y=2.05; torso.castShadow=true; g.add(torso);
  var sash=new THREE.Mesh(new THREE.TorusGeometry(0.44,0.09,8,18),mossMat);
  sash.rotation.x=Math.PI/2.4; sash.position.y=2.1; g.add(sash);
  [-0.58,0.58].forEach(function(ax){
    var arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.14,0.7,3,8),statueMat);
    arm.position.set(ax,1.95,-0.18); arm.rotation.x=-0.7; arm.castShadow=true; g.add(arm);
  });
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.34,14,12),statueMat);
  head.position.y=2.95; head.castShadow=true; g.add(head);
  var crown=new THREE.Mesh(new THREE.ConeGeometry(0.3,0.75,10),statueMat);
  crown.position.y=3.5; g.add(crown);
  colliders.push({x:x,z:z,hw:0.75*s,hd:0.75*s,h:3.6*s});
  return g;
}
/* 石灯笼 */
var lanternPts=[];
function lantern(x,z){ lanternPts.push([x,z]); }
/* 热带大树：弯曲树干 + 多层树冠 + 垂藤 */
function jungleTree(x,z,scale){
  var s=scale||1;
  var trunk=cyl(x,2.2*s,z,0.3*s,0.5*s,4.4*s,woodMat(0x6b5138,0.95),9,true);
  trunk.rotation.z=0.06;
  [[0,5.6,0,2.6],[-1.7,4.9,0.6,1.9],[1.8,5.1,-0.5,2.0],[0.4,6.6,-1.2,1.7]].forEach(function(c,i){
    var blob=new THREE.Mesh(new THREE.SphereGeometry(c[3]*s,12,10),i%2?leafMat:leafMat2);
    blob.position.set(x+c[0]*s,c[1]*s,z+c[2]*s);
    blob.scale.y=0.72; blob.castShadow=true; scene.add(blob);
  });
  vine(x+1.4*s,3.4*s,z+0.8*s,0.6,1.6,3.4);
  vine(x-1.5*s,3.2*s,z-0.6*s,-0.8,1.4,3.0);
}
/* 莲花池：水面 + 荷叶 + 粉色莲花 + 石岸 */
var padTransforms=[],flowerTransforms=[];
var padGeo=new THREE.CircleGeometry(0.55,10);
var padTex=canvasTex(256,256,function(g){
  var rng=rng32(1357);
  var gr=g.createRadialGradient(128,128,8,128,128,128);
  gr.addColorStop(0,"#6fae56"); gr.addColorStop(0.65,"#47803c"); gr.addColorStop(1,"#2f5e2c");
  g.fillStyle=gr; g.fillRect(0,0,256,256);
  for(var i=0;i<26;i++){ /* 放射叶脉 */
    var a=i/26*Math.PI*2;
    g.strokeStyle=i%2?"rgba(30,66,28,0.55)":"rgba(168,216,140,0.4)";
    g.lineWidth=i%2?2.2:1.4;
    g.beginPath(); g.moveTo(128,128);
    g.quadraticCurveTo(128+Math.cos(a+0.14)*70,128+Math.sin(a+0.14)*70,128+Math.cos(a)*126,128+Math.sin(a)*126);
    g.stroke();
  }
  for(var r=34;r<128;r+=30){
    g.strokeStyle="rgba(34,72,32,0.28)"; g.lineWidth=2;
    g.beginPath(); g.arc(128,128,r,0,7); g.stroke();
  }
  speckle(g,256,rng,900,[[52,104,44],[128,178,96],[36,78,34]],0.14,0.34,1.2,3);
  g.fillStyle="#8fc46e"; g.beginPath(); g.arc(128,128,9,0,7); g.fill();
});
var padMat=stdMat({map:padTex,roughness:0.55,side:THREE.DoubleSide,envMapIntensity:0.8});
var lotusMat=stdMat({color:0xf2a7c3,roughness:0.42,emissive:0x8a3a55,emissiveIntensity:0.25,envMapIntensity:0.8});
function lotusPond(x,z,rx,rz,n){
  var water=new THREE.Mesh(uvScale(new THREE.CircleGeometry(1,36),rx*2/6,rz*2/6),waterMat);
  water.rotation.x=-Math.PI/2; water.scale.set(rx,rz,1);
  water.position.set(x,0.06,z); water.receiveShadow=true; scene.add(water);
  var rim=new THREE.Mesh(new THREE.RingGeometry(0.96,1.06,36),statueMat);
  rim.rotation.x=-Math.PI/2; rim.scale.set(rx,rz,1);
  rim.position.set(x,0.075,z); rim.receiveShadow=true; scene.add(rim);
  for(var i=0;i<(n||26);i++){
    var a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*0.86;
    var px=x+Math.cos(a)*rx*r,pz=z+Math.sin(a)*rz*r;
    if(Math.random()<0.28)flowerTransforms.push([px,pz,0.8+Math.random()*0.5]);
    else padTransforms.push([px,pz,0.7+Math.random()*0.9,Math.random()*7]);
  }
}
/* 水渠 + 木桥（桥面略高于水面，可通行） */
function canal(x,z,w,d){
  flat(x,z,w,d,waterMat,0.06); /* 水面高于石板路，不与路面抢深度 */
  var alongZ=d>w;
  [-1,1].forEach(function(s){
    if(alongZ)box(x+s*(w/2+0.25),0.22,z,0.5,0.44,d,0,{mat:statueMat,collide:false});
    else box(x,0.22,z+s*(d/2+0.25),w,0.44,0.5,0,{mat:statueMat,collide:false});
  });
}
function woodBridge(x,z,alongZ){
  var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=alongZ?0:Math.PI/2; scene.add(g);
  for(var i=0;i<7;i++){
    var plank=new THREE.Mesh(new THREE.BoxGeometry(6.4,0.16,0.72),i%2?darkWood:woodMat(0x8a683f,0.9));
    plank.position.set(0,0.3+Math.sin(i/6*Math.PI)*0.34,-2.4+i*0.8);
    plank.castShadow=true; plank.receiveShadow=true; g.add(plank);
  }
  [-3.05,3.05].forEach(function(rx){
    var rail=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.14,5.6),darkWood);
    rail.position.set(rx,1.15,0); rail.castShadow=true; g.add(rail);
    [-2.4,0,2.4].forEach(function(rz){
      var post=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,1.05,8),darkWood);
      post.position.set(rx,0.72,rz); g.add(post);
    });
  });
}
/* 木箱 / 石块掩体 */
function coverBox(x,z,w,h,d,material){
  box(x,h/2,z,w,h,d,0,{mat:material||crateMat});
}
function stoneBlock(x,z,w,h,d){
  box(x,h/2,z,w,h,d,0,{mat:stoneMat2});
  box(x,h+0.09,z,w+0.24,0.18,d+0.24,0,{mat:mossMat,collide:false});
}
/* ===== 地面路径：三条主道 + 南北横道（浅色石板） ===== */
/* 石板路分层抬高：三层同高重叠会共面抢深度，出生广场/路口一闪一闪 */
[-38,0,38].forEach(function(x){ flat(x,-2,9,88,pathMat,0.02); });
flat(0,27,104,8,pathMat,0.032);
flat(0,-32,104,7,pathMat,0.032);
flat(0,42,30,11,pathMat,0.044);
flat(0,-43,26,9,pathMat,0.044);
/* ===== 外围城墙 + 角楼 ===== */
stoneWall(0,-MAP_Z,MAP_X*2+2,2,6.5,stoneMat);
stoneWall(0,MAP_Z,MAP_X*2+2,2,6.5,stoneMat);
stoneWall(-MAP_X,0,2,MAP_Z*2+2,6.5,stoneMat);
stoneWall(MAP_X,0,2,MAP_Z*2+2,6.5,stoneMat);
[[-MAP_X,-MAP_Z],[MAP_X,-MAP_Z],[-MAP_X,MAP_Z],[MAP_X,MAP_Z]].forEach(function(c){
  cyl(c[0],4.6,c[1],3.1,3.7,9.2,stoneMat3,10,true);
  cone(c[0],10.9,c[1],4.3,3.6,roofTeal,10);
  cone(c[0],13.4,c[1],0.4,1.4,goldMat,8);
});
/* ===== 两道石门墙（z=20 与 z=-4）：A / B / C 三条通道 ===== */
[20,-4].forEach(function(z,zi){
  [[-49,14],[-19,30],[19,30],[49,14]].forEach(function(seg,si){
    stoneWall(seg[0],z,seg[1],1.8,5,(si+zi)%2?stoneMat2:stoneMat);
    for(var v=0;v<Math.floor(seg[1]/6);v++){
      var vx=seg[0]-seg[1]/2+3+v*6+((si*7+zi*3+v)%3);
      vine(vx,2.9,z+0.98,0,3.4,4.4);
      if(v%2===0)vine(vx+2,2.7,z-0.98,Math.PI,3,4);
    }
  });
  [-38,0,38].forEach(function(gx){ stoneGate(gx,z,0); });
});
/* ===== 纵向隔墙 x=±19：分隔三条路线，留连接门 ===== */
[-19,19].forEach(function(x,xi){
  [[15.5,9],[0.5,9],[-8.5,9],[-24.5,11]].forEach(function(seg,si){
    stoneWall(x,seg[0],1.8,seg[1],4.6,(si+xi)%2?stoneMat:stoneMat2);
    vine(x+(xi?-0.98:0.98),2.6,seg[0],xi?-Math.PI/2:Math.PI/2,3.2,4);
    vine(x+(xi?0.98:-0.98),2.5,seg[0]+2,xi?Math.PI/2:-Math.PI/2,2.8,3.8);
  });
  /* 连接门小石门：南连接（z=8）与北连接（z=-16） */
  stoneGate(x,8,Math.PI/2);
  stoneGate(x,-16,Math.PI/2);
});
/* ===== 攻方家（南）/ 守方家（北）院墙：两边分开，各有双门进出 ===== */
function homeYard(home,dirSign){
  var wallZ=home.z-dirSign*8; /* dirSign: 攻方家朝北(-1 方向出门)用 +1? 见下方调用 */
  /* 侧墙 */
  stoneWall(-15,home.z,1.8,16,4.6,stoneMat3);
  stoneWall(15,home.z,1.8,16,4.6,stoneMat3);
  /* 朝向战场一侧的墙：双门（x=±9），中间整段 */
  stoneWall(0,wallZ,12,1.8,4.6,stoneMat3);
  stoneWall(-13.5,wallZ,3,1.8,4.6,stoneMat3);
  stoneWall(13.5,wallZ,3,1.8,4.6,stoneMat3);
  stoneGate(-9,wallZ,0);
  stoneGate(9,wallZ,0);
  vine(-4,2.6,wallZ+(dirSign>0?-0.98:0.98),dirSign>0?Math.PI:0,3.4,4);
  vine(4,2.6,wallZ+(dirSign>0?-0.98:0.98),dirSign>0?Math.PI:0,3.4,4);
  /* 家门牌匾：出生时正对着看得见 */
  var signTex=canvasTex(512,128,function(g){
    g.fillStyle=dirSign>0?"#5d3a1e":"#24344a"; g.fillRect(0,0,512,128);
    for(var wi=0;wi<70;wi++){ /* 木纹 */
      g.strokeStyle="rgba(0,0,0,"+(0.08+Math.random()*0.14)+")";
      g.lineWidth=1+Math.random()*2;
      var wy=Math.random()*128;
      g.beginPath(); g.moveTo(0,wy);
      g.bezierCurveTo(150,wy+4,340,wy-4,512,wy+2); g.stroke();
    }
    g.fillStyle="rgba(255,240,210,0.10)"; g.fillRect(0,0,512,10);
    g.strokeStyle=dirSign>0?"#ffd166":"#9fc2e8"; g.lineWidth=6; g.strokeRect(8,8,496,112);
    g.fillStyle=dirSign>0?"#ffd166":"#cfe0f2";
    g.font="900 68px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.textAlign="center"; g.textBaseline="middle";
    g.fillText(dirSign>0?"攻 方 家":"守 方 家",256,68);
  });
  var signMesh=new THREE.Mesh(new THREE.BoxGeometry(5.6,1.4,0.18),
    [darkWood,darkWood,darkWood,darkWood,new THREE.MeshStandardMaterial({map:signTex,roughness:0.7}),darkWood]);
  signMesh.position.set(0,3.2,wallZ+dirSign*0.98);
  if(dirSign<0)signMesh.rotation.y=Math.PI;
  signMesh.castShadow=true; scene.add(signMesh);
}
homeYard(ATK_HOME,1);   /* 攻方家院墙在 z=34，朝北出门 */
homeYard(DEF_HOME,-1);  /* 守方家院墙在 z=-35，朝南出门 */
/* 家门口石雕 + 石灯笼 */
statue(-13,31,Math.PI,1); statue(13,31,Math.PI,1);
statue(-13,-32,0,1); statue(13,-32,0,1);
lantern(-6,38); lantern(6,38); lantern(-6,-39); lantern(6,-39);
/* ===== 水渠与木桥 ===== */
canal(0,8,108,3.6);                 /* 中部横渠 */
[-38,0,38,-19,19].forEach(function(x){ woodBridge(x,8,true); });
canal(-27,27,44,3.2); canal(27,27,44,3.2);  /* 南庭院水渠（中路留口） */
woodBridge(-24,27,true); woodBridge(24,27,true);
canal(-32,-32,40,3.2); canal(32,-32,40,3.2); /* 北回防走廊水渠 */
woodBridge(-32,-32,true); woodBridge(32,-32,true);
/* ===== 包点 A（西）：莲花池庭院 ===== */
lotusPond(-48.5,-20,5.6,9.5,30);
stoneBlock(-33,-26,4.4,2.2,3.2);
coverBox(-45,-12.5,3.6,2.0,3.6);
box(-45,2.75,-12.5,2.8,1.5,2.8,0,{mat:crateMat2});
statue(-32.5,-13.5,Math.PI*0.8,1.15);
stoneBlock(-40,-28.8,7,1.6,1.7);
coverBox(-34,-19,2.6,1.5,2.6,crateMat2);
lantern(-35,-24); lantern(-45,-16);
/* ===== 包点 C（东）：镜像莲花池庭院 ===== */
lotusPond(48.5,-20,5.6,9.5,30);
stoneBlock(33,-26,4.4,2.2,3.2);
coverBox(45,-12.5,3.6,2.0,3.6);
box(45,2.75,-12.5,2.8,1.5,2.8,0,{mat:crateMat2});
statue(32.5,-13.5,-Math.PI*0.8,1.15);
stoneBlock(40,-28.8,7,1.6,1.7);
coverBox(34,-19,2.6,1.5,2.6,crateMat2);
lantern(35,-24); lantern(45,-16);
/* ===== 包点 B（中）：佛塔广场 ===== */
pagoda(-12,-31,0.95,true);
pagoda(12,-31,0.95,true);
stoneBlock(6.5,-18.5,4,2.1,3);
stoneBlock(-6.5,-18.5,4,2.1,3);
statue(-7.5,-24.5,Math.PI,1.1);
statue(7.5,-24.5,Math.PI,1.1);
lotusPond(-13.5,-21,3.4,5.5,16);
lotusPond(13.5,-21,3.4,5.5,16);
lantern(-4,-20); lantern(4,-20);
/* ===== 三条通道沿途掩体（错位摆放，不堵门洞） ===== */
[-38,0,38].forEach(function(lx,li){
  var s=li===1?1:(li===0?-1:1);
  stoneBlock(lx+s*5.5,14.5,3.6,2.0,2.6);
  coverBox(lx-s*5.5,2.5,3.2,1.9,3.2,li===1?crateMat2:crateMat);
  stoneBlock(lx+s*5,-10.5,3.8,2.1,2.6);
  statue(lx-s*6.5,15.5,Math.PI,0.95);
  lantern(lx+4.6,11.5); lantern(lx-4.6,-1.5);
});
/* 南庭院 / 北走廊掩体与建筑 */
stoneBlock(-24,23.5,5,2.2,2.6); stoneBlock(24,23.5,5,2.2,2.6);
coverBox(-10,29.5,3.4,2,3.4); coverBox(10,29.5,3.4,2,3.4,crateMat2);
stoneBlock(-24,-27.5,5,2.0,2.6); stoneBlock(24,-27.5,5,2.0,2.6);
coverBox(-46,27,3.6,2.1,3.6); coverBox(46,27,3.6,2.1,3.6,crateMat2);
/* 庭院小佛塔与池塘（西北 / 东北花园、西南 / 东南角） */
pagoda(-47,-41,1.25,true); pagoda(47,-41,1.25,true);
pagoda(-47,41,1.1,true); pagoda(47,41,1.1,true);
lotusPond(-34,-41,7,4.6,22); lotusPond(34,-41,7,4.6,22);
lotusPond(-34,41,7,4.6,22); lotusPond(34,41,7,4.6,22);
lotusPond(-47,8,4.6,6.5,18); lotusPond(47,8,4.6,6.5,18);
/* 大树 */
[[-52,30],[52,30],[-52,-12],[52,-12],[-24,36],[24,36],[-24,-38],[24,-38],
 [-52,16],[52,16],[-13,12],[13,12],[-52,-34],[52,-34]].forEach(function(t,i){
  jungleTree(t[0],t[1],0.95+(i%3)*0.18);
});
/* 远景：丛林山丘 + 远处佛塔群（墙外） */
for(var hi=0;hi<9;hi++){
  var hang=hi/9*Math.PI*2+0.35,hr=185+((hi*37)%60);
  var hill=new THREE.Mesh(uvScale(new THREE.ConeGeometry(58+((hi*23)%34),30+((hi*17)%20),7),16,7),
    hi%2?hillMatA:hillMatB);
  hill.position.set(Math.cos(hang)*hr,6,Math.sin(hang)*hr);
  hill.scale.z=0.6; scene.add(hill);
}
[[-95,-120,2.6],[80,-130,3.1],[-130,40,2.4],[125,70,2.8],[0,-155,3.4]].forEach(function(p){
  pagoda(p[0],p[1],p[2],false);
});
/* ===== 包点标识：发光下包圈 + 地面圆盘 + 悬浮字母 + 光柱 ===== */
function siteMarker(site,label){
  var ring=new THREE.Mesh(new THREE.RingGeometry(6.4,7.05,56),
    new THREE.MeshBasicMaterial({color:site.color,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2; ring.position.set(site.x,0.10,site.z); ring.renderOrder=2; scene.add(ring);
  var disc=new THREE.Mesh(new THREE.CircleGeometry(6.4,56),
    new THREE.MeshBasicMaterial({color:site.color,transparent:true,opacity:0.10,side:THREE.DoubleSide,depthWrite:false}));
  disc.rotation.x=-Math.PI/2; disc.position.set(site.x,0.08,site.z); disc.renderOrder=1; scene.add(disc);
  /* 莲花瓣点缀在圈边 */
  for(var pi=0;pi<10;pi++){
    var pa=pi/10*Math.PI*2;
    var petal=new THREE.Mesh(new THREE.ConeGeometry(0.42,0.9,6),lotusMat);
    petal.position.set(site.x+Math.cos(pa)*6.75,0.32,site.z+Math.sin(pa)*6.75);
    petal.rotation.set(Math.sin(pa)*0.5,0,-Math.cos(pa)*0.5);
    scene.add(petal);
  }
  var c=document.createElement("canvas"); c.width=c.height=160;
  var g=c.getContext("2d");
  g.beginPath(); g.arc(80,80,72,0,7);
  g.fillStyle="rgba(10,18,16,0.55)"; g.fill();
  g.lineWidth=7; g.strokeStyle="#"+new THREE.Color(site.color).getHexString(); g.stroke();
  g.fillStyle="#"+new THREE.Color(site.color).getHexString();
  g.font="900 96px Arial"; g.textAlign="center"; g.textBaseline="middle";
  g.fillText(label,80,86);
  var tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
  sp.scale.set(6.4,6.4,1); sp.position.set(site.x,10.5,site.z); scene.add(sp);
  var beam=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,10,10,1,true),
    new THREE.MeshBasicMaterial({color:site.color,transparent:true,opacity:0.22,side:THREE.DoubleSide,depthWrite:false}));
  beam.position.set(site.x,5,site.z); scene.add(beam);
}
SITE_KEYS.forEach(function(k){ siteMarker(SITES[k],k); });
/* ===== 出生点标识：攻方家 / 守方家（地面圈 + 悬浮牌匾） ===== */
function homeMarker(home,text,colorHex,colorCss){
  var ring=new THREE.Mesh(new THREE.RingGeometry(4.6,5.15,48),
    new THREE.MeshBasicMaterial({color:colorHex,transparent:true,opacity:0.85,side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2; ring.position.set(home.x,0.10,home.z); ring.renderOrder=2; scene.add(ring);
  var disc=new THREE.Mesh(new THREE.CircleGeometry(4.6,48),
    new THREE.MeshBasicMaterial({color:colorHex,transparent:true,opacity:0.12,side:THREE.DoubleSide,depthWrite:false}));
  disc.rotation.x=-Math.PI/2; disc.position.set(home.x,0.08,home.z); disc.renderOrder=1; scene.add(disc);
  var c=document.createElement("canvas"); c.width=512; c.height=140;
  var g=c.getContext("2d");
  g.fillStyle="rgba(10,18,16,0.72)"; g.fillRect(6,6,500,128);
  g.lineWidth=6; g.strokeStyle=colorCss; g.strokeRect(6,6,500,128);
  g.fillStyle=colorCss; g.font="900 74px 'PingFang SC','Microsoft YaHei',sans-serif";
  g.textAlign="center"; g.textBaseline="middle"; g.fillText(text,256,74);
  var tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
  sp.scale.set(13,3.55,1); sp.position.set(home.x,8.6,home.z); scene.add(sp);

}
homeMarker(ATK_HOME,"攻方家",0xe8b34b,"#e8b34b");
homeMarker(DEF_HOME,"守方家",0x7fb2e5,"#7fb2e5");
/* 藤蔓 / 荷叶 / 莲花 / 石灯笼用实例化渲染，地图大也不卡 */
(function finalizeDecor(){
  var dummy=new THREE.Object3D();
  var vines=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),vineMat,vineTransforms.length);
  vineTransforms.forEach(function(v,i){
    dummy.position.set(v.x,v.y,v.z);
    dummy.rotation.set(0,v.ry,0);
    dummy.scale.set(v.w,v.h,1);
    dummy.updateMatrix();
    vines.setMatrixAt(i,dummy.matrix);
  });
  scene.add(vines);
  var pads=new THREE.InstancedMesh(padGeo,padMat,padTransforms.length);
  padTransforms.forEach(function(t,i){
    dummy.position.set(t[0],0.09,t[1]);
    dummy.rotation.set(-Math.PI/2,0,t[3]);
    dummy.scale.set(t[2],t[2],1);
    dummy.updateMatrix();
    pads.setMatrixAt(i,dummy.matrix);
  });
  scene.add(pads);
  var flowers=new THREE.InstancedMesh(new THREE.ConeGeometry(0.3,0.55,8),lotusMat,flowerTransforms.length);
  flowerTransforms.forEach(function(t,i){
    dummy.position.set(t[0],0.34,t[1]);
    dummy.rotation.set(0,t[0]*1.7,0);
    dummy.scale.set(t[2],t[2],t[2]);
    dummy.updateMatrix();
    flowers.setMatrixAt(i,dummy.matrix);
  });
  scene.add(flowers);
  function lanternPart(geo,material,y,ry){
    var inst=new THREE.InstancedMesh(geo,material,lanternPts.length);
    lanternPts.forEach(function(pt,i){
      dummy.position.set(pt[0],y,pt[1]);
      dummy.rotation.set(0,ry||0,0);
      dummy.scale.set(1,1,1);
      dummy.updateMatrix();
      inst.setMatrixAt(i,dummy.matrix);
    });
    inst.castShadow=true;
    scene.add(inst);
  }
  lanternPart(new THREE.CylinderGeometry(0.34,0.42,0.5,8),statueMat,0.25);
  lanternPart(new THREE.CylinderGeometry(0.13,0.16,0.95,8),statueMat,0.95);
  lanternPart(new THREE.BoxGeometry(0.52,0.5,0.52),
    new THREE.MeshStandardMaterial({color:0xffd9a0,emissive:0xcc7a1e,emissiveIntensity:0.75,roughness:0.5}),1.68);
  lanternPart(new THREE.ConeGeometry(0.62,0.5,4),roofTeal,2.18,Math.PI/4);
})();
/* ===== 可跳上的高点：箱子台阶 / 石台（空格跳上去架枪） =====
   台阶高 0.85 → 1.7 → 2.55，玩家跳跃够得着；人机寻路会绕开，不会卡住。 */
function jumpStack(x,z,dirZ){
  var tops=[0.85,1.7,2.55];
  for(var i=0;i<3;i++){
    var cz=z+dirZ*i*2.25;
    box(x,tops[i]/2,cz,2.3,tops[i],2.3,0,{mat:i===2?stoneMat2:crateMat});
    box(x,tops[i]+0.07,cz,2.5,0.14,2.5,0,{mat:i===2?mossMat:darkWood,collide:false});
  }
  lantern(x+2.2,z-dirZ*2.2);
}
jumpStack(-22.5,-15.5,-1);   /* A 点东侧箱子高点，俯瞰 A */
jumpStack(22.5,-15.5,-1);    /* C 点西侧箱子高点，俯瞰 C */
jumpStack(8.5,-9.5,-1);      /* B 点南口东侧高点 */
jumpStack(-8.5,16.5,-1);     /* 中路南段高点 */
jumpStack(-31.5,30.5,-1);    /* 南庭院西高点 */
jumpStack(31.5,30.5,-1);     /* 南庭院东高点 */
/* A/C 北侧矮墙前的垫脚箱：跳上矮墙架枪 */
box(-40,0.42,-26.6,2.2,0.85,2.2,0,{mat:crateMat});
box(40,0.42,-26.6,2.2,0.85,2.2,0,{mat:crateMat});
/* B 点北侧石台：两级台阶走/跳上去，俯瞰整个 B 点 */
box(0,1.0,-31,8.4,2.0,4.2,0,{mat:stoneMat2});
box(0,2.08,-31,8.8,0.16,4.6,0,{mat:mossMat,collide:false});
box(0,0.6,-28.1,3.2,1.2,1.7,0,{mat:stoneMat3});
box(0,0.3,-26.7,3.2,0.6,1.4,0,{mat:stoneMat3});
statue(-5.2,-31,Math.PI,0.9); statue(5.2,-31,Math.PI,0.9);

var spike=new THREE.Group();
var spikeBody=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.34,0.46),mat(0x4a4234,0.6,0.25));
spikeBody.position.y=0.17; spikeBody.castShadow=true; spike.add(spikeBody);
var c4Top=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.1,0.36),mat(0x2c2c2e,0.45,0.5));
c4Top.position.y=0.39; spike.add(c4Top);
var keypadTex=canvasTex(128,96,function(g){
  g.fillStyle="#15181c"; g.fillRect(0,0,128,96);
  g.fillStyle="#7cfc00"; g.font="900 30px monospace"; g.textAlign="center";
  g.fillText("0:25",64,36);
  for(var r=0;r<3;r++)for(var cI=0;cI<4;cI++){
    g.fillStyle="#3a4048"; g.fillRect(14+cI*27,48+r*15,21,11);
  }
});
var keypad=new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.3),new THREE.MeshBasicMaterial({map:keypadTex}));
keypad.rotation.x=-Math.PI/2+0.35; keypad.position.set(0,0.45,0.02); spike.add(keypad);
[0xc23b2e,0xe8b34b,0x31556b].forEach(function(wc,wi){
  var wire=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.022,6,18,Math.PI*1.3),mat(wc,0.6));
  wire.position.set(-0.18+wi*0.18,0.42,-0.16); wire.rotation.set(0.5,wi*0.7,0.4);
  spike.add(wire);
});
var antenna=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.55,6),mat(0x22282e,0.4,0.7));
antenna.position.set(0.26,0.62,-0.14); antenna.rotation.z=-0.25; spike.add(antenna);
var spikeCore=new THREE.Mesh(new THREE.SphereGeometry(0.17,16,12),
  new THREE.MeshStandardMaterial({color:0xff4655,emissive:0xff2233,emissiveIntensity:2}));
spikeCore.position.y=0.52; spikeCore.scale.set(0.65,0.65,0.65); spike.add(spikeCore);
var spikeLight=new THREE.PointLight(0xff4655,0,12); spikeLight.position.y=0.8; spike.add(spikeLight);
spike.visible=false; scene.add(spike);
function collide(pos,r,feetY){
  feetY=feetY||0;
  pos.x=Math.max(-54.4,Math.min(54.4,pos.x));
  pos.z=Math.max(-46.4,Math.min(46.4,pos.z));
  for(var i=0;i<colliders.length;i++){
    var c=colliders[i];
    if(c.h<=feetY+0.6) continue;              /* 台阶/矮箱：能迈上去，不挡人 */
    if(c.base!=null&&c.base>feetY+1.75) continue; /* 头顶上方构件不挡路 */
    var dx=pos.x-c.x, dz=pos.z-c.z;
    var px=c.hw+r-Math.abs(dx), pz=c.hd+r-Math.abs(dz);
    if(px>0&&pz>0){
      if(px<pz) pos.x=c.x+(dx>0?c.hw+r:-(c.hw+r));
      else pos.z=c.z+(dz>0?c.hd+r:-(c.hd+r));
    }
  }
}
/* 脚下支撑面高度：站在箱子/石台/矮墙上时返回其顶面高度（可跳上高点架枪） */
function groundHeightAt(pos,feetY){
  var best=0;
  for(var i=0;i<colliders.length;i++){
    var c=colliders[i];
    if(c.h>feetY+0.6)continue;
    if(Math.abs(pos.x-c.x)<=c.hw+0.22&&Math.abs(pos.z-c.z)<=c.hd+0.22)
      if(c.h>best)best=c.h;
  }
  return best;
}
function rayBox(o,d,c){
  var tmin=0,tmax=1e9;
  var axes=[["x",c.x-c.hw,c.x+c.hw],["z",c.z-c.hd,c.z+c.hd]];
  for(var i=0;i<2;i++){
    var a=axes[i][0],lo=axes[i][1],hi=axes[i][2];
    if(Math.abs(d[a])<1e-8){ if(o[a]<lo||o[a]>hi) return -1; }
    else{
      var t1=(lo-o[a])/d[a], t2=(hi-o[a])/d[a];
      if(t1>t2){var tmp=t1;t1=t2;t2=tmp;}
      tmin=Math.max(tmin,t1); tmax=Math.min(tmax,t2);
      if(tmin>tmax) return -1;
    }
  }
  if(Math.abs(d.y)>1e-8){
    var ty=(c.h-o.y)/d.y;
    if(d.y>0&&ty<tmax) tmax=ty;
    if(d.y<0&&ty>tmin) tmin=ty;
    if(tmin>tmax) return -1;
  } else if(o.y>c.h) return -1;
  return tmin;
}
function wallDist(o,d,maxDist){
  var best=maxDist;
  for(var i=0;i<colliders.length;i++){
    var t=rayBox(o,d,colliders[i]);
    if(t>0.01&&t<best) best=t;
  }
  return best;
}
function hasLOS(a,b){
  var d=new THREE.Vector3().subVectors(b,a);
  var dist=d.length(); d.normalize();
  return wallDist(a,d,dist)>=dist-0.4;
}
/* ===== 原创特工形象：治愈系「青玉」（青绿白）/ 疾风系「岚风」（白蓝）=====
   每局随机决定玩家形象；第一人称手套/袖子颜色随特工变化；人机也随机分配。 */
var AGENTS={
  healer:{id:"healer",name:"青玉",title:"治愈系特工",desc:"青绿白长袍外套 · 玉石点缀",
    glove:0x2f8f7a,glovePad:0x1f5c50,sleeve:0xe4efe2},
  wind:{id:"wind",name:"岚风",title:"疾风系特工",desc:"白蓝短外套 · 风纹点缀",
    glove:0xe9eff5,glovePad:0x3a6ea8,sleeve:0x2e5f9e}
};
var gloveMats=[],glovePadMats=[],sleeveMats=[];
var teamBandMats=[]; /* 第一人称阵营腕带材质 */
var playerAgent=null;
function applyAgentStyle(){
  if(!playerAgent)return;
  gloveMats.forEach(function(m){m.color.setHex(playerAgent.glove);});
  glovePadMats.forEach(function(m){m.color.setHex(playerAgent.glovePad);});
  sleeveMats.forEach(function(m){m.color.setHex(playerAgent.sleeve);});
  var ca=$("coverAgent"),pa=$("panelAgent");
  if(ca)ca.textContent="本局特工「"+playerAgent.name+"」· "+playerAgent.title;
  if(pa)pa.textContent="「"+playerAgent.name+"」"+playerAgent.title;
}
function rollPlayerAgent(){
  playerAgent=Math.random()<0.5?AGENTS.healer:AGENTS.wind;
  applyAgentStyle();
  return playerAgent;
}
var gun=new THREE.Group();
var muzzleFlash=null;
var riflePolymerMat=null,rifleTanMat=null,rifleScopeMesh=null; /* 买枪时换外观染色/狙击镜 */
(function(){
  var wm=weaponMats();
  var polymer=wm.polymer, polymerTan=wm.polymerTan, steel=wm.steel;
  riflePolymerMat=polymer; rifleTanMat=polymerTan;
  var gm=makeGloveMats();
  var glove=gm.glove, glovePad=gm.glovePad, sleeve=gm.sleeve; /* 手套/袖子布料质感，颜色随特工 */
  gloveMats.push(glove); glovePadMats.push(glovePad); sleeveMats.push(sleeve);
  function part(geo,material,x,y,z,rx,ry,rz){
    var m=new THREE.Mesh(geo,material);
    m.position.set(x,y,z);
    if(rx)m.rotation.x=rx; if(ry)m.rotation.y=ry; if(rz)m.rotation.z=rz;
    gun.add(m); return m;
  }
  /* 机匣 + 上导轨 */
  part(new THREE.BoxGeometry(0.075,0.115,0.46),polymer,0,0,-0.02);
  part(new THREE.BoxGeometry(0.05,0.028,0.62),steel,0,0.072,-0.1);
  for(var rI=0;rI<9;rI++)part(new THREE.BoxGeometry(0.062,0.02,0.028),steel,0,0.088,0.14-rI*0.062);
  /* 红点瞄具 */
  part(new THREE.BoxGeometry(0.045,0.03,0.07),steel,0,0.105,-0.02);
  var dotBody=part(new THREE.CylinderGeometry(0.034,0.034,0.085,14),steel,0,0.145,-0.02,Math.PI/2);
  var lens=part(new THREE.CircleGeometry(0.02,14),
    new THREE.MeshStandardMaterial({color:0x66d9e8,emissive:0x1a5a66,emissiveIntensity:0.8,roughness:0.15,metalness:0.4}),
    0,0.145,0.024);
  part(new THREE.SphereGeometry(0.006,8,8),
    new THREE.MeshBasicMaterial({color:0xff2a2a}),0,0.145,0.026);
  rifleScopeMesh=new THREE.Group();
  var scopeTube=new THREE.Mesh(new THREE.CylinderGeometry(0.032,0.036,0.30,16),steel);
  scopeTube.rotation.x=Math.PI/2; rifleScopeMesh.add(scopeTube);
  var scopeBell=new THREE.Mesh(new THREE.CylinderGeometry(0.052,0.04,0.09,16),steel);
  scopeBell.rotation.x=Math.PI/2; scopeBell.position.z=-0.17; rifleScopeMesh.add(scopeBell);
  var scopeLens=new THREE.Mesh(new THREE.CircleGeometry(0.042,16),
    stdMat({color:0x3a7ca8,emissive:0x14405e,emissiveIntensity:0.9,roughness:0.08,metalness:0.4,envMapIntensity:1.6}));
  scopeLens.position.z=-0.216; scopeLens.rotation.y=Math.PI; rifleScopeMesh.add(scopeLens);
  var scopeEye=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.034,0.06,14),polymer);
  scopeEye.rotation.x=Math.PI/2; scopeEye.position.z=0.17; rifleScopeMesh.add(scopeEye);
  var turret=new THREE.Mesh(new THREE.CylinderGeometry(0.026,0.026,0.045,12),steel);
  turret.position.y=0.045; rifleScopeMesh.add(turret);
  rifleScopeMesh.position.set(0,0.175,-0.06);
  rifleScopeMesh.visible=false;
  gun.add(rifleScopeMesh);
  /* 护木（沙色）+ 侧导轨 + 握把前段 */
  part(new THREE.BoxGeometry(0.082,0.105,0.34),polymerTan,0,-0.005,-0.4);
  for(var vI=0;vI<5;vI++){
    part(new THREE.BoxGeometry(0.09,0.03,0.035),polymer,0,0.045,-0.27-vI*0.065);
    part(new THREE.BoxGeometry(0.09,0.03,0.035),polymer,0,-0.055,-0.27-vI*0.065);
  }
  part(new THREE.BoxGeometry(0.05,0.11,0.06),polymer,0,-0.105,-0.42,0.16); /* 前握把 */
  /* 枪管 + 消焰器 */
  part(new THREE.CylinderGeometry(0.021,0.021,0.3,12),steel,0,0.028,-0.7,Math.PI/2);
  part(new THREE.CylinderGeometry(0.03,0.03,0.11,12),steel,0,0.028,-0.88,Math.PI/2);
  for(var sI=0;sI<4;sI++)part(new THREE.BoxGeometry(0.068,0.014,0.05),steel,0,0.028,-0.9,0,0,sI*Math.PI/4);
  part(new THREE.BoxGeometry(0.016,0.055,0.02),steel,0,0.075,-0.6); /* 准星柱 */
  /* 弯弹匣（分段弧形） */
  part(new THREE.BoxGeometry(0.058,0.13,0.1),polymer,0,-0.115,-0.1,0.1);
  part(new THREE.BoxGeometry(0.055,0.13,0.09),polymer,0,-0.21,-0.135,0.3);
  part(new THREE.BoxGeometry(0.058,0.05,0.1),polymerTan,0,-0.275,-0.17,0.42);
  /* 握把 + 扳机护圈 */
  part(new THREE.BoxGeometry(0.058,0.17,0.075),polymerTan,0,-0.13,0.13,0.42);
  var guard=part(new THREE.TorusGeometry(0.045,0.011,8,16,Math.PI),steel,0,-0.075,0.045,0,Math.PI/2,Math.PI);
  /* 枪托 + 贴腮板 */
  part(new THREE.BoxGeometry(0.06,0.09,0.3),polymer,0,-0.01,0.36);
  part(new THREE.BoxGeometry(0.07,0.16,0.05),polymerTan,0,-0.045,0.52,0.08);
  part(new THREE.BoxGeometry(0.075,0.035,0.24),polymerTan,0,0.045,0.38);
  /* 拉机柄 + 抛壳窗 + 快慢机 */
  part(new THREE.BoxGeometry(0.09,0.025,0.05),steel,0,0.055,0.23);
  part(new THREE.BoxGeometry(0.012,0.045,0.11),steel,0.042,0.02,-0.02);
  part(new THREE.CylinderGeometry(0.016,0.016,0.02,10),steel,-0.045,-0.01,0.1,0,0,Math.PI/2);
  /* ===== 戴手套的手 ===== */
  function finger(x,y,z,len,rx,rz,material){
    var f=new THREE.Mesh(new THREE.CapsuleGeometry(0.0165,len,3,8),material||glove);
    f.position.set(x,y,z); f.rotation.x=rx||0; if(rz)f.rotation.z=rz;
    gun.add(f); return f;
  }
  /* 右手：握住握把，四指环绕 + 拇指压侧面 */
  var rPalm=part(new THREE.SphereGeometry(0.052,14,12),glove,0.012,-0.155,0.155);
  rPalm.scale.set(0.95,1.15,1.25); rPalm.rotation.x=0.42;
  for(var fi=0;fi<4;fi++){
    finger(-0.028,-0.105-fi*0.037,0.115+fi*0.017,0.045,1.25,0.25);
    part(new THREE.SphereGeometry(0.019,10,8),glovePad,-0.045,-0.1-fi*0.037,0.1+fi*0.017);
  }
  finger(0.045,-0.085,0.1,0.05,0.9,-0.5); /* 右拇指 */
  part(new THREE.CylinderGeometry(0.048,0.055,0.09,12),glovePad,0.03,-0.23,0.21,0.7,0,-0.35); /* 右腕带 */
  /* 右小臂（袖子）伸向画面右下 */
  var rArm=part(new THREE.CapsuleGeometry(0.052,0.3,4,12),sleeve,0.17,-0.36,0.36,1.05,0,-0.55);
  part(new THREE.CylinderGeometry(0.066,0.07,0.1,12),fabricMat(0x8a6f4a,0.95),0.075,-0.26,0.26,1.05,0,-0.5);
  /* 左手：托住护木前握把 */
  var lPalm=part(new THREE.SphereGeometry(0.052,14,12),glove,-0.01,-0.145,-0.42);
  lPalm.scale.set(1,1.1,1.3); lPalm.rotation.x=0.16;
  for(var fj=0;fj<4;fj++){
    finger(0.032,-0.1-fj*0.036,-0.455+fj*0.012,0.045,1.3,-0.3);
    part(new THREE.SphereGeometry(0.019,10,8),glovePad,0.05,-0.095-fj*0.036,-0.465+fj*0.012);
  }
  finger(-0.045,-0.075,-0.47,0.05,0.85,0.55); /* 左拇指压护木侧 */
  part(new THREE.CylinderGeometry(0.048,0.055,0.09,12),glovePad,-0.035,-0.215,-0.36,0.75,0,0.4);
  /* 左小臂伸向画面左下 */
  var lArm=part(new THREE.CapsuleGeometry(0.052,0.32,4,12),sleeve,-0.115,-0.315,-0.27,1.02,0,0.42);
  part(new THREE.CylinderGeometry(0.066,0.07,0.1,12),fabricMat(0x8a6f4a,0.95),-0.06,-0.245,-0.325,1.02,0,0.42);
  /* 枪口火光（开火瞬间闪现） */
  var flashTex=canvasTex(128,128,function(g){
    g.clearRect(0,0,128,128);
    var grad=g.createRadialGradient(64,64,2,64,64,62);
    grad.addColorStop(0,"rgba(255,255,230,1)");
    grad.addColorStop(0.35,"rgba(255,196,80,0.95)");
    grad.addColorStop(1,"rgba(255,110,30,0)");
    g.fillStyle=grad;
    g.beginPath();
    for(var i=0;i<12;i++){
      var ang=i/12*Math.PI*2, rad=i%2?20:62;
      var x=64+Math.cos(ang)*rad, y=64+Math.sin(ang)*rad;
      if(i===0)g.moveTo(x,y); else g.lineTo(x,y);
    }
    g.closePath(); g.fill();
  });
  muzzleFlash=new THREE.Sprite(new THREE.SpriteMaterial({map:flashTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  muzzleFlash.scale.set(0.42,0.42,1);
  muzzleFlash.position.set(0,0.028,-1.0);
  muzzleFlash.visible=false;
  gun.add(muzzleFlash);
  gun.position.set(0.145,-0.165,-0.62); gun.scale.set(0.58,0.58,0.58);
  gun.rotation.y=0.03;
  camera.add(gun);
})();
var muzzle=new THREE.PointLight(0xffc266,0,9);
muzzle.position.set(0.24,-0.18,-1.1); camera.add(muzzle);
/* ===== 副武器：黑色半自动手枪 + 战术刀（青绿手套双手） ===== */
var pistolVM=new THREE.Group(), knifeVM=new THREE.Group(), pistolFlash=null;
var pistolPolymerMat=null;
(function(){
  var wm=weaponMats();
  var polymer=wm.polymer, steel=wm.steel;
  pistolPolymerMat=polymer;
  var gm=makeGloveMats();
  var glove=gm.glove, glovePad=gm.glovePad, sleeve=gm.sleeve;
  var skin=mat(0xd9a077,0.6); skin.bumpMap=skinBumpTex; skin.bumpScale=0.15;
  gloveMats.push(glove); glovePadMats.push(glovePad); sleeveMats.push(sleeve);
  function partIn(g,geo,material,x,y,z,rx,ry,rz){
    var m=new THREE.Mesh(geo,material);
    m.position.set(x,y,z);
    if(rx)m.rotation.x=rx; if(ry)m.rotation.y=ry; if(rz)m.rotation.z=rz;
    g.add(m); return m;
  }
  function fingerIn(g,x,y,z,len,rx,rz,material,r){
    var f=new THREE.Mesh(new THREE.CapsuleGeometry(r||0.0165,len,3,8),material||glove);
    f.position.set(x,y,z); f.rotation.x=rx||0; if(rz)f.rotation.z=rz;
    g.add(f); return f;
  }
  /* ---- 手枪 ---- */
  var P=pistolVM;
  partIn(P,new THREE.BoxGeometry(0.056,0.078,0.35),polymer,0,0.02,-0.12);            /* 套筒 */
  partIn(P,new THREE.BoxGeometry(0.05,0.02,0.3),steel,0,0.066,-0.12);                /* 套筒顶 */
  for(var si=0;si<5;si++){                                                            /* 套筒防滑纹 */
    partIn(P,new THREE.BoxGeometry(0.06,0.05,0.012),steel,0,0.015,0.015+si*0.02);
    partIn(P,new THREE.BoxGeometry(0.06,0.045,0.012),steel,0,0.015,-0.255+si*0.02);
  }
  partIn(P,new THREE.BoxGeometry(0.05,0.055,0.31),polymer,0,-0.038,-0.1);            /* 枪身 */
  partIn(P,new THREE.CylinderGeometry(0.017,0.017,0.06,12),steel,0,0.02,-0.315,Math.PI/2); /* 枪口 */
  partIn(P,new THREE.BoxGeometry(0.009,0.032,0.014),steel,0,0.082,-0.27);            /* 准星 */
  partIn(P,new THREE.BoxGeometry(0.014,0.03,0.02),steel,-0.02,0.08,0.045);           /* 照门 */
  partIn(P,new THREE.BoxGeometry(0.014,0.03,0.02),steel,0.02,0.08,0.045);
  partIn(P,new THREE.BoxGeometry(0.012,0.04,0.09),steel,0.03,0.03,-0.03);            /* 抛壳窗 */
  partIn(P,new THREE.BoxGeometry(0.052,0.2,0.088),polymer,0,-0.145,0.045,0.27);      /* 握把 */
  partIn(P,new THREE.BoxGeometry(0.056,0.15,0.02),glovePad,0,-0.145,0.095,0.27);     /* 握把背板 */
  partIn(P,new THREE.BoxGeometry(0.06,0.028,0.1),steel,0,-0.25,0.075,0.27);          /* 弹匣底板 */
  var guard=partIn(P,new THREE.TorusGeometry(0.038,0.009,8,18,Math.PI),steel,0,-0.085,-0.05,0,Math.PI/2,Math.PI);
  partIn(P,new THREE.BoxGeometry(0.012,0.05,0.014),steel,0,-0.085,-0.025,0.3);       /* 扳机 */
  partIn(P,new THREE.BoxGeometry(0.014,0.02,0.05),steel,-0.032,-0.02,0.02);          /* 空仓挂机 */
  /* 右手握把（青绿半指手套 + 露指尖） */
  var rPalm=partIn(P,new THREE.SphereGeometry(0.052,14,12),glove,0.014,-0.155,0.06);
  rPalm.scale.set(0.95,1.2,1.2); rPalm.rotation.x=0.27;
  for(var fi=0;fi<4;fi++){
    fingerIn(P,-0.03,-0.1-fi*0.038,0.028+fi*0.014,0.045,1.2,0.3);
    partIn(P,new THREE.SphereGeometry(0.016,10,8),skin,-0.052,-0.095-fi*0.038,0.012+fi*0.014);
  }
  fingerIn(P,0.042,-0.085,0.015,0.05,0.9,-0.5);                                       /* 右拇指 */
  partIn(P,new THREE.CylinderGeometry(0.047,0.054,0.09,12),glovePad,0.035,-0.235,0.13,0.7,0,-0.35);
  partIn(P,new THREE.CapsuleGeometry(0.052,0.3,4,12),sleeve,0.17,-0.37,0.3,1.05,0,-0.55); /* 右小臂 */
  /* 左手托握（指尖露在握把左侧） */
  var lPalm=partIn(P,new THREE.SphereGeometry(0.05,14,12),glove,-0.025,-0.23,0.05);
  lPalm.scale.set(1,1.05,1.25); lPalm.rotation.x=0.27;
  for(var fj=0;fj<4;fj++){
    fingerIn(P,-0.045,-0.17-fj*0.036,0.03+fj*0.012,0.04,1.25,-0.35);
    partIn(P,new THREE.SphereGeometry(0.015,10,8),skin,-0.068,-0.165-fj*0.036,0.018+fj*0.012);
  }
  partIn(P,new THREE.CapsuleGeometry(0.05,0.28,4,12),sleeve,-0.14,-0.36,0.2,1.0,0,0.5);   /* 左小臂 */
  var flashTex=canvasTex(128,128,function(g){
    g.clearRect(0,0,128,128);
    var grad=g.createRadialGradient(64,64,2,64,64,62);
    grad.addColorStop(0,"rgba(255,255,230,1)");
    grad.addColorStop(0.35,"rgba(255,196,80,0.95)");
    grad.addColorStop(1,"rgba(255,110,30,0)");
    g.fillStyle=grad; g.beginPath();
    for(var i=0;i<12;i++){
      var ang=i/12*Math.PI*2, rad=i%2?20:62;
      var x=64+Math.cos(ang)*rad, y=64+Math.sin(ang)*rad;
      if(i===0)g.moveTo(x,y); else g.lineTo(x,y);
    }
    g.closePath(); g.fill();
  });
  pistolFlash=new THREE.Sprite(new THREE.SpriteMaterial({map:flashTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  pistolFlash.scale.set(0.3,0.3,1);
  pistolFlash.position.set(0,0.02,-0.38);
  pistolFlash.visible=false;
  P.add(pistolFlash);
  P.position.set(0.165,-0.17,-0.56); P.scale.set(0.88,0.88,0.88); P.rotation.y=0.05;
  P.visible=false;
  camera.add(P);
  /* ---- 战术刀 ---- */
  var K=knifeVM;
  var bladeMat=wm.blade, edgeMat=wm.edge; /* 刀刃拉丝钢反光，刃口镜面高光 */
  var blade=partIn(K,new THREE.CylinderGeometry(0.002,0.035,0.46,4),bladeMat,0,0,-0.3,-Math.PI/2);window.__WQ_KNIFE={blade:blade,bladeMat:bladeMat,vm:K};
  blade.scale.set(1,1,0.3);                                                            /* 压扁成匕首刃 */
  partIn(K,new THREE.BoxGeometry(0.007,0.004,0.34),edgeMat,0,0.011,-0.28);            /* 血槽高光 */
  partIn(K,new THREE.BoxGeometry(0.095,0.02,0.032),steel,0,0,-0.065);                 /* 护手 */
  partIn(K,new THREE.CylinderGeometry(0.022,0.024,0.16,12),woodMat(0xb57a42,0.65),0,0,0.02,Math.PI/2); /* 木柄木纹 */
  for(var ri=0;ri<3;ri++)partIn(K,new THREE.TorusGeometry(0.024,0.005,8,16),steel,0,0,-0.025+ri*0.045);
  partIn(K,new THREE.CylinderGeometry(0.027,0.027,0.025,12),steel,0,0,0.11,Math.PI/2); /* 柄尾 */
  /* 右手握刀柄 */
  var kPalm=partIn(K,new THREE.SphereGeometry(0.052,14,12),glove,0.012,-0.035,0.035);
  kPalm.scale.set(0.95,1.1,1.3);
  for(var ki=0;ki<4;ki++){
    fingerIn(K,-0.03,-0.005-ki*0.032,-0.01+ki*0.03,0.042,1.3,0.3);
    partIn(K,new THREE.SphereGeometry(0.015,10,8),skin,-0.05,0.0-ki*0.032,-0.025+ki*0.03);
  }
  fingerIn(K,0.04,0.015,-0.02,0.05,1.1,-0.5);                                          /* 拇指压柄 */
  partIn(K,new THREE.CylinderGeometry(0.047,0.054,0.09,12),glovePad,0.04,-0.11,0.12,0.7,0,-0.4);
  partIn(K,new THREE.CapsuleGeometry(0.052,0.32,4,12),sleeve,0.19,-0.3,0.3,1.05,0,-0.6); /* 右小臂 */
  /* 左手张开在画面左下（青绿半指手套） */
  var oPalm=partIn(K,new THREE.SphereGeometry(0.055,14,12),glove,-0.46,-0.2,0.02);
  oPalm.scale.set(1.25,0.75,1.15); oPalm.rotation.z=0.25;
  for(var oi=0;oi<4;oi++){
    fingerIn(K,-0.36,-0.155-oi*0.038,-0.045+oi*0.035,0.055,0.15,-1.25+oi*0.13);
    partIn(K,new THREE.SphereGeometry(0.016,10,8),skin,-0.305,-0.14-oi*0.045,-0.05+oi*0.037);
  }
  fingerIn(K,-0.42,-0.115,0.09,0.05,0.7,-0.7,glove);                                   /* 左拇指 */
  partIn(K,new THREE.CapsuleGeometry(0.054,0.34,4,12),sleeve,-0.66,-0.33,0.14,0.95,0,1.05); /* 左小臂 */
  K.position.set(0.2,-0.16,-0.56); K.scale.set(0.85,0.85,0.85);
  K.rotation.y=0.6; K.rotation.z=-0.06;                                               /* 刀尖指向画面中央 */
  K.visible=false;
  camera.add(K);
})();
gun.userData.basePos=new THREE.Vector3(0.145,-0.165,-0.62);
gun.userData.baseRot=new THREE.Euler(0,0.03,0);
pistolVM.userData.basePos=pistolVM.position.clone();
pistolVM.userData.baseRot=new THREE.Euler(0,0.05,0);
knifeVM.userData.basePos=knifeVM.position.clone();
knifeVM.userData.baseRot=new THREE.Euler(0,0.6,-0.06);
(function(){
  /* 手腕上的阵营色腕带：低头看手就知道自己是红队还是蓝队 */
  var bandM=fabricMat(0xff4655,0.65); teamBandMats.push(bandM);
  function band(vm,x,y,z,rx,rz){
    var b=new THREE.Mesh(new THREE.CylinderGeometry(0.062,0.066,0.055,14),bandM);
    b.position.set(x,y,z); b.rotation.x=rx; if(rz)b.rotation.z=rz; vm.add(b);
  }
  band(gun,0.045,-0.27,0.27,0.7,-0.35);
  band(gun,-0.055,-0.26,-0.31,0.75,0.4);
  band(pistolVM,0.05,-0.28,0.17,0.7,-0.35);
  band(knifeVM,0.055,-0.16,0.17,0.7,-0.4);
})();
var viewModels=[gun,pistolVM,knifeVM];          /* 0 主武器步枪 · 1 副武器手枪 · 2 刀 */
var weaponFlashes=[muzzleFlash,pistolFlash,null];
rollPlayerAgent(); /* 封面先抽好本局特工，进局就用这个形象 */
var PLAYER_NAME=window.__WQ_NAME||"用户";
var ATK_NAMES=["bot1","bot2","bot3","bot4"];
var DEF_NAMES=["bot5","bot6","bot7","bot8","bot9"];
/* ===== 阵营标识：攻方统一红色系 / 守方统一蓝色系 =====
   袖标、肩甲、背心条纹、头带、脚下光圈、名字牌、小地图点、HUD 全部同色，
   一眼分清攻守；敌人头顶红色菱形标记，队友是青绿色菱形。 */
var TEAM_STYLE={
  atk:{main:0xff4655,dark:0xa31624,deep:0x6e0f1a,css:"#ff4655",soft:"#ff8b96",label:"攻方",colorName:"红队",dot:"🔴"},
  def:{main:0x2f8cff,dark:0x1756b8,deep:0x0f3a7d,css:"#4da3ff",soft:"#8fc6ff",label:"守方",colorName:"蓝队",dot:"🔵"}
};
var _letterTex={};
function teamLetterTex(team){
  if(_letterTex[team])return _letterTex[team];
  var st=TEAM_STYLE[team];
  var t=canvasTex(128,128,function(g){
    g.fillStyle=st.css; g.fillRect(0,0,128,128);
    g.strokeStyle="rgba(255,255,255,0.9)"; g.lineWidth=7; g.strokeRect(7,7,114,114);
    g.fillStyle="#ffffff"; g.font="900 74px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.textAlign="center"; g.textBaseline="middle";
    g.fillText(team==="atk"?"攻":"守",64,70);
  });
  _letterTex[team]=t; return t;
}
function nameplateSprite(name,team,isMate){
  var st=TEAM_STYLE[team];
  var tex=canvasTex(320,96,function(g){
    g.clearRect(0,0,320,96);
    var x=6,y=10,w=308,h=76,r=18;
    g.beginPath();
    g.moveTo(x+r,y); g.lineTo(x+w-r,y); g.arcTo(x+w,y,x+w,y+r,r);
    g.lineTo(x+w,y+h-r); g.arcTo(x+w,y+h,x+w-r,y+h,r);
    g.lineTo(x+r,y+h); g.arcTo(x,y+h,x,y+h-r,r);
    g.lineTo(x,y+r); g.arcTo(x,y,x+r,y,r); g.closePath();
    g.fillStyle=team==="atk"?"rgba(110,15,26,0.92)":"rgba(15,58,125,0.92)"; g.fill();
    g.lineWidth=isMate?5:7;
    g.strokeStyle=isMate?"#ffffff":(team==="atk"?"#ff8b96":"#ff4655"); g.stroke();
    /* 左侧阵营色块 + 攻/守字 */
    g.fillStyle=st.css; g.fillRect(x+10,y+10,58,h-20);
    g.fillStyle="#fff"; g.font="900 40px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.textAlign="center"; g.textBaseline="middle";
    g.fillText(team==="atk"?"攻":"守",x+39,y+h/2+2);
    g.textAlign="left";
    g.font="900 42px Arial,'PingFang SC',sans-serif";
    g.fillText(name,x+82,y+h/2-14);
    g.font="700 27px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.fillStyle=isMate?"#7cfcd4":"#ffb3ba";
    g.fillText(isMate?("队友 · "+st.label):("敌人 · "+st.label),x+84,y+h/2+24);
  });
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,
    depthTest:!isMate,depthWrite:false})); /* 队友名字牌隔墙可见，敌人要看见人才显示 */
  sp.scale.set(1.28,0.385,1);
  sp.renderOrder=isMate?12:8;
  return sp;
}
function markerSprite(isMate){
  /* 头顶菱形标记：敌人红色菱形带「!」，队友青绿色菱形；不要血条 */
  var tex=canvasTex(96,96,function(g){
    g.clearRect(0,0,96,96);
    g.beginPath(); g.moveTo(48,5); g.lineTo(88,48); g.lineTo(48,91); g.lineTo(8,48); g.closePath();
    g.fillStyle=isMate?"#14c8b8":"#ff2038"; g.fill();
    g.lineWidth=7; g.strokeStyle="#ffffff"; g.stroke();
    if(!isMate){
      g.fillStyle="#fff"; g.font="900 46px Arial"; g.textAlign="center"; g.textBaseline="middle";
      g.fillText("!",48,50);
    }else{
      g.beginPath(); g.arc(48,48,10,0,7); g.fillStyle="#ffffff"; g.fill();
    }
  });
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,
    depthTest:!isMate,depthWrite:false})); /* 队友标记透墙可见，敌人被墙挡住就隐藏 */
  sp.scale.set(0.3,0.3,1);
  sp.renderOrder=isMate?12:11;
  return sp;
}
function makeBotMesh(team,variant,name){
  /* 原创特工精细模型（正常人体比例，约 1.82 米）：
     青玉=青绿白治愈系（深青长发+玉簪+长袍外套+玉石），岚风=白蓝疾风系（白发+短外套+围巾）。
     阵营靠红色（攻）/蓝色（守）袖标、肩甲、背心条纹、头带、背部大字、脚下光圈、名字牌区分。 */
  var g=new THREE.Group();
  var healer=variant!=="wind";
  var isMate=team===S.playerTeam;
  var ts=TEAM_STYLE[team];
  var skins=[0xf2c9a4,0xe8b48c,0xd9a077,0xc98a5e];
  var skin=mat(skins[Math.floor(Math.random()*skins.length)],0.6);
  skin.bumpMap=skinBumpTex; skin.bumpScale=0.15;
  var main=fabricMat(healer?0xf0eee0:0x2b4f86,0.78);      /* 外套主色（布料织纹） */
  main.side=THREE.DoubleSide;
  var accent=fabricMat(healer?0x1f9d85:0x7fc4ff,0.7);     /* 特工点缀色 */
  accent.side=THREE.DoubleSide;
  var trim=fabricMat(healer?0x14685a:0xe9eff5,0.8);
  var pants=fabricMat(healer?0x275e54:0x27354d,0.88);
  var bootM=mat(healer?0x4a3b2c:0x1d2735,0.55);
  bootM.bumpMap=fabricTex.bump; bootM.bumpScale=0.25;
  var hairM=mat(healer?0x173f3a:0xf4f7fb,0.72);
  hairM.bumpMap=hairBumpTex; hairM.bumpScale=0.45;         /* 发丝纹理 */
  var teamM=fabricMat(ts.main,0.55), teamDark=fabricMat(ts.dark,0.7), teamDeep=fabricMat(ts.deep,0.8);
  var darkM=mat(0x22262c,0.5,0.4), goldM=stdMat({color:0xc9a24b,roughness:0.3,metalness:0.95,envMapIntensity:1.25});
  var whiteM=mat(0xffffff,0.5);
  function P(parent,geo,material,x,y,z,shadow){
    var m=new THREE.Mesh(geo,material);
    m.position.set(x,y,z);
    if(shadow)m.castShadow=true;
    parent.add(m); return m;
  }
  function cap(parent,r,len,material,x,y,z,shadow){
    return P(parent,new THREE.CapsuleGeometry(r,len,4,12),material,x,y,z,shadow);
  }
  function box(parent,w,h,d,material,x,y,z,shadow){
    return P(parent,new THREE.BoxGeometry(w,h,d),material,x,y,z,shadow);
  }
  function sph(parent,r,material,x,y,z,sx,sy,sz,shadow){
    var m=P(parent,new THREE.SphereGeometry(r,18,14),material,x,y,z,shadow);
    m.scale.set(sx||1,sy||1,sz||1); return m;
  }
  /* ---------- 腿：大腿/膝盖/小腿/靴子，关节枢轴在髋与膝 ---------- */
  function makeLeg(side){
    var hip=new THREE.Group(); hip.position.set(0.105*side,0.96,0); g.add(hip);
    cap(hip,0.088,0.24,pants,0,-0.20,0,true);                       /* 大腿 */
    sph(hip,0.082,pants,0,-0.42,0,1,0.9,1);                         /* 膝关节 */
    var kneePad=sph(hip,0.075,accent,0,-0.42,-0.055,1.05,1.1,0.62);/* 护膝 */
    var shin=new THREE.Group(); shin.position.y=-0.42; hip.add(shin);
    cap(shin,0.066,0.24,pants,0,-0.20,0,true);                      /* 小腿 */
    box(shin,0.024,0.22,0.07,teamM,0.070*side,-0.20,0);             /* 小腿外侧阵营色条 */
    var boot=box(shin,0.115,0.10,0.28,bootM,0,-0.49,-0.045,true);   /* 靴子 */
    sph(shin,0.058,bootM,0,-0.50,-0.18,0.95,0.8,1);                 /* 鞋头 */
    box(shin,0.12,0.035,0.30,darkM,0,-0.545,-0.045);                /* 鞋底 */
    box(shin,0.125,0.05,0.13,teamDark,0,-0.435,0.01);               /* 靴筒阵营色带 */
    return {hip:hip,shin:shin};
  }
  var legL=makeLeg(-1), legR=makeLeg(1);
  /* ---------- 髋部 / 腰带 ---------- */
  var hips=new THREE.Group(); g.add(hips);
  sph(hips,0.165,pants,0,0.99,0,1.22,0.8,0.92,true);                /* 骨盆 */
  var belt=P(hips,new THREE.CylinderGeometry(0.19,0.20,0.085,18),darkM,0,1.065,0,true);
  belt.scale.z=0.82;
  box(hips,0.09,0.06,0.03,goldM,0,1.065,-0.16);                     /* 腰带扣 */
  box(hips,0.10,0.14,0.07,teamDeep,-0.20,0.98,0.02);                /* 腰包 */
  box(hips,0.10,0.14,0.07,teamDeep,0.20,0.98,0.02);
  if(healer){
    /* 长袍下摆（后侧与两侧垂落，前面开衩露腿）+ 青绿腰封 + 飘带 */
    var skirt=P(hips,new THREE.CylinderGeometry(0.23,0.335,0.58,18,1,true,Math.PI+0.5,Math.PI*2-1.0),
      main,0,0.74,0.02,true);
    P(hips,new THREE.CylinderGeometry(0.335,0.35,0.055,18,1,true,Math.PI+0.5,Math.PI*2-1.0),
      accent,0,0.47,0.02);
    var sash=P(hips,new THREE.TorusGeometry(0.20,0.045,10,22),accent,0,1.10,0);
    sash.rotation.x=Math.PI/2; sash.scale.set(1,0.85,1);
    box(hips,0.07,0.34,0.025,accent,-0.17,0.86,-0.10).rotation.z=0.14;
    box(hips,0.07,0.28,0.025,trim,0.18,0.88,-0.08).rotation.z=-0.18;
  }else{
    var hem2=P(hips,new THREE.CylinderGeometry(0.215,0.24,0.14,18,1,true),
      main,0,1.02,0,true);
    hem2.scale.z=0.84;
  }
  /* ---------- 躯干（枢轴在腰，可前倾/扭转） ---------- */
  var torso=new THREE.Group(); torso.position.y=1.04; g.add(torso);
  var abdomen=P(torso,new THREE.CylinderGeometry(0.175,0.155,0.30,16),main,0,0.13,0,true);
  abdomen.scale.z=0.76;
  var chest=sph(torso,0.205,main,0,0.36,0,1.08,0.98,0.78,true);     /* 胸腔 */
  var shoulderBar=cap(torso,0.080,0.26,main,0,0.44,0,true);
  shoulderBar.rotation.z=Math.PI/2;
  /* 内衬 + 拉链/交领 */
  if(healer){
    var innerL=box(torso,0.13,0.42,0.03,accent,-0.065,0.30,-0.145); innerL.rotation.z=0.16;
    var innerR=box(torso,0.13,0.42,0.03,accent,0.065,0.30,-0.145);  innerR.rotation.z=-0.16;
  }else{
    box(torso,0.20,0.44,0.03,trim,0,0.30,-0.15);
    box(torso,0.025,0.44,0.035,darkM,0,0.30,-0.16);
  }
  /* 战术背心：阵营色前/后板 + 亮条纹 + 弹匣包（攻红守蓝，一眼认出） */
  var vestF=box(torso,0.36,0.40,0.075,teamDeep,0,0.28,-0.165,true); vestF.rotation.x=0.05;
  box(torso,0.37,0.085,0.085,teamM,0,0.40,-0.17);
  box(torso,0.37,0.045,0.085,whiteM,0,0.335,-0.17);
  [-0.12,0,0.12].forEach(function(px){
    box(torso,0.10,0.15,0.06,teamDark,px,0.13,-0.20);
    box(torso,0.10,0.035,0.065,teamM,px,0.205,-0.20);
  });
  var frontLetter=P(torso,new THREE.PlaneGeometry(0.13,0.13),
    new THREE.MeshBasicMaterial({map:teamLetterTex(team)}),0,0.40,-0.216);
  frontLetter.rotation.y=Math.PI;
  /* 背包 + 背部阵营大字（队友多从背后看，字要够大） */
  var pack=sph(torso,0.19,healer?fabricMat(0x9fc4b2,0.9):fabricMat(0x33507c,0.9),0,0.30,0.21,1.0,1.18,0.58,true);
  box(torso,0.30,0.07,0.05,teamM,0,0.50,0.28);
  var backLetter=P(torso,new THREE.PlaneGeometry(0.30,0.30),
    new THREE.MeshBasicMaterial({map:teamLetterTex(team)}),0,0.28,0.33);
  /* 衣领 / 围巾 / 玉石吊坠 */
  if(healer){
    var collar=P(torso,new THREE.TorusGeometry(0.115,0.045,10,20),accent,0,0.50,0);
    collar.rotation.x=Math.PI/2.15;
    var jade=sph(torso,0.045,new THREE.MeshStandardMaterial({color:0x7fe0c3,
      emissive:0x1e9a72,emissiveIntensity:1.1,roughness:0.2}),0,0.47,-0.155,1,1.25,0.7);
    var hairBack=cap(torso,0.135,0.52,hairM,0,0.16,0.24,true);      /* 垂到腰背的长发 */
    hairBack.scale.z=0.55;
  }else{
    var scarf=P(torso,new THREE.TorusGeometry(0.125,0.055,10,20),trim,0,0.50,0);
    scarf.rotation.x=Math.PI/2.1;
  }
  var scarfTail=null;
  if(!healer){
    scarfTail=new THREE.Group(); scarfTail.position.set(0.13,0.50,0.10); torso.add(scarfTail);
    box(scarfTail,0.13,0.52,0.025,trim,0,-0.26,0.06,true);
    box(scarfTail,0.13,0.07,0.03,accent,0,-0.50,0.06);
  }
  /* ---------- 头：五官 + 发型 + 阵营色头带 ---------- */
  var headG=new THREE.Group(); headG.position.y=0.50; torso.add(headG); /* 世界 y≈1.54 */
  P(headG,new THREE.CylinderGeometry(0.052,0.06,0.12,12),skin,0,0.01,0); /* 脖子 */
  var head=sph(headG,0.135,skin,0,0.165,0,0.92,1.12,0.98,true);
  sph(headG,0.085,skin,0,0.075,-0.035,0.95,0.85,0.9);               /* 下颌 */
  sph(headG,0.032,skin,-0.125,0.16,0,0.55,1,0.75);                  /* 耳朵 */
  sph(headG,0.032,skin,0.125,0.16,0,0.55,1,0.75);
  sph(headG,0.026,skin,0,0.145,-0.132,0.8,1.15,0.9);                /* 鼻子 */
  var eyeM=mat(healer?0x0f5a4a:0x1b4f8a,0.15); eyeM.envMapIntensity=1.1;
  [-1,1].forEach(function(s){
    sph(headG,0.023,whiteM,0.049*s,0.195,-0.117,1,1.15,0.6);        /* 眼白 */
    sph(headG,0.0125,eyeM,0.049*s,0.197,-0.133,1,1.2,0.6);          /* 虹膜 */
    var brow=box(headG,0.052,0.011,0.012,hairM,0.05*s,0.242,-0.122);
    brow.rotation.z=-0.14*s;                                        /* 眉毛 */
    var lash=box(headG,0.046,0.008,0.01,darkM,0.049*s,0.222,-0.126);
    lash.rotation.z=0.1*s;
  });
  box(headG,0.042,0.010,0.012,mat(healer?0xb85a52:0x9a5a4a,0.6),0,0.072,-0.118); /* 嘴 */
  if(healer){
    sph(headG,0.03,mat(0xe89a8a,0.9),-0.082,0.125,-0.10,1,0.7,0.5); /* 腮红 */
    sph(headG,0.03,mat(0xe89a8a,0.9),0.082,0.125,-0.10,1,0.7,0.5);
  }
  /* 阵营色头带（额头一圈，攻红守蓝） */
  var band=P(headG,new THREE.TorusGeometry(0.132,0.026,10,26),teamM,0,0.245,0);
  band.rotation.x=Math.PI/2-0.16; band.scale.set(0.94,1,1);
  box(headG,0.07,0.05,0.02,whiteM,0,0.262,-0.128).rotation.x=-0.16;
  if(healer){
    /* 深青长发：发顶 + 刘海 + 两侧垂发 + 发髻 + 玉簪 */
    var hairTop=sph(headG,0.145,hairM,0,0.205,0.022,0.98,1.02,1.02,true);
    sph(headG,0.13,hairM,0,0.29,-0.055,1.0,0.55,0.85);               /* 刘海 */
    [-1,1].forEach(function(s){
      var strand=cap(headG,0.042,0.34,hairM,0.125*s,-0.02,-0.055,true);
      strand.rotation.z=0.07*s;
      sph(headG,0.028,goldM,0.135*s,-0.24,-0.055);                   /* 发尾金铃 */
    });
    sph(headG,0.075,hairM,0,0.36,0.075,1,0.9,1,true);                /* 发髻 */
    var pin=P(headG,new THREE.CylinderGeometry(0.011,0.016,0.34,8),
      new THREE.MeshStandardMaterial({color:0x7fe0c3,emissive:0x1e7a5e,emissiveIntensity:0.7,roughness:0.3}),
      0.05,0.38,0.075);
    pin.rotation.z=Math.PI/2.25;
    sph(headG,0.026,new THREE.MeshStandardMaterial({color:0x7fe0c3,emissive:0x1e9a72,emissiveIntensity:1}),
      0.20,0.315,0.075);
  }else{
    /* 白色利落短发：发顶 + 上扬发束 + 蓝色挑染 */
    sph(headG,0.145,hairM,0,0.215,0.025,0.98,0.95,1.02,true);
    sph(headG,0.125,mat(0x2c3a4e,0.85),0,0.17,0.045,1.0,0.95,1.0);   /* 两侧剃短的底发 */
    var spikes=[[-0.10,0.36,-0.02,-0.55],[ -0.035,0.42,-0.03,-0.2],[0.04,0.43,-0.02,0.18],
                [0.11,0.37,0.0,0.55],[-0.07,0.38,0.07,-0.35],[0.08,0.39,0.07,0.35],[0,0.40,0.09,0]];
    spikes.forEach(function(sp,i){
      var cone=P(headG,new THREE.ConeGeometry(0.052,0.24,8),i===3?accent:hairM,sp[0],sp[1],sp[2],true);
      cone.rotation.z=sp[3]; cone.rotation.x=0.42;
    });
    var fringe=box(headG,0.20,0.07,0.05,hairM,0.01,0.285,-0.105);
    fringe.rotation.z=-0.12; fringe.rotation.x=0.25;
  }
  /* ---------- 手臂：肩甲（阵营色）/ 上臂袖标 / 肘 / 前臂 / 手套 ---------- */
  function makeArm(side){
    var sh=new THREE.Group(); sh.position.set(0.25*side,0.435,0); torso.add(sh);
    sph(sh,0.088,teamM,0.03*side,0.03,0,1.15,0.82,1.15,true);       /* 肩甲 */
    box(sh,0.14,0.035,0.18,teamDark,0.035*side,-0.04,0);
    cap(sh,0.070,0.17,main,0,-0.15,0,true);                          /* 上臂 */
    var armband=P(sh,new THREE.CylinderGeometry(0.082,0.082,0.10,14),teamM,0,-0.11,0);
    P(sh,new THREE.CylinderGeometry(0.084,0.084,0.028,14),whiteM,0,-0.11,0); /* 袖标白线 */
    sph(sh,0.058,main,0,-0.30,0);                                    /* 肘关节 */
    var fore=new THREE.Group(); fore.position.y=-0.30; sh.add(fore);
    if(healer){
      var wide=P(fore,new THREE.CylinderGeometry(0.055,0.105,0.24,14,1,true),
        main,0,-0.12,0,true);
      P(fore,new THREE.TorusGeometry(0.10,0.018,8,18),accent,0,-0.235,0).rotation.x=Math.PI/2;
    }else{
      cap(fore,0.056,0.15,skin,0,-0.13,0,true);
      var guard=P(fore,new THREE.CylinderGeometry(0.068,0.062,0.16,12),accent,0,-0.12,0);
      guard.scale.z=0.9;
    }
    var gloveM=stdMat({color:healer?0x2f8f7a:0x2b4f86,map:gloveTex.map,bumpMap:gloveTex.bump,bumpScale:0.55,roughness:0.85});
    sph(fore,0.058,gloveM,0,-0.29,0,0.9,1.15,1.05,true);             /* 手套 */
    cap(fore,0.020,0.05,gloveM,0.035*side,-0.30,-0.045).rotation.x=0.9; /* 拇指 */
    return {sh:sh,fore:fore};
  }
  var armL=makeArm(-1), armR=makeArm(1);
  /* ---------- 步枪（双手持枪姿势，枪身带阵营色条） ---------- */
  var rifle=new THREE.Group(); torso.add(rifle);
  var _wm=weaponMats(); var gunM=_wm.polymer, gunM2=_wm.polymerLight;
  box(rifle,0.065,0.11,0.42,gunM,0,0,0,true);                        /* 机匣 */
  box(rifle,0.075,0.095,0.28,gunM2,0,-0.005,-0.30,true);             /* 护木 */
  box(rifle,0.082,0.035,0.28,teamM,0,0.045,-0.30);                   /* 护木阵营色条 */
  P(rifle,new THREE.CylinderGeometry(0.018,0.018,0.24,10),gunM,0,0.015,-0.54).rotation.x=Math.PI/2;
  P(rifle,new THREE.CylinderGeometry(0.027,0.027,0.09,10),gunM2,0,0.015,-0.68).rotation.x=Math.PI/2;
  box(rifle,0.05,0.16,0.075,gunM,0,-0.13,-0.02).rotation.x=0.22;     /* 弹匣 */
  box(rifle,0.045,0.13,0.06,gunM2,0,-0.11,0.10).rotation.x=-0.4;     /* 握把 */
  box(rifle,0.055,0.085,0.22,gunM,0,-0.015,0.27,true);               /* 枪托 */
  box(rifle,0.04,0.07,0.09,gunM2,0,0.095,0.02);                      /* 瞄具 */
  sph(rifle,0.012,new THREE.MeshBasicMaterial({color:0xff2a2a}),0,0.10,0.07);
  box(rifle,0.04,0.09,0.05,gunM2,0,-0.09,-0.28).rotation.x=-0.1;     /* 前握把 */
  /* ---------- 脚下阵营光圈 + 名字牌 + 标记 + 血条 ---------- */
  var ring=P(g,new THREE.RingGeometry(0.40,0.56,36),
    new THREE.MeshBasicMaterial({color:ts.main,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}),
    0,0.135,0);
  ring.rotation.x=-Math.PI/2; ring.renderOrder=3;
  var disc=P(g,new THREE.CircleGeometry(0.40,36),
    new THREE.MeshBasicMaterial({color:ts.main,transparent:true,opacity:0.18,depthWrite:false}),0,0.12,0);
  disc.rotation.x=-Math.PI/2; disc.renderOrder=2;
  var plate=nameplateSprite(name||"bot",team,isMate);
  plate.position.y=2.22; g.add(plate);
  var marker=markerSprite(isMate);
  marker.position.y=2.60; g.add(marker);
  g.userData={plate:plate,marker:marker,ring:ring,disc:disc,isMate:isMate,
    torso:torso,headG:headG,armL:armL,armR:armR,legL:legL,legR:legR,rifle:rifle,
    hips:hips,scarfTail:scarfTail,healer:healer};
  scene.add(g);
  return g;
}
/* 人物动画：行走摆腿（带屈膝）+ 持枪摆臂 + 躯干扭转/起伏；站立呼吸；
   看见敌人时举枪瞄准；下包/拆包时蹲下伸手。speed 为实际移动速度 m/s。 */
function animateBot(bot,dt,speed,aiming,channeling){
  var u=bot.mesh.userData;
  if(bot.animPhase==null){bot.animPhase=Math.random()*6;bot.speedSm=0;bot.aimSm=0;bot.crouchSm=0;}
  bot.speedSm+=(speed-bot.speedSm)*Math.min(1,dt*8);
  bot.aimSm+=((aiming?1:0)-bot.aimSm)*Math.min(1,dt*7);
  bot.crouchSm+=((channeling?1:0)-bot.crouchSm)*Math.min(1,dt*6);
  var sp=bot.speedSm, run=Math.min(1,sp/5.2);
  bot.animPhase+=dt*(2.2+sp*1.55);
  var ph=bot.animPhase, t=performance.now()/1000+bot.bob;
  var swing=Math.sin(ph)*0.62*run, swing2=Math.sin(ph+Math.PI)*0.62*run;
  var crouch=bot.crouchSm, aim=bot.aimSm*(1-crouch);
  /* 腿：摆动 + 抬腿屈膝；蹲下时双腿折叠 */
  u.legL.hip.rotation.x=swing*(1-crouch)+1.18*crouch;
  u.legR.hip.rotation.x=swing2*(1-crouch)+1.02*crouch;
  u.legL.shin.rotation.x=(-Math.max(0,Math.sin(ph-0.7))*0.95*run-0.06)*(1-crouch)-1.85*crouch;
  u.legR.shin.rotation.x=(-Math.max(0,Math.sin(ph+Math.PI-0.7))*0.95*run-0.06)*(1-crouch)-1.62*crouch;
  u.legL.hip.rotation.z=0.03+0.16*crouch;
  u.legR.hip.rotation.z=-0.03-0.16*crouch;
  /* 身体起伏与前倾 */
  var bobY=Math.abs(Math.cos(ph))*0.055*run+Math.sin(t*1.7)*0.008*(1-run);
  bot.mesh.position.y=bobY-0.40*crouch;
  u.torso.rotation.x=(-0.10*run-0.34*aim+Math.sin(t*1.7)*0.012*(1-run))*(1-crouch)-0.52*crouch;
  u.torso.rotation.y=Math.sin(ph)*0.10*run*(1-crouch);
  u.torso.rotation.z=Math.sin(ph)*0.045*run;
  u.hips.rotation.y=-Math.sin(ph)*0.07*run;
  u.headG.rotation.x=0.10*run+0.06*aim-0.30*crouch+Math.sin(t*0.9)*0.03*(1-run);
  u.headG.rotation.y=Math.sin(t*0.6)*0.10*(1-run)*(1-aim);
  /* 手臂持枪：跑动时随步伐小幅摆动，瞄准时抬枪贴腮，蹲下时伸手够包 */
  var armSwing=Math.sin(ph)*0.13*run;
  u.armR.sh.rotation.x=(-0.25+armSwing+0.32*aim)*(1-crouch)+0.75*crouch;
  u.armR.sh.rotation.z=-0.20-0.06*aim;
  u.armR.fore.rotation.x=(1.90-armSwing*0.7-0.18*aim)*(1-crouch)+0.30*crouch;
  u.armL.sh.rotation.x=(1.15-armSwing+0.22*aim)*(1-crouch)+1.05*crouch;
  u.armL.sh.rotation.z=0.45-0.10*aim;
  u.armL.fore.rotation.x=(0.18+armSwing*0.6+0.10*aim)*(1-crouch)+0.15*crouch;
  /* 步枪随手臂：待机低持、瞄准抬起、蹲下放低 */
  u.rifle.position.set(0.13-0.02*aim,0.24+0.13*aim+Math.sin(ph*2)*0.012*run-0.30*crouch,-0.30-0.03*aim);
  u.rifle.rotation.x=-0.10*(1-aim)+0.02*aim-0.45*crouch;
  u.rifle.rotation.y=0.05*(1-aim);
  if(u.scarfTail){
    u.scarfTail.rotation.x=-(0.35+run*0.75+Math.sin(ph)*0.16*run+Math.sin(t*2.3)*0.06);
    u.scarfTail.rotation.z=Math.sin(ph)*0.14*run;
  }
  /* 头顶标记随距离缩放：远处放大保证认得出，近处不挡视线 */
  var distC=camera.position.distanceTo(bot.mesh.position);
  var mf=Math.max(0.8,Math.min(2.6,0.65+distC*0.045));
  u.plate.scale.set(1.28*mf,0.385*mf,1);
  u.plate.position.y=2.22+(mf-1)*0.20;
  u.marker.scale.set(0.3*mf,0.3*mf,1);
  u.marker.position.y=2.60+(mf-1)*0.38+Math.sin(t*3.2)*0.05;
  if(!u.isMate){
    /* 敌人标记不透视：被墙挡住（无视线）就隐藏 */
    var seen=hasLOS(camera.position,new THREE.Vector3(bot.pos.x,1.55,bot.pos.z));
    u.plate.visible=seen; u.marker.visible=seen;
  }
  var pulse=1+Math.sin(t*3.2)*0.06;
  u.ring.scale.set(pulse,pulse,1);
}
var bots=[];
/* 守方分守三点的位置：敌人守方 5 人 = A2 B1 C2；队友守方 4 人 = A1 B1 C1 + 中路补位 1 */
var DEF_GUARD_FOE=[[-36,-27],[-34,-15],[4,-28],[36,-27],[34,-15]];
var DEF_GUARD_MATE=[[-36,-27],[4,-28],[36,-27],[-6.5,-33]];
function spawnBots(){
  if(window.__WQ_NET&&__WQ_NET.on&&__WQ_NET.roster){__WQ_NET.spawnRoster();return;}
  bots.forEach(function(b){scene.remove(b.mesh);});
  bots=[];
  /* 5v5：玩家 + bot1-bot4 队友 vs bot5-bot9 敌人；谁攻谁守由本局抽签决定。
     每回合攻方全队在攻方家（南）出生，守方全队在守方家（北）出生，两边分开；
     守方人机出生后分头去 A/B/C 三点驻守。 */
  var mateTeam=S.playerTeam, foeTeam=enemyTeam();
  var atkIdx=0,defIdx=0;
  function addBot(name,team){
    var pos,yaw,home=null;
    if(team==="atk"){
      /* V 形站位：玩家在后排中间，队友在前方入镜（手机竖屏也能看见） */
      var spots=(S.playerTeam==="atk")?
        [[-2.6,40.6],[-1.3,39.4],[1.3,39.4],[2.6,40.6]]:
        [[-2.6,40.6],[-1.3,39.4],[0,38.6],[1.3,39.4],[2.6,40.6]];
      var sp=spots[atkIdx++%spots.length];
      pos=new THREE.Vector3(sp[0],0,sp[1]); yaw=0;
    }else{
      var spots2=(S.playerTeam==="def")?
        [[-2.6,-40.6],[-1.3,-39.4],[1.3,-39.4],[2.6,-40.6]]:
        [[-2.6,-40.6],[-1.3,-39.4],[0,-38.6],[1.3,-39.4],[2.6,-40.6]];
      var sp2=spots2[defIdx%spots2.length];
      pos=new THREE.Vector3(sp2[0],0,sp2[1]); yaw=Math.PI;
      var guards=(team===S.playerTeam)?DEF_GUARD_MATE:DEF_GUARD_FOE;
      var gd=guards[defIdx%guards.length];
      home=new THREE.Vector3(gd[0],0,gd[1]);
      defIdx++;
    }
    var variant=Math.random()<0.5?"healer":"wind"; /* 人机随机分配两种特工形象 */
    bots.push({name:name,team:team,hp:100,alive:true,mesh:makeBotMesh(team,variant,name),
      variant:variant,variantLabel:AGENTS[variant].name,
      pos:pos,yaw:yaw,path:[],pathI:0,slot:0,
      shootCd:0,reaction:0,burst:0,strafeDir:1,strafeT:Math.random()*2,home:home,
      defusing:0,planting:0,kills:0,deaths:0,bob:Math.random()*6,repathT:Math.random()*0.5,pathTarget:null,
      animPhase:Math.random()*6,speedSm:0,aimSm:0,crouchSm:0,prevX:pos.x,prevZ:pos.z});
  }
  ATK_NAMES.forEach(function(n){addBot(n,mateTeam);});
  DEF_NAMES.forEach(function(n){addBot(n,foeTeam);});
  bots.forEach(function(b,i){b.slot=i%5;b.mesh.position.copy(b.pos);b.mesh.rotation.y=b.yaw;});
}
var S={phase:"menu",scoreAtk:0,scoreDef:0,round:1,time:100,planted:false,plantSite:null,
  spikePos:null,defuseProgress:0,rush:"A",playerHp:100,playerAlive:true,kills:0,deaths:0,money:800,armor:100,
  playerTeam:"atk",enemySite:"A"}; /* playerTeam 每局进游戏随机抽签：atk 攻方 / def 守方 */
function enemyTeam(){return S.playerTeam==="atk"?"def":"atk";}
function teamName(t){return t==="atk"?"攻方":"守方";}
var player={pos:new THREE.Vector3(0,0,42),yaw:0,pitch:0,vy:0,y:0,grounded:true,groundY:0};
var keys={},firing=false,plantHeld=false;
var plantProgress=0,defuseProgress=0,reloadT=0,fireCd=0,recoil=0,shake=0; /* defuseProgress=玩家拆包进度0..1 */
var crouch=0,plantingNow=false; /* 下包/拆包自动蹲下不能动：crouch 0=站立 1=完全蹲下，平滑过渡 */
/* ===== 武器系统：主武器 / 副武器 / 刀三槽位，按 B 买枪换装 =====
   商店：3 把手枪、3 把冲锋枪、3 把步枪、3 把狙击枪，伤害/射速/弹匣各不相同。
   买手枪替换副武器，买冲锋枪/步枪/狙击枪替换主武器，刀保留；
   回合间保留已购武器（弹药补满），死亡掉枪回默认。狙击枪右键开镜，
   不开镜散布大、开镜几乎指哪打哪。伤害按 100 血 FPS 强度设计。 */
var DEFAULT_RIFLE={id:"rifle",cat:"步枪",slot:0,name:"主武器 · 突击步枪",short:"突击步枪",price:0,
  mag:30,reserveMax:90,auto:true,cd:0.11,reloadT:1.7,head:120,body:36,leg:28,spread:0.012,speed:5.4,
  kick:0.55,tint:0x363b41,accent:0xa07e54,vmLen:1,sound:"rifle"};
var DEFAULT_PISTOL={id:"pistol",cat:"手枪",slot:1,name:"副武器 · 制式手枪",short:"制式手枪",price:0,
  mag:13,reserveMax:39,auto:false,cd:0.24,reloadT:1.25,head:78,body:26,leg:22,spread:0.016,speed:5.75,
  kick:0.75,tint:0x2e3237,sound:"pistol"};
var KNIFE_DEF={id:"knife",cat:"近战",slot:2,name:"战术匕首 · 近战",short:"战术匕首",price:0,
  mag:0,reserveMax:0,auto:false,cd:0.42,reloadT:0,head:55,body:55,leg:55,spread:0,speed:6.4,kick:0,tint:0xc8d2da,vmLen:1,sound:"knife"};
var GUN_SHOP=[
  {id:"p9",cat:"手枪",slot:1,name:"副武器 · 夜莺 P9",short:"夜莺 P9",price:400,
   mag:15,reserveMax:45,auto:false,cd:0.21,reloadT:1.15,head:84,body:28,leg:23,spread:0.014,speed:5.8,
   kick:0.7,tint:0x2c3e46,sound:"pistol"},
  {id:"b93",cat:"手枪",slot:1,name:"副武器 · 连珠 B93",short:"连珠 B93",price:650,
   mag:20,reserveMax:60,auto:true,cd:0.09,reloadT:1.4,head:60,body:20,leg:16,spread:0.026,speed:5.75,
   kick:0.45,tint:0x3d3428,sound:"smg"},
  {id:"r45",cat:"手枪",slot:1,name:"副武器 · 重锤 R45",short:"重锤 R45",price:700,
   mag:8,reserveMax:32,auto:false,cd:0.34,reloadT:1.5,head:110,body:45,leg:36,spread:0.02,speed:5.65,
   kick:1.05,tint:0x4a4038,sound:"pistol"},
  {id:"smg9",cat:"冲锋枪",slot:0,name:"主武器 · 蜂鸟 SMG-9",short:"蜂鸟 SMG-9",price:1200,
   mag:32,reserveMax:96,auto:true,cd:0.075,reloadT:1.6,head:62,body:24,leg:19,spread:0.024,speed:5.65,
   kick:0.4,tint:0x2e4038,accent:0x51665a,vmLen:0.82,sound:"smg"},
  {id:"k7",cat:"冲锋枪",slot:0,name:"主武器 · 影刺 K-7",short:"影刺 K-7",price:1500,
   mag:35,reserveMax:105,auto:true,cd:0.068,reloadT:1.5,head:66,body:23,leg:18,spread:0.028,speed:5.6,
   kick:0.38,tint:0x33283f,accent:0x2fd6c8,vmLen:0.88,sound:"smg"},
  {id:"vx90",cat:"冲锋枪",slot:0,name:"主武器 · 旋风 VX-90",short:"旋风 VX-90",price:1900,
   mag:50,reserveMax:150,auto:true,cd:0.06,reloadT:2.0,head:58,body:21,leg:17,spread:0.032,speed:5.55,
   kick:0.34,tint:0x27384a,accent:0xe07b39,vmLen:0.95,sound:"smg"},
  {id:"r47",cat:"步枪",slot:0,name:"主武器 · 裂风 R-47",short:"裂风 R-47",price:2700,
   mag:30,reserveMax:90,auto:true,cd:0.115,reloadT:1.9,head:140,body:38,leg:30,spread:0.015,speed:5.35,
   kick:0.68,tint:0x4a3a2c,accent:0x8a5f3a,vmLen:1.04,sound:"rifle"},
  {id:"ar9",cat:"步枪",slot:0,name:"主武器 · 莲心 AR-9",short:"莲心 AR-9",price:2900,
   mag:25,reserveMax:100,auto:true,cd:0.095,reloadT:1.6,head:132,body:35,leg:27,spread:0.011,speed:5.42,
   kick:0.58,tint:0x1f3d3a,accent:0xe8b64c,vmLen:0.97,sound:"rifle"},
  {id:"m4c",cat:"步枪",slot:0,name:"主武器 · 守望 M4-契",short:"守望 M4-契",price:3100,
   mag:30,reserveMax:90,auto:true,cd:0.10,reloadT:1.7,head:124,body:34,leg:27,spread:0.009,speed:5.45,
   kick:0.5,tint:0x2c3644,accent:0x5a6c7e,vmLen:1,sound:"rifle"},
  {id:"l96",cat:"狙击枪",slot:0,name:"主武器 · 斥候 L96 轻狙",short:"斥候 L96",price:2500,
   mag:5,reserveMax:20,auto:false,cd:1.15,reloadT:2.4,head:170,body:72,leg:52,spread:0.055,scopeSpread:0.0006,
   scopeFov:34,speed:5.3,kick:1.15,tint:0x37473a,accent:0x5c7050,vmLen:1.18,sound:"sniper"},
  {id:"sr7",cat:"狙击枪",slot:0,name:"主武器 · 鹰眼 SR-7",short:"鹰眼 SR-7",price:3600,
   mag:6,reserveMax:24,auto:false,cd:1.35,reloadT:2.6,head:240,body:105,leg:78,spread:0.062,scopeSpread:0.0005,
   scopeFov:29,speed:5.22,kick:1.32,tint:0x1d2c46,accent:0x9fb6cc,vmLen:1.23,sound:"sniper"},
  {id:"awmx",cat:"狙击枪",slot:0,name:"主武器 · 雷霆 AWM-X 重狙",short:"雷霆 AWM-X",price:4700,
   mag:5,reserveMax:15,auto:false,cd:1.6,reloadT:2.8,head:320,body:150,leg:110,spread:0.07,scopeSpread:0.0004,
   scopeFov:25,speed:5.15,kick:1.5,tint:0x23282e,accent:0x3c4652,vmLen:1.28,sound:"sniper"},
  {id:"knife2",cat:"近战",slot:2,name:"近战 · 契约短刀",short:"契约短刀",price:300,
   mag:0,reserveMax:0,auto:false,cd:0.36,reloadT:0,head:70,body:70,leg:70,spread:0,speed:6.55,
   kick:0,tint:0x2fd6c8,vmLen:1.18,sound:"knife"},
  {id:"knife3",cat:"近战",slot:2,name:"近战 · 莲刃",short:"莲刃",price:650,
   mag:0,reserveMax:0,auto:false,cd:0.4,reloadT:0,head:95,body:95,leg:95,spread:0,speed:6.7,
   kick:0,tint:0xe8b64c,vmLen:1.35,sound:"knife"}
];
function equipDef(def){
  var w={}; for(var k in def)w[k]=def[k];
  w.ammo=def.mag; w.reserve=def.reserveMax;
  return w;
}
var WEAPONS=[equipDef(DEFAULT_RIFLE),equipDef(DEFAULT_PISTOL),equipDef(KNIFE_DEF)];
var buyOpen=false,scoped=false,scopeHeld=false,scopeTouch=false;
function applyWeaponLook(){ /* 第一人称模型随已购武器变：染色/枪长/狙击镜 */
  var p=WEAPONS[0],s=WEAPONS[1];
  if(riflePolymerMat)riflePolymerMat.color.setHex(p.tint||0x363b41);
  if(rifleTanMat)rifleTanMat.color.setHex(p.accent||0xa07e54);
  if(pistolPolymerMat)pistolPolymerMat.color.setHex(s.tint||0x2e3237);
  if(rifleScopeMesh)rifleScopeMesh.visible=!!p.scopeFov;
  gun.scale.set(0.58,0.58,0.58*(p.vmLen||1));
  pistolVM.scale.set(0.88,0.88,0.88*(s.vmLen||1));
  var kv=WEAPONS[2];
  if(window.__WQ_KNIFE){__WQ_KNIFE.bladeMat.color.setHex(kv.tint||0xc8d2da);
    __WQ_KNIFE.blade.scale.set(1,kv.vmLen||1,0.3);}
  var bs=$("btnScope"); if(bs)bs.style.display=p.scopeFov?"block":"none";
}
function resetLoadout(){ /* 死亡掉枪 / 新比赛：回默认步枪+手枪+战术匕首 */
  WEAPONS[0]=equipDef(DEFAULT_RIFLE);
  WEAPONS[1]=equipDef(DEFAULT_PISTOL);
  WEAPONS[2]=equipDef(KNIFE_DEF);
  scopeHeld=false; scopeTouch=false; scoped=false;
  applyWeaponLook();
}
var curWeapon=0, switchT=0, swingT=0, triggerPressed=false, playerMoving=false, bobPhase=0;
/* ===== 键位：主流 FPS 默认，可在 Esc 设置里改键并保存 ===== */
var DEFAULT_BINDS={forward:"KeyW",back:"KeyS",left:"KeyA",right:"KeyD",jump:"Space",
  crouch:"ControlLeft",walk:"ShiftLeft",reload:"KeyR",plant:"KeyF",buy:"KeyB",
  weapon1:"Digit1",weapon2:"Digit2",weapon3:"Digit3",scoreboard:"Tab"};
var ACTION_LABELS={forward:"向前移动",back:"向后移动",left:"向左移动",right:"向右移动",
  jump:"跳跃",crouch:"蹲下",walk:"慢走 / 静步",reload:"换弹",plant:"下包 / 拆包（按住）",buy:"购买菜单",
  weapon1:"主武器步枪",weapon2:"副武器手枪",weapon3:"刀",scoreboard:"记分板（按住）"};
var binds={}, listeningAction=null, savedQuality=bootQuality;
(function loadSettings(){
  for(var k in DEFAULT_BINDS)binds[k]=DEFAULT_BINDS[k];
  try{
    var s=JSON.parse(localStorage.getItem("fivepact-settings-v1")||"null");
    if(s){
      if(s.binds)for(var a in DEFAULT_BINDS)
        if(typeof s.binds[a]==="string"&&s.binds[a])binds[a]=s.binds[a];
      if(typeof s.sens==="number")mouseSens=Math.max(0.3,Math.min(2,s.sens));
      if(typeof s.vol==="number")masterVolume=Math.max(0,Math.min(1,s.vol));
      if(s.quality==="low"||s.quality==="medium"||s.quality==="high")savedQuality=s.quality;
    }
  }catch(e){}
})();
function saveSettings(){
  try{localStorage.setItem("fivepact-settings-v1",JSON.stringify(
    {binds:binds,sens:mouseSens,vol:masterVolume,quality:savedQuality}));}catch(e){}
}
function keyLabel(code){
  var map={Space:"空格",ShiftLeft:"Shift",ShiftRight:"Shift",ControlLeft:"Ctrl",ControlRight:"Ctrl",
    AltLeft:"Alt",AltRight:"Alt",Tab:"Tab",Escape:"Esc",ArrowUp:"↑",ArrowDown:"↓",ArrowLeft:"←",ArrowRight:"→",
    CapsLock:"Caps",Enter:"回车",Backspace:"退格"};
  if(map[code])return map[code];
  if(code.indexOf("Key")===0)return code.slice(3);
  if(code.indexOf("Digit")===0)return code.slice(5);
  if(code.indexOf("Numpad")===0)return "小键盘"+code.slice(6);
  return code;
}
function switchWeapon(i){
  if(i===curWeapon||!S.playerAlive)return;
  if(S.phase==="menu"||S.phase==="matchEnd")return;
  curWeapon=i; switchT=WEAPONS[i].scopeFov?0.45:0.28; reloadT=0; triggerPressed=false; /* 切枪取消换弹，狙击切枪稍慢 */
  beep(i===2?900:520,0.06,"square",0.045,i===2?-350:160);
  updateHUD();
}
var tracers=[];
var stickVec=new THREE.Vector2(0,0);
function lanePath(lane){
  var site=SITES[lane]||SITES.B;
  return [new THREE.Vector3(site.x,0,27),new THREE.Vector3(site.x,0,12),
          new THREE.Vector3(site.x,0,-10),new THREE.Vector3(site.x,0,site.z)];
}
function assignAttackerPaths(){
  var counters={atk:0,def:0};
  bots.forEach(function(b){
    b.slot=counters[b.team]++; b.path=[]; b.pathI=0;
    b.repathT=b.slot*0.18; b.pathTarget=null; b.defusing=0; b.planting=0;
  });
}
/* 下包统一入口：玩家攻方自己下 / 攻方人机带包下，都走这里 */
function plantSpike(site,pos,byPlayer){
  if(window.__WQ_NET&&__WQ_NET.on&&!__WQ_NET.applyingRemote)__WQ_NET.onPlantNotify(site,pos,byPlayer);
  S.planted=true; S.plantSite=site; S.time=25; S.defuseProgress=0;
  S.spikePos=new THREE.Vector3(pos.x,0,pos.z);
  spike.position.set(pos.x,0,pos.z); spike.visible=true;
  bots.forEach(function(b){b.path=[];b.pathI=0;b.pathTarget=null;b.defusing=0;});
  if(S.playerTeam==="atk"){
    $("spikeTag").textContent="💣 已在 "+site+" 点下包 · 守住它！";
    $("objectiveText").textContent="C4已安放！守住 "+site+" 点，别让守方拆包（25 秒引爆）";
    showBanner("💣 C4已安放",site+" 点 · 25 秒后引爆 · 守方正赶来拆包",2200);
  }else{
    $("spikeTag").textContent="💣 攻方已在 "+site+" 点下包 · 快回防！";
    $("objectiveText").textContent="攻方在 "+site+" 点下包了！立刻赶往包点，先清守包的人，再按住下包键拆包（7 秒）";
    showBanner("💣 攻方已下包！",site+" 点 · 25 秒后引爆 · 全队回防清人拆包",2600);
  }
  killFeed("💣 C4 已在 "+site+" 点安放","#ffd166");
  beep(520,0.15,"square",0.09); setTimeout(function(){beep(780,0.2,"square",0.09);},160);
  updateHUD();
}
function startRound(){
  S.rush=null; S.followSite=null;
  S.enemySite=SITE_KEYS[Math.floor(Math.random()*3)]; /* 玩家守方时攻方人机随机进攻 A/B/C 一个点 */
  spawnBots();
  assignAttackerPaths();
  var isAtk=S.playerTeam==="atk";
  if(isAtk){ player.pos.set(ATK_HOME.x+((window.__WQ_NET&&__WQ_NET.spawnDX)||0),0,ATK_HOME.z+3.4); player.yaw=0; }        /* 攻方全队在攻方家（南）出生，玩家在队友身后 */
  else{ player.pos.set(DEF_HOME.x+((window.__WQ_NET&&__WQ_NET.spawnDX)||0),0,DEF_HOME.z-3.4); player.yaw=Math.PI; }      /* 守方全队在守方家（北）出生，玩家在队友身后 */
  player.grounded=true; player.groundY=0;
  player.pitch=0; player.y=0; player.vy=0;
  S.playerHp=100; S.playerAlive=true; S.armor=100;
  if(buyOpen)closeBuy(true);
  WEAPONS[0].ammo=WEAPONS[0].mag; WEAPONS[0].reserve=WEAPONS[0].reserveMax; /* 回合间保留已购武器，弹药补满 */
  WEAPONS[1].ammo=WEAPONS[1].mag; WEAPONS[1].reserve=WEAPONS[1].reserveMax;
  scopeHeld=false; scopeTouch=false; scoped=false;
  applyWeaponLook();
  curWeapon=0; switchT=0; swingT=0; triggerPressed=false;
  S.time=100; S.planted=false; S.plantSite=null; S.spikePos=null; S.defuseProgress=0;
  plantProgress=0; defuseProgress=0; reloadT=0; firing=false; plantHeld=false;
  crouch=0; plantingNow=false;
  spike.visible=false;
  S.phase="countdown"; S.countdown=5; S.lastCount=6;
  $("overlay").classList.add("hidden");
  $("spikeTag").style.display="block";
  $("btnPlant").textContent=isAtk?"下包":"拆包";
  if(isAtk){
    $("spikeTag").textContent="🔴 本局你是攻方（红队）· C4 在你身上 · 特工「"+playerAgent.name+"」";
    $("objectiveText").textContent="🔴 你是攻方·红队：队友全是红色标识（红袖标/红名字牌）。在攻方家出生，带队冲 A / B / C 任意点下包，敌人是蓝色标识+头顶红菱形";
    $("countSub").textContent="第 "+S.round+" 回合 · 🔴 本局你是【攻方 · 红队】· 特工「"+playerAgent.name+"」"+playerAgent.title+" · 队友全红，敌人全蓝";
  }else{
    $("spikeTag").textContent="🔵 本局你是守方（蓝队）· 队友分守 A/B/C · 特工「"+playerAgent.name+"」";
    $("objectiveText").textContent="🔵 你是守方·蓝队：队友全是蓝色标识（蓝袖标/蓝名字牌）。在守方家出生分守三点，敌人是红色标识+头顶红菱形，下包后全队回防拆包";
    $("countSub").textContent="第 "+S.round+" 回合 · 🔵 本局你是【守方 · 蓝队】· 特工「"+playerAgent.name+"」"+playerAgent.title+" · 队友全蓝，敌人全红";
  }
  $("countNum").textContent="5";
  $("countKeys").textContent=document.body.classList.contains("touch")?
    "左摇杆移动 · 拖动右侧转视角 · 按住开火键攻击 · 点「买枪」买武器 · 点右下武器槽切枪 · 人机 50% 锁头，小心爆头":
    "移动鼠标转视角 · 点任意位置锁定鼠标 · 左键攻击 · 按 "+keyLabel(binds.buy)+" 买枪 · 1/2/3 或滚轮切枪 · WASD 移动 · 按住 "+keyLabel(binds.plant)+(isAtk?" 下包":" 拆包")+" · 狙击右键开镜 · Esc 菜单并退出全屏 · 人机 50% 锁头";
  $("countSub").style.color=isAtk?"#ff8b96":"#8fc6ff";
  $("objective").style.borderLeftColor=isAtk?"#ff4655":"#4da3ff";
  $("spikeTag").style.color=isAtk?"#ff8b96":"#8fc6ff";
  $("countdown").style.display="block";
  updateHUD();
}
function endRound(atkWin,reason){
  if(window.__WQ_NET&&__WQ_NET.on){__WQ_NET.onLocalEndRound(atkWin,reason);return;}
  if(S.phase!=="playing")return;
  S.phase="roundEnd";
  if(atkWin)S.scoreAtk++; else S.scoreDef++;
  S.money+=(atkWin===(S.playerTeam==="atk"))?1400:800;
  if(!S.playerAlive)S.deaths++;
  beep(atkWin?660:220,0.35,"triangle",0.12,atkWin?330:-80);
  updateHUD();
  if(S.scoreAtk>=5||S.scoreDef>=5){
    S.phase="matchEnd";
    firing=false;
    if(document.exitPointerLock)document.exitPointerLock(); /* 放出鼠标，才能点「再来一局」 */
    var win=(S.playerTeam==="atk")?S.scoreAtk>=5:S.scoreDef>=5;
    showBanner(win?"🏆 你所在的"+teamName(S.playerTeam)+"获胜！":teamName(enemyTeam())+"获胜","比分 攻方 "+S.scoreAtk+" : "+S.scoreDef+" 守方 · "+PLAYER_NAME+"击杀 "+S.kills+" 人",4000);
    setTimeout(function(){
      $("ovTitle").innerHTML=win?"🏆 你赢了！":"惜败，再来一局？";
      $("ovSub").textContent="最终比分 攻方 "+S.scoreAtk+" : "+S.scoreDef+" 守方，你本场是"+teamName(S.playerTeam)+"，击杀 "+S.kills+" 人。点下面按钮开新比赛，身份重新随机抽签。";
      $("startBtn").textContent="再来一局";
      $("overlay").classList.remove("hidden");
      S.scoreAtk=0;S.scoreDef=0;S.round=1;S.kills=0;S.deaths=0;S.money=800;resetLoadout();
    },2600);
    return;
  }
  showBanner((atkWin?"攻方":"守方")+"拿下回合"+((atkWin===(S.playerTeam==="atk"))?" ✓":""),reason+" · 比分 攻方 "+S.scoreAtk+" : "+S.scoreDef+" 守方",2600);
  S.round++;
  setTimeout(function(){ startRound(); },2400);
}
var bannerTimer=null;
function showBanner(title,sub,ms){
  $("bannerTitle").textContent=title;
  $("bannerSub").textContent=sub||"";
  $("banner").style.opacity=1;
  clearTimeout(bannerTimer);
  bannerTimer=setTimeout(function(){$("banner").style.opacity=0;},ms||2000);
}
function killFeed(text,color){
  var d=document.createElement("div");
  d.textContent=text; if(color)d.style.color=color;
  var feed=$("killfeed"); feed.prepend(d);
  while(feed.children.length>5)feed.removeChild(feed.lastChild);
  setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},4200);
}
function refreshAvatars(){
  function roster(team){
    var list=bots.filter(function(b){return b.team===team;})
      .map(function(b){return{name:b.name,alive:b.alive,me:false};});
    if(S.playerTeam===team)list.unshift({name:PLAYER_NAME,alive:S.playerAlive,me:true});
    return list;
  }
  ["atk","def"].forEach(function(team){
    roster(team).forEach(function(m,i){
      var el=$("av-"+team+"-"+i); if(!el)return;
      el.className="avatar"+(m.me?" me":"")+(m.alive?"":" dead");
      el.querySelector(".face").textContent=m.me?PLAYER_NAME.charAt(0):m.name.replace("bot","");
      el.querySelector(".nm").textContent=m.name;
    });
  });
}
function updateHUD(){
  $("scoreAtk").textContent=S.scoreAtk;
  $("scoreDef").textContent=S.scoreDef;
  $("roundLabel").textContent=S.planted?"💣 已下包":"第 "+S.round+" 回合";
  $("hpNum").textContent=Math.max(0,Math.ceil(S.playerHp));
  $("hpFill").style.width=Math.max(0,S.playerHp)+"%";
  $("hpFill").style.background=S.playerHp>35?"#f5eedd":"#ff4655";
  $("armorNum").textContent=Math.max(0,Math.ceil(S.armor));
  $("armorFill").style.width=Math.max(0,S.armor)+"%";
  $("moneyNum").textContent="$"+S.money;
  var w=WEAPONS[curWeapon];
  $("ammo").innerHTML=w.id==="knife"?"∞":w.ammo+" <small>/ "+w.reserve+"</small>";
  $("ammoFill").style.width=(w.id==="knife"?100:w.ammo/w.mag*100)+"%";
  $("ammoFill").style.background=w.id==="knife"?"#2fd6c8":"#e8b34b";
  $("weaponName").textContent=w.name;
  for(var wi=0;wi<3;wi++){
    $("wslot"+wi).className="wslot"+(wi===curWeapon?" active":"");
    $("wammo"+wi).textContent=WEAPONS[wi].id==="knife"?"∞":WEAPONS[wi].ammo+"/"+WEAPONS[wi].reserve;
  }
  $("wlabel0").textContent=WEAPONS[0].short;
  $("wlabel1").textContent=WEAPONS[1].short;
  $("btnFire").textContent=w.id==="knife"?"挥砍":"开火";
  $("btnPlant").textContent=S.playerTeam==="atk"?"下包":"拆包";
  var tt=$("teamTag"),tst=TEAM_STYLE[S.playerTeam];
  tt.textContent=tst.dot+" 你是"+tst.label+" · "+tst.colorName;
  tt.className="hud"+(S.playerTeam==="def"?" def":"");
  teamBandMats.forEach(function(m){m.color.setHex(tst.main);});
  refreshAvatars();
}
function addTracer(from,to,color){
  var geo=new THREE.BufferGeometry().setFromPoints([from,to]);
  var line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:color,transparent:true,opacity:0.9}));
  scene.add(line);
  tracers.push({line:line,t:0.07});
}
function partLabel(part){return part==="head"?"爆头":part==="leg"?"打腿":"";}
function damageBot(bot,dmg,attackerName,attackerTeam,isPlayer,part){
  if(!bot.alive)return;
  if(window.__WQ_NET&&__WQ_NET.on&&isPlayer&&bot.netId){
    if(!__WQ_NET.onShootBot(bot,dmg,part))return;
  }
  bot.hp-=dmg; /* 人机没有护甲：按武器部位伤害全额结算 */
  if(bot.hp<=0){
    bot.alive=false; bot.hp=0; bot.deaths++; bot.planting=0; bot.defusing=0;
    bot.mesh.scale.y=1;
    bots.forEach(function(x){if(x.name===attackerName)x.kills++;});
    bot.mesh.rotation.x=-Math.PI/2; bot.mesh.position.y=0.35;
    var bu=bot.mesh.userData;
    bu.plate.visible=false; bu.marker.visible=false; bu.ring.visible=false; bu.disc.visible=false;
    killFeed(attackerName+(part==="head"?" 💥爆头":"")+" 击杀 "+bot.name,attackerTeam==="atk"?"#ff8b96":"#8fc6ff");
    if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onBotDied(bot,attackerName);
    updateHUD();
    if(isPlayer){S.kills++; S.money+=300; updateHUD(); hitmark(true); beep(part==="head"?1240:980,0.12,"square",0.07);}
    checkElimination();
  }else if(isPlayer){ hitmark(part==="head"); beep(part==="head"?1040:720,0.05,"square",0.04); }
}
function damagePlayer(dmg,attackerName,part){
  if(!S.playerAlive||S.phase!=="playing")return;
  if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onBotHitMe(dmg,attackerName,part);
  if(S.armor>0){ S.armor=Math.max(0,S.armor-dmg); dmg*=0.5; } /* 护甲规则：护甲按全额扣，血量只掉一半 */
  S.playerHp-=dmg; shake=Math.min(0.5,shake+(part==="head"?0.32:0.18));
  $("damage").style.opacity=1;
  setTimeout(function(){$("damage").style.opacity=S.playerHp<35?0.55:0;},130);
  beep(part==="head"?220:140,0.1,"sawtooth",0.07,-60);
  if(part==="head"&&S.playerHp>0)killFeed("⚠ "+attackerName+" 爆头打中你（护甲挡了一半）","#ff8b96");
  if(S.playerHp<=0){
    S.playerHp=0; S.playerAlive=false;
    killFeed(attackerName+(part==="head"?" 💥爆头":"")+" 击杀 "+PLAYER_NAME,"#ff8b96");
    resetLoadout(); /* 死亡掉枪：下一回合回默认步枪+手枪 */
    killFeed("💀 死亡掉枪，下一回合回默认武器","#ffd166");
    $("spikeTag").textContent=S.planted?(S.playerTeam==="atk"?"观战队友守包中…":"观战队友回防拆包中…"):"你倒下了，观战队友…";
    showBanner("你被击倒了",S.planted?(S.playerTeam==="atk"?"队友还在守包，撑住！":"队友正在回防拆包"):"队友继续作战",2200);
    checkElimination();
  }
  updateHUD();
}
function aliveCount(team){return bots.filter(function(b){return b.team===team&&b.alive;}).length;}
function teamAlive(team){return aliveCount(team)+((S.playerTeam===team&&S.playerAlive)?1:0);}
function checkElimination(){
  if(S.phase!=="playing")return;
  if(teamAlive("def")===0){ endRound(true,S.planted?"守方团灭，C4引爆":"守方团灭"); return; }
  if(teamAlive("atk")===0&&!S.planted){ endRound(false,"攻方团灭"); }
  /* 已下包且攻方团灭：守方仍要把包拆掉才赢（和 FPS 一致） */
}
function hitmark(kill){
  var h=$("hitmarker");
  h.className="hud"+(kill?" kill":"");
  /* 命中标记出现在屏幕中央的固定准心处 */
  h.style.left="50%"; h.style.top="50%";
  h.style.opacity=1;
  setTimeout(function(){h.style.opacity=0;},kill?220:110);
}
function playerShoot(){
  var w=WEAPONS[curWeapon];
  if(w.ammo<=0){ beep(300,0.06,"square",0.05); startReload(); return; }
  w.ammo--; fireCd=w.cd; recoil=Math.min(1.4,recoil+(w.kick||0.55)); shake=Math.min(0.4,shake+0.05+(w.scopeFov?0.12:0));
  shotSound(false,w.sound); muzzle.intensity=w.scopeFov?40:26;
  muzzle.position.set(curWeapon===1?0.17:0.24,curWeapon===1?-0.12:-0.18,curWeapon===1?-0.9:(w.scopeFov?-1.3:-1.1));
  var flash=weaponFlashes[curWeapon];
  if(flash){flash.visible=true;flash.material.rotation=Math.random()*Math.PI;}
  setTimeout(function(){muzzle.intensity=0;if(flash)flash.visible=false;},45);
  var dir=new THREE.Vector3();
  camera.getWorldDirection(dir); /* 标准 FPS：子弹打向屏幕中央的固定准心 */
  var spreadNow=(scoped&&w.scopeSpread!=null)?w.scopeSpread:w.spread; /* 狙击不开镜散布大，开镜指哪打哪 */
  dir.x+=(Math.random()-0.5)*spreadNow; dir.y+=(Math.random()-0.5)*spreadNow; dir.normalize();
  var origin=camera.position.clone();
  var maxD=wallDist(origin,dir,90);
  var bestBot=null,bestT=maxD,hitPart="body";
  bots.forEach(function(b){
    if(!b.alive||b.team!==enemyTeam())return; /* 只打敌人，队友免伤 */
    var centers=[{c:new THREE.Vector3(b.pos.x,1.70,b.pos.z),r:0.20,part:"head"},
                 {c:new THREE.Vector3(b.pos.x,1.26,b.pos.z),r:0.46,part:"body"},
                 {c:new THREE.Vector3(b.pos.x,0.48,b.pos.z),r:0.34,part:"leg"}];
    centers.forEach(function(s){
      var oc=new THREE.Vector3().subVectors(origin,s.c);
      var bb=oc.dot(dir), cc=oc.dot(oc)-s.r*s.r, disc=bb*bb-cc;
      if(disc<0)return;
      var t=-bb-Math.sqrt(disc);
      if(t>0&&t<bestT){bestT=t;bestBot=b;hitPart=s.part;}
    });
  });
  var end=origin.clone().addScaledVector(dir,bestT);
  var tipLocal=curWeapon===1?new THREE.Vector3(0.17,-0.13,-0.85):new THREE.Vector3(0.24,-0.16,w.scopeFov?-1.25:-1.05);
  addTracer(tipLocal.applyMatrix4(camera.matrixWorld),end,0xffe08a);
  if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onLocalShoot(end);
  if(bestBot){
    damageBot(bestBot,w[hitPart],PLAYER_NAME,S.playerTeam,true,hitPart); /* 按当前武器部位伤害结算（商店小字标注） */
  }
  updateHUD();
  if(w.ammo===0)startReload();
}
function knifeAttack(){
  fireCd=WEAPONS[2].cd; swingT=0.34;
  if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onLocalShoot(null);
  whooshSound();
  var dir=new THREE.Vector3();
  camera.getWorldDirection(dir);
  var origin=camera.position.clone();
  var bestBot=null,bestDist=2.5;
  bots.forEach(function(b){
    if(!b.alive||b.team!==enemyTeam())return;
    var to=new THREE.Vector3(b.pos.x,1.2,b.pos.z).sub(origin);
    var dist=to.length();
    if(dist>=bestDist)return;
    if(to.normalize().dot(dir)<0.5)return;          /* 准心大致对着他才砍得中 */
    if(wallDist(origin,dir,dist)<dist-0.3)return;   /* 隔墙砍不到 */
    bestDist=dist; bestBot=b;
  });
  if(bestBot){
    shake=Math.min(0.3,shake+0.06);
    beep(160,0.09,"triangle",0.12,-70);
    damageBot(bestBot,WEAPONS[2].body,PLAYER_NAME,S.playerTeam,true,"body"); /* 刀 55 */
  }
}
function playerAttack(){
  if(WEAPONS[curWeapon].id==="knife")knifeAttack();
  else playerShoot();
}
function startReload(){
  var w=WEAPONS[curWeapon];
  if(w.id==="knife"||reloadT>0||w.ammo>=w.mag||w.reserve<=0)return;
  reloadT=w.reloadT; beep(420,0.08,"square",0.05);
}
function botShoot(bot,target){
  shotSound(true);
  var from=new THREE.Vector3(bot.pos.x,1.35,bot.pos.z);
  /* 人机枪法：50% 概率锁头，其余 35% 打身体、15% 打腿；命中后按步枪部位伤害结算 */
  var roll=Math.random();
  var part=roll<0.5?"head":(roll<0.85?"body":"leg");
  var aimY=part==="head"?1.70:part==="leg"?0.48:1.26;
  var aim=new THREE.Vector3(target.pos.x,aimY,target.pos.z);
  var dist=from.distanceTo(aim);
  var moving=target.isPlayer&&(keys[binds.forward]||keys[binds.back]||keys[binds.left]||keys[binds.right]||stickVec.lengthSq()>0.05);
  var hitChance=0.40-dist*0.006-(moving?0.13:0);
  if(target.isPlayer&&crouch>0.5)hitChance-=0.07; /* 蹲下下包/拆包身位更低，更难被打中 */
  hitChance=Math.max(0.10,Math.min(0.48,hitChance));
  var hit=Math.random()<hitChance;
  var end=aim.clone();
  if(!hit){ end.x+=(Math.random()-0.5)*2.6; end.y+=(Math.random()-0.5)*1.5; end.z+=(Math.random()-0.5)*2.6; }
  addTracer(from,end,bot.team==="atk"?0xff8b96:0x8fc6ff);
  if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onBotShoot(bot,end);
  if(hit){
    var dmg={head:120,body:36,leg:28}[part]; /* 人机步枪固定：头120 / 身36 / 腿28 */
    if(target.isPlayer&&target.netPid&&window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onBotHitHuman(bot,target,dmg,part);
    else if(target.isPlayer)damagePlayer(dmg,bot.name,part);
    else damageBot(target.ref,dmg,bot.name,bot.team,false,part);
  }
}
function botTargets(bot){
  var list=[];
  bots.forEach(function(b){
    if(b.alive&&b.team!==bot.team)list.push({pos:b.pos,isPlayer:false,name:b.name,team:b.team,ref:b});
  });
  if(bot.team!==S.playerTeam&&S.playerAlive)list.push({pos:player.pos,isPlayer:true,name:PLAYER_NAME,team:S.playerTeam,ref:null});
  if(window.__WQ_NET&&__WQ_NET.on&&__WQ_NET.isHost)list=list.concat(__WQ_NET.remoteTargets(bot));
  return list;
}
function lerpAngle(a,b,t){
  var d=(b-a)%(Math.PI*2);
  if(d>Math.PI)d-=Math.PI*2; if(d<-Math.PI)d+=Math.PI*2;
  return a+d*t;
}
function routeTo(from,to){
  var lanes=[-38,0,38];
  var sameSide=(from.z<-4&&to.z<-4)||(from.z>20&&to.z>20);
  if(sameSide||Math.abs(from.x-to.x)<9)return to;
  var lane=lanes.reduce(function(a,b){return Math.abs(b-from.x)<Math.abs(a-from.x)?b:a;});
  if(Math.abs(from.x-lane)>2.5)return new THREE.Vector3(lane,0,from.z);
  return new THREE.Vector3(lane,0,to.z>from.z?27:-14);
}
var NAV_MIN_X=-54,NAV_MIN_Z=-46,NAV_STEP=2,NAV_NX=55,NAV_NZ=47,navBlocked=null;
function buildNav(){
  navBlocked=new Uint8Array(NAV_NX*NAV_NZ);
  for(var iz=0;iz<NAV_NZ;iz++)for(var ix=0;ix<NAV_NX;ix++){
    var x=NAV_MIN_X+ix*NAV_STEP,z=NAV_MIN_Z+iz*NAV_STEP,blocked=0;
    for(var i=0;i<colliders.length;i++){
      var c=colliders[i];
      if(c.h<=0.55)continue;                    /* 低台阶人机可绕/可过，不封路 */
      if(c.base!=null&&c.base>1.75)continue;    /* 头顶构件不挡路 */
      if(Math.abs(x-c.x)<c.hw+0.55&&Math.abs(z-c.z)<c.hd+0.55){blocked=1;break;}
    }
    navBlocked[iz*NAV_NX+ix]=blocked;
  }
}
function navCell(pos){
  var ix=Math.round((pos.x-NAV_MIN_X)/NAV_STEP),iz=Math.round((pos.z-NAV_MIN_Z)/NAV_STEP);
  ix=Math.max(0,Math.min(NAV_NX-1,ix)); iz=Math.max(0,Math.min(NAV_NZ-1,iz));
  if(!navBlocked[iz*NAV_NX+ix])return[ ix,iz ];
  for(var r=1;r<NAV_NX;r++){
    for(var dz=-r;dz<=r;dz++)for(var dx=-r;dx<=r;dx++){
      if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
      var nx=ix+dx,nz=iz+dz;
      if(nx<0||nz<0||nx>=NAV_NX||nz>=NAV_NZ)continue;
      if(!navBlocked[nz*NAV_NX+nx])return[nx,nz];
    }
  }
  return[ix,iz];
}
function findPath(from,to){
  if(!navBlocked)buildNav();
  var s=navCell(from),g=navCell(to);
  var start=s[1]*NAV_NX+s[0],goal=g[1]*NAV_NX+g[0];
  var total=NAV_NX*NAV_NZ;
  var gScore=new Float32Array(total),fScore=new Float32Array(total),
      came=new Int32Array(total),closed=new Uint8Array(total);
  for(var i=0;i<total;i++){gScore[i]=Infinity;fScore[i]=Infinity;came[i]=-1;}
  function heur(idx){
    var dx=(idx%NAV_NX)-g[0],dz=((idx/NAV_NX)|0)-g[1];
    return Math.hypot(dx,dz);
  }
  gScore[start]=0; fScore[start]=heur(start);
  var heap=[start];
  function heapPush(v){
    heap.push(v);
    var i=heap.length-1;
    while(i>0){
      var par=(i-1)>>1;
      if(fScore[heap[par]]<=fScore[heap[i]])break;
      var t=heap[par]; heap[par]=heap[i]; heap[i]=t; i=par;
    }
  }
  function heapPop(){
    var top=heap[0],last=heap.pop();
    if(heap.length){
      heap[0]=last;
      var i=0;
      for(;;){
        var l=i*2+1,r=l+1,m=i;
        if(l<heap.length&&fScore[heap[l]]<fScore[heap[m]])m=l;
        if(r<heap.length&&fScore[heap[r]]<fScore[heap[m]])m=r;
        if(m===i)break;
        var t=heap[m]; heap[m]=heap[i]; heap[i]=t; i=m;
      }
    }
    return top;
  }
  var dirs=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
  while(heap.length){
    var cur=heapPop();
    if(cur===goal)break;
    if(closed[cur])continue;
    closed[cur]=1;
    var cx=cur%NAV_NX,cz=(cur/NAV_NX)|0;
    for(var d=0;d<dirs.length;d++){
      var nx=cx+dirs[d][0],nz=cz+dirs[d][1];
      if(nx<0||nz<0||nx>=NAV_NX||nz>=NAV_NZ)continue;
      var nidx=nz*NAV_NX+nx;
      if(navBlocked[nidx]||closed[nidx])continue;
      if(dirs[d][0]!==0&&dirs[d][1]!==0){
        if(navBlocked[cz*NAV_NX+nx]||navBlocked[nz*NAV_NX+cx])continue;
      }
      var ng=gScore[cur]+dirs[d][2];
      if(ng<gScore[nidx]){
        gScore[nidx]=ng; fScore[nidx]=ng+heur(nidx);
        came[nidx]=cur; heapPush(nidx);
      }
    }
  }
  if(came[goal]===-1&&goal!==start)return[to.clone()];
  var cells=[],cur2=goal;
  while(cur2!==-1){cells.push(cur2);if(cur2===start)break;cur2=came[cur2];}
  cells.reverse();
  var pts=cells.map(function(idx){
    return new THREE.Vector3(NAV_MIN_X+(idx%NAV_NX)*NAV_STEP,0,NAV_MIN_Z+(((idx/NAV_NX)|0))*NAV_STEP);
  });
  pts.push(new THREE.Vector3(to.x,0,to.z));
  /* 路径平滑：二分找最远可见点（直达段都经过视线检查，不穿墙） */
  var smooth=[],anchor=new THREE.Vector3(from.x,0,from.z),ai=0;
  while(ai<pts.length){
    var lo=ai,hi=pts.length-1,far=ai;
    while(lo<=hi){
      var mid=(lo+hi)>>1;
      if(hasLOS(new THREE.Vector3(anchor.x,1.0,anchor.z),new THREE.Vector3(pts[mid].x,1.0,pts[mid].z))){
        far=mid; lo=mid+1;
      }else hi=mid-1;
    }
    if(anchor.distanceTo(pts[far])>0.8)smooth.push(pts[far]);
    anchor=pts[far]; ai=far+1;
  }
  return smooth.length?smooth:[to.clone()];
}
var FOLLOW_OFFSETS=[[-3.2,2.6],[3.2,2.6],[-3.2,5.8],[3.2,5.8]];
function atkFollowTarget(bot){
  var off=FOLLOW_OFFSETS[bot.slot||0];
  var tx,tz;
  if(S.planted&&S.spikePos){
    var guard=[[-4.5,3.5],[4.5,3.5],[-4.5,-3.5],[4.5,-3.5]][bot.slot||0];
    tx=S.spikePos.x+guard[0]; tz=S.spikePos.z+guard[1];
  }else if(S.playerAlive){
    var cy=Math.cos(player.yaw),sy=Math.sin(player.yaw);
    tx=player.pos.x+cy*off[0]+sy*off[1];
    tz=player.pos.z-sy*off[0]+cy*off[1];
  }else{
    var site=SITES[S.followSite]||SITES.B;
    tx=site.x+off[0]; tz=site.z+off[1];
  }
  tx=Math.max(-53.5,Math.min(53.5,tx));
  tz=Math.max(-45.5,Math.min(45.5,tz));
  return new THREE.Vector3(tx,0,tz);
}
/* 沿寻路路径朝目标移动（回防/进攻都走路网，不穿墙不卡墙） */
function moveBotAlong(bot,target,speed,dt){
  var distT=bot.pos.distanceTo(target);
  bot.repathT=(bot.repathT||0)-dt;
  if(bot.repathT<=0&&(!bot.pathTarget||bot.pathTarget.distanceTo(target)>2.5||bot.pathI>=bot.path.length)){
    bot.path=findPath(bot.pos,target); bot.pathI=0;
    bot.pathTarget=target.clone(); bot.repathT=0.9+Math.random()*0.5;
  }
  while(bot.pathI<bot.path.length&&bot.pos.distanceTo(bot.path[bot.pathI])<0.9)bot.pathI++;
  var wp=bot.pathI<bot.path.length?bot.path[bot.pathI]:target;
  var to=new THREE.Vector3().subVectors(wp,bot.pos); to.y=0;
  if(to.length()>0.25){
    to.normalize();
    bot.pos.addScaledVector(to,speed*dt);
    bot.yaw=lerpAngle(bot.yaw,Math.atan2(-to.x,-to.z),Math.min(1,dt*8));
  }
  return distT;
}
/* 玩家守方时：攻方带包人机（第一个活着的攻方人机，死了自动换人带包） */
function carrierBot(){
  if(window.__WQ_NET&&__WQ_NET.on){
    var c=bots.filter(function(b){return b.netId===__WQ_NET.carrierId&&b.alive;});
    return c.length?c[0]:null;
  }
  var atk=bots.filter(function(b){return b.team==="atk"&&b.alive;});
  return atk.length?atk[0]:null;
}
function updateBot(bot,dt){
  if(!bot.alive)return;
  bot.shootCd-=dt; bot.strafeT-=dt;
  if(bot.strafeT<=0){bot.strafeT=0.7+Math.random()*1.1;bot.strafeDir=Math.random()<0.5?-1:1;}
  var eye=new THREE.Vector3(bot.pos.x,1.55,bot.pos.z);
  var visible=null,visDist=1e9;
  botTargets(bot).forEach(function(t){
    var tp=new THREE.Vector3(t.pos.x,1.3,t.pos.z);
    var d=eye.distanceTo(tp);
    if(d<46&&d<visDist&&hasLOS(eye,tp)){visible=t;visDist=d;}
  });
  var channeling=false; /* 正在下包/拆包：蹲下不动 */
  if(visible){
    /* 看见敌人先打人：下包/拆包被打断，清完人再继续 */
    bot.planting=0; bot.defusing=0;
    bot.reaction+=dt;
    var tp=visible.pos;
    bot.yaw=Math.atan2(-(tp.x-bot.pos.x),-(tp.z-bot.pos.z));
    var side=new THREE.Vector3(Math.cos(bot.yaw),0,-Math.sin(bot.yaw));
    var want=visDist<9?-1:visDist>20?0.6:0;
    var fwd=new THREE.Vector3(tp.x-bot.pos.x,0,tp.z-bot.pos.z).normalize();
    var isMate=bot.team===S.playerTeam;
    var distToPlayer=isMate&&bot.team==="atk"&&S.playerAlive?bot.pos.distanceTo(player.pos):0;
    if(distToPlayer>18){
      var toPlayer=new THREE.Vector3(player.pos.x-bot.pos.x,0,player.pos.z-bot.pos.z).normalize();
      bot.pos.addScaledVector(toPlayer,5.8*dt);
    }else{
      bot.pos.addScaledVector(side,bot.strafeDir*1.7*dt);
      bot.pos.addScaledVector(fwd,want*2.2*dt);
    }
    if(bot.reaction>0.42&&bot.shootCd<=0){
      botShoot(bot,visible);
      bot.burst++;
      if(bot.burst>=3){bot.burst=0;bot.shootCd=1.0;}else bot.shootCd=0.2;
    }
  }else{
    bot.reaction=0; bot.burst=0;
    if(bot.team==="atk"&&S.playerTeam==="atk"){
      /* 队友攻方：跟随玩家冲点；下包后在包点周围守包 */
      var followT=atkFollowTarget(bot);
      var distFollow=bot.pos.distanceTo(followT);
      if(distFollow>1.7){
        moveBotAlong(bot,followT,distFollow>16?6.9:distFollow>8?6.0:4.9,dt);
      }else{
        bot.path=[]; bot.pathI=0; bot.pathTarget=null;
        var guardYaw=(S.planted&&S.spikePos)?
          Math.atan2(-(bot.pos.x-S.spikePos.x),-(bot.pos.z-S.spikePos.z)):player.yaw;
        bot.yaw=lerpAngle(bot.yaw,guardYaw,Math.min(1,dt*5));
      }
    }else if(bot.team==="atk"){
      /* 敌人攻方（玩家守方）：全队从攻方家出发，进攻随机 A/B/C 一个点，带包者下包，其余掩护；下包后守包 */
      var sitePos=SITES[S.enemySite],siteX=sitePos.x,siteZ=sitePos.z;
      if(S.planted&&S.spikePos){
        var guardOff=[[-4.5,3.5],[4.5,3.5],[-4.5,-3.5],[4.5,-3.5],[0,5.5]][bot.slot%5];
        var gt=new THREE.Vector3(S.spikePos.x+guardOff[0],0,S.spikePos.z+guardOff[1]);
        if(bot.pos.distanceTo(gt)>1.6)moveBotAlong(bot,gt,5.0,dt);
        else bot.yaw=lerpAngle(bot.yaw,Math.PI,Math.min(1,dt*4)); /* 面朝来路守包 */
      }else{
        var carrier=carrierBot();
        if(bot===carrier){
          var plantSpot=new THREE.Vector3(siteX,0,siteZ);
          if(bot.pos.distanceTo(plantSpot)<1.8){
            channeling=true;
            bot.planting+=dt;
            bot.yaw=lerpAngle(bot.yaw,Math.PI,Math.min(1,dt*5));
            if(bot.planting>=4){ bot.planting=0; plantSpike(S.enemySite,bot.pos,false); }
          }else{
            bot.planting=0;
            moveBotAlong(bot,plantSpot,5.2,dt);
          }
        }else{
          var pushOff=[[-4,4],[4,4],[-4,-2],[4,-2],[0,7]][bot.slot%5];
          var pt=new THREE.Vector3(siteX+pushOff[0],0,siteZ+pushOff[1]);
          if(bot.pos.distanceTo(pt)>1.7)moveBotAlong(bot,pt,5.2,dt);
          else bot.yaw=lerpAngle(bot.yaw,Math.PI+Math.sin(performance.now()/1600+bot.bob)*0.5,Math.min(1,dt*4));
        }
      }
    }else{
      /* 守方人机（敌人或队友都一样）：没下包守点；下包后立刻赶往包点，先清守包的人，再拆包 */
      if(S.planted&&S.spikePos){
        var dSpike=bot.pos.distanceTo(S.spikePos);
        var threat=null,threatD=10;
        bots.forEach(function(b){
          if(b.team==="atk"&&b.alive){
            var d=b.pos.distanceTo(S.spikePos);
            if(d<threatD){threatD=d;threat=b.pos;}
          }
        });
        if(S.playerTeam==="atk"&&S.playerAlive){
          var pd=player.pos.distanceTo(S.spikePos);
          if(pd<threatD){threatD=pd;threat=player.pos;}
        }
        if(dSpike<2.6&&!threat){
          channeling=true;
          bot.defusing+=dt;
          bot.yaw=Math.atan2(-(S.spikePos.x-bot.pos.x),-(S.spikePos.z-bot.pos.z));
          if(bot.defusing>=7){ endRound(false,"C4被拆除"); return; }
        }else{
          bot.defusing=0;
          /* 包点附近还有攻方守包：先赶过去清人；清完（10 米内无攻方）才拆包 */
          var dest=(threat&&dSpike<13)?new THREE.Vector3(threat.x,0,threat.z):S.spikePos;
          moveBotAlong(bot,dest,5.9,dt); /* 下包后全队回防，全速赶往包点 */
        }
      }else if(bot.home&&bot.pos.distanceTo(bot.home)>1.4){
        bot.defusing=0;
        moveBotAlong(bot,bot.home,5.3,dt); /* 出生后赶去分守的点位 */
      }else{
        bot.defusing=0;
        bot.yaw=lerpAngle(bot.yaw,Math.PI+Math.sin(performance.now()/1800+bot.bob)*0.45,Math.min(1,dt*3));
      }
    }
  }
  collide(bot.pos,0.45);
  bot.bob+=dt*9;
  var moveSpeed=dt>0?Math.hypot(bot.pos.x-bot.prevX,bot.pos.z-bot.prevZ)/dt:0;
  bot.prevX=bot.pos.x; bot.prevZ=bot.pos.z;
  bot.mesh.position.set(bot.pos.x,0,bot.pos.z);
  bot.mesh.rotation.y=bot.yaw;
  animateBot(bot,dt,channeling?0:moveSpeed,!!visible,channeling);
}
function jump(){ if(S.playerAlive&&player.grounded&&!plantingNow){player.vy=6.0;player.grounded=false;} } /* 跳高约1.3米，够跳上箱子/石台/矮墙 */
addEventListener("keydown",function(e){
  audio();
  if(listeningAction){ /* 改键中：按新键完成绑定，Esc 取消 */
    e.preventDefault();
    if(e.code!=="Escape")bindKey(listeningAction,e.code);
    listeningAction=null; keys={};
    renderBinds();
    return;
  }
  if(buyOpen){ /* 购买菜单打开：B/Esc 关闭（不退全屏），数字键 1-9、0 快捷购买前 10 件 */
    e.preventDefault();
    if(e.code==="Escape"||e.code===binds.buy)closeBuy();
    else if(/^Digit[0-9]$/.test(e.code))buyGun((parseInt(e.code.slice(5),10)+9)%10,null);
    return;
  }
  if(e.code==="Escape"){
    /* Esc 协调：全屏且没锁定鼠标时，Esc 先退出全屏（浏览器通常自己处理、
       不把按键给页面，这里兜底），不开/不关菜单；退出全屏后下一次 Esc
       才开关暂停菜单。锁定鼠标时浏览器先退出锁定，由 pointerlockchange
       打开菜单并退出全屏，返回战场时自动恢复全屏。 */
    if(isFullscreen()&&!pointerLocked){ fsWanted=false; exitFullscreen(); return; }
    if(pauseOpen)closePause();
    else openPause();
    return;
  }
  if(pauseOpen)return;
  if(e.code===binds.buy&&!e.repeat){e.preventDefault(); openBuy(); return;}
  keys[e.code]=true;
  if(e.code==="Tab")e.preventDefault();
  if(e.code===binds.reload)startReload();
  if(e.code===binds.weapon1||e.code==="Numpad1")switchWeapon(0);   /* 主武器步枪 */
  if(e.code===binds.weapon2||e.code==="Numpad2")switchWeapon(1);   /* 副武器手枪 */
  if(e.code===binds.weapon3||e.code==="Numpad3")switchWeapon(2);   /* 刀 */
  if(e.code===binds.jump){e.preventDefault(); jump();}
  if(e.code===binds.scoreboard&&!e.repeat){e.preventDefault(); showScoreboard(true);}
  /* 锁定鼠标只认点击（见 mousedown）：键盘连环请求锁定只会反复失败 */
});
addEventListener("blur",function(){keys={};firing=false;});
addEventListener("keyup",function(e){
  keys[e.code]=false;
  if(e.code===binds.scoreboard)showScoreboard(false);
});
function showScoreboard(on){
  if(on&&(S.phase==="menu"||pauseOpen||buyOpen))return;
  $("scoreboard").classList.toggle("hidden",!on);
  if(on)renderScoreboard();
}
function renderScoreboard(){
  var panel=$("sbPanel");
  panel.textContent="";
  function el(tag,cls,text){
    var d=document.createElement(tag);
    if(cls)d.className=cls;
    d.textContent=text;
    panel.appendChild(d);
    return d;
  }
  function row(name,alive,hp,kills,deaths,me){
    var r=el("div","sb-row"+(me?" me":"")+(alive?"":" dead"),"");
    [name+(me?"（你）":""),alive?Math.max(0,Math.ceil(hp))+" HP":"已阵亡",String(kills),String(deaths)]
      .forEach(function(t){ var sp=document.createElement("span"); sp.textContent=t; r.appendChild(sp); });
  }
  el("h2","sb-title","攻方 "+S.scoreAtk+" : "+S.scoreDef+" 守方");
  el("p","sb-sub","第 "+S.round+" 回合 · 你是"+teamName(S.playerTeam)+" · 先赢 5 回合 · 松开 "+keyLabel(binds.scoreboard)+" 关闭");
  ["atk","def"].forEach(function(team){
    el("div","sb-team "+team,teamName(team)+(team==="atk"?" ATTACK":" DEFENSE")+(S.playerTeam===team?"（你在这边）":""));
    var head=el("div","sb-row head","");
    ["玩家","状态","击杀","死亡"].forEach(function(t){
      var sp=document.createElement("span"); sp.textContent=t; head.appendChild(sp);
    });
    if(S.playerTeam===team)row(PLAYER_NAME+"「"+playerAgent.name+"」",S.playerAlive,S.playerHp,S.kills,S.deaths,true);
    bots.filter(function(b){return b.team===team;}).forEach(function(b){
      row(b.name+"「"+b.variantLabel+"」",b.alive,b.hp,b.kills,b.deaths,false);
    });
  });
}
setInterval(function(){
  if(!$("scoreboard").classList.contains("hidden"))renderScoreboard();
},500);
var canvas=renderer.domElement;
/* CS 式操作：一进游戏系统光标就隐藏（CSS cursor:none），屏幕中央只有一个绿色准心，
   移动鼠标直接转视角；点任意位置或按任意键锁定鼠标（Pointer Lock）后转视角不受屏幕边缘限制。
   Esc 打开菜单（设置 / 离开房间），未锁定时准心下方有提示。 */
/* ===== 全屏：进游戏自动全屏，封面/暂停菜单有按钮，Esc 退出全屏 =====
   fsWanted 记玩家意愿：Esc 锁定中退出到菜单时自动退全屏但保留意愿，
   点「返回战场」恢复全屏；玩家在菜单/未锁定时主动 Esc 退出则取消意愿，
   返回战场不再强行全屏，想全屏点菜单里的全屏按钮。 */
var fsWanted=true,fsBtnEl=null,fsPauseBtnEl=null;
function isFullscreen(){ return !!document.fullscreenElement; }
function fsSupported(){ return !!(document.documentElement&&document.documentElement.requestFullscreen); }
function updateFsBtns(){
  var on=isFullscreen(),sup=fsSupported();
  if(fsBtnEl){
    fsBtnEl.querySelector("b").textContent=on?"退出全屏":"全屏游玩";
    fsBtnEl.querySelector(".mb-txt span").textContent=!sup?
      "此浏览器不支持网页全屏（iPhone Safari 限制），电脑/安卓可全屏":
      on?"当前已全屏 · 按 Esc 退出":"进游戏自动全屏 · Esc 退出";
    fsBtnEl.setAttribute("aria-label",on?"退出全屏":"全屏游玩");
  }
  if(fsPauseBtnEl){
    fsPauseBtnEl.firstChild.textContent=on?"退出全屏":"进入全屏";
    fsPauseBtnEl.setAttribute("aria-label",on?"退出全屏":"进入全屏");
  }
}
function fsHint(){
  if(fsBtnEl)fsBtnEl.querySelector(".mb-txt span").textContent=
    "浏览器没放行全屏，再点一次试试，或用浏览器菜单里的全屏";
}
function enterFullscreen(){
  if(isFullscreen()){ updateFsBtns(); return; }
  if(!fsSupported()){ updateFsBtns(); return; }
  try{
    var pr=document.documentElement.requestFullscreen();
    if(pr&&pr.catch)pr.catch(function(){ fsHint(); });
  }catch(e){ fsHint(); }
}
function exitFullscreen(){
  if(!isFullscreen()||!document.exitFullscreen)return;
  try{ var pr=document.exitFullscreen(); if(pr&&pr.catch)pr.catch(function(){}); }catch(e){}
}
function toggleFullscreen(){
  fsWanted=!isFullscreen();
  if(isFullscreen())exitFullscreen(); else enterFullscreen();
}
document.addEventListener("fullscreenchange",function(){
  updateFsBtns();
  if(isFullscreen()&&hasFinePointer&&!pauseOpen&&!buyOpen&&
     (S.phase==="countdown"||S.phase==="playing"||S.phase==="roundEnd")){
    setTimeout(function(){
      if(isFullscreen()&&!pauseOpen&&!buyOpen&&!pointerLocked)lockPointer();
    },150);
  }
});
var pointerLocked=false,lockFailed=false,lastLockTry=0;
var crosshairEl=$("crosshair"),lockHintEl=$("lockHint"),overlayEl=$("overlay"),coverEl=$("cover");
function onLockFail(){
  /* 环境不允许锁定鼠标时：视角仍纯跟随鼠标移动，鼠标动多少转多少 */
  lockFailed=true;
  lockHintEl.textContent="移动鼠标转视角 · 点一下画面锁定鼠标可转满 360° · 左键攻击";
}
function lockPointer(){
  if(document.pointerLockElement===canvas)return;
  var now=performance.now();
  if(now-lastLockTry<1000)return; /* 别连环重试：浏览器对刚解除/失败的锁定有冷却，连环请求只会一直失败 */
  lastLockTry=now;
  try{
    var p=canvas.requestPointerLock();
    if(p&&p.catch)p.catch(onLockFail);
  }catch(e){ onLockFail(); }
}
document.addEventListener("pointerlockchange",function(){
  pointerLocked=document.pointerLockElement===canvas;
  if(pointerLocked){
    lockFailed=false;
    lockHintEl.textContent="点一下画面锁定鼠标，移动鼠标转视角（360°）· 左键攻击";
  }else{
    firing=false; /* 解除锁定时停火，避免回来还按着 */
    /* 锁定中按 Esc：浏览器自动退出指针锁定，这里顺势打开菜单；
       结算/封面等主动放鼠标的场合 phase 不在对局中，不会误开 */
    if(!pauseOpen&&!buyOpen&&(S.phase==="countdown"||S.phase==="playing"||S.phase==="roundEnd")&&
       overlayEl.classList.contains("hidden")&&coverEl.classList.contains("hidden")){
      openPause();
      exitFullscreen(); /* 锁定中按 Esc：菜单打开的同时退出全屏，返回战场自动恢复 */
    }
  }
});
document.addEventListener("pointerlockerror",onLockFail);
document.addEventListener("mousemove",function(e){
  if(pauseOpen||buyOpen)return;              /* 菜单打开时不转视角 */
  if(!S.playerAlive)return;
  if(S.phase==="menu"||S.phase==="matchEnd")return;
  if(!pointerLocked&&e.target.closest&&e.target.closest("#pauseMenu,#buyMenu,#overlay,#cover,#bottomRight,#touch"))return;
  /* 视角纯跟随鼠标：鼠标动多少、视角转多少，停下即停，绝不贴边自动转。
     锁定后 movementX 不受屏幕边缘限制，可转满 360°；未锁定时同样跟随移动。
     单次位移钳制在 ±90px，挡掉浏览器偶发的 movement 跳变（视角突然甩飞）。 */
  var dx=Math.max(-90,Math.min(90,e.movementX||0));
  var dy=Math.max(-90,Math.min(90,e.movementY||0));
  if(!dx&&!dy)return;
  var sensNow=mouseSens*(scoped?0.42:1); /* 开镜时灵敏度降低，方便微调准心 */
  player.yaw-=dx*0.0022*sensNow; /* yaw 无限累加：不钳制、不归一化，360° 后继续转第二圈、第三圈 */
  player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch-dy*0.0022*sensNow));
});
/* 点任意位置锁定鼠标（不只点画布）；结算弹窗和触控按钮的点击不走这里 */
document.addEventListener("mousedown",function(e){
  audio();
  if(hasFinePointer)document.body.classList.remove("touch");
  if(pauseOpen||buyOpen)return;
  if(e.button===2){ /* 右键按住开镜（狙击枪） */
    if((S.phase==="playing"||S.phase==="countdown")&&S.playerAlive&&WEAPONS[curWeapon].scopeFov)scopeHeld=true;
    return;
  }
  if(e.button!==0)return;
  if(e.target.closest&&e.target.closest("#overlay,#cover,#touch,#bottomRight,#buyMenu"))return;
  if(S.phase==="menu"||S.phase==="matchEnd")return;
  if(!pointerLocked){
    lastLockTry=0; lockPointer();
    /* 第一下点击只锁定鼠标，不开火，避免误射；锁定不了的环境里点击直接开火 */
    if(lockFailed&&S.phase==="playing"&&S.playerAlive){firing=true;triggerPressed=true;}
    return;
  }
  if(S.phase==="playing"&&S.playerAlive){firing=true;triggerPressed=true;}
});
addEventListener("mouseup",function(e){
  if(e.button===0)firing=false;
  if(e.button===2)scopeHeld=false; /* 松开右键退镜 */
});
/* 鼠标滚轮滚动切换武器：向下滚下一把，向上滚上一把（步枪→手枪→刀循环） */
var lastWheel=0;
addEventListener("wheel",function(e){
  if(pauseOpen||buyOpen||S.phase==="menu"||S.phase==="matchEnd"||!S.playerAlive)return;
  e.preventDefault();
  var now=performance.now();
  if(now-lastWheel<140)return; /* 一格滚轮只切一把，触控板连滚不跳过 */
  lastWheel=now;
  switchWeapon((curWeapon+(e.deltaY>0?1:-1)+3)%3);
},{passive:false});
document.addEventListener("contextmenu",function(e){
  if(!(e.target.closest&&e.target.closest("#overlay,#cover")))e.preventDefault();
});
var stickId=null,lookId=null,lookLast=null;
var stickEl=$("stick"),knob=$("stickKnob");
stickEl.addEventListener("touchstart",function(e){e.preventDefault();stickId=e.changedTouches[0].identifier;moveStick(e.changedTouches[0]);},{passive:false});
stickEl.addEventListener("touchmove",function(e){e.preventDefault();for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===stickId)moveStick(e.changedTouches[i]);},{passive:false});
function endStick(e){for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===stickId){stickId=null;stickVec.set(0,0);knob.style.transform="translate(-50%,-50%)";}}
stickEl.addEventListener("touchend",endStick); stickEl.addEventListener("touchcancel",endStick);
function moveStick(t){
  var r=stickEl.getBoundingClientRect();
  var dx=t.clientX-(r.left+r.width/2), dy=t.clientY-(r.top+r.height/2);
  var len=Math.hypot(dx,dy),max=r.width/2-8;
  if(len>max){dx*=max/len;dy*=max/len;}
  knob.style.transform="translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px))";
  stickVec.set(dx/max,dy/max);
}
canvas.addEventListener("touchstart",function(e){
  audio();
  for(var i=0;i<e.changedTouches.length;i++){
    var t=e.changedTouches[i];
    if(t.clientX>innerWidth*0.35&&lookId===null){lookId=t.identifier;lookLast={x:t.clientX,y:t.clientY};}
  }
},{passive:true});
canvas.addEventListener("touchmove",function(e){
  e.preventDefault();
  for(var i=0;i<e.changedTouches.length;i++){
    var t=e.changedTouches[i];
    if(t.identifier===lookId&&lookLast&&S.playerAlive){
      player.yaw-=(t.clientX-lookLast.x)*0.0062*mouseSens; /* 手机拖动同样无限累加，可连转多圈 */
      player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch-(t.clientY-lookLast.y)*0.0062*mouseSens));
      lookLast={x:t.clientX,y:t.clientY};
    }
  }
},{passive:false});
function endLook(e){for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===lookId){lookId=null;lookLast=null;}}
canvas.addEventListener("touchend",endLook); canvas.addEventListener("touchcancel",endLook);
function bindHold(id,on,off){
  var el=$(id);
  el.addEventListener("touchstart",function(e){e.preventDefault();audio();on();},{passive:false});
  el.addEventListener("touchend",function(e){e.preventDefault();if(off)off();},{passive:false});
  el.addEventListener("mousedown",function(e){e.preventDefault();on();});
  el.addEventListener("mouseup",function(){if(off)off();});
}
bindHold("btnFire",function(){firing=true;triggerPressed=true;},function(){firing=false;});
bindHold("btnPlant",function(){plantHeld=true;},function(){plantHeld=false;});
bindHold("btnReload",function(){startReload();});
bindHold("btnJump",function(){jump();});
/* 手机：点右下角武器槽切换步枪 / 手枪 / 刀 */
[0,1,2].forEach(function(i){
  var el=$("wslot"+i);
  el.addEventListener("touchstart",function(e){e.preventDefault();audio();switchWeapon(i);},{passive:false});
  el.addEventListener("mousedown",function(e){e.preventDefault();switchWeapon(i);});
});
/* ===== B 购买菜单：打开时对局暂停、释放鼠标；Esc/B/关闭按钮关掉并重新锁定 ===== */
function buyToast(msg,bad){
  var t=$("buyToast"); t.textContent=msg||""; t.className=bad?"bad":"";
}
function renderBuyMenu(){
  $("buyMoneyNum").textContent="$"+S.money;
  $("buyLoadout").innerHTML="当前装备：主武器 <b>"+WEAPONS[0].short+"</b> · 副武器 <b>"+WEAPONS[1].short+
    "</b> · 刀 <b>"+WEAPONS[2].short+"</b>";
  var cats=[["手枪","换副武器"],["冲锋枪","换主武器"],["步枪","换主武器"],["狙击枪","换主武器 · 右键开镜"],["近战","换刀 · 切刀跑得快"]];
  var html="";
  cats.forEach(function(cat){
    html+='<div><div class="buy-cat">'+cat[0]+' <em>'+cat[1]+'</em></div>';
    GUN_SHOP.forEach(function(def,idx){
      if(def.cat!==cat[0])return;
      var equipped=WEAPONS[def.slot].id===def.id;
      var cant=!equipped&&S.money<def.price;
      html+='<button type="button" class="buy-card'+(equipped?" equipped":"")+(cant?" cant":"")+
        '" data-buy="'+idx+'" aria-label="购买'+def.short+'">'+
        '<span class="bc-model"><img alt="'+def.short+'模型" src="'+((window.__WQ_GUN_IMG&&__WQ_GUN_IMG[def.id])||"")+'"></span>'+
        '<span class="bc-top"><span class="bc-name">'+def.short+'</span><span class="bc-key">'+(idx<9?(idx+1):idx===9?"0":"点选")+'</span></span>'+
        '<span class="bc-price">'+(equipped?"已装备 ✓":"$"+def.price)+'</span>'+
        '<span class="bc-dmg">伤害 头'+def.head+' · 身'+def.body+' · 腿'+def.leg+'</span>'+
        '<span class="bc-meta">'+(def.slot===2?("近战挥砍 · 移速 "+def.speed+" · 挥砍间隔 "+def.cd+" 秒"):
        ((def.auto?"全自动":"半自动")+' · 弹匣 '+def.mag+' 发 · 射速 '+
        Math.round(60/def.cd)+' 发/分 · 换弹 '+def.reloadT+' 秒'+(def.scopeFov?" · 右键开镜":"")))+'</span>'+
        '</button>';
    });
    html+='</div>';
  });
  $("buyGrid").innerHTML=html;
  $("buyGrid").querySelectorAll("[data-buy]").forEach(function(btn){
    btn.addEventListener("click",function(){audio();buyGun(parseInt(btn.getAttribute("data-buy"),10),btn);});
  });
}
function buyGun(idx,btnEl){
  var def=GUN_SHOP[idx]; if(!def)return;
  if(WEAPONS[def.slot].id===def.id){
    buyToast("「"+def.short+"」已经装备了，不用重复买",true);
    beep(300,0.08,"square",0.05); return;
  }
  if(S.money<def.price){
    buyToast("钱不够买「"+def.short+"」，还差 $"+(def.price-S.money)+"（击杀 +$300，赢回合 +$1400）",true);
    beep(220,0.12,"square",0.07,-60);
    if(btnEl){btnEl.classList.remove("shake"); void btnEl.offsetWidth; btnEl.classList.add("shake");}
    return;
  }
  S.money-=def.price;
  if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onBuy(def.id);
  WEAPONS[def.slot]=equipDef(def); /* 手枪换副武器，冲锋枪/步枪/狙击换主武器，刀不动 */
  applyWeaponLook();
  curWeapon=def.slot; switchT=0.3; reloadT=0; triggerPressed=false;
  buyToast("已购买「"+def.short+"」$"+def.price+"，伤害 头"+def.head+" · 身"+def.body+" · 腿"+def.leg+
    (def.scopeFov?"，按住右键开镜":"")+"，回合间保留、死亡掉枪");
  beep(880,0.09,"square",0.07); setTimeout(function(){beep(1320,0.1,"square",0.06);},90);
  updateHUD(); renderBuyMenu();
}
function openBuy(){
  if(buyOpen||pauseOpen)return;
  if(window.__WQ_NET&&__WQ_NET.on&&!__WQ_NET.canBuy()){killFeed("购买时间已过（回合开始 20 秒内可买）","#ffd166");return;}
  if(S.phase!=="countdown"&&S.phase!=="playing")return;
  if(!S.playerAlive){ killFeed("阵亡观战中不能买枪，下一回合再买","#ffd166"); return; }
  buyOpen=true; firing=false; triggerPressed=false; keys={}; scopeHeld=false;
  $("scoreboard").classList.add("hidden");
  buyToast("按 "+keyLabel(binds.buy)+" 或 Esc 关闭 · 点卡片购买（前 10 件可按数字键 1–9、0）");
  renderBuyMenu();
  $("buyMenu").classList.remove("hidden");
  document.body.classList.add("show-cursor");
  crosshairEl.style.display="none"; lockHintEl.style.display="none";
  if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();
}
function closeBuy(noRelock){
  if(!buyOpen)return;
  buyOpen=false; firing=false; triggerPressed=false; keys={};
  $("buyMenu").classList.add("hidden");
  document.body.classList.remove("show-cursor");
  if(!noRelock&&hasFinePointer&&(S.phase==="countdown"||S.phase==="playing")){
    lastLockTry=0; lockPointer(); /* 关菜单重新锁定鼠标继续打 */
    setTimeout(function(){
      if(!buyOpen&&!pauseOpen&&!pointerLocked&&(S.phase==="countdown"||S.phase==="playing"))lockPointer();
    },1450);
  }
}
$("buyCloseBtn").addEventListener("click",function(){audio();closeBuy();});
bindHold("btnBuy",function(){openBuy();});
bindHold("btnScope",function(){scopeTouch=true;},function(){scopeTouch=false;});
/* ===== Esc 暂停/设置菜单 ===== */
var pauseOpen=false;
function openPause(){
  if(pauseOpen||buyOpen)return;
  if(S.phase==="menu"||S.phase==="matchEnd")return;
  if(!overlayEl.classList.contains("hidden")||!coverEl.classList.contains("hidden"))return;
  pauseOpen=true; firing=false; triggerPressed=false; keys={};
  $("scoreboard").classList.add("hidden");
  $("pauseMenu").classList.remove("hidden");
  document.body.classList.add("show-cursor");
  crosshairEl.style.display="none"; lockHintEl.style.display="none";
  if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();
}
function closePause(){
  if(!pauseOpen)return;
  pauseOpen=false; firing=false; triggerPressed=false; keys={};
  $("pauseMenu").classList.add("hidden");
  document.body.classList.remove("show-cursor");
  if(fsWanted)enterFullscreen(); /* Esc 退出到菜单后，返回战场恢复全屏 */
  if(hasFinePointer){
    lastLockTry=0; lockPointer(); /* 返回战场重新锁定鼠标继续游戏 */
    setTimeout(function(){ /* Esc 退出锁定后浏览器有冷却，稍后再补锁一次 */
      if(!pauseOpen&&!pointerLocked&&(S.phase==="countdown"||S.phase==="playing"||S.phase==="roundEnd"))lockPointer();
    },1450);
  }
}
$("resumeBtn").addEventListener("click",function(){audio();closePause();});
$("leaveBtn").addEventListener("click",function(){
  if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onLeave();
  document.dispatchEvent(new CustomEvent("wq-exit-game"));
  audio();
  pauseOpen=false; firing=false; triggerPressed=false; keys={};
  $("pauseMenu").classList.add("hidden");
  overlayEl.classList.add("hidden");
  coverEl.classList.remove("hidden");
  document.body.classList.add("in-menu");
  S.phase="menu";
  S.scoreAtk=0;S.scoreDef=0;S.round=1;S.kills=0;S.deaths=0;S.money=800;
  resetLoadout();
  if(document.exitPointerLock)document.exitPointerLock();
  rollPlayerAgent(); /* 回封面：下一局特工重新抽签，封面显示 */
  spawnBots(); updateHUD();
});
bindHold("btnPause",function(){openPause();});
function applyQuality(v){ /* 画面质量真实生效：渲染分辨率 + 阴影尺寸 + 贴图分辨率/各向异性 */
  var dpr=window.devicePixelRatio||1;
  var shadowSize=1024,scale=0.75,aniso=MAX_ANISO;
  if(v==="low"){ renderer.setPixelRatio(1); sun.castShadow=false; scale=0.25; aniso=1; }
  else if(v==="high"){ renderer.setPixelRatio(Math.min(dpr,2)); sun.castShadow=true; shadowSize=2048; scale=1; aniso=MAX_ANISO; }
  else{ renderer.setPixelRatio(Math.min(dpr,1.5)); sun.castShadow=true; }
  if(sun.castShadow&&sun.shadow.mapSize.x!==shadowSize){
    sun.shadow.mapSize.set(shadowSize,shadowSize);
    if(sun.shadow.map){sun.shadow.map.dispose(); sun.shadow.map=null;}
  }
  setTextureQuality(scale,aniso); /* 高清档 1024 贴图拉满，流畅档降分辨率保帧率 */
  renderer.setSize(innerWidth,innerHeight);
}
applyQuality(savedQuality);
$("qualitySel").value=savedQuality;
$("sensRange").value=Math.round(mouseSens*100);
$("sensVal").textContent=mouseSens.toFixed(2);
$("volRange").value=Math.round(masterVolume*100);
$("volVal").textContent=Math.round(masterVolume*100)+"%";
$("qualitySel").addEventListener("change",function(){audio();savedQuality=this.value;applyQuality(this.value);saveSettings();beep(660,0.07,"square",0.05);});
$("sensRange").addEventListener("input",function(){
  mouseSens=this.value/100;
  $("sensVal").textContent=mouseSens.toFixed(2);
  saveSettings();
});
$("volRange").addEventListener("input",function(){
  masterVolume=this.value/100;
  $("volVal").textContent=this.value+"%";
  if(masterGain)masterGain.gain.value=masterVolume;
  saveSettings();
});
function renderBinds(){
  var html="";
  for(var a in ACTION_LABELS){
    html+='<div class="bind-row"><span>'+ACTION_LABELS[a]+'</span>'+
      '<button type="button" class="bind-key'+(listeningAction===a?" listening":"")+'" data-action="'+a+'">'+
      (listeningAction===a?"按任意键…":keyLabel(binds[a]))+'</button></div>';
  }
  $("bindList").innerHTML=html;
  var btns=$("bindList").querySelectorAll(".bind-key");
  btns.forEach(function(btn){
    btn.addEventListener("click",function(){
      listeningAction=btn.getAttribute("data-action");
      $("bindHint").textContent="正在改「"+ACTION_LABELS[listeningAction]+"」：按新键绑定，Esc 取消";
      renderBinds();
    });
  });
  var items=[
    [keyLabel(binds.forward)+keyLabel(binds.left)+keyLabel(binds.back)+keyLabel(binds.right),"移动"],
    ["鼠标","转视角"],["左键","攻击"],
    [keyLabel(binds.weapon1)+"/"+keyLabel(binds.weapon2)+"/"+keyLabel(binds.weapon3),"切步枪·手枪·刀"],
    ["滚轮","切武器"],[keyLabel(binds.reload),"换弹"],
    [keyLabel(binds.plant)+" 按住","下包/拆包（自动蹲下）"],
    [keyLabel(binds.crouch),"蹲下"],[keyLabel(binds.walk),"慢走"],
    [keyLabel(binds.jump),"跳"],[keyLabel(binds.buy),"买枪"],["右键","狙击开镜"],
    [keyLabel(binds.scoreboard),"记分板"],["ESC","菜单 / 退出全屏"]
  ];
  $("pauseKeys").innerHTML=items.map(function(it){
    return "<div><kbd>"+it[0]+"</kbd>"+it[1]+"</div>";
  }).join("");
}
function bindKey(action,code){
  var other=null;
  for(var a in binds)if(a!==action&&binds[a]===code)other=a;
  if(other){
    binds[other]=binds[action];
    $("bindHint").textContent="「"+keyLabel(code)+"」原是「"+ACTION_LABELS[other]+"」，已与「"+ACTION_LABELS[action]+"」交换";
  }else{
    $("bindHint").textContent="「"+ACTION_LABELS[action]+"」已改为 "+keyLabel(code)+"，立即生效";
  }
  binds[action]=code;
  saveSettings();
  beep(760,0.07,"square",0.05);
}
$("bindResetBtn").addEventListener("click",function(){
  for(var a in DEFAULT_BINDS)binds[a]=DEFAULT_BINDS[a];
  listeningAction=null; keys={};
  saveSettings(); renderBinds();
  $("bindHint").textContent="已恢复默认键位";
  beep(560,0.08,"square",0.05);
});
renderBinds();
$("volRange").addEventListener("change",function(){audio();beep(760,0.1,"square",0.09);});
/* 封面主菜单：快速加入 / 离线人机 / 右侧面板按钮都进入现有 5v5 对局 */
function enterGame(){
  if(window.__WQ_NET&&__WQ_NET.on)return; /* 联机由房间控制开局 */
  document.dispatchEvent(new CustomEvent("wq-enter-game"));
  audio();
  pauseOpen=false; $("pauseMenu").classList.add("hidden");
  coverEl.classList.add("hidden");
  overlayEl.classList.add("hidden");
  document.body.classList.remove("in-menu");
  if(S.phase==="matchEnd")rollPlayerAgent(); /* 结算后再来一局：特工重新抽签 */
  resetLoadout(); /* 新比赛从默认武器打起，攒钱买枪 */
  S.playerTeam=Math.random()<0.5?"atk":"def"; /* 每局进游戏随机：可能是攻方，也可能是守方 */
  startRound();
  fsWanted=true; enterFullscreen(); /* 点开始是用户手势：自动全屏，Esc 退出 */
  lastLockTry=0; lockPointer();
  setTimeout(function(){ /* 全屏切换后补锁一次鼠标 */
    if(!pauseOpen&&!buyOpen&&!pointerLocked&&(S.phase==="countdown"||S.phase==="playing"))lockPointer();
  },1600);
}
fsBtnEl=$("fsBtn"); fsPauseBtnEl=$("fsPauseBtn");
if(fsBtnEl)fsBtnEl.addEventListener("click",function(){ audio(); toggleFullscreen(); });
if(fsPauseBtnEl)fsPauseBtnEl.addEventListener("click",function(){ audio(); toggleFullscreen(); });
updateFsBtns();
$("startBtn").addEventListener("click",enterGame);
$("quickBtn").addEventListener("click",enterGame);
$("offlineBtn").addEventListener("click",enterGame);
$("panelStartBtn").addEventListener("click",enterGame);
$("helpBtn").addEventListener("click",function(){
  var help=$("coverHelp"),open=help.classList.toggle("hidden")===false;
  $("helpBtn").setAttribute("aria-expanded",open?"true":"false");
});
$("backCoverBtn").addEventListener("click",function(){
  if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.onLeave();
  document.dispatchEvent(new CustomEvent("wq-exit-game"));
  overlayEl.classList.add("hidden");
  coverEl.classList.remove("hidden");
  document.body.classList.add("in-menu");
  S.phase="menu"; firing=false;
  if(document.exitPointerLock)document.exitPointerLock();
  rollPlayerAgent();
  spawnBots();
});
var mm=$("minimap").getContext("2d");
function drawMinimap(){
  var W=300,C=W/2,scale=W/88; /* 显示玩家周围约 88 米（地图 112×96） */
  mm.clearRect(0,0,W,W);
  mm.save();
  mm.beginPath(); mm.arc(C,C,C-2,0,7); mm.clip();
  mm.fillStyle="rgba(22,34,28,0.94)"; mm.fillRect(0,0,W,W);
  mm.translate(C,C);
  mm.rotate(player.yaw); /* 地图随视角转动，玩家箭头永远朝上 */
  mm.translate(-player.pos.x*scale,-player.pos.z*scale);
  function X(x){return x*scale;} function Y(z){return z*scale;}
  /* A/B/C 包点圈 */
  SITE_KEYS.forEach(function(k){
    var st=SITES[k];
    mm.fillStyle="rgba("+((st.color>>16)&255)+","+((st.color>>8)&255)+","+(st.color&255)+",0.24)";
    mm.beginPath(); mm.arc(X(st.x),Y(st.z),7*scale,0,7); mm.fill();
    mm.strokeStyle="rgba("+((st.color>>16)&255)+","+((st.color>>8)&255)+","+(st.color&255)+",0.8)";
    mm.lineWidth=2; mm.beginPath(); mm.arc(X(st.x),Y(st.z),7*scale,0,7); mm.stroke();
  });
  /* 攻方家 / 守方家区域 */
  mm.fillStyle="rgba(255,70,85,0.22)"; mm.fillRect(X(-15),Y(34),30*scale,14*scale);
  mm.fillStyle="rgba(77,163,255,0.22)"; mm.fillRect(X(-15),Y(-48),30*scale,13*scale);
  mm.fillStyle="rgba(190,200,175,0.85)";
  colliders.forEach(function(c){
    if(c.hw>20||c.hd>20)return;
    if(c.h<=0.55)return;
    mm.fillRect(X(c.x-c.hw),Y(c.z-c.hd),c.hw*2*scale,c.hd*2*scale);
  });
  mm.strokeStyle="rgba(245,238,221,0.5)"; mm.lineWidth=3;
  mm.strokeRect(X(-56),Y(-48),112*scale,96*scale);
  /* 标签反旋转，保持可读 */
  function label(text,x,z,color,font){
    mm.save();
    mm.translate(X(x),Y(z));
    mm.rotate(-player.yaw);
    mm.font=font; mm.textAlign="center"; mm.textBaseline="middle";
    mm.fillStyle=color;
    mm.fillText(text,0,0);
    mm.restore();
  }
  SITE_KEYS.forEach(function(k){
    var st=SITES[k];
    label(k,st.x,st.z,"#"+new THREE.Color(st.color).getHexString(),"900 30px Arial");
  });
  label("攻方家",ATK_HOME.x,ATK_HOME.z,"#ff8b96","900 21px 'PingFang SC','Microsoft YaHei',sans-serif");
  label("守方家",DEF_HOME.x,DEF_HOME.z,"#8fc6ff","900 21px 'PingFang SC','Microsoft YaHei',sans-serif");
  bots.forEach(function(b){
    if(!b.alive)return;
    var isFoe=b.team!==S.playerTeam;
    if(isFoe){
      var seen=bots.some(function(a){return a.team===S.playerTeam&&a.alive&&hasLOS(new THREE.Vector3(a.pos.x,1.55,a.pos.z),new THREE.Vector3(b.pos.x,1.3,b.pos.z));});
      if(!seen&&S.playerAlive&&!hasLOS(camera.position,new THREE.Vector3(b.pos.x,1.3,b.pos.z)))return;
    }
    mm.fillStyle=b.team==="atk"?"#ff4655":"#2f8cff"; /* 小地图：攻方红点 / 守方蓝点 */
    mm.beginPath(); mm.arc(X(b.pos.x),Y(b.pos.z),isFoe?7:6,0,7); mm.fill();
    mm.strokeStyle=isFoe?"#ffffff":"rgba(255,255,255,0.75)"; mm.lineWidth=isFoe?3:2; mm.stroke();
    if(isFoe){ /* 敌人再套一圈红圈，和头顶红菱形对应 */
      mm.strokeStyle="#ff2038"; mm.lineWidth=2.5;
      mm.beginPath(); mm.arc(X(b.pos.x),Y(b.pos.z),10.5,0,7); mm.stroke();
    }
  });
  if(S.planted&&S.spikePos){
    mm.fillStyle=(performance.now()/300|0)%2?"#ff4655":"#ffffff";
    mm.beginPath(); mm.arc(X(S.spikePos.x),Y(S.spikePos.z),8,0,7); mm.fill();
  }
  mm.restore();
  if(S.playerAlive){
    mm.save();
    mm.translate(C,C);
    mm.fillStyle="rgba(124,252,0,0.16)";
    mm.beginPath(); mm.moveTo(0,0); mm.arc(0,0,52,-Math.PI/2-0.42,-Math.PI/2+0.42); mm.closePath(); mm.fill();
    mm.fillStyle=S.playerTeam==="atk"?"#ff4655":"#2f8cff"; /* 玩家箭头=本局阵营色 */
    mm.strokeStyle="#ffffff"; mm.lineWidth=2;
    mm.beginPath(); mm.moveTo(0,-11); mm.lineTo(7,8); mm.lineTo(0,4); mm.lineTo(-7,8); mm.closePath();
    mm.fill(); mm.stroke();
    mm.restore();
  }
  mm.strokeStyle="rgba(245,238,221,0.35)"; mm.lineWidth=2;
  mm.beginPath(); mm.arc(C,C,C-6,0,7); mm.stroke();
}
var clock=new THREE.Clock();
var menuAngle=0;
function fmtTime(t){
  t=Math.max(0,Math.ceil(t));
  return Math.floor(t/60)+":"+(t%60<10?"0":"")+(t%60);
}
function siteAt(pos){
  for(var i=0;i<SITE_KEYS.length;i++){
    var st=SITES[SITE_KEYS[i]];
    if(Math.hypot(pos.x-st.x,pos.z-st.z)<7)return SITE_KEYS[i];
  }
  return null;
}
var tickFrame=0;
function tick(){
  requestAnimationFrame(tick);
  var dt=Math.min(clock.getDelta(),0.05);
  try{
    tickFrame++;
    waterNormalTex.offset.x+=dt*0.016; /* 莲花池水面波纹流动 */
    waterNormalTex.offset.y+=dt*0.011;
    /* 狙击开镜：FOV 平滑拉近，镜内十字线替代普通准心 */
    scoped=!!((scopeHeld||scopeTouch)&&S.playerAlive&&WEAPONS[curWeapon].scopeFov&&
      (S.phase==="playing"||S.phase==="countdown")&&!pauseOpen&&!buyOpen);
    var targetFov=scoped?WEAPONS[curWeapon].scopeFov:74;
    if(Math.abs(camera.fov-targetFov)>0.05){
      camera.fov+=(targetFov-camera.fov)*Math.min(1,dt*14);
      camera.updateProjectionMatrix();
    }
    $("scopeOverlay").style.display=(scoped&&camera.fov<62)?"block":"none";
    /* 结算弹窗出现时才放回系统光标点按钮；游戏里光标永远隐藏，只剩中央准心 */
    document.body.classList.toggle("show-cursor",pauseOpen||buyOpen||!overlayEl.classList.contains("hidden")||!coverEl.classList.contains("hidden"));
    if((pauseOpen||buyOpen)&&!(window.__WQ_NET&&__WQ_NET.on)){ renderer.render(scene,camera); return; } /* 单机菜单暂停；联机不暂停 */
    if(S.phase==="menu"&&!coverEl.classList.contains("hidden"))return; /* 封面盖住画面时不渲染3D，省电不卡 */
    if(S.phase==="menu"||S.phase==="matchEnd"){
      menuAngle+=dt*0.07;
      camera.position.set(Math.sin(menuAngle)*48,26,Math.cos(menuAngle)*48);
      camera.lookAt(0,0,-4);
      viewModels.forEach(function(vm){vm.visible=false;});
      crosshairEl.style.display="none";
      lockHintEl.style.display="none";
      bots.forEach(function(b){ if(b.alive){b.mesh.rotation.y+=dt*0.4;animateBot(b,dt,0,false,false);} });
    }else{
      viewModels.forEach(function(vm,i){vm.visible=S.playerAlive&&i===curWeapon&&!scoped;}); /* 开镜时枪模让开镜面 */
      /* 准心固定在屏幕中央（活着才显示）；电脑上没锁定鼠标时提示点一下锁定 */
      crosshairEl.style.display=(S.playerAlive&&!scoped)?"block":"none";
      lockHintEl.style.display=(hasFinePointer&&!pointerLocked&&S.playerAlive&&
        (S.phase==="countdown"||S.phase==="roundEnd"||(S.phase==="playing"&&!lockFailed)))?"block":"none";
      if(S.phase==="countdown"||S.phase==="roundEnd"){
        bots.forEach(function(b){ if(b.alive)animateBot(b,dt,0,false,false); });
      }
      if(S.phase==="countdown"){
        triggerPressed=false;
        S.countdown-=dt;
        var cnum=Math.ceil(S.countdown);
        if(cnum>0&&cnum!==S.lastCount){
          S.lastCount=cnum;
          $("countNum").textContent=cnum;
          beep(660,0.12,"square",0.06);
        }
        if(S.countdown<=0){
          S.phase="playing";
          $("countdown").style.display="none";
          showBanner(S.playerTeam==="atk"?"🔴 开始！你是攻方·红队，带队冲点":"🔵 开始！你是守方·蓝队，守住 A/B/C 点",S.playerTeam==="atk"?"队友全红跟随你 · 敌人全蓝，头顶有红菱形":"队友全蓝分守三点 · 敌人全红，头顶有红菱形",1900);
          beep(990,0.22,"square",0.09);
        }
      }
      if(S.phase==="playing"){
        S.time-=dt;
        if(S.time<=0){
          if(S.planted)endRound(true,"C4引爆 💥");
          else endRound(false,"时间到，未能下包");
        }
        if(S.playerAlive){
          /* 先判定是否正在下包/拆包：自动蹲下且不能移动（视角仍可转动） */
          var holdChannel=keys[binds.plant]||plantHeld;
          var canPlant=S.playerTeam==="atk"&&!S.planted&&!!siteAt(player.pos)&&(!(window.__WQ_NET&&__WQ_NET.on)||__WQ_NET.canPlant());
          var canDefuse=S.playerTeam==="def"&&S.planted&&S.spikePos&&player.pos.distanceTo(S.spikePos)<2.6;
          plantingNow=!!(holdChannel&&(canPlant||canDefuse));
          var walkHeld=keys[binds.walk]||(binds.walk==="ShiftLeft"&&keys.ShiftRight);
          var crouchHeld=keys[binds.crouch]||(binds.crouch==="ControlLeft"&&keys.ControlRight);
          var speed=WEAPONS[curWeapon].speed*(walkHeld?0.48:(crouchHeld||plantingNow)?0.55:1)*(scoped?0.55:1); /* 切刀更快，慢走/蹲下/开镜更慢 */
          var fwd=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
          var right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));
          var mv=new THREE.Vector3();
          if(keys[binds.forward]||keys.ArrowUp)mv.add(fwd);
          if(keys[binds.back]||keys.ArrowDown)mv.sub(fwd);
          if(keys[binds.right]||keys.ArrowRight)mv.add(right);
          if(keys[binds.left]||keys.ArrowLeft)mv.sub(right);
          if(stickVec.lengthSq()>0.02){
            mv.addScaledVector(fwd,-stickVec.y);
            mv.addScaledVector(right,stickVec.x);
          }
          playerMoving=mv.lengthSq()>0&&!plantingNow;
          if(playerMoving){ mv.normalize(); player.pos.addScaledVector(mv,speed*dt); }
          collide(player.pos,0.45,player.y);
          /* 跳跃/落地：能跳上箱子、石台、矮墙等高点，站在上面架枪；走出边缘会掉下来 */
          var support=groundHeightAt(player.pos,player.y);
          player.groundY=support;
          if(player.y>support||player.vy>0){
            player.y+=player.vy*dt; player.vy-=14*dt;
            if(player.y<=support){player.y=support;player.vy=0;}
          }else player.y=support;
          player.grounded=(player.vy===0&&player.y<=support+0.02);
          fireCd-=dt; switchT-=dt; swingT-=dt;
          /* 步枪全自动按住连发；手枪半自动、刀挥砍都要重新按一次 */
          if(fireCd<=0&&reloadT<=0&&switchT<=0&&(WEAPONS[curWeapon].auto?firing:triggerPressed))playerAttack();
          triggerPressed=false;
          if(reloadT>0){
            reloadT-=dt;
            if(reloadT<=0){
              var rw=WEAPONS[curWeapon];
              var need=rw.mag-rw.ammo,take=Math.min(need,rw.reserve);
              rw.ammo+=take; rw.reserve-=take; updateHUD();
              beep(560,0.07,"square",0.05);
            }
          }
          var laneNow=S.playerTeam==="atk"?(player.pos.x<-19?"A":player.pos.x>19?"C":"B"):null;
          if(laneNow&&player.pos.z<30&&S.followSite!==laneNow){
            S.followSite=laneNow; S.rush=laneNow;
            $("objectiveText").textContent="队友跟随你冲 "+laneNow+" 点！站进发光圈按住下包键";
            killFeed("📣 队友跟随你冲 "+laneNow+" 点","#e8b34b");
            beep(740,0.1,"square",0.05);
          }
          var site=siteAt(player.pos);
          var nearSpike=S.planted&&S.spikePos&&player.pos.distanceTo(S.spikePos)<2.6;
          if(S.playerTeam==="atk"&&site&&!S.planted){
            $("hint").style.display="block";
            $("hint").textContent=document.body.classList.contains("touch")?
              "在 "+site+" 点内 · 按住「下包」按钮（自动蹲下·不能动）":"在 "+site+" 点内 · 按住 "+keyLabel(binds.plant)+" 下包（自动蹲下·不能动）";
          }else if(S.playerTeam==="def"&&S.planted&&nearSpike){
            $("hint").style.display="block";
            $("hint").textContent=document.body.classList.contains("touch")?
              "在包旁 · 按住「拆包」按钮拆包（自动蹲下·不能动）":"在包旁 · 按住 "+keyLabel(binds.plant)+" 拆包（自动蹲下·不能动）";
          }else if(S.playerTeam==="def"&&S.planted){
            $("hint").style.display="block";
            $("hint").textContent="💣 "+S.plantSite+" 点已下包 · 快赶过去先清守包的人，再拆包（剩 "+Math.ceil(S.time)+" 秒）";
          }else $("hint").style.display="none";
          if(plantingNow&&canPlant){
            plantProgress+=dt/4;
            if(Math.random()<dt*3)beep(880,0.05,"square",0.04);
            if(plantProgress>=1){ plantProgress=0; plantSpike(site,player.pos,true); }
          }else if(plantingNow&&canDefuse){
            defuseProgress+=dt/7;
            if(Math.random()<dt*4)beep(660,0.05,"square",0.04);
            if(defuseProgress>=1){ defuseProgress=0; endRound(false,"你拆除了 C4"); }
          }else{
            plantProgress=Math.max(0,plantProgress-dt*0.6);
            defuseProgress=Math.max(0,defuseProgress-dt*0.35);
          }
        }else{
          plantingNow=false; playerMoving=false;
          $("hint").style.display="none";
        }
        if(S.phase==="playing"){if(window.__WQ_NET&&__WQ_NET.on)__WQ_NET.updateBots(dt);else bots.forEach(function(b){updateBot(b,dt);});}
        /* 拆包总进度 = 玩家或任一守方人机进度（并行拆不加速，和 FPS 一致） */
        S.defuseProgress=defuseProgress;
        bots.forEach(function(b){if(b.team==="def")S.defuseProgress=Math.max(S.defuseProgress,b.defusing/7);});
        if(plantingNow&&S.phase==="playing"){
          $("channel").style.display="block";
          $("channelLabel").textContent=S.playerTeam==="atk"?"蹲下下包中 · 不能移动 · 别松手":"蹲下拆包中 · 不能移动 · 别松手";
          $("channelFill").style.width=Math.min(100,(S.playerTeam==="atk"?plantProgress:defuseProgress)*100)+"%";
          $("channelFill").style.background="#ffd166";
        }else if(S.planted&&S.defuseProgress>0.01&&S.phase==="playing"){
          $("channel").style.display="block";
          $("channelLabel").textContent=S.playerTeam==="atk"?"⚠ 守方正在拆包！快阻止他":"队友正在拆包，掩护他！";
          $("channelFill").style.width=Math.min(100,S.defuseProgress*100)+"%";
          $("channelFill").style.background=S.playerTeam==="atk"?"#ff4655":"#2fd6c8";
        }else if(plantProgress>0.02||defuseProgress>0.02){
          $("channel").style.display="block";
          $("channelFill").style.width=Math.min(100,Math.max(plantProgress,defuseProgress)*100)+"%";
          $("channelFill").style.background="#ffd166";
        }else $("channel").style.display="none";
        if(S.planted){
          var rate=S.time<10?9:S.time<20?5:2.6;
          var on=Math.sin(performance.now()/1000*rate*Math.PI)>0;
          spikeCore.material.emissiveIntensity=on?3.2:0.4;
          spikeLight.intensity=on?14:0;
          if(on&&Math.random()<dt*rate)beep(S.time<10?1560:1180,0.05,"square",0.035);
        }
      }
      recoil=Math.max(0,recoil-dt*7);
      shake=Math.max(0,shake-dt*1.6);
      /* 自动蹲下/站起：下包时平滑蹲下，松手、下完包或回合结束自动站起 */
      var crouchKeyHeld=keys[binds.crouch]||(binds.crouch==="ControlLeft"&&keys.ControlRight);
      var crouchTarget=((plantingNow||crouchKeyHeld)&&S.phase==="playing"&&S.playerAlive)?1:0; /* Ctrl 手动蹲下 / 下包自动蹲下 */
      crouch+=(crouchTarget-crouch)*Math.min(1,dt*9);
      if(Math.abs(crouchTarget-crouch)<0.01)crouch=crouchTarget;
      if(S.playerAlive){
        camera.position.set(player.pos.x,1.62-crouch*0.57+player.y,player.pos.z);
        camera.rotation.order="YXZ";
        camera.rotation.y=player.yaw;
        camera.rotation.x=player.pitch+recoil*0.028+(Math.random()-0.5)*shake*0.05;
        camera.rotation.z=(Math.random()-0.5)*shake*0.04;
        /* 当前武器模型：后坐力 / 换弹下压 / 切枪抬起 / 蹲下下包压低 / 移动晃动 / 挥刀横扫 */
        var vm=viewModels[curWeapon],bp=vm.userData.basePos,br=vm.userData.baseRot;
        var raise=switchT>0?Math.min(1,switchT/0.28):0;
        bobPhase+=dt*(playerMoving?10:0);
        var bobY=playerMoving?Math.abs(Math.sin(bobPhase))*(curWeapon===2?0.013:0.008):0;
        vm.position.set(bp.x,bp.y+recoil*0.015-crouch*0.04-raise*raise*0.17+bobY,bp.z+recoil*0.05);
        vm.rotation.set(br.x+recoil*0.16-(reloadT>0?0.7:0)-crouch*0.32-raise*0.85,br.y,br.z);
        if(curWeapon===2&&swingT>0){
          var sp=1-swingT/0.34, ss=Math.sin(sp*Math.PI);
          vm.rotation.y=br.y+0.55-sp*1.15;   /* 刀从右向左横扫 */
          vm.rotation.z=br.z-ss*0.5;
          vm.position.x=bp.x-ss*0.06;
          vm.position.y+=ss*0.035;
        }
      }else{
        var mate=(window.__WQ_NET&&__WQ_NET.spectateTarget)?__WQ_NET.spectateTarget():
          bots.filter(function(b){return b.team===S.playerTeam&&b.alive;})[0];
        if(mate){
          camera.position.set(mate.pos.x,1.62+(mate.pos.y||0),mate.pos.z);
          camera.rotation.order="YXZ";
          camera.rotation.y=mate.yaw;
          camera.rotation.x=mate.pitch||0;
          camera.rotation.z=0;
        }else if(S.spikePos){
          camera.position.set(S.spikePos.x+7,5,S.spikePos.z+7);
          camera.lookAt(S.spikePos.x,0.5,S.spikePos.z);
        }
      }
      $("timerNum").textContent=fmtTime(S.time);
      $("timer").className=S.time<11?"urgent":"";
      drawMinimap();
    }
    for(var i=tracers.length-1;i>=0;i--){
      tracers[i].t-=dt;
      tracers[i].line.material.opacity=Math.max(0,tracers[i].t/0.07)*0.9;
      if(tracers[i].t<=0){scene.remove(tracers[i].line);tracers.splice(i,1);}
    }
    renderer.render(scene,camera);
  }catch(err){
    if(window.console)console.error(err);
  }
}
/* 先停在封面主菜单，点「快速加入对局」才开局（5 秒倒计时） */
// Net bridge source: concatenated into game.js by the extractor so it
// shares scope with the single-player game internals. Edit here, then
// re-run /tmp/extract_wq.py to regenerate game.js.
var NET={on:false,isHost:false,roster:null,spawnDX:0,carrierId:null,events:[],fireSeq:0,
  lastTracer:null,applyingRemote:false,mePid:null,myTeam:"atk",round:0,freezeUntil:0,buyUntil:0,
  spectateId:null,feedSeen:{},dropped:null,bomb:null,playersByPid:{},onLeaveCb:null,
  diedLastRound:false,lastLocalHit:0,fetcherId:null,takeoverSyncT:0,started:false,clockOffset:0};
window.__WQ_NET=NET;
function netNow(){ return Date.now()+NET.clockOffset; }
var NET_BOT_NAMES={atk:["阿澈","小满","石头","阿梨","老K"],def:["团团","阿野","米粒","阿森","小舟"]};
var NET_SPOTS=[[-5.2,40.6],[-2.6,39.4],[0,38.6],[2.6,40.6],[5.2,40.6]];
function netSpot(team,slot){
  var sp=NET_SPOTS[slot%5];
  return team==="atk"?{x:sp[0],z:sp[1],yaw:0}:{x:sp[0],z:-sp[1],yaw:Math.PI};
}
function netEntity(o){
  var variant=o.agent==="lanfeng"?"wind":"healer";
  var pos=new THREE.Vector3(o.x,0,o.z);
  var b={name:o.name,team:o.team,hp:100,alive:true,mesh:makeBotMesh(o.team,variant,o.name),
    variant:variant,variantLabel:AGENTS[variant].name,pos:pos,yaw:o.yaw,pitch:0,path:[],pathI:0,
    slot:o.slot,shootCd:0,reaction:0,burst:0,strafeDir:1,strafeT:1,home:o.home||null,
    defusing:0,planting:0,kills:0,deaths:0,bob:Math.random()*6,repathT:0,pathTarget:null,
    animPhase:Math.random()*6,speedSm:0,aimSm:0,crouchSm:0,prevX:o.x,prevZ:o.z,
    netId:o.netId,netKind:o.kind,puppet:o.puppet,tx:o.x,tz:o.z,ty:0,tyaw:o.yaw,tpitch:0,
    fireSeq:0,tracer:null,takeoverPid:o.takeoverPid||null,crouchT:false};
  b.mesh.position.copy(pos); b.mesh.rotation.y=o.yaw;
  return b;
}
function netRemoveEntity(b){ scene.remove(b.mesh); }
NET.spawnRoster=function(){
  bots.forEach(netRemoveEntity); bots=[];
  (NET.roster||[]).forEach(function(o){ bots.push(netEntity(o)); });
};
function netBuildRoster(snap,me){
  var roster=[];
  ["atk","def"].forEach(function(team){
    for(var slot=0;slot<5;slot++){
      var human=null;
      snap.players.forEach(function(p){ if(p.team===team&&p.slot===slot)human=p; });
      if(human&&human.pid===me.pid)continue;
      var sp=netSpot(team,slot);
      if(human){
        roster.push({netId:human.pid,kind:"human",name:human.name,team:team,slot:slot,
          agent:human.agent,x:sp.x,z:sp.z,yaw:sp.yaw,puppet:true});
      }else{
        var guards=DEF_GUARD_FOE[slot%DEF_GUARD_FOE.length];
        roster.push({netId:"bot-"+team+"-"+slot,kind:"bot",name:NET_BOT_NAMES[team][slot],
          team:team,slot:slot,agent:((snap.room.round*7+slot*3+(team==="def"?1:0))%2)?"lanfeng":"qingyu",
          x:sp.x,z:sp.z,yaw:sp.yaw,puppet:!NET.isHost,
          home:team==="def"?new THREE.Vector3(guards[0],0,guards[1]):null});
      }
    }
  });
  return roster;
}
function netFind(id){ for(var i=0;i<bots.length;i++)if(bots[i].netId===id)return bots[i]; return null; }
function netSetAliveVisual(b,alive){
  if(b.alive===alive)return;
  b.alive=alive;
  var u=b.mesh.userData;
  if(!alive){
    b.mesh.rotation.x=-Math.PI/2; b.mesh.position.y=0.35;
    u.plate.visible=false; u.marker.visible=false; u.ring.visible=false; u.disc.visible=false;
  }else{
    b.hp=100; b.mesh.rotation.x=0; b.mesh.position.y=0;
    u.plate.visible=true; u.marker.visible=true; u.ring.visible=true; u.disc.visible=true;
  }
}
function netSyncPuppet(b,st,alive,hp){
  b.tx=st.x; b.tz=st.z; b.ty=st.y||0; b.tyaw=st.yaw; b.tpitch=st.pitch||0;
  b.crouchT=!!st.crouch;
  if(typeof hp==="number")b.hp=hp;
  netSetAliveVisual(b,alive);
  if(st.fireSeq&&st.fireSeq!==b.fireSeq){
    b.fireSeq=st.fireSeq;
    if(st.tracer&&b.alive){
      addTracer(new THREE.Vector3(b.pos.x,1.35,b.pos.z),
        new THREE.Vector3(st.tracer[0],st.tracer[1],st.tracer[2]),
        b.team==="atk"?0xff8b96:0x8fc6ff);
      shotSound(true);
    }
  }
}
function netSyncEntities(snap){
  var seen={};
  // remote humans (skip stale ones the host is takeover-driving)
  var takeoverPids={};
  (snap.bots||[]).forEach(function(sb){ if(sb.takeoverPid)takeoverPids[sb.takeoverPid]=true; });
  snap.players.forEach(function(p){
    if(p.pid===NET.mePid)return;
    if(p.stale&&takeoverPids[p.pid])return;
    seen[p.pid]=true;
    var b=netFind(p.pid);
    if(!b){
      var sp=netSpot(p.team,p.slot);
      b=netEntity({netId:p.pid,kind:"human",name:p.name,team:p.team,slot:p.slot,agent:p.agent,
        x:p.state.x||sp.x,z:p.state.z||sp.z,yaw:p.state.yaw||sp.yaw,puppet:true});
      bots.push(b);
    }
    b.kills=p.kills; b.deaths=p.deaths;
    netSyncPuppet(b,p.state,p.alive,p.hp);
  });
  if(!NET.isHost){
    (snap.bots||[]).forEach(function(sb){
      seen[sb.id]=true;
      var b=netFind(sb.id);
      if(!b){
        b=netEntity({netId:sb.id,kind:"bot",name:sb.name,team:sb.team,slot:sb.bslot,agent:sb.agent,
          x:sb.x,z:sb.z,yaw:sb.yaw,puppet:true,takeoverPid:sb.takeoverPid});
        bots.push(b);
      }
      netSyncPuppet(b,sb,sb.alive,sb.hp);
    });
  }else{
    // host: create/remove takeover bots for stale humans
    snap.players.forEach(function(p){
      if(p.pid===NET.mePid||!p.alive)return;
      var tid="takeover-"+p.pid;
      var b=netFind(tid);
      if(p.stale&&!b){
        var human=netFind(p.pid);
        var x=human?human.pos.x:p.state.x, z=human?human.pos.z:p.state.z;
        b=netEntity({netId:tid,kind:"bot",name:p.name+"（托管）",team:p.team,slot:p.slot,
          agent:p.agent,x:x,z:z,yaw:p.state.yaw||0,puppet:false,takeoverPid:p.pid,
          home:p.team==="def"?new THREE.Vector3(DEF_GUARD_FOE[p.slot%5][0],0,DEF_GUARD_FOE[p.slot%5][1]):null});
        b.hp=p.hp;
        bots.push(b);
        killFeed(p.name+" 掉线，人机托管中","#ffd166");
      }
      if(!p.stale&&b){
        netRemoveEntity(b); bots=bots.filter(function(x){return x!==b;});
        killFeed(p.name+" 重连回来了","#2fd6c8");
      }
      if(b)seen[tid]=true;
    });
    bots.forEach(function(b){ if(b.netKind==="bot")seen[b.netId]=true; });
  }
  // drop entities that left
  for(var i=bots.length-1;i>=0;i--){
    if(!seen[bots[i].netId]){ netRemoveEntity(bots[i]); bots.splice(i,1); }
  }
}
NET.updateBots=function(dt){
  var now=performance.now();
  bots.forEach(function(b){
    if(b.puppet){
      if(!b.alive)return;
      var dx=b.tx-b.pos.x, dz=b.tz-b.pos.z;
      var dist=Math.hypot(dx,dz);
      var k=dist>6?1:Math.min(1,dt*14);
      b.pos.x+=dx*k; b.pos.z+=dz*k; b.pos.y=(b.ty||0);
      b.yaw=lerpAngle(b.yaw,b.tyaw,Math.min(1,dt*14));
      b.pitch+=(b.tpitch-b.pitch)*Math.min(1,dt*14);
      var speed=dt>0?Math.min(7,dist*k/dt):0;
      b.mesh.position.set(b.pos.x,b.pos.y||0,b.pos.z);
      b.mesh.rotation.y=b.yaw;
      animateBot(b,dt,speed,true,b.crouchT);
    }else{
      // host AI bot; a dropped bomb gets fetched by the nearest atk bot
      if(NET.dropped&&b.alive&&b.team==="atk"&&NET.fetcherId===b.netId){
        var dest=new THREE.Vector3(NET.dropped.x,0,NET.dropped.z);
        if(b.pos.distanceTo(dest)<1.8){
          NET.events.push({kind:"pickupBot",botId:b.netId});
          NET.fetcherId=null; NET.dropped=null;
        }else{
          moveBotAlong(b,dest,5.4,dt);
          b.mesh.position.set(b.pos.x,0,b.pos.z); b.mesh.rotation.y=b.yaw;
          animateBot(b,dt,5.4,false,false);
          return;
        }
      }
      updateBot(b,dt);
    }
  });
  if(NET.isHost&&NET.dropped&&!NET.fetcherId){
    var best=null,bd=1e9;
    bots.forEach(function(b){
      if(b.team==="atk"&&b.alive&&!b.puppet){
        var d=Math.hypot(b.pos.x-NET.dropped.x,b.pos.z-NET.dropped.z);
        if(d<bd){bd=d;best=b;}
      }
    });
    if(best)NET.fetcherId=best.netId;
  }
  if(NET.isHost&&now-NET.takeoverSyncT>1000){
    NET.takeoverSyncT=now;
    bots.forEach(function(b){
      if(b.takeoverPid&&b.alive)
        NET.events.push({kind:"takeoverHp",pid:b.takeoverPid,hp:Math.round(b.hp),armor:0});
    });
  }
};
NET.remoteTargets=function(bot){
  var list=[];
  bots.forEach(function(b){
    if(b.netKind==="human"&&b.alive&&b.team!==bot.team)
      list.push({pos:{x:b.tx,z:b.tz},isPlayer:true,netPid:b.netId,name:b.name,team:b.team});
  });
  return list;
};
NET.onShootBot=function(bot,dmg,part){
  if(bot.netKind==="human"){
    NET.events.push({kind:"hit",targetPid:bot.netId,dmg:dmg,part:part});
    hitmark(part==="head");
    return false;
  }
  if(NET.isHost)return true;
  NET.events.push({kind:"hit",botId:bot.netId,dmg:dmg,part:part});
  hitmark(part==="head");
  return false;
};
NET.onBotDied=function(bot,attackerName){
  if(!NET.isHost)return;
  var killerPid=null;
  if(attackerName===PLAYER_NAME)killerPid=NET.mePid;
  else Object.keys(NET.playersByPid).forEach(function(pid){
    if(NET.playersByPid[pid].name===attackerName)killerPid=pid;
  });
  NET.events.push({kind:"botDied",botId:bot.netId,botName:bot.name,killerPid:killerPid||"",
    killerName:attackerName,takeoverPid:bot.takeoverPid||"",x:bot.pos.x,z:bot.pos.z});
};
NET.onBotHitMe=function(dmg,attackerName,part){
  NET.lastLocalHit=Date.now();
  NET.events.push({kind:"hit",targetPid:NET.mePid,dmg:dmg,part:part,
    fromBotTeam:enemyTeam(),fromBotName:attackerName});
};
NET.onBotHitHuman=function(bot,target,dmg,part){
  NET.events.push({kind:"hit",targetPid:target.netPid,dmg:dmg,part:part,
    fromBotTeam:bot.team,fromBotName:bot.name});
};
NET.onLocalShoot=function(end){
  NET.fireSeq++;
  NET.lastTracer=end?[end.x,end.y,end.z]:null;
};
NET.onBotShoot=function(bot,end){
  bot.fireSeq=(bot.fireSeq||0)+1;
  bot.tracer=[end.x,end.y,end.z];
};
NET.onPlantNotify=function(site,pos,byPlayer){
  if(byPlayer)NET.events.push({kind:"plant"});
  else if(NET.isHost)NET.events.push({kind:"botPlant",x:pos.x,z:pos.z});
};
NET.onLocalEndRound=function(atkWin,reason){
  if(reason.indexOf("拆")>=0){
    if(reason.indexOf("你拆")===0)NET.events.push({kind:"defuse"});
    else if(NET.isHost)NET.events.push({kind:"botDefuse"});
  }
};
NET.canPlant=function(){
  if(NET.carrierId===NET.mePid)return true;
  if(NET.dropped&&Math.hypot(NET.dropped.x-player.pos.x,NET.dropped.z-player.pos.z)<4)return true;
  return false;
};
NET.canBuy=function(){ return true; };
NET.onBuy=function(id){ NET.events.push({kind:"buy",weaponId:id}); };
NET.onLeave=function(){
  NET.on=false; NET.roster=null; NET.round=0;
  if(NET.onLeaveCb)NET.onLeaveCb();
};
function netSpectateList(){
  return bots.filter(function(b){return b.team===S.playerTeam&&b.alive;});
}
NET.spectateTarget=function(){
  var tag=document.getElementById("spectateTag");
  var btn=document.getElementById("spectateBtn");
  if(S.playerAlive||S.phase!=="playing"){
    if(tag)tag.style.display="none";
    if(btn)btn.style.display="none";
    return null;
  }
  var list=netSpectateList();
  if(!list.length){
    if(tag){tag.style.display="block";tag.textContent="队友全部阵亡 · 等待回合结束";}
    if(btn)btn.style.display="none";
    return null;
  }
  var cur=null;
  list.forEach(function(b){ if(b.netId===NET.spectateId)cur=b; });
  if(!cur){ cur=list[0]; NET.spectateId=cur.netId; }
  if(tag){
    tag.style.display="block";
    tag.textContent="正在观战："+cur.name;
    var small=document.createElement("small");
    small.textContent="按鼠标左键切换存活队友视角";
    tag.appendChild(small);
  }
  if(btn)btn.style.display="block";
  return cur;
};
NET.cycleSpectate=function(){
  var list=netSpectateList();
  if(!list.length)return;
  var idx=0;
  list.forEach(function(b,i){ if(b.netId===NET.spectateId)idx=i; });
  NET.spectateId=list[(idx+1)%list.length].netId;
  beep(740,0.06,"square",0.05);
};
document.addEventListener("mousedown",function(e){
  if(!NET.on||S.playerAlive||S.phase!=="playing"||e.button!==0)return;
  if(e.target.closest&&e.target.closest("#cover,#overlay,#buyMenu,#pauseMenu,#touch,#spectateBtn"))return;
  NET.cycleSpectate();
},true);
(function(){
  var tag=document.createElement("div"); tag.id="spectateTag"; document.body.appendChild(tag);
  var btn=document.createElement("button"); btn.id="spectateBtn"; btn.type="button";
  btn.textContent="切换观战队友"; btn.setAttribute("aria-label","切换观战队友");
  btn.addEventListener("click",function(){ NET.cycleSpectate(); });
  document.body.appendChild(btn);
})();
NET.getLocalState=function(){
  return {x:player.pos.x,y:player.y,z:player.pos.z,yaw:player.yaw,pitch:player.pitch,
    weapon:WEAPONS[curWeapon].id,slot:curWeapon,crouch:crouch>0.5,moving:!!playerMoving,
    fireSeq:NET.fireSeq,tracer:NET.lastTracer};
};
NET.getHostBots=function(){
  if(!NET.isHost)return undefined;
  return bots.filter(function(b){return b.netKind==="bot";}).map(function(b){
    return {x:b.pos.x,y:0,z:b.pos.z,yaw:b.yaw,pitch:0,weapon:"rifle",slot:0,
      crouch:(b.crouchSm||0)>0.5,moving:(b.speedSm||0)>0.5,fireSeq:b.fireSeq||0,
      tracer:b.tracer||null,id:b.netId,name:b.name,team:b.team,bslot:b.slot,
      agent:b.variant==="wind"?"lanfeng":"qingyu",hp:Math.max(0,Math.round(b.hp)),
      alive:b.alive,takeoverPid:b.takeoverPid||null};
  });
};
NET.drainEvents=function(){ var e=NET.events; NET.events=[]; return e; };
function netStartRound(snap,me){
  NET.round=snap.room.round;
  NET.roster=netBuildRoster(snap,me);
  NET.spawnDX=netSpot(me.team,me.slot).x;
  S.playerTeam=me.team;
  S.round=snap.room.round;
  S.scoreAtk=snap.room.scoreAtk; S.scoreDef=snap.room.scoreDef;
  S.money=me.money; S.kills=me.kills; S.deaths=me.deaths;
  if(snap.room.round===1||NET.diedLastRound)resetLoadout();
  NET.diedLastRound=false;
  playerAgent=me.agent==="lanfeng"?AGENTS.wind:AGENTS.healer;
  applyAgentStyle();
  coverEl.classList.add("hidden"); overlayEl.classList.add("hidden");
  document.body.classList.remove("in-menu");
  document.dispatchEvent(new CustomEvent("wq-enter-game"));
  pauseOpen=false; $("pauseMenu").classList.add("hidden");
  startRound();
  if(snap.room.round===1){ fsWanted=true; enterFullscreen(); } /* 联机开局自动全屏（无手势时浏览器拒绝则保持窗口，封面/菜单按钮可手动全屏） */
  S.countdown=Math.max(0,(snap.room.freezeUntil-netNow())/1000);
  NET.spectateId=null;
  if(me.team==="atk"){
    $("spikeTag").textContent=NET.carrierId===NET.mePid?
      "🔴 你是攻方（红队）· C4 在你身上，去 A/B/C 点按住 F 下包":
      "🔴 你是攻方（红队）· 包在队友身上，掩护他下包";
  }
  updateHUD();
}
NET.applySnapshot=function(snap,mePid){
  if(!snap||!snap.room)return;
  if(snap.serverTime)NET.clockOffset=snap.serverTime-Date.now();
  NET.mePid=mePid;
  NET.isHost=snap.room.hostId===mePid;
  NET.carrierId=snap.room.carrierId;
  NET.dropped=snap.room.dropped;
  NET.bomb=snap.room.bomb;
  NET.freezeUntil=snap.room.freezeUntil;
  NET.buyUntil=snap.room.freezeUntil+16000;
  NET.playersByPid={};
  var me=null;
  snap.players.forEach(function(p){ NET.playersByPid[p.pid]=p; if(p.pid===mePid)me=p; });
  if(!me)return;
  NET.myTeam=me.team;
  PLAYER_NAME=me.name;
  (snap.feed||[]).forEach(function(f){
    var key=f.at+"|"+f.text;
    if(!NET.feedSeen[key]){
      NET.feedSeen[key]=true;
      if(NET.started)killFeed(f.text,f.kind==="bomb"?"#ffd166":f.kind==="round"?"#2fd6c8":"#e8e0cc");
    }
  });
  var phase=snap.room.phase;
  if(phase==="lobby"){
    if(NET.round!==0||S.phase!=="menu"){
      NET.round=0; NET.roster=null; S.phase="menu"; firing=false;
      coverEl.classList.remove("hidden"); overlayEl.classList.add("hidden");
      document.body.classList.add("in-menu");
      if(document.exitPointerLock)document.exitPointerLock();
      spawnBots(); updateHUD();
    }
    return;
  }
  NET.started=true;
  if(phase==="playing"&&snap.room.round!==NET.round){
    netStartRound(snap,me);
  }
  if(phase==="playing"||phase==="roundEnd"){
    netSyncEntities(snap);
    S.scoreAtk=snap.room.scoreAtk; S.scoreDef=snap.room.scoreDef;
    S.money=me.money; S.kills=me.kills; S.deaths=me.deaths;
    if(me.alive){
      if(Date.now()-NET.lastLocalHit>700){ S.playerHp=me.hp; S.armor=me.armor; }
      else { S.playerHp=Math.min(S.playerHp,me.hp); S.armor=Math.min(S.armor,me.armor); }
    }
    if(!me.alive&&S.playerAlive&&phase==="playing"&&NET.round===snap.room.round){
      S.playerAlive=false; S.playerHp=0; NET.diedLastRound=true;
      resetLoadout();
      showBanner("你被击倒了","按鼠标左键切换存活队友的第一人称视角",2400);
      var list=netSpectateList();
      NET.spectateId=list.length?list[0].netId:null;
    }
    if(phase==="playing"){
      if(snap.room.bomb){
        if(!S.planted){
          NET.applyingRemote=true;
          plantSpike(snap.room.bomb.site,{x:snap.room.bomb.x,z:snap.room.bomb.z},false);
          NET.applyingRemote=false;
        }
        S.time=Math.max(0,(snap.room.bomb.explodeAt-netNow())/1000);
      }else{
        if(S.planted){ S.planted=false; S.spikePos=null; spike.visible=false; }
        S.time=Math.max(0,(snap.room.roundEndsAt-netNow())/1000);
        if(NET.dropped){
          spike.position.set(NET.dropped.x,0,NET.dropped.z); spike.visible=true;
          if(me.team==="atk"&&me.alive&&NET.carrierId!==mePid&&
             Math.hypot(NET.dropped.x-player.pos.x,NET.dropped.z-player.pos.z)<3)
            NET.events.push({kind:"pickup"});
        }else spike.visible=false;
      }
      if(S.phase==="countdown")
        S.countdown=Math.max(0,(snap.room.freezeUntil-netNow())/1000);
    }
    if(phase==="roundEnd"&&S.phase!=="roundEnd"&&S.phase!=="matchEnd"){
      S.phase="roundEnd"; firing=false;
      var win=snap.room.winner===me.team;
      showBanner((snap.room.winner==="atk"?"攻方":"守方")+"拿下回合"+(win?" ✓":""),
        (snap.room.winReason||"")+" · 比分 攻方 "+S.scoreAtk+" : "+S.scoreDef+" 守方",3200);
      beep(win?660:220,0.35,"triangle",0.12,win?330:-80);
    }
    updateHUD();
  }
  if(phase==="ended"&&S.phase!=="matchEnd"){
    S.phase="matchEnd"; firing=false;
    S.scoreAtk=snap.room.scoreAtk; S.scoreDef=snap.room.scoreDef;
    var won=snap.room.winner===me.team;
    showBanner(won?"🏆 你所在的"+teamName(me.team)+"获胜！":teamName(snap.room.winner)+"获胜",
      "最终比分 攻方 "+S.scoreAtk+" : "+S.scoreDef+" 守方",5000);
    if(document.exitPointerLock)document.exitPointerLock();
    updateHUD();
  }
  if(NET.isHost&&snap.drainedHits&&snap.drainedHits.length){
    snap.drainedHits.forEach(function(h){
      var b=netFind(h.botId);
      if(!b||!b.alive)return;
      var shooter=NET.playersByPid[h.shooterPid];
      damageBot(b,h.dmg,shooter?shooter.name:"队友",shooter?shooter.team:"atk",false,h.part);
    });
  }
};
NET.exitNet=function(){
  document.dispatchEvent(new CustomEvent("wq-exit-game"));
  NET.on=false; NET.roster=null; NET.round=0; NET.started=false;
  S.phase="menu"; firing=false;
  coverEl.classList.remove("hidden"); overlayEl.classList.add("hidden");
  document.body.classList.add("in-menu");
  if(document.exitPointerLock)document.exitPointerLock();
  spawnBots(); updateHUD();
};
/* ---- buy-menu weapon model thumbnails: render each gun/knife in 3D ---- */
(function(){
  var vmLen={p9:0.92,b93:1.05,r45:1.12,smg9:0.82};
  GUN_SHOP.forEach(function(d){ if(vmLen[d.id])d.vmLen=vmLen[d.id]; });
  function buildModel(def){
    var g=new THREE.Group();
    var body=new THREE.MeshStandardMaterial({color:def.tint||0x363b41,roughness:0.45,metalness:0.55});
    var acc=new THREE.MeshStandardMaterial({color:def.accent||0x22262c,roughness:0.6,metalness:0.3});
    var steel=new THREE.MeshStandardMaterial({color:0x9aa4ae,roughness:0.25,metalness:0.9});
    function bx(w,h,d,mat,x,y,z,rz){
      var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
      m.position.set(x,y,z); if(rz)m.rotation.z=rz; g.add(m); return m;
    }
    if(def.slot===2){
      var blade=new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.09,1.5*(def.vmLen||1),4),
        new THREE.MeshStandardMaterial({color:def.tint||0xc8d2da,roughness:0.18,metalness:0.95}));
      blade.rotation.z=Math.PI/2; blade.scale.set(1,1,0.28); blade.position.x=0.55; g.add(blade);
      bx(0.06,0.34,0.1,steel,-0.28,0,0);
      var grip=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.08,0.62,12),
        new THREE.MeshStandardMaterial({color:0x8a5f3a,roughness:0.8}));
      grip.rotation.z=Math.PI/2; grip.position.x=-0.62; g.add(grip);
      return g;
    }
    var len=def.cat==="手枪"?1.15:def.cat==="冲锋枪"?1.9:def.cat==="狙击枪"?3.1:2.5;
    len*=def.vmLen||1;
    bx(len,0.17,0.11,body,0,0.08,0);
    bx(len*0.42,0.13,0.09,acc,len*0.24,0.02,0);
    var barrel=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,len*0.34,10),steel);
    barrel.rotation.z=Math.PI/2; barrel.position.set(len*0.62,0.12,0); g.add(barrel);
    bx(0.13,0.42,0.1,acc,-len*0.08,-0.22,0,0.18);
    bx(0.15,0.34,0.1,body,-len*0.34,-0.16,0,-0.5);
    if(def.cat!=="手枪")bx(0.55,0.2,0.1,acc,-len*0.52,0.04,0);
    if(def.scopeFov){
      var scope=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.62,14),acc);
      scope.rotation.z=Math.PI/2; scope.position.set(-0.1,0.34,0); g.add(scope);
      bx(0.08,0.16,0.06,acc,-0.1,0.2,0);
      bx(0.05,0.4,0.05,steel,len*0.3,-0.28,0.12,0.4);
      bx(0.05,0.4,0.05,steel,len*0.3,-0.28,-0.12,0.4);
    }else{
      bx(0.05,0.14,0.04,steel,len*0.42,0.24,0);
      bx(0.16,0.07,0.05,acc,-len*0.18,0.22,0);
    }
    if(def.id==="b93")bx(0.12,0.5,0.09,acc,len*0.18,-0.26,0,0.1);
    if(def.id==="smg9"||def.id==="k7"){ var sup=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,0.4,12),acc);
      sup.rotation.z=Math.PI/2; sup.position.set(len*0.72,0.12,0); g.add(sup); }
    if(def.id==="vx90"){ var drum=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.24,0.14,20),acc);
      drum.rotation.x=Math.PI/2; drum.position.set(len*0.05,-0.3,0); g.add(drum); } /* 50 发弹鼓 */
    if(def.id==="ar9"){ bx(0.34,0.07,0.06,acc,-len*0.05,0.3,0);
      var dot=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.16,12),steel);
      dot.rotation.z=Math.PI/2; dot.position.set(len*0.08,0.36,0); g.add(dot); } /* 提把+红点镜 */
    return g;
  }
  function renderThumbs(){
    try{
      var r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
      r.setSize(360,150);
      var sc=new THREE.Scene();
      var cam=new THREE.PerspectiveCamera(32,360/150,0.1,50);
      cam.position.set(0.35,0.85,3.1); cam.lookAt(0,-0.05,0);
      sc.add(new THREE.AmbientLight(0xffffff,2.4));
      var key=new THREE.DirectionalLight(0xfff2dd,3.6); key.position.set(3,5,4); sc.add(key);
      var rim=new THREE.DirectionalLight(0x2fd6c8,1.4); rim.position.set(-4,2,-3); sc.add(rim);
      window.__WQ_GUN_IMG={};
      GUN_SHOP.forEach(function(def){
        var m=buildModel(def);
        var sc2=def.cat==="手枪"?2.1:def.cat==="近战"?1.7:def.cat==="冲锋枪"?1.35:def.cat==="狙击枪"?0.92:1.12;
        m.scale.set(sc2,sc2,sc2);
        m.rotation.y=-0.32; m.rotation.z=0.04;
        sc.add(m); r.render(sc,cam);
        window.__WQ_GUN_IMG[def.id]=r.domElement.toDataURL("image/png");
        sc.remove(m);
      });
      r.dispose();
    }catch(e){ if(window.console)console.error(e); }
  }
  if(window.requestIdleCallback)requestIdleCallback(renderThumbs,{timeout:2500});
  else setTimeout(renderThumbs,600);
})();

S.phase="menu";
spawnBots();
updateHUD();
tick();
}
