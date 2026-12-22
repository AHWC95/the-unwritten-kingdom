(()=>{'use strict';
const api=window.TUKDev;if(!api)return;
const $=(tag,props={},parent)=>{const n=document.createElement(tag);Object.entries(props).forEach(([k,v])=>k==='text'?n.textContent=v:k==='html'?n.innerHTML=v:k==='style'?Object.assign(n.style,v):n.setAttribute(k,v));if(parent)parent.append(n);return n};
const style=$('style',{},document.head);style.textContent=`
body.dev-open{padding-right:292px}
#dev-toggle{position:fixed;right:0;top:12px;z-index:31;background:#30213e;color:#f4d98d;border:2px solid #c9a66b;border-right:0;padding:9px 10px;font:bold 11px monospace;cursor:pointer;box-shadow:0 3px 14px #0009}
#dev-panel{position:fixed;z-index:30;right:0;top:0;bottom:0;width:280px;max-width:42vw;overflow:auto;background:#17121f;color:#f5e4b0;border-left:3px ridge #b79a70;box-shadow:-8px 0 25px #0009;padding:10px;font:11px monospace}
#dev-panel[hidden]{display:none}#dev-panel h2{font:bold 15px Georgia;margin:0 0 7px;color:#e9c36e}#dev-panel label{display:block;margin:7px 0 3px;color:#d7c6e1}#dev-panel input,#dev-panel select,#dev-panel textarea{max-width:100%;background:#09070d;color:#f7e8c1;border:1px solid #927aaa;padding:5px;font:11px monospace}#dev-panel input[type=range],#dev-panel select,#dev-panel input[type=text],#dev-panel textarea{width:100%}#dev-panel input[type=checkbox]{width:auto;accent-color:#c9a66b}#dev-panel button{background:#49345e;color:#ffe6a4;border:1px solid #a98ab8;padding:6px 7px;margin:3px 2px 3px 0;font:bold 10px monospace;cursor:pointer}#dev-panel .dev-row{display:flex;gap:4px;align-items:center}#dev-panel .dev-row>*{flex:1;min-width:0}#dev-panel small{color:#bdaec6;line-height:1.4;display:block}#dev-report{height:105px;resize:vertical}#dev-overlay{position:absolute;inset:0;width:100%;height:100%;z-index:20;display:block;pointer-events:none}#dev-overlay.editing{pointer-events:auto;cursor:crosshair}
#dev-panel .dev-checks{display:grid;grid-template-columns:1fr 1fr;gap:3px}#dev-panel .dev-checks label{margin:3px 0}#dev-panel .dev-divider{border-top:1px solid #594966;margin:8px 0}
@media(max-width:700px){body.dev-open{padding-right:0;padding-top:0}#dev-panel{top:0;bottom:auto;width:245px;max-width:72vw;max-height:72vh;border-bottom:3px ridge #b79a70}#dev-toggle{top:auto;bottom:8px}}
`;
const toggle=$('button',{id:'dev-toggle',text:'⚒ DEV'},document.body);
const panel=$('section',{id:'dev-panel',hidden:'','aria-label':'Developer mode'},document.body);
panel.innerHTML='<h2>⚒ ROOM DEVELOPER</h2><small>Walk boundaries stop Tobin moving. Click boxes are the invisible object targets. Edit either independently.</small>';
$('label',{text:"Tobin's scale"},panel);const scale=$('input',{type:'range',min:'0.4',max:'1.6',step:'0.01',value:'1'},panel),scaleOut=$('small',{text:'100%'},panel);
scale.addEventListener('input',()=>{api.state.devScale=Number(scale.value);scaleOut.textContent=Math.round(api.state.devScale*100)+'%'});
$('div',{class:'dev-divider'},panel);
$('label',{text:'Visible layers'},panel);const checks=$('div',{class:'dev-checks'},panel);
const showCollision=$('input',{type:'checkbox',checked:'checked'},checks);$('label',{text:'Walk boundaries'},checks).prepend(showCollision);
const showHotspots=$('input',{type:'checkbox',checked:'checked'},checks);$('label',{text:'Click boxes'},checks).prepend(showHotspots);
const edit=$('button',{text:'Enable geometry editing'},panel);
$('label',{text:'Editing layer'},panel);const layer=$('select',{},panel);
[['collision','Walk boundaries'],['hotspots','Click boxes']].forEach(([v,t])=>$('option',{value:v,text:t},layer));
$('label',{text:'Selected shape / object'},panel);const target=$('select',{},panel);
const shapeName=$('input',{type:'text',value:''},panel);$('label',{text:'Boundary belongs to room object'},panel);const objectSelect=$('select',{},panel);
const hint=$('small',{text:'Turn editing on to change geometry. Walk boundary: click to add points; drag points to adjust. Click box: drag inside to move, or drag a corner to resize.'},panel);
const row=$('div',{class:'dev-row'},panel),add=$('button',{text:'+ Add boundary'},row),remove=$('button',{text:'Delete'},row),undo=$('button',{text:'Undo point'},row);
$('div',{class:'dev-divider'},panel);$('label',{text:'Developer report'},panel);const report=$('textarea',{id:'dev-report',readonly:'readonly',placeholder:'Generate a report to copy…'},panel);
const foot=$('div',{class:'dev-row'},panel),generate=$('button',{text:'Generate report'},foot),copy=$('button',{text:'Copy'},foot),reset=$('button',{text:'Reset preview'},foot);
const overlay=$('canvas',{id:'dev-overlay',width:String(api.SW),height:String(api.SH)},api.scene),ctx=overlay.getContext('2d');
let collisions=api.getDefaultCollisions(),hotspots=api.getDefaultHotspots(),selected=0,enabled=false,editing=false,drag=null;
const currentLayer=()=>layer.value==='collision'?collisions:hotspots;
const current=()=>currentLayer()[selected];
function refresh(){target.replaceChildren();currentLayer().forEach((s,i)=>{const label=layer.value==='collision'?s.name:s.name+' (click box)';const o=$('option',{value:String(i),text:label},target);o.selected=i===selected});shapeName.value=current()?current().name:'';objectSelect.replaceChildren();Object.entries(api.objects).forEach(([id,o])=>{const opt=$('option',{value:id,text:o.name},objectSelect);if(current()?.id===id)opt.selected=true});objectSelect.disabled=layer.value!=='collision';add.textContent=layer.value==='collision'?'+ Add boundary object':'+ Add click box';hint.textContent=layer.value==='collision'?'Select a boundary object above. Click inside its shape to move the whole boundary; drag a point to adjust it; click outside to add a point.':'Select a click box. Drag inside to move it, or drag a corner to resize it.';undo.hidden=layer.value!=='collision';draw()}
function syncEdit(){overlay.classList.toggle('editing',enabled&&editing);edit.textContent=editing?'Finish editing':'Enable geometry editing';draw()}
function draw(){ctx.clearRect(0,0,api.SW,api.SH);
 if(showCollision.checked)collisions.forEach((s,i)=>{if(s.points.length<3)return;ctx.beginPath();s.points.forEach((p,j)=>j?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle='rgba(255,110,100,.13)';ctx.strokeStyle=i===selected&&layer.value==='collision'?'#ffe08a':'#ff8d83';ctx.lineWidth=3;ctx.fill();ctx.stroke();if(i===selected&&layer.value==='collision')s.points.forEach(p=>point(p,'#fff0a8'))});
 if(showHotspots.checked)hotspots.forEach((s,i)=>{const [x,y,w,h]=s.box;ctx.fillStyle='rgba(80,210,255,.10)';ctx.strokeStyle=i===selected&&layer.value==='hotspots'?'#fff08a':'#65d9f4';ctx.lineWidth=3;ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);if(i===selected&&layer.value==='hotspots'){[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].forEach(p=>point(p,'#fff0a8'));ctx.fillStyle='#fff';ctx.font='18px monospace';ctx.fillText(s.name,x+4,Math.max(18,y-5))}});api.setCollisions(collisions);api.setHotspots(hotspots.filter(s=>s.id));
}
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
function point(p,color){ctx.beginPath();ctx.arc(p[0],p[1],9,0,Math.PI*2);ctx.fillStyle=color;ctx.strokeStyle='#34203f';ctx.lineWidth=2;ctx.fill();ctx.stroke()}
function coords(e){const r=api.scene.getBoundingClientRect();return [Math.max(0,Math.min(api.SW,(e.clientX-r.left)/r.width*api.SW)),Math.max(0,Math.min(api.SH,(e.clientY-r.top)/r.height*api.SH))]}
function reportData(){return {reportType:'unwritten-kingdom-dev-report',version:2,scene:'bedroom',coordinateSpace:{width:api.SW,height:api.SH},character:{name:'Tobin',scale:api.state.devScale,walkingSpeedMultiplier:api.state.walkSpeed/.17},walkBoundaries:collisions.map(s=>({id:s.id||null,name:s.name,type:'polygon',points:s.points.map(p=>p.map(v=>Math.round(v*10)/10))})),clickBoxes:hotspots.filter(s=>s.id).map(s=>({id:s.id,name:s.name,type:'rectangle',box:s.box.map(v=>Math.round(v*10)/10)})),depthZones:[]}}
toggle.addEventListener('click',()=>{enabled=!enabled;panel.hidden=!enabled;document.body.classList.toggle('dev-open',enabled);toggle.textContent=enabled?'✕ CLOSE':'⚒ DEV';syncEdit();if(enabled)refresh()});
edit.addEventListener('click',()=>{editing=!editing;syncEdit()});
document.addEventListener('keydown',e=>{if(e.key==='F2'){e.preventDefault();toggle.click()}});
layer.addEventListener('change',()=>{selected=0;refresh()});
target.addEventListener('change',()=>{selected=Number(target.value);refresh()});
shapeName.addEventListener('input',()=>{if(current()){current().name=shapeName.value;const opt=target.options[selected];if(opt)opt.textContent=layer.value==='collision'?shapeName.value:shapeName.value+' (click box)'}});
objectSelect.addEventListener('change',()=>{if(layer.value!=='collision'||!current())return;const id=objectSelect.value;current().id=id;current().name=api.objects[id].name;shapeName.value=current().name;refresh()});
[showCollision,showHotspots].forEach(x=>x.addEventListener('change',draw));
add.addEventListener('click',()=>{if(layer.value==='collision'){const used=new Set(collisions.map(s=>s.id));const entry=Object.entries(api.objects).find(([id])=>!used.has(id));collisions.push({id:entry?.[0]||'',name:entry?.[1].name||'Unassigned boundary',points:[]})}else hotspots.push({id:'',name:'New click box '+(hotspots.length+1),box:[700,400,100,100]});selected=currentLayer().length-1;refresh()});
remove.addEventListener('click',()=>{if(!currentLayer().length)return;currentLayer().splice(selected,1);selected=Math.max(0,selected-1);refresh()});
undo.addEventListener('click',()=>{if(layer.value==='collision'&&current())current().points.pop();draw()});
overlay.addEventListener('pointerdown',e=>{if(!enabled||!editing||!current())return;const p=coords(e);if(layer.value==='collision'){let nearest=-1,best=15;current().points.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best){best=d;nearest=i}});if(nearest>=0)drag={type:'point',index:nearest};else if(current().points.length>=3&&inside(p,current().points))drag={type:'move-polygon',start:p,points:current().points.map(q=>[...q])};else{current().points.push(p);draw();return}}else{const [x,y,w,h]=current().box,corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];let nearest=-1,best=18;corners.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best){best=d;nearest=i}});if(nearest>=0)drag={type:'corner',index:nearest,start:p,box:[...current().box]};else if(p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h)drag={type:'move',start:p,box:[...current().box]};else return}overlay.setPointerCapture(e.pointerId);e.preventDefault()});
overlay.addEventListener('pointermove',e=>{if(!drag||!current())return;const p=coords(e);if(drag.type==='point')current().points[drag.index]=p;else if(drag.type==='move-polygon'){current().points=drag.points.map(q=>[q[0]+p[0]-drag.start[0],q[1]+p[1]-drag.start[1]])}else if(drag.type==='move'){const [x,y,w,h]=drag.box;current().box=[x+p[0]-drag.start[0],y+p[1]-drag.start[1],w,h]}else{let [x,y,w,h]=drag.box;if(drag.index===0){w+=x-p[0];h+=y-p[1];x=p[0];y=p[1]}if(drag.index===1){w=p[0]-x;h+=y-p[1];y=p[1]}if(drag.index===2){w=p[0]-x;h=p[1]-y}if(drag.index===3){w+=x-p[0];x=p[0];h=p[1]-y}current().box=[x,y,Math.max(8,w),Math.max(8,h)]}draw()});
overlay.addEventListener('pointerup',()=>{drag=null});
generate.addEventListener('click',()=>{api.setCollisions(collisions);api.setHotspots(hotspots.filter(s=>s.id));report.value=JSON.stringify(reportData(),null,2)});
copy.addEventListener('click',async()=>{if(!report.value)report.value=JSON.stringify(reportData(),null,2);try{await navigator.clipboard.writeText(report.value);copy.textContent='Copied!';setTimeout(()=>copy.textContent='Copy',1200)}catch{report.focus();report.select()}});
reset.addEventListener('click',()=>{collisions=api.getDefaultCollisions();hotspots=api.getDefaultHotspots();selected=0;api.state.devScale=1;scale.value='1';scaleOut.textContent='100%';api.resetCollisions();api.setHotspots(api.getDefaultHotspots());report.value='';refresh()});
refresh();
})();