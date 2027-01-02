/* Kobka v11 – layered equipment, additional animations and ranged combat.
   All new artwork is original; base melee sprite sheets remain unchanged. */
const V11ROOT='assets/kobka_v11/';
const ENEMY_ATLAS=V11ROOT+'enemies.png', HERO_ATLAS=V11ROOT+'heroes.png', GEAR_ATLAS=V11ROOT+'equipment.png', CAPE_ATLAS=V11ROOT+'cape_layers.png';
const ENEMY_DEATH_ATLAS=V11ROOT+'enemy_death.png';
const EXTRA_ASSETS=[ENEMY_ATLAS,HERO_ATLAS,GEAR_ATLAS,CAPE_ATLAS,ENEMY_DEATH_ATLAS];
const ENEMY_DEATH_FRAMES=[95,100,110,115,130,130],CORPSE_LIFE=2.45;
const RANGED_STATS={bow:{dmg:19,reach:5.5,speed:9,cd:.22},crossbow:{dmg:33,reach:6.1,speed:12,cd:.32},staff:{dmg:23,reach:5.0,speed:6.8,cd:.24}};
const WEAPON_NAMES={sword_shield:'Meč a štít',onehand_axe_shield:'Sekera a štít',twohand_sword:'Obouruční meč',twohand_axe:'Obouruční sekera',bow:'Luk',crossbow:'Kuše',staff:'Magická hůl'};
const HANDS=[[[42,41],[45,38],[40,38],[44,38],[44,39],[42,39]],[[44,38],[40,34],[45,30],[53,30],[45,38],[42,39]],[[47,49],[44,44],[48,41],[48,53],[44,32],[49,52]],[[42,39],[46,38],[41,38],[44,38],[45,38],[41,39]],[[44,39],[40,35],[42,28],[51,27],[45,39],[43,39]],[[46,49],[44,45],[49,40],[49,53],[44,32],[50,51]]];
const NEW_LAMPS=[[[31,41],[33,41],[28,41],[31,41],[31,40],[29,41]],[[32,41],[29,41],[27,41],[29,42],[31,42],[29,42]],[[30,45],[27,47],[32,42],[33,42],[27,36],[40,46]],[[31,40],[32,40],[30,41],[31,41],[31,41],[32,41]],[[31,41],[29,41],[25,39],[28,41],[29,41],[30,41]],[[28,47],[29,41],[23,42],[33,42],[29,37],[40,46]]];
const SPECIAL_HEADS=[[[41,31],null,[21,43],[42,34],[23,20],[50,48]],[[41,31],null,[19,43],[43,35],[23,20],[50,48]]];
const ITEMS={
 bare:{slot:'head',name:'Bez přilby',rarity:'basic',desc:'Volná hlava',icon:null},
 helm_iron:{slot:'head',name:'Železná přilba',rarity:'worn',desc:'+4 % redukce škod',def:.04,icon:0},
 helm_closed:{slot:'head',name:'Uzavřená helmice',rarity:'rare',desc:'+7 % redukce škod',def:.07,icon:1},
 armor_base:{slot:'armor',name:'Původní zbroj',rarity:'basic',desc:'Výchozí zbroj',icon:null},
 armor_mail:{slot:'armor',name:'Kroužková zbroj',rarity:'worn',desc:'+5 % redukce škod',def:.05,icon:2},
 armor_plate:{slot:'armor',name:'Ocelový plát',rarity:'rare',desc:'+8 % redukce škod',def:.08,icon:3},
 cape_base:{slot:'cape',name:'Bordó plášť',rarity:'basic',desc:'Původní plášť',icon:null},
 cape_ash:{slot:'cape',name:'Popelavý plášť',rarity:'worn',desc:'−0,15 s obnovy úskoku',dash:.15,dye:'saturate(.22) brightness(.95)',icon:null},
 cape_forest:{slot:'cape',name:'Lesní plášť',rarity:'rare',desc:'−0,30 s obnovy úskoku',dash:.30,dye:'hue-rotate(95deg) saturate(.62) brightness(.89)',icon:null}
};
for(const [id,name] of Object.entries(WEAPON_NAMES))ITEMS[id]={slot:'weapon',name,rarity:RANGED_STATS[id]?'rare':'worn',desc:RANGED_STATS[id]?'Boj na dálku':id.endsWith('shield')?'Boj zblízka · štít':'Boj zblízka · obouruční',icon:({bow:4,crossbow:5,staff:6})[id]??null};
const LOOT_GEAR=Object.keys(ITEMS).filter(k=>!['bare','armor_base','cape_base'].includes(k));
function rangedSet(weapon){
 const frames=weapon==='crossbow'?[160,240,90,120,160,150]:weapon==='staff'?[150,170,90,110,130,130]:[120,180,80,100,130,110];
 return {pivot:{right:[32,61],left:[31,61]},animations:{idle:{duration:960,frames:[160,160,160,160,160,160]},walk:{duration:750,frames:[120,130,120,130,120,130]},attack:{duration:frames.reduce((a,b)=>a+b),frames,hit_event:{frame_index:2,time_ms:frames[0]+frames[1]}}}};
}
function isRanged(){return !!RANGED_STATS[P.weapon]}
function hasShield(){return P.weapon.endsWith('_shield')}
function gearDefense(){return Math.min(.13,(ITEMS[P.gear.head]?.def||0)+(ITEMS[P.gear.armor]?.def||0))}
function totalArmor(){return Math.min(.43,P.armor+gearDefense())}
function gearDash(){return ITEMS[P.gear.cape]?.dash||0}
let projectiles=[],corpses=[],rings=[],inventoryOpen=false;
function initEquipment(){
 P.bag=new Set(['bare','helm_iron','armor_base','cape_base',P.weapon]);
 P.gear={head:$('helmet').value==='helm_iron'?'helm_iron':'bare',armor:'armor_base',cape:'cape_base'};
 Object.assign(P,{skillCd:0,healCd:0,healsLeft:2,mana:60,skill:null,skillRequest:false,healRequest:false,stunT:0,stunCd:0,dying:false,deathT:0,dead:false});
 projectiles=[];corpses=[];rings=[];inventoryOpen=false;$('inventoryModal').hidden=true;$('abilityBar').hidden=false;
}
function itemSlot(id){return ITEMS[id]?.slot}
function equipItem(id){
 if(!on||!inventoryOpen||!P.bag.has(id)||!ITEMS[id]||P.dying)return false;
 const slot=itemSlot(id);if(slot==='weapon'){if(P.weapon===id)return false;P.weapon=id;P.cd=.35;P.attack=null;P.guard=null;P.skill=null;P.planted=false;P.dashT=0;P.face=1;$('guard').classList.toggle('show',hasShield());}
 else P.gear[slot]=id;
 showInventory();updateHUD(true);return true
}
function showInventory(){
 const names={weapon:'Zbraň',head:'Hlava',armor:'Zbroj',cape:'Plášť'},wrap=$('inventorySlots');wrap.replaceChildren();
 for(const slot of ['weapon','head','armor','cape']){
  const section=document.createElement('section');section.className='invSlot';
  const h=document.createElement('h3');h.textContent=names[slot];section.append(h);
  for(const id of P.bag){const it=ITEMS[id];if(!it||it.slot!==slot)continue;const equipped=slot==='weapon'?P.weapon===id:P.gear[slot]===id;
    const b=document.createElement('button');b.type='button';b.className='invItem '+it.rarity+(equipped?' active':'');b.disabled=equipped;
    const name=document.createElement('strong');name.textContent=it.name+(equipped?' · nasazeno':'');const desc=document.createElement('span');desc.textContent=it.desc;b.append(name,desc);b.onclick=()=>equipItem(id);section.append(b)
  }wrap.append(section)
 }
 $('inventoryStats').textContent='Redukce škod '+Math.round(totalArmor()*100)+' % · Poškození '+damage()+' · Zlato '+P.gold;
}
function toggleInventory(){
 if(!on||pendingLevels||P.dying||paused&&!inventoryOpen)return false;
 inventoryOpen=!inventoryOpen;clearInput();$('inventoryModal').hidden=!inventoryOpen;
 if(inventoryOpen){showInventory()}else cv.focus?.();return true
}
function lootEquipment(e){
 const unowned=LOOT_GEAR.filter(id=>!P.bag.has(id)&&!drops.some(d=>d.kind==='gear'&&d.value===id));
 if(!unowned.length)return;
 if(e.elite||Math.random()<.055){
  const pool=e.elite?unowned:unowned.filter(id=>ITEMS[id].rarity==='worn'||wave>=4);
  if(pool.length)spawnDrop('gear',e.x+.22,e.y-.12,pool[Math.random()*pool.length|0]);
 }
}
function receiveGear(d){if(!ITEMS[d.value]||P.bag.has(d.value))return '';P.bag.add(d.value);return ITEMS[d.value].name}
function requestSkill(){if(on&&!paused&&!inventoryOpen&&!pendingLevels&&!P.dying&&P.skillCd<=0&&(hasShield()||(P.weapon==='staff'&&P.mana>=22)))P.skillRequest=true}
function requestHeal(){if(on&&!paused&&!inventoryOpen&&!pendingLevels&&!P.dying&&P.weapon==='staff'&&!rest&&P.healsLeft>0&&P.healCd<=0&&P.mana>=28&&P.hp<P.maxHp)P.healRequest=true}
function updateAbilityHud(){
 if(!P)return;
 $('manaWrap').hidden=P.weapon!=='staff';$('manaText').textContent=Math.floor(P.mana)+' / 60';$('manaBar').style.width=P.mana/60*100+'%';
 $('skillButton').hidden=!hasShield()&&P.weapon!=='staff';$('skillButton').disabled=rest||P.dying||P.skillCd>0||(P.weapon==='staff'&&P.mana<22);
 $('skillButton').textContent=(hasShield()?'Q · Úder štítem':'Q · Duševní výboj')+(P.skillCd>0?' · '+P.skillCd.toFixed(1)+' s':'');
 $('healButton').hidden=P.weapon!=='staff';$('healButton').disabled=rest||P.dying||P.healsLeft<=0||P.healCd>0||P.hp>=P.maxHp||P.mana<28;
 $('healButton').textContent='E · Léčení ('+P.healsLeft+')'+(P.healCd>0?' · '+P.healCd.toFixed(1)+' s':'');
}
function hitEnemy(e,dmg,knock=.25,stun=0){
 if(!e||e.hp<=0)return;
 e.hp-=dmg;e.hit=.12;
 if(stun){e.stunT=Math.max(e.stunT||0,e.elite?stun*.48:stun);e.at=null;e.cd=.5;}
 const n=Math.hypot(e.x-P.x,e.y-P.y)||1;move(e,(e.x-P.x)/n*knock,(e.y-P.y)/n*knock,e.type==='bat');
 for(let i=0;i<5;i++)FX.push({kind:'particle',x:e.x,y:e.y,z:e.type==='bat'?34:16,vx:Math.random()*1.5-.75,vy:Math.random()*1.5-.75,vz:32+Math.random()*45,c:e.type==='skeleton'?'#9a8b73':'#793235',t:.32});
}
function beginSpecial(){
 if(P.dashT>0||P.stunT>0||P.skill||P.dying)return;
 if(P.healRequest){P.healRequest=false;if(P.weapon==='staff'&&!rest&&P.healsLeft>0&&P.mana>=28&&P.healCd<=0&&P.hp<P.maxHp){P.healsLeft--;P.mana-=28;P.healCd=12;P.attack=null;P.guard=null;P.skill={kind:'heal',t:0,hit:false,side:P.face<0?'left':'right'};P.cd=.30;return}}
 if(!P.skillRequest)return;P.skillRequest=false;
 if(rest||P.skillCd>0)return;
 if(hasShield()){
 const target=E.filter(e=>e.hp>0&&Math.hypot(e.x-P.x,e.y-P.y)<=1.55&&lineFree(P,e,e.type==='bat')).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
 if(target)P.face=Math.sign((target.x-target.y)-(P.x-P.y))||P.face;
 P.skillCd=4.5;P.skill={kind:'bash',t:0,hit:false,side:P.face<0?'left':'right'}
 }
 else if(P.weapon==='staff'&&P.mana>=22){P.mana-=22;P.skillCd=6;P.skill={kind:'nova',t:0,hit:false,side:P.face<0?'left':'right'}}
 if(P.skill){P.attack=null;P.guard=null;P.cd=.25}
}
function advanceSpecial(dt){
 const s=P.skill;if(!s)return;
 s.t+=dt;
 if(!s.hit&&s.t>=.19){
  s.hit=true;if(s.kind==='heal'){const before=P.hp;P.hp=Math.min(P.maxHp,P.hp+18);rings.push({x:P.x,y:P.y,t:0,life:.52,r:.85,c:'#86a783'});toast('Léčení · +'+Math.round(P.hp-before)+' života')}
  else if(s.kind==='bash'){
   const near=E.filter(e=>e.hp>0&&Math.hypot(e.x-P.x,e.y-P.y)<=1.32&&((e.x-e.y)-(P.x-P.y))*P.face>=-.12&&lineFree(P,e,e.type==='bat')).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,3);
   for(const e of near)hitEnemy(e,Math.round(damage()*.65),.9,.75);
   startVfx('shield_impact',P.x,P.y,s.side,[P.face*18,-24]);rings.push({x:P.x,y:P.y,t:0,life:.20,r:1.05,c:'#aa9b83'});
  }else if(s.kind==='nova'){
   const near=E.filter(e=>e.hp>0&&Math.hypot(e.x-P.x,e.y-P.y)<=2.2&&lineFree(P,e,e.type==='bat')).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,5);
   for(const e of near)hitEnemy(e,Math.round(damage()*.92),.48,.3);
   rings.push({x:P.x,y:P.y,t:0,life:.45,r:2.2,c:'#a795c4'});
  }
 }
 if(s.t>=.42){P.skill=null;P.cd=Math.max(P.cd,.18)}
}
function chooseTarget(){return E.filter(e=>e.hp>0&&Math.hypot(e.x-P.x,e.y-P.y)<attackReach()&&lineFree(P,e,true)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0]}
function launchProjectile(a){
 const target=(a.target?.hp>0&&Math.hypot(a.target.x-P.x,a.target.y-P.y)<attackReach()+.35&&lineFree(P,a.target,true))?a.target:chooseTarget();
 if(!target)return;
 const s=RANGED_STATS[P.weapon],d=Math.hypot(target.x-P.x,target.y-P.y)||1,ux=(target.x-P.x)/d,uy=(target.y-P.y)/d;
 projectiles.push({weapon:P.weapon,x:P.x+.24*ux,y:P.y+.24*uy,ux,uy,speed:s.speed,reach:attackReach()+.4,travel:.24,dmg:damage(),t:0,z:target.type==='bat'?30:22});
}
function updateProjectiles(dt){
 for(const p of projectiles){
  p.t+=dt;const dist=p.speed*dt,n=Math.ceil(dist/.12);
  for(let i=0;i<n&&!p.dead;i++){
   const k=dist/n,x=p.x+p.ux*k,y=p.y+p.uy*k;
   if(!free(x,y,true)){p.dead=true;break}p.x=x;p.y=y;p.travel+=k;
   const hit=E.find(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<.40);
   if(hit){hitEnemy(hit,p.dmg,p.weapon==='staff'?.15:.12);if(p.weapon==='staff'){
    rings.push({x,y,t:0,life:.22,r:.65,c:'#b7a3d4'});
    const others=E.filter(e=>e!==hit&&e.hp>0&&Math.hypot(e.x-x,e.y-y)<.65&&lineFree({x,y},e,true)).slice(0,2);for(const e of others)hitEnemy(e,Math.round(p.dmg*.35),.12)
   }p.dead=true;break}if(p.travel>p.reach)p.dead=true;
  }
 }
 projectiles=projectiles.filter(p=>!p.dead);
 for(const r of rings)r.t+=dt;rings=rings.filter(r=>r.t<r.life);
 for(const e of corpses)e.age+=dt;corpses=corpses.filter(e=>e.age<CORPSE_LIFE);
}
function tickExpansion(dt){
 P.mana=Math.min(60,P.mana+dt*4);P.skillCd=Math.max(0,P.skillCd-dt);P.healCd=Math.max(0,P.healCd-dt);P.stunT=Math.max(0,P.stunT-dt);P.stunCd=Math.max(0,P.stunCd-dt);
}
function playerHit(e,guarding){
 const actual=e.dmg*(guarding?.25:1)*(1-totalArmor());P.hp-=actual;P.hurt=guarding?.07:.18;
 if(!guarding&&P.stunCd<=0&&actual>=14){P.stunT=.22;P.stunCd=3.0;P.attack=null;P.guard=null;P.skill=null;P.planted=false;P.cd=.22}
}
function drawProjectile(p){
 const a=iso(p.x,p.y),b=iso(p.x-p.ux*.30,p.y-p.uy*.30);g.save();
 if(p.weapon==='staff'){g.fillStyle='#594663';g.fillRect(Math.round(a.x)-3,Math.round(a.y-p.z)-3,6,6);g.fillStyle='#b8a4ce';g.fillRect(Math.round(a.x)-1,Math.round(a.y-p.z)-1,3,3)}
 else{g.strokeStyle=p.weapon==='crossbow'?'#a09a82':'#a78964';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.round(b.x),Math.round(b.y-p.z));g.lineTo(Math.round(a.x),Math.round(a.y-p.z));g.stroke();g.fillStyle='#aea496';g.fillRect(Math.round(a.x),Math.round(a.y-p.z),2,2)}
 g.restore();
}
function drawRing(r){const p=iso(r.x,r.y);const u=Math.min(1,r.t/r.life);g.save();g.globalAlpha=(1-u)*.74;g.strokeStyle=r.c;g.lineWidth=1.4;g.beginPath();g.ellipse(p.x,p.y,Math.max(3,32*r.r*u),Math.max(1.5,16*r.r*u),0,0,Math.PI*2);g.stroke();g.restore()}
function drawDeadEnemy(e){
 const p=iso(e.x,e.y),row={skeleton:0,ghoul:1,bat:2}[e.type],f=frameAt(ENEMY_DEATH_FRAMES,e.age),k=e.elite?1.14:.96;
 // Six drawn poses, not a rotated walking frame. Both directions share the same ground pivot.
 // Bats descend smoothly from their flight height; ground enemies buckle and settle.
 const z=e.type==='bat'?Math.max(0,14*(1-e.age/.42)):0;
 g.save();g.globalAlpha=Math.max(0,Math.min(1,(CORPSE_LIFE-e.age)/.45));
 g.translate(Math.round(p.x),Math.round(p.y-z));g.scale(e.face<0?-k:k,k);
 g.filter='saturate(.79) contrast(.92) sepia(.06) brightness(.86)';
 if(A[ENEMY_DEATH_ATLAS])g.drawImage(A[ENEMY_DEATH_ATLAS],f*64,row*64,64,64,-32,-61,64,64);
 g.restore()
}
function drawEquipmentIcon(cell,x,y){if(cell==null||!A[GEAR_ATLAS])return;g.drawImage(A[GEAR_ATLAS],cell*40,0,40,40,Math.round(x)-20,Math.round(y)-20,40,40)}
function newRow(gender,action){return (gender==='female'?3:0)+(action==='attack'?1:action==='special'?2:0)}
function drawCape(row,f,dx,dy,flip){const item=ITEMS[P.gear.cape];if(!item?.dye||!A[CAPE_ATLAS]||row==null)return;g.save();g.filter=item.dye;if(flip){g.translate(dx+64,dy);g.scale(-1,1);g.drawImage(A[CAPE_ATLAS],f*64,row*64,64,64,0,0,64,64)}else g.drawImage(A[CAPE_ATLAS],f*64,row*64,64,64,dx,dy,64,64);g.restore()}
function drawGearAt(head,dx,dy,side,roll=false){
 if(!head||roll)return;const flip=side==='left';const h=ITEMS[P.gear.head],armor=ITEMS[P.gear.armor];const x=dx+head[0],y=dy+head[1];
 // Independent head and chest overlays. Chest patch uses rear side, preserving held weapon.
 if(armor?.icon!=null){g.save();g.translate(Math.round(x+(flip?3:-3)),Math.round(y+11));if(flip)g.scale(-1,1);drawEquipmentIcon(armor.icon,0,0);g.restore()}
 if(h?.icon!=null){g.save();g.translate(Math.round(x),Math.round(y+1));if(flip)g.scale(-1,1);drawEquipmentIcon(h.icon,0,0);g.restore()}
}
function drawNewHero(p,action,frame,side,weaponVisible=true,bash=false){
 const row=newRow(P.gender,action),flip=side==='left',dx=Math.round(p.x-(flip?31:32)),dy=Math.round(p.y-61);
 if(A[HERO_ATLAS]){g.save();if(flip){g.translate(dx+64,dy);g.scale(-1,1);g.drawImage(A[HERO_ATLAS],frame*64,row*64,64,64,0,0,64,64)}else g.drawImage(A[HERO_ATLAS],frame*64,row*64,64,64,dx,dy,64,64);g.restore()}
 drawCape(V11_ANCHORS.newMaskRow+row,frame,dx,dy,flip);
 let head=action==='special'?SPECIAL_HEADS[P.gender==='female'?1:0][frame]:V11_ANCHORS.newData[row][frame];
 if(head&&flip)head=[63-head[0],head[1]];drawGearAt(head,dx,dy,side,action==='special'&&(frame===1||frame===2||frame===5));
 if(weaponVisible&&isRanged()&&action!=='special'){
  const h=HANDS[row][frame],x=dx+(flip?63-h[0]:h[0]),y=dy+h[1],cell=ITEMS[P.weapon].icon;
  g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);drawEquipmentIcon(cell,P.weapon==='bow'?-4:0,P.weapon==='staff'?-3:0);g.restore()
 }
 if(bash){
 const hand=HANDS[row][frame],lamp=NEW_LAMPS[row][frame],x=dx+(flip?63-hand[0]:hand[0]),y=dy+hand[1];
 g.save();g.translate(Math.round(dx+(flip?63-(lamp[0]+5):lamp[0]+5)),Math.round(dy+lamp[1]-3));if(flip)g.scale(-1,1);drawEquipmentIcon(P.weapon==='onehand_axe_shield'?10:9,0,0);g.restore();
 g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);drawEquipmentIcon(8,2,-1);g.restore()
 }
 if(action==='special'&&frame===5&&head&&ITEMS[P.gear.head]?.icon!=null){g.save();g.translate(dx+head[0],dy+head[1]);g.rotate(side==='right'?Math.PI/2:-Math.PI/2);drawEquipmentIcon(ITEMS[P.gear.head].icon,0,0);g.restore()}
 const l=NEW_LAMPS[row][frame];lanternWorld={x:dx+(flip?63-l[0]:l[0]),y:dy+l[1]};
}
