const $=id=>document.getElementById(id)
const glyph={
 play:'M6 4L20 12 6 20Z',pause:'M6 5H9V19H6ZM15 5H18V19H15Z',
 next:'M5 5L15 12 5 19ZM19 5V19',start:'M19 5L9 12 19 19ZM5 5V19',
 expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',shrink:'M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21'
}
function icon(id){
 const solid=['play','pause','next','start'].includes(id)
 return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${glyph[id]}" stroke="currentColor" fill="${solid?'currentColor':'none'}" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"/></svg>`
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

function setButton(el,id,label){
 el.innerHTML=icon(id)
 el.setAttribute('aria-label',label)
 el.title=label
}
const timing=$('timing')
let mode='forecast'
function timingDemo(){
 const d=Number($('delay').value),delivery=800+d
 const arrival=mode==='forecast'?Math.min(delivery,2260):2260
 const margin=1500-arrival,seconds=v=>(v/1000).toFixed(2)+' s'
 $('delayValue').textContent=mode==='vehicle'?'Off':d+' ms'
 $('delay').disabled=mode==='vehicle'
 $('delay').setAttribute('aria-valuetext',d+' milliseconds')
 timing.style.setProperty('--deadline','60%')
 timing.style.setProperty('--elapsed',(arrival/25)+'%')
 timing.classList.toggle('late',margin<0)
 $('budget').textContent=mode==='vehicle'?'The van blocks the camera until 2.26 s. The vehicle must wait for its own view.':mode==='now'?'“C7 is empty” arrives at '+seconds(delivery)+'. It says nothing about the vehicle’s arrival at 4.00 s, so the camera still has to spot the pedestrian.':'“C7 occupied from 3.20 to 4.80 s” arrives at '+seconds(delivery)+'. The vehicle’s 4.00 s arrival falls inside that window.'
 $('outcome').textContent='Warning at '+seconds(arrival)+', '+(margin===0?'right at the deadline.':seconds(Math.abs(margin))+(margin>0?' early.':' late.'))
 timing.querySelector('.cue').textContent=mode==='vehicle'?'Inspect the clear view ↑':mode==='now'?'Inspect the empty zone ↑':'Inspect the C-V2X link ↑'
 for(const el of timing.querySelectorAll('button[data-mode]'))el.setAttribute('aria-pressed',el.dataset.mode===mode)
}
timing.querySelectorAll('button[data-mode]').forEach(el=>el.onclick=()=>{mode=el.dataset.mode;timingDemo()})
$('delay').oninput=timingDemo
$('reset').onclick=()=>{$('delay').value='200';mode='forecast';timingDemo()}
timingDemo()
const records=[["Pre-recognition",270,[0.509375,0.2125,0.534375,0.275],[0.49375,0.091667,0.534375,0.15],"The cyclist enters the intersection.","The sedan is still behind the cyclist."],["Recognition",315,[0.509375,0.170833,0.534375,0.25],[0.49375,0.091667,0.534375,0.15],"The sedan advances.","The gap between the two narrows."],["Judgment",360,[0.509375,0.170833,0.534375,0.25],[0.49375,0.091667,0.534375,0.15],"Their paths converge.","The cyclist moves into the sedan’s path."],["Action",435,[0.509375,0.2375,0.54375,0.275],[0.40625,0.216667,0.503125,0.333333],"The sedan reaches the crosswalk.","The cyclist is still crossing in front of it."],["Avoidance",540,[0.5625,0.325,0.609375,0.416667],[0.40625,0.283333,0.559375,0.466667],"The sedan stops beside the bicycle.","The fallen bicycle suggests a collision."]]
const riskLevels=['Low','Medium','High','High','High']
const keyPoints={
 jepa:[
  'By the time a full message arrives, the car has moved 5.6 m. The old detection misses it completely.',
  'The sender maintains the receiver’s feature state. Both sides run the same predictor on four prior states.',
  'Only the sender can compare a prediction with its latest features. Inside the car, forecasting is no more accurate than holding.',
  'Of 900 cells on CAV 1’s map window, 806 hold, 28 clear, 37 use prediction, and 29 need fresh features.',
  'Across both vehicle links, the senders use prediction in none of the 34 cells inside the car.',
  'The ghost disappears. In this frame, target 3D IoU rises from 0.00 to 0.74. The three links carry 6.4 KB of updates, excluding keyframes.'
 ],
 cooperation:[
  'The roadside camera sees the pedestrian. The van still blocks the vehicle’s camera.',
  'The crossing is empty now. The pedestrian will occupy C7 from 3.20 to 4.80 s, including the vehicle’s 4.00 s arrival.',
  'The world model predicts a clear line of sight at 2.26 s. The last timely warning is at 1.50 s.',
  'At 0.80 s the roadside unit sends the zone ID and its predicted occupied interval to the on-board unit.',
  'The message arrives at 1.00 s. The vehicle checks its arrival against that interval and issues a warning 0.50 s early.',
  'Without the message, the first clear view comes 0.76 s too late.'
 ],
 night:[
  'A daytime detector locates the truck. Its box gives the training label.',
  'Slide the divider across the truck. The edges of the box stay fixed as the lighting changes.',
  'The generated night image keeps the truck in the same place, so the training box carries over.',
  'In a separate real night scene, the original detector misses a vehicle in the glare. The fine-tuned model detects it.'
 ],
 vista:[
  'GPT-4o describes the time of day, weather, pavement, vehicle behavior, speed, and congestion.',
  'o3-mini connects the scene to risk. Wet pavement can reduce traction even in light traffic.',
  'VISTA learns both tasks from the paired scene and risk descriptions.',
  'At inference, only the 3B student processes the clip and produces both outputs.'
 ],
 highway:[
  'Asked directly, the model calls the road “fully wet.”',
  'GPT-4o turns pavement criteria into prompts. Qwen2.5-VL-7B checks for wide, persistent tire spray.',
  'The second agent checks for sheets of water and heavy mist across the video.',
  'The guided answer is “flooded.” Video-only accuracy on the rainy, flooded subset rose from 0% to 57.89%.'
 ],
 georgia:[
  'Kriging maps uncertainty around 246 counters. We keep 7,624 roads above the median kriging variance.',
  'Each dot is a possible counter location. The search compares the ten nearest unvisited roads in the 8D embedding.',
  'Road 37 lowers KL more, but road 30 carries twice as much traffic. Weighting by traffic gives road 30 the most negative score.',
  'After each accepted move, the algorithm checks a new neighborhood and updates information loss.',
  'At road 60, all ten scores are positive. The search can explore beyond this neighborhood.'
 ],
 savannah:[
  'A physics-guided random walk starts at each of 26 counters. Traffic volumes set the probabilities of the next move.',
  'In the example, the upper road gets busier. Its selection probability rises from 9.0% to 66.5%.',
  'The 100 unvisited road segments become candidates for additional counters.',
  'The genetic algorithm compares sets of five. Lower KL divergence means the covered roads better represent the full network.',
  'Four sites match exhaustive search exactly. The fifth is on the same road in the same direction.'
 ]
}

const landmarks={
 jepa:[[0,4.92,'Late message'],[5.9,7.98,'Mirror'],[9.4,12.56,'Verify'],[13.3,16.1,'Transmit'],[17.8,19.82,'Inside the car'],[22,26.42,'Detection']],
 cooperation:[[0,1.1,'Blind spot'],[2,4.1,'Predicted conflict'],[4.45,5.6,'Visibility'],[7.2,8.5,'C-V2X'],[9.6,10.7,'Warning'],[14.8,15.8,'Clear view']],
 coa:[[0,1.53,'Pre-recognition'],[40/15,4.07,'Recognition'],[78/15,6.87,'Judgment'],[116/15,8.53,'Action'],[156/15,11.4,'Avoidance']],
 night:[[0,.15,'Daylight'],[1.8,2.74,'Compare'],[3.75,5,'Generated night'],[6.6,7.25,'Same box']],
 vista:[[0,2.16,'Scene teacher'],[2.25,3.8,'Risk teacher'],[4.6,6.72,'Distillation'],[7.2,10.7,'VISTA alone']],
 highway:[[0,1.15,'Direct prompt'],[2,3.6,'Tire spray'],[4.65,6.5,'Surface water'],[7.6,10.5,'Decision']],
 georgia:[[0,4.06,'Kriging'],[5,7.32,'Neighbors'],[8.69,11.84,'Traffic weighting'],[13.89,17.99,'Descent'],[19.65,21.58,'Local minimum']],
 savannah:[[0,3.28,'Physics-guided walk'],[4.74,8.5,'Shift traffic'],[9.56,11.81,'Unvisited roads'],[11.95,16.3,'Five-site sets'],[19.4,22.1,'Selected sites']]
}
function readRecord(k){
 const [name,id,ped,car,what,how]=records[k]
 const risk=riskLevels[k]
 $('coaRisk').textContent=risk+' risk'
 $('coaRisk').dataset.risk=risk
 $('modelRecord').innerHTML='<div class="record-title">'+name+' · frame '+id+' · '+(id/30).toFixed(1)+' s</div><div>Phase risk · <b>'+risk+'</b></div><div class="coordinates"><b>Cyclist</b> ['+ped.join(', ')+']<br><b>Sedan</b> ['+car.join(', ')+']</div><p>Each box gives the normalized left, top, right, and bottom coordinates in the selected frame.</p><p><b>Event summary</b> · '+what+' '+how+'</p>'
}
const shelf=$('studies'),nav=shelf.querySelector('.navs'),viewer=$('viewer')
const group=[...shelf.querySelectorAll('.story')],players=[]
shelf.classList.add('enhanced')
let featured=null,pin=null,expanded=null,queued=false
function selectStudy(id){
 const active=group.find(x=>x.id===id)||group[0]
 group.forEach(story=>{story.hidden=story!==active})
 for(const a of nav.children){
  if(a.hash==='#'+active.id)a.setAttribute('aria-current','true')
  else a.removeAttribute('aria-current')
 }
}
selectStudy(location.hash.slice(1))
function measureNav(){
 const active=group.find(story=>!story.hidden)
 if(active)shelf.style.setProperty('--study-nav-height',Math.round(active.getBoundingClientRect().top-shelf.getBoundingClientRect().top)+'px')
}
measureNav()
if(window.ResizeObserver)new ResizeObserver(measureNav).observe(nav)
const playbackWanted=p=>p.intent==='play'||(p.intent==='auto'&&!reduced.matches)
function updatePlayback(){
 queued=false
 let pick=null,best=Infinity
 for(const p of players){
  const r=p.wrap.getBoundingClientRect(),area=Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))
  if(!r.height||area<Math.min(innerHeight,r.height)*.35){if(p===pin)pin=null;continue}
  const score=Math.abs((r.top+r.bottom-innerHeight)/2)
  if(score<best){best=score;pick=p}
 }
 featured=document.hidden?null:(expanded||pin||pick)
 for(const p of players){
  if(p!==featured||!playbackWanted(p)) {if(!p.v.paused)p.v.pause();continue}
  if(p.v.paused&&!p.blocked&&!p.seeking&&!p.loading){
   p.loading=true
   p.v.play().catch(e=>{if(e.name!=='AbortError')p.blocked=true}).finally(()=>{p.loading=false;refresh(p)})
  }
 }
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(updatePlayback)}}
function refresh(p){
 let dur=p.v.duration,now=p.v.currentTime
 if(p.steps){
  const idx=p.steps.reduce((a,l,i)=>l[0]<=now+.00001?i:a,0)
  if(p.activeStep!==idx && (!p.v.seeking||p.activeStep===undefined)){
   p.activeStep=idx
   p.links.forEach((link,i)=>{if(i===idx)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current')})
   if(p.key==='coa'){
    readRecord(idx)
    const [phase,frame,,,what,how]=records[idx]
    p.summary.textContent=phase+' · '+riskLevels[idx]+' risk · Frame '+frame+'. '+what+' '+how
   }else p.summary.textContent=keyPoints[p.key][idx]
  }
 }
 const ratio=Number.isFinite(dur)&&dur>0?now/dur:0
 if(!p.seeking){p.seek.value=ratio*1000;p.seek.style.setProperty('--p',ratio*100+'%')}
 p.time.textContent=now.toFixed(1)+' / '+(Number.isFinite(dur)?dur.toFixed(1):p.duration)+' s'
 p.seek.setAttribute('aria-valuetext',p.time.textContent)
 const state=p.v.paused?'play':'pause'
 if(p.state!==state){
  setButton(p.btn,state,p.v.paused?'Play video':'Pause video')
  p.state=state
 }
}
function tick(p){
 refresh(p)
 if(!p.v.paused&&!p.v.ended)p.raf=requestAnimationFrame(()=>tick(p))
}
function movePlayer(p,to,expandedMode){
 const time=p.v.currentTime
 if(to.moveBefore)to.moveBefore(p.wrap,to.firstChild)
 else to.insertBefore(p.wrap,to.firstChild)
 if(time&&p.v.currentTime!==time)p.v.currentTime=time
 setButton(p.enlarge,expandedMode?'shrink':'expand',expandedMode?'Close enlarged video':'Enlarge video')
 schedule()
}
viewer.onclose=()=>{
 if(!expanded)return
 const p=expanded
 movePlayer(p,p.home,false);document.body.classList.remove('zoomed')
 expanded=null;p.enlarge.focus({preventScroll:true});schedule()
}
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
const lengths={cooperation:'18.0',coa:'13.4',night:'10.0',highway:'13.0',vista:'14.0',jepa:'27.0',georgia:'23.0',savannah:'24.0'}
for(const wrap of document.querySelectorAll('.player')){
 const v=wrap.querySelector('video'),key=wrap.closest('article').dataset.key
 const p={wrap,v,key,home:wrap.parentElement,intent:'auto',duration:lengths[key]}
 players.push(p)
 v.controls=false;v.muted=true
 wrap.insertAdjacentHTML('beforeend','<div class="bar"><button type="button" class="toggle"></button><button type="button" class="back"></button><button type="button" class="forward"></button><input type="range" min="0" max="1000" value="0" aria-label="Video position"><span class="time"></span><button type="button" class="enlarge"></button></div>')
 const query=selector=>wrap.querySelector(selector)
 p.btn=query('.toggle');p.seek=query('input');p.time=query('.time');p.enlarge=query('.enlarge')
 p.enlarge.onclick=()=>{
  if(viewer.open){viewer.close();return}
  expanded=p
  movePlayer(p,viewer,true);viewer.showModal();document.body.classList.add('zoomed')
  p.enlarge.focus({preventScroll:true})
 }
 setButton(p.enlarge,'expand','Enlarge video')
 function playPause(){
  pin=p;p.blocked=false;p.intent=v.paused?'play':'pause';updatePlayback()
 }
 v.onclick=p.btn.onclick=playPause
 function goTo(second){
  pin=p;p.intent='pause';v.pause()
  const seek=()=>{v.currentTime=Math.max(0,Math.min(v.duration-.002,second));refresh(p)}
  if(v.readyState>=1)seek()
  else{p.pending=second;v.preload='auto';if(!p.awaiting){p.awaiting=true;v.addEventListener('loadedmetadata',()=>{p.awaiting=false;goTo(p.pending)},{once:true});v.load()}}
 }


 if(landmarks[key]){
  p.steps=landmarks[key];p.links=[]
  const row=document.createElement('div')
  row.className='chapters';row.setAttribute('role','group');row.setAttribute('aria-label','Pause at a key moment')
  for(const [start,stop,name]of p.steps){
   const b=document.createElement('button')
   b.type='button';b.textContent=name;b.onclick=()=>goTo(stop)
   b.setAttribute('title','Pause at '+stop.toFixed(1)+' seconds')
   row.appendChild(b);p.links.push(b)
  }
  p.summary=document.createElement('div')
  p.summary.className='chapter-note'
  wrap.after(row,p.summary)
 }
 if(key==='cooperation'){
  timing.querySelector('.cue').onclick=()=>{
   goTo(mode==='vehicle'?15.75:mode==='now'?1.7:8.37)
   wrap.scrollIntoView({block:'center'})
  }
 }

 if(key==='coa'){
  const film=document.createElement('div')
  film.className='film'
  wrap.insertBefore(film,v);film.append(v)
  const phases=document.createElement('div')
  phases.className='phase-nav'
  phases.setAttribute('role','group')
  phases.setAttribute('aria-label','Inspect a phase of the encounter')
  const starts=[0,40,78,116,156,201]
  const stops=[23,61,103,128,171]
  ;['Pre-recognition','Recognition','Judgment','Action','Avoidance'].forEach((name,i)=>{
   const phase=document.createElement('button')
   phase.type='button'
   phase.title='Pause at '+name.toLowerCase()
   phase.setAttribute('aria-label',phase.title+', '+riskLevels[i].toLowerCase()+' risk')
   phase.style.flex=String(starts[i+1]-starts[i])
   phase.onclick=()=>goTo((stops[i]+.001)/15)
   phases.append(phase)
  })
  film.append(phases)
 }
 if(key==='night'){
  // Scrub along a monotone portion of the cosine wipe in the rendered video.
  wrap.classList.add('compare')
  let drag=null,scrubbed=false
  const reveal=e=>{
   const r=v.getBoundingClientRect()
   const x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width*1280/790))
   const frameIndex=Math.round(300*Math.acos((x-.5)/.505)/(2*Math.PI))
   goTo((frameIndex+.01)/30)
  }
  v.onpointerdown=e=>{
   if(e.button!==0||e.clientX>v.getBoundingClientRect().left+v.getBoundingClientRect().width*790/1280)return
   scrubbed=false;drag=e.clientX
   v.setPointerCapture(e.pointerId)
  }
  v.onpointermove=e=>{
   if(drag===null)return
   if(!scrubbed&&Math.abs(drag-e.clientX)<4)return
   scrubbed=true;reveal(e)
  }
  v.onpointerup=v.onpointercancel=()=>{drag=null}
  v.onclick=()=>{if(!scrubbed)playPause();scrubbed=false}
 }
 for(const [selector,kind,sign] of [['.back','start',-1],['.forward','next',1]]){
  const el=query(selector)
  const frames=30
  setButton(el,kind,sign<0?'Previous frame':'Next frame')
  el.onclick=()=>goTo((Math.floor((v.currentTime+.00001)*frames)+sign)/frames+.00001)
 }
 p.seek.oninput=()=>{
  const progress=p.seek.value/1000
  p.seek.style.setProperty('--p',progress*100+'%')
  goTo(progress*(Number.isFinite(v.duration)?v.duration:Number(p.duration)))
 }
 v.onloadedmetadata=v.onseeked=v.onpause=()=>refresh(p)
 v.onplay=()=>{cancelAnimationFrame(p.raf);tick(p)}
 v.onplaying=()=>{if(featured!==p)v.pause()}
 v.onerror=()=>{p.blocked=true;v.controls=true;query('.bar').hidden=true;wrap.insertAdjacentHTML('beforeend','<p class="incompatible">Video unavailable. This preview requires H.264 playback.</p>')}
 refresh(p)
}
function showProject(hash,fromNav=false){
 const item=$(hash.slice(1))
 if(!item||!item.classList.contains('story'))return
 const nested=shelf.contains(item)
 if(nested)selectStudy(item.id)
 const to=nested?shelf:item
 if(!fromNav||to.getBoundingClientRect().top<0||to.getBoundingClientRect().top>innerHeight*.35)to.scrollIntoView({block:'start'})
 const p=players.find(p=>item.contains(p.wrap))
 if(p){
  pin=null;p.blocked=false;p.intent=reduced.matches?'pause':'auto'
  if(p.v.readyState>=1)p.v.currentTime=0
 }
 if(!fromNav)item.focus({preventScroll:true})
 schedule()
}
for(const el of document.querySelectorAll('a[href^="#project-"]'))el.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(location.hash!==el.hash)history.pushState(null,'',el.hash)
 showProject(el.hash,nav.contains(el))
}
addEventListener('hashchange',()=>showProject(location.hash))
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
document.addEventListener('visibilitychange',()=>{if(document.hidden)updatePlayback();else schedule()})
reduced.addEventListener('change',schedule)
if(location.hash.startsWith('#project-'))showProject(location.hash)
schedule()

const mapsData={"links":["HHHPHHHHHHHHHHHPHHHHHHHHHHHHHHHHHHHHHHHHHHPHHHHHPHPHHHHHHHHHHHHSHHHHHHHHHPHHHHHPHHHHHHHCHHHHHHHHHHHHHHHHHHHHHHHHHHPHHHHHHHHHHHHHHHPHHHHHHHHHHHHHHHHCPHHHHHHHPPHHHPPHHHHHHHHHHHHHCHHHHHHHHHHPHHHPPHHHHHHHHHHHHHHCHHHHHHHPHHHHHHHHHHHHHHHHPHPHHHHHHHHHHPHHPHHHHHHHHHHHPHHHHPHHHHHHHHHPHHHPHSHHHSHHHHHHHHHHHHHHHHHHHHPHHHHHHHHSHHHHHHHHHHHHHHHHHHHHHPPHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHSHHHHHHHHCHHHHHHHHHHHHHHPHHHHHHHHHPHHHHHHHHHHHHHHHHHCHHHHSSSHHHHHHHHHHHHHHHHHHHHHHHHHHSSHSSSHHHHHHHHHHHHHHHHHHHHHCHHHSHSSSSHHHHHHHHHHHHHHHHHHHHHHCHHSSSSSHHHHHCHHHHHHHHHHHHHHHHHHHSHSHHHHHHHHHHHHHHHHHHHHHHHHCHSHSSSHHHHHHHHHHHHHHHHHHHHHHHCHHHHHHHHHHHHHHHHHHHHHHHHHHHHCHHHHHHHHHHHHHHHHHHHHHHHHHHHHCCHHHHHHHHHHHHHHHHHHHHHHHHHHHCCHHHHHHHHHHHHHHHHHHHHHHHHHHCCCCHHHHHHPPHHHHHHHHHHHHHHHHCCCHHHHHHHHHHHHHHHHHHPHHHHHHHHCCHHHHHHHHHHHHHHHHHHHHHHHHHHHHCCHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHPHHHPHHHHHHHHHHHHHHHHCHHHHHHHHHHHHHHHHPHHHHHHHH","HHHHHHPHHHHHHHHHHHPHHHHHHHHHHHHHHHHHHPHHHPPHHHHHHHHHHHHHHHHHSHHHHHHHHCPHHHHHHHHHHHHHHHHHHHSSHHPHHHHHHHPHPPHHHHHHHHPHHHHPHHHPHHHHHHHHHHHHHHHHHPHHHHPHHPPHHHHHHHHHHHHHHHPHHHHHHHHHPHPHHHHHPHHHHHHHHPHHHHHHHHHHHHHHHHHHHHHHHPHHCHHHHHHHHHHHHHHHHPHHHHHHHHHHHHHPPPHHHHHHHHHHHHHHHHHHHHHPHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHPHHPHHHHHHHPHHHHHHHHHHHHPHHHHHHHHHHHHHHHHHPHHHPHHHHHHHHHHHHHHSHPHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCPHHHHHHHHHHHHHSSHHHCHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCHHHHHHHHCHHHHHHHHHHHHPHCSHSCHCCHHCHHHHHHHHHHHHHHHHHHHSSSSHHHHHCCHHHHHHHHHHHHHHHHHHHHHHHHPPSHCCHCHHHHHHHHHHHHHHHHHHHHHCHHHHHHHHHHHCHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCHHHHPHHHHHHHHHHHHHHHHHHHHHHHHHPHHHHHHHHHHHHHHHHHHHHHHHHHHHHHPHHHHHHHHPHHHHHHHHHHHHHHHHHHHHHHHHHHHHPHHHHHHHHHHHHHHHHHHHHCHHHHPPHHHHHHHHHHHHHHHHHHHHHHHHHCHHHHHHHHHHHHHHHHHHHHHHHHHCCHHCCCHHHHHHHHHHHHHHHHHHHHHHCHCHHCCHHCHHHHHHHHHHHHHHHHHHHHHHCHHCCCHHHHCHHHHHHHHHHHHHHHHHHHHP"],"mask":"000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001110000000000000000000000000001110000000000000000000000000000111000000000000000000000000000111000000000000000000000000000011100000000000000000000000000011000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","now":[[13.294,16.924],[10.989,12.488],[12.924,11.482],[15.229,15.918]],"prev":[[11.332,11.953],[7.767,8.221],[9.42,6.642],[12.985,10.374]]}
const roadScores=[[30,-0.023051508174707885,24000],[37,-0.04571811570235451,12000],[36,-0.02539569699511518,9000],[31,-0.025203701575409188,7000],[24,-0.008313717935533232,18000],[29,-0.006965261117059057,17000],[23,-0.0072866296182504675,13000],[17,-0.0017236399980962436,10000],[35,0.005195639520816697,18000],[28,0.007592564791105816,27000]]
const inkMap={S:'#64f1d4',C:'#72bffc',P:'#ffcd70',H:'#3d5468'}
let senderIndex=0,which='A'
const filterRows=[...document.querySelectorAll('#actionRows button')]
function updateCells(){
 const {links,mask,now,prev}=mapsData,current=links[senderIndex]
 const regions={H:'',S:'',P:'',C:''}
 const counts={H:[0,0],S:[0,0],C:[0,0],P:[0,0]}
 for(let n=0;n<900;n++){
  const k=current[n]
  counts[k][0]++
  if(mask[n]==='1')counts[k][1]++
  regions[k]+='M'+(10*(n%30)+.5)+' '+(10*Math.floor(n/30)+.5)+'h9v9h-9Z'
 }
 const markup=Object.entries(regions).map(([k,d])=>'<path d="'+d+'" fill="'+inkMap[k]+'" opacity="'+(which==='A'||which===k?'1':'.13')+'"/>').join('')
 const track=(pts,old)=>'<polygon points="'+pts.map(p=>p.map(v=>v*12.5).join(',')).join(' ')+'" fill="none" stroke="#fff" stroke-width="1.9" '+(old?'stroke-dasharray="4 3"':'')+'/>'
 $('featureMap').innerHTML=markup+track(prev,true)+track(now,false)
 for(const b of document.querySelectorAll('#mirror-demo [data-src]'))b.setAttribute('aria-pressed',String(senderIndex===Number(b.dataset.src)))
 for(const b of filterRows){
  let key=b.dataset.act
  b.setAttribute('aria-pressed',String(key===which))
  if(key!=='A'){
   b.children[1].textContent=counts[key][0]
   b.children[2].textContent=counts[key][1]
  }
 }
 $('pickedTitle').textContent={S:'Send a fresh feature',C:'Clear the cell',P:'Use the shared prediction',H:'Keep the stored feature',A:'Inside the car'}[which]
 $('pickedAction').textContent={
   A:'On this link, '+counts.S[1]+' of the 17 cells need new features. The sender keeps '+counts.H[1]+(counts.C[1]?' and clears one.':'.')+' No cell inside the car uses prediction.',
   H:'For '+counts.H[0]+' cells, the receiver keeps what it has. These cells require no update bytes.',
   P:'The sender approves prediction in '+counts.P[0]+' cells, all outside the car. A short instruction lets the receiver use its own forecast.',
   C:'The receiver sets '+counts.C[0]+' features to zero. A clear instruction costs about one byte on average.',
   S:'The sender uses the current feature for '+counts.S[0]+' cells. In this fine grid each new feature costs about 12 bytes.'
  }[which]
 $('errorHint').textContent=senderIndex===0?'On CAV 1, the mean error inside the car is 0.431 for prediction and 0.424 for holding. Lower is better.':'On CAV 2, the mean errors for prediction and holding are both 0.387 inside the car.'
 $('featureMap').setAttribute('aria-label','CAV '+(senderIndex+1)+' to CAV 3, '+(which==='A'?'all 900 cells':$('pickedTitle').textContent+'. '+counts[which][0]+' in the window, '+counts[which][1]+' inside the car'))
}
for(const btn of document.querySelectorAll('#mirror-demo [data-src]'))btn.onclick=()=>{senderIndex=Number(btn.dataset.src);updateCells()}
for(const btn of filterRows)btn.onclick=()=>{which=which===btn.dataset.act?'A':btn.dataset.act;updateCells()}
updateCells()
function chart(id){
 const root=$(id)
 function render(rows,best,max){
   rows.forEach(([name,val,score],i)=>{
    if(!root.children[i])root.insertAdjacentHTML('beforeend','<div><span></span><i><b></b></i><strong></strong></div>')
    let row=root.children[i]
    row.children[0].textContent=name
    row.children[1].firstChild.style.width=Math.min(100,Math.abs(val)/max*100)+'%'
    row.children[2].textContent=score
    row.classList.toggle('top',best===i)
   })
 }
 return render
}
const stateChart=chart('stateBars'),cityChart=chart('cityBars')
function changeState(){
 const input=Number($('stateFlow').value)
 const choices=roadScores.map(([n,change,volume])=>({n,score:change*(n===30?input:volume)}))
 const select=choices.reduce((a,b)=>a.score<b.score?a:b)
 $('stateOut').textContent=input.toLocaleString('en-US')
 stateChart(choices.slice(0,3).map(v=>['Road '+v.n,v.score,v.score.toFixed(1).replace('-','−')]),choices.indexOf(select),860)
 $('stateDecision').textContent=select.n===30?'Move to road 30. Its higher traffic volume outweighs its smaller drop in KL.':'Move to road 37. Its larger drop in KL gives it the strongest weighted score at this traffic level.'
}
function changeCity(){
 const input=Number($('cityFlow').value)
 const z=[input/10000,2,3].map(Math.exp),p=z.map(a=>a/(z[0]+z[1]+z[2]))
 const best=Math.max(...p)
 $('cityOut').textContent=input.toLocaleString('en-US')
 cityChart(p.map((a,i)=>[['Upper','Middle','Lower'][i],a,(100*a).toFixed(1)+'%']),p[0]===p[2]?-1:p.indexOf(best),1)
 $('cityDecision').textContent=p[0]===p[2]?'The upper and lower roads are equally likely. Both have more traffic than the middle road.':'The '+(p[0]>p[2]?'upper':'lower')+' road is most likely. A walker still takes one of the other two roads about '+Math.round((1-best)*100)+'% of the time.'
}
$('cityFlow').oninput=changeCity
$('stateFlow').oninput=changeState
for(const b of document.querySelectorAll('[data-reset]'))b.onclick=()=>{const range=$(b.dataset.reset);range.value=range.defaultValue;range.oninput()}
changeCity()
changeState()
for(const lab of document.querySelectorAll('details.experiment')){
 lab.addEventListener('toggle',()=>{
   if(!lab.open)return
   const player=players.find(p=>lab.parentElement.contains(p.wrap))
   if(player){player.intent='pause';player.v.pause()}
 })
}
