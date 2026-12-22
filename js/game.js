(()=>{'use strict';
const $=s=>document.querySelector(s),scene=$('#scene'),canvas=$('#actors'),ctx=canvas.getContext('2d'),dialogue=$('#dialogue'),speaker=$('#speaker'),verbs=$('#verbs'),items=$('#items'),tip=$('#tip'),status=$('#status');
const SW=1672,SH=941,bg=$('.background');
const roomArt={main:'backgrounds/Bedroom-Main.webp',wardrobe:'backgrounds/Bedroom-Wardrobe-Open.webp',drawer:'backgrounds/Bedroom-Drawer-Open.webp',wardrobeDrawer:'backgrounds/Bedroom-doorshut-wardrobe-open-drawer-open.webp',cut:'backgrounds/Bedroom-Vines-Slashed.webp',cutWardrobe:'backgrounds/Bedroom-Vines-Slashed-wardrobe-open.webp',cutDrawer:'backgrounds/Bedroom-Vines-Slashed-drawer-open.webp',cutBoth:'backgrounds/Bedroom-Vines-Slashed-wardrobe-open-drawer-open.webp',waterfall:['backgrounds/Bedroom-Door-Open-WaterfallA.webp','backgrounds/Bedroom-Door-Open-WaterfallB.webp','backgrounds/Bedroom-Door-Open-WaterfallC.webp']};
const bedArt=new Image();bedArt.src='backgrounds/Bedroom-Bed.webp';
function setRoomImage(src){if(bg.getAttribute('src')!==src)bg.setAttribute('src',src)}
const S={verb:'Look',selected:null,inventory:[],x:830,y:825,dest:null,walking:false,walkSpeed:.17,devScale:1,devCollisions:null,walkFrame:0,walkClock:0,last:0,drawer:false,wardrobe:false,window:false,doorCleared:false,doorOpen:false,gotHairpin:false,gotScissors:false,started:false};
const objects={
 bed:{name:'Bed',box:[25,470,610,310],stand:[650,820]},
 pillow:{name:'Pillow',box:[75,500,240,115],stand:[470,760]},
 bedside:{name:'Bedside table',box:[480,545,160,185],stand:[650,820]},
 window:{name:'Window',box:[155,120,345,310],stand:[390,650]},
 portrait:{name:'Family portrait',box:[525,140,205,250],stand:[650,650]},
 desk:{name:'Writing desk',box:[650,385,380,340],stand:[900,790]},
 shelf:{name:'Bookshelf',box:[750,140,290,150],stand:[1000,670]},
 wardrobe:{name:'Wardrobe',box:[1035,165,350,500],stand:[1320,810]},
 door:{name:'Bedroom door',box:[1395,135,255,555],stand:[1460,820]},
 candle:{name:'Candle',box:[525,420,75,115],stand:[650,670]},
 dragon:{name:'Ceramic dragon',box:[940,135,100,130],stand:[1050,680]}
};
const obstacles=[[28,500,585,295],[475,545,170,185],[650,505,385,220],[1035,500,350,165],[1395,500,255,190],[745,140,300,150]];
function pointInPolygon(x,y,points){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))inside=!inside}return inside}
function blocked(x,y){
 if(Array.isArray(S.devCollisions))return S.devCollisions.some(shape=>shape.points?.length>=3&&pointInPolygon(x,y,shape.points));
 return obstacles.some(([ox,oy,w,h],i)=>{const side=i===0?58:20,top=i===0?28:12;return x>ox-side&&x<ox+w+side&&y>oy-top&&y<oy+h+10})
}
const say=(s,who='TOBIN')=>{dialogue.textContent=s;speaker.textContent=who};
const pretty={hairpin:'Bent hairpin',scissors:'Small scissors'};
const name=id=>pretty[id]||id;
function syncRoom(){
 scene.classList.toggle('wardrobe-open',S.wardrobe);
 scene.classList.toggle('door-open',S.doorOpen);
 scene.classList.toggle('vines-cut',S.doorCleared);
 let image;
 if(S.doorOpen)image=roomArt.waterfall[0];
 else if(S.doorCleared)image=S.wardrobe&&S.drawer?roomArt.cutBoth:S.wardrobe?roomArt.cutWardrobe:S.drawer?roomArt.cutDrawer:roomArt.cut;
 else image=S.wardrobe&&S.drawer?roomArt.wardrobeDrawer:S.wardrobe?roomArt.wardrobe:S.drawer?roomArt.drawer:roomArt.main;
 setRoomImage(image);
}
function setVerb(v){S.verb=v;document.querySelectorAll('.verb').forEach(b=>b.classList.toggle('active',b.dataset.verb===v));tip.textContent=v==='Use'?(S.selected?'Using '+name(S.selected)+' — click an object.':'Select an inventory item first.'):v==='Walk'?'Click an empty spot to walk there.':'Choose '+v.toLowerCase()+', then click an object.'}
['Walk','Look','Talk','Open','Close','Use','Pick Up','Push','Pull'].forEach(v=>{const b=document.createElement('button');b.className='verb';b.dataset.verb=v;b.textContent=v;b.addEventListener('click',()=>setVerb(v));verbs.append(b)});
function inventory(){items.replaceChildren();if(!S.inventory.length){const e=document.createElement('span');e.className='empty';e.textContent='Your pockets are empty.';items.append(e);return}S.inventory.forEach(id=>{const b=document.createElement('button');b.className='item'+(S.selected===id?' selected':'');b.textContent=name(id);b.addEventListener('click',()=>{S.selected=S.selected===id?null:id;inventory();setVerb('Use')});items.append(b)})}
function move(x,y,action){
 x=Math.max(45,Math.min(SW-45,x));y=Math.max(430,Math.min(SH-22,y));
 if(blocked(x,y)){let best=null,bestD=Infinity;for(let yy=Math.max(430,y-150);yy<=Math.min(SH-22,y+150);yy+=12)for(let xx=Math.max(45,x-180);xx<=Math.min(SW-45,x+180);xx+=12)if(!blocked(xx,yy)){const d=(xx-x)**2+(yy-y)**2;if(d<bestD){bestD=d;best={x:xx,y:yy}}}if(best){x=best.x;y=best.y}}
 S.dest={x,y,action};S.walking=true
}
const hotspotButtons={};function updateHotspot(id){const o=objects[id],b=hotspotButtons[id];if(!o||!b)return;const [x,y,w,h]=o.box;b.style.left=x/SW*100+'%';b.style.top=y/SH*100+'%';b.style.width=w/SW*100+'%';b.style.height=h/SH*100+'%'}function addHotspots(){const layer=$('#hotspot-layer');Object.entries(objects).forEach(([id,o])=>{const b=document.createElement('button');b.className='hotspot';b.title=o.name;b.setAttribute('aria-label',o.name);hotspotButtons[id]=b;updateHotspot(id);b.addEventListener('click',()=>{if(S.verb==='Walk'){move(o.stand[0],o.stand[1],null)}else if(S.verb==='Look'){S.walking=false;S.dest=null;interact(id)}else move(o.stand[0],o.stand[1],()=>interact(id))});layer.append(b)})}
function look(id){const lines={
 bed:'A surprisingly comfortable bed. The pillow looks a little lumpy.',
 pillow:S.gotHairpin?'Just a pillow. It has already surrendered its secrets.':'There is something tucked underneath the pillow.',
 bedside:'A bedside table. A candle, a book and a drawer that sticks.',
 window:S.window?'The window is open. Cool air and the distant sound of panicked villagers drift in.':'The window overlooks the rooftops of the village. A peculiar purple cloud hangs above the chimneys.',
 portrait:'The Thistlewick family. A long line of gifted spellcasters. Tobin is the one in the middle trying not to look disappointed.',
 desk:S.drawer?'The desk drawer is open. A small pair of scissors lies inside.':'A sturdy writing desk. The top drawer is locked.',
 shelf:'A few books, a candle and a ceramic dragon. The dragon looks smug. It has no reason to.',
 wardrobe:S.wardrobe?'The wardrobe is open. Clothes, boots and a suspiciously large number of mothballs.':'A tall oak wardrobe. Its doors are shut.',
 door:S.doorCleared?(S.doorOpen?'The door is open. Beyond it, the staircase has become a waterfall.':'The ivy has been cut away. The door should open now.'):'The bedroom door is wrapped in thick, green magical tendrils. They pulse faintly.',
 candle:'A candle burns with a small, steady flame. Almost reassuringly normal.',
 dragon:'A little ceramic dragon. It looks as if it knows something and is enjoying not telling you.'
 };say(lines[id]||'Nothing particularly remarkable.') }
function interact(id){const v=S.verb;
if(v==='Look'){look(id);return}
if(v==='Talk'){say(id==='dragon'?'“Any advice?” Tobin asks the ceramic dragon. It remains smugly ceramic.':id==='door'?'“Could you not?” Tobin asks the tendrils. They pulse in what might be a rude response.':'Tobin tries striking up a conversation with the '+objects[id].name.toLowerCase()+'. It has very little to say.');return}
if(v==='Pick Up'){
 if((id==='pillow'||id==='bed')&&!S.gotHairpin){S.gotHairpin=true;S.inventory.push('hairpin');inventory();say('Tobin lifts the pillow and finds a bent hairpin. “Aha. My years of being overlooked finally pay off.”')}
 else if(id==='desk'&&S.drawer&&!S.gotScissors){S.gotScissors=true;S.inventory.push('scissors');inventory();say('Tobin picks up a small pair of scissors from the drawer. A little rusty, but promising.')}
 else say('Tobin decides not to pick that up. It is either too large, too important, or possibly alive.');return
}
if(v==='Open'){
 if(id==='wardrobe'){
  if(S.doorOpen){say('Tobin gives the wardrobe a tug. “Nope. Not while the bedroom door is open. I have quite enough problems with one mysterious opening at a time.”');}
  else if(S.wardrobe)say('The wardrobe is already open.');
  else{S.wardrobe=true;syncRoom();say('The wardrobe creaks open. A moth flies out with the confidence of a landlord.')}
  return
 }
 if(id==='window'){S.window=true;syncRoom();say('Tobin pushes the window open. A cold breeze sweeps through the room.');return}
 if(id==='desk'){say(S.drawer?'The drawer is already open.':'The drawer is locked. The keyhole is tiny. Perhaps something thin might turn it.');return}
 if(id==='door'){if(!S.doorCleared){say('Tobin pulls at the door. The magical tendrils hold it firmly shut.');}else if(!S.doorOpen){
  const wardrobeWasOpen=S.wardrobe;
  S.wardrobe=false;
  S.doorOpen=true;
  syncRoom();
  say((wardrobeWasOpen?'Tobin quickly shuts the wardrobe. “One problem at a time.” ':'')+'The bedroom door swings open. Beyond it, the staircase has become a waterfall. “Oh, come on.”')
 }else say('The door is already open. The waterfall continues to waterfall.');return}
 say('Tobin gives it a try. It does not open.');return
}
if(v==='Close'){
 if(id==='wardrobe'&&S.wardrobe){S.wardrobe=false;syncRoom();say('The wardrobe doors creak shut.');}
 else if(id==='desk'&&S.drawer){S.drawer=false;syncRoom();say('Tobin pushes the desk drawer shut. The little lock clicks back into place.');}
 else if(id==='window'&&S.window){S.window=false;syncRoom();say('Tobin closes the window. The breeze subsides.');}
 else if(id==='door'&&S.doorOpen){S.doorOpen=false;syncRoom();say('Tobin closes the door. The waterfall is now someone else’s problem.');}
 else say('There is nothing open to close.');return
}
if(v==='Use'){
 if(!S.selected){say('Choose an item in your inventory first.');return}
 if(S.selected==='hairpin'&&id==='desk'&&!S.drawer){S.drawer=true;S.inventory=S.inventory.filter(x=>x!=='hairpin');S.selected=null;inventory();syncRoom();say('CLICK! The hairpin turns in the lock. The desk drawer slides open. Tobin looks absurdly pleased with himself.');return}
 if(S.selected==='scissors'&&id==='door'&&!S.doorCleared){S.doorCleared=true;S.inventory=S.inventory.filter(x=>x!=='scissors');S.selected=null;inventory();syncRoom();scene.classList.add('vines-cut');say('SNIP! The scissors slice through the magical tendrils. They recoil, shrivel and drop away. The door is free!');return}
 if(S.selected==='hairpin'&&id==='wardrobe'){say('Tobin tries the hairpin in the wardrobe lock. It is not locked. It is simply stubborn.');return}
 say('Tobin tries '+name(S.selected).toLowerCase()+' on the '+objects[id].name.toLowerCase()+'. Nothing useful happens.');return
}
if(v==='Push'||v==='Pull'){if(id==='wardrobe')say('Tobin strains against the wardrobe. It is much heavier than it looks.');else if(id==='door'&&!S.doorCleared)say('The door will not budge. The tendrils tighten as Tobin pulls.');else say('Tobin gives the '+objects[id].name.toLowerCase()+' a good shove. No obvious result.');return}
}
addHotspots();inventory();setVerb('Look');syncRoom();
window.TUKDev={
 state:S,scene,objects,SW,SH,
 getDefaultCollisions(){return obstacles.map(([x,y,w,h],i)=>({id:['bed','bedside','desk','wardrobe','door','shelf'][i]||'object'+i,name:['Bed','Bedside table','Writing desk','Wardrobe','Bedroom door','Bookshelf'][i]||'Object '+(i+1),points:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]}))},
 getDefaultHotspots(){return Object.entries(objects).map(([id,o])=>({id,name:o.name,box:[...o.box]}))},
 setHotspots(boxes){boxes.forEach(s=>{if(objects[s.id]&&Array.isArray(s.box)&&s.box.length===4){objects[s.id].box=s.box.map(Number);updateHotspot(s.id)}})},
 setCollisions(shapes){S.devCollisions=shapes.map(s=>({name:String(s.name||'Unnamed'),points:s.points.map(p=>[Number(p[0]),Number(p[1])])}))},
 resetCollisions(){S.devCollisions=null}
};
const optionsToggle=$('#options-toggle'),optionsPanel=$('#options-panel'),speedInput=$('#walk-speed'),speedValue=$('#walk-speed-value');
optionsToggle.addEventListener('click',()=>{const opening=optionsPanel.hidden;optionsPanel.hidden=!opening;optionsToggle.setAttribute('aria-expanded',String(opening))});
speedInput.addEventListener('input',()=>{const multiplier=Number(speedInput.value);S.walkSpeed=.17*multiplier;speedValue.textContent=multiplier.toFixed(1)+'×'});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!optionsPanel.hidden){optionsPanel.hidden=true;optionsToggle.setAttribute('aria-expanded','false')}});
const atlas=new Image();let spriteReady=false,frameBounds=[],spriteScale=1;
atlas.onload=()=>{
 spriteReady=true;
 // Measure the visible pixels in every cell so transparent padding cannot make
 // Tobin appear to jump as the animation changes frames.
 const probe=document.createElement('canvas');probe.width=384;probe.height=256;
 const pctx=probe.getContext('2d',{willReadFrequently:true});
 let maxW=0,maxH=0;
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  pctx.clearRect(0,0,384,256);pctx.drawImage(atlas,col*384,row*256,384,256,0,0,384,256);
  const px=pctx.getImageData(0,0,384,256).data;let minX=384,minY=256,maxX=-1,maxY=-1;
  for(let y=0;y<256;y++)for(let x=0;x<384;x++)if(px[(y*384+x)*4+3]>12){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}
  if(row===2)maxY=Math.min(maxY,231); // Trim the stray crown pixels from the row below the right-walk frames.
  const b=maxX<0?{x:0,y:0,w:384,h:256}:{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1};
  frameBounds.push(b);maxW=Math.max(maxW,b.w);maxH=Math.max(maxH,b.h);
 }
 spriteScale=390/maxH*S.devScale;
 status.textContent='Click the floor to walk. Explore the room and try the commands.';
};atlas.onerror=()=>{status.textContent='Tobin sprite could not load. Check assets/characters/tobin-sprites.png.'};atlas.src='assets/characters/tobin-sprites.png';
function draw(now){if(S.doorOpen){const frame=Math.floor(now/520)%roomArt.waterfall.length;setRoomImage(roomArt.waterfall[frame])}const dt=Math.min(40,now-(S.last||now));S.last=now;if(S.walking&&S.dest){S.walkClock+=dt;const dx=S.dest.x-S.x,dy=S.dest.y-S.y,d=Math.hypot(dx,dy),step=dt*S.walkSpeed;if(d<=step+1&&!blocked(S.dest.x,S.dest.y)){S.x=S.dest.x;S.y=S.dest.y;S.walking=false;const a=S.dest.action;S.dest=null;S.walkClock=0;S.walkFrame=0;if(a)a()}else{const nx=S.x+dx/d*step,ny=S.y+dy/d*step;if(!blocked(nx,ny)){S.x=nx;S.y=ny}else if(!blocked(nx,S.y)){S.x=nx}else if(!blocked(S.x,ny)){S.y=ny}else{S.walking=false;S.dest=null}S.walkFrame=S.walkClock/105}}
ctx.clearRect(0,0,SW,SH);if(bedArt.complete&&bedArt.naturalWidth)ctx.drawImage(bedArt,0,0,SW,SH);if(spriteReady){spriteScale=390/Math.max(1,...frameBounds.map(b=>b.h))*S.devScale;let row=0;if(S.dest){const dx=S.dest.x-S.x,dy=S.dest.y-S.y;row=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}const col=S.walking?Math.floor(S.walkFrame)%4:0;const b=frameBounds[row*4+col]||{x:0,y:0,w:384,h:256};ctx.imageSmoothingEnabled=false;
 const dw=b.w*spriteScale,dh=b.h*spriteScale;
 ctx.drawImage(atlas,col*384+b.x,row*256+b.y,b.w,b.h,S.x-dw/2,S.y-dh,dw,dh)}if(bedArt.complete&&bedArt.naturalWidth&&S.y<780){ctx.save();ctx.beginPath();ctx.rect(0,700,SW,SH-700);ctx.clip();ctx.drawImage(bedArt,0,0,SW,SH);ctx.restore()}requestAnimationFrame(draw)}
requestAnimationFrame(draw);
$('#hotspot-layer').addEventListener('click',e=>{if(e.target!==e.currentTarget||S.verb!=='Walk')return;const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*SW,y=(e.clientY-r.top)/r.height*SH;if(y>420)move(Math.max(70,Math.min(1600,x)),Math.max(430,Math.min(900,y)),null)});
setTimeout(()=>{if(!S.started){S.started=true;say('CRASH! A voice bellows from downstairs: “TOBIN! GET DOWN HERE! THE HOUSE IS DISAPPEARING!” Tobin opens one eye. “Well, that’s probably not good.”')}},700);
})();