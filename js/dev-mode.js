(()=>{'use strict';
const api=window.TUKDev;if(!api)return;
const $=(tag,props={},parent)=>{const n=['svg','polygon','circle'].includes(tag)?document.createElementNS('http://www.w3.org/2000/svg',tag):document.createElement(tag);Object.entries(props).forEach(([k,v])=>k==='text'?n.textContent=v:k==='html'?n.innerHTML=v:k==='style'?Object.assign(n.style,v):n.setAttribute(k,v));if(parent)parent.append(n);return n};
const style=$('style',{},document.head);style.textContent=`
#dev-toggle{position:fixed;right:12px;bottom:12px;z-index:30;background:#30213e;color:#f4d98d;border:2px solid #c9a66b;padding:9px 13px;font:bold 12px monospace;cursor:pointer;box-shadow:0 3px 14px #0009}
#dev-panel{position:fixed;z-index:29;right:12px;top:12px;width:min(370px,calc(100vw - 24px));max-height:calc(100vh - 78px);overflow:auto;background:#17121f;color:#f5e4b0;border:3px ridge #b79a70;box-shadow:0 12px 35px #000c;padding:13px;font:12px monospace}
#dev-panel[hidden]{display:none}#dev-panel h2{font: bold 16px Georgia;margin:0 0 12px;color:#e9c36e}#dev-panel label{display:block;margin:10px 0 5px;color:#d7c6e1}#dev-panel input,#dev-panel select,#dev-panel textarea{width:100%;background:#09070d;color:#f7e8c1;border:1px solid #927aaa;padding:7px;font:12px monospace}#dev-panel button{background:#49345e;color:#ffe6a4;border:1px solid #a98ab8;padding:7px 9px;margin:4px 3px 4px 0;font:bold 11px monospace;cursor:pointer}#dev-panel .dev-row{display:flex;gap:6px;align-items:center}#dev-panel .dev-row>*{flex:1;min-width:0}#dev-panel small{color:#bdaec6;line-height:1.5}#dev-report{height:130px;resize:vertical}
#dev-overlay{position:absolute;inset:0;width:100%;height:100%;z-index:20;display:block;pointer-events:none}#dev-overlay.active{pointer-events:auto;cursor:crosshair}
#dev-panel .active-shape{outline:2px solid #e9c36e}
`;
const toggle=$('button',{id:'dev-toggle',text:'⚒ DEVELOPER MODE'},document.body);
const panel=$('section',{id:'dev-panel',hidden:'', 'aria-label':'Developer mode'},document.body);
panel.innerHTML='<h2>⚒ ROOM DEVELOPER</h2><small>Edits are a live preview. Generate a report and send it to ChatGPT to make them permanent in the game.</small>';
const scaleLabel=$('label',{text:"Tobin's scale"},panel),scale=$('input',{type:'range',min:'0.4',max:'1.6',step:'0.01',value:'1'},panel),scaleOut=$('small',{text:'100%'},panel);
scale.addEventListener('input',()=>{api.state.devScale=Number(scale.value);scaleOut.textContent=Math.round(api.state.devScale*100)+'%'});
$('label',{text:'Collision shapes'},panel);
const shapeSelect=$('select',{},panel);
const row=$('div',{class:'dev-row'},panel);
const add=$('button',{text:'+ Add shape'},row),remove=$('button',{text:'Delete shape'},row);
const nameLabel=$('label',{text:'Selected shape name'},panel),shapeName=$('input',{type:'text',value:''},panel);
const hints=$('small',{text:'Click the scene to add points. Drag a point to move it. Add at least 3 points to create a solid collision boundary.'},panel);
const actions=$('div',{class:'dev-row'},panel);
const undo=$('button',{text:'Undo point'},actions),clear=$('button',{text:'Clear points'},actions);
const reportLabel=$('label',{text:'Copy-and-paste developer report'},panel),report=$('textarea',{id:'dev-report',readonly:'readonly',placeholder:'Choose Generate report…'},panel);
const foot=$('div',{},panel),generate=$('button',{text:'Generate report'},foot),copy=$('button',{text:'Copy report'},foot),reset=$('button',{text:'Reset preview'},foot);
const overlay=$('canvas',{id:'dev-overlay',width:String(api.SW),height:String(api.SH)},api.scene);const drawCtx=overlay.getContext('2d');
let shapes=api.getDefaultCollisions(),selected=0,dragIndex=-1,enabled=false;
const active=()=>shapes[selected];
function refreshSelect(){shapeSelect.replaceChildren();shapes.forEach((s,i)=>{const o=$('option',{value:String(i),text:s.name},shapeSelect);o.selected=i===selected});shapeName.value=active()?.name||'';draw()}
function draw(){drawCtx.clearRect(0,0,api.SW,api.SH);shapes.forEach((s,i)=>{if(s.points.length>=3){drawCtx.beginPath();s.points.forEach((p,j)=>j?drawCtx.lineTo(p[0],p[1]):drawCtx.moveTo(p[0],p[1]));drawCtx.closePath();drawCtx.fillStyle=i===selected?'rgba(215,166,255,.34)':'rgba(154,138,178,.13)';drawCtx.strokeStyle=i===selected?'#ffe08a':'#9a8ab2';drawCtx.lineWidth=3;drawCtx.fill();drawCtx.stroke()}if(i===selected)s.points.forEach(p=>{drawCtx.beginPath();drawCtx.arc(p[0],p[1],9,0,Math.PI*2);drawCtx.fillStyle='#fff0a8';drawCtx.strokeStyle='#34203f';drawCtx.lineWidth=2;drawCtx.fill();drawCtx.stroke()})})}
function coords(e){const r=api.scene.getBoundingClientRect();return [Math.max(0,Math.min(api.SW,(e.clientX-r.left)/r.width*api.SW)),Math.max(0,Math.min(api.SH,(e.clientY-r.top)/r.height*api.SH))]}
function reportData(){return {reportType:'unwritten-kingdom-dev-report',version:1,scene:'bedroom',coordinateSpace:{width:api.SW,height:api.SH},character:{name:'Tobin',scale:api.state.devScale,walkingSpeedMultiplier:api.state.walkSpeed/.17},collisions:shapes.map(s=>({name:s.name,type:'polygon',points:s.points.map(p=>p.map(v=>Math.round(v*10)/10))})),depthZones:[]}}
toggle.addEventListener('click',()=>{enabled=!enabled;panel.hidden=!enabled;overlay.classList.toggle('active',enabled);toggle.textContent=enabled?'✕ CLOSE DEVELOPER MODE':'⚒ DEVELOPER MODE';if(enabled)refreshSelect()});
document.addEventListener('keydown',e=>{if(e.key==='F2'){e.preventDefault();toggle.click()}});
shapeSelect.addEventListener('change',()=>{selected=Number(shapeSelect.value);refreshSelect()});
shapeName.addEventListener('input',()=>{if(active()){active().name=shapeName.value;const opt=shapeSelect.options[selected];if(opt)opt.textContent=shapeName.value}});
add.addEventListener('click',()=>{shapes.push({name:'New collision '+(shapes.length+1),points:[]});selected=shapes.length-1;refreshSelect()});
remove.addEventListener('click',()=>{if(!shapes.length)return;shapes.splice(selected,1);selected=Math.max(0,selected-1);refreshSelect()});
undo.addEventListener('click',()=>{active()?.points.pop();draw()});
clear.addEventListener('click',()=>{if(active())active().points=[];draw()});
overlay.addEventListener('pointerdown',e=>{if(!enabled||!active())return;const p=coords(e);let nearest=-1,best=15;active().points.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best){best=d;nearest=i}});if(nearest>=0){dragIndex=nearest;overlay.setPointerCapture(e.pointerId);e.preventDefault()}else{active().points.push(p);draw()}});
overlay.addEventListener('pointermove',e=>{if(dragIndex>=0&&active()){active().points[dragIndex]=coords(e);draw()}});
overlay.addEventListener('pointerup',()=>{dragIndex=-1});
generate.addEventListener('click',()=>{api.setCollisions(shapes);report.value=JSON.stringify(reportData(),null,2)});
copy.addEventListener('click',async()=>{if(!report.value)report.value=JSON.stringify(reportData(),null,2);try{await navigator.clipboard.writeText(report.value);copy.textContent='Copied!';setTimeout(()=>copy.textContent='Copy report',1200)}catch{report.focus();report.select()}});
reset.addEventListener('click',()=>{shapes=api.getDefaultCollisions();selected=0;api.state.devScale=1;scale.value='1';scaleOut.textContent='100%';api.resetCollisions();report.value='';refreshSelect()});
refreshSelect();
})();