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
  var vmLen={p9:0.92,b93:1.05,r45:1.12,bee:0.82};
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
    if(def.id==="bee"){ var sup=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,0.4,12),acc);
      sup.rotation.z=Math.PI/2; sup.position.set(len*0.72,0.12,0); g.add(sup); }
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
