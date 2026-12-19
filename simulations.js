const range=(key,label,min,max,step,value,unit='')=>({key,label,min,max,step,value,unit});
const select=(key,label,options,value)=>({key,label,options,value});
export const configs={
balance:[range('ml','왼쪽 질량',1,10,1,4,'kg'),range('rl','왼쪽 거리',.5,3,.1,1.5,'m'),range('mr','오른쪽 질량',1,10,1,6,'kg'),range('rr','오른쪽 거리',.5,3,.1,1,'m')],
motion:[range('F','알짜힘',-10,10,1,4,'N'),range('m','질량',1,10,1,2,'kg'),range('v0','처음 속도',-4,4,1,0,'m/s')],
momentum:[range('m1','첫 카트 질량',1,5,1,2,'kg'),range('m2','둘째 카트 질량',1,5,1,1,'kg'),range('u1','첫 카트 속도',1,5,.5,3,'m/s'),range('u2','둘째 카트 속도',-3,0,.5,0,'m/s'),select('kind','충돌 종류',[['elastic','탄성 충돌'],['stick','붙는 충돌']],'elastic')],
energy:[select('mode','실험 선택',[['fall','자유낙하'],['spring','수평 용수철']],'fall'),range('m','질량',1,5,1,1,'kg'),range('h','처음 높이',1,10,.5,5,'m'),range('k','용수철 상수',20,100,10,40,'N/m'),range('A','용수철 변형량',.1,1,.1,.5,'m')],
thermal:[range('mu','운동 마찰계수',.1,.8,.05,.25,''),range('v0','처음 속력',1,10,.5,5,'m/s'),range('m','질량',1,5,1,2,'kg')],
engine:[range('Q','받은 열',100,500,20,200,'J'),range('eta','일로 전환된 비율',10,70,5,30,'%')],
charge:[range('V','왼쪽 판 전위 − 오른쪽 판 전위',-12,12,1,6,'V'),select('sign','시험 전하',[['positive','양전하 (+)'],['negative','음전하 (−)']],'positive')],
circuit:[select('mode','저항 연결',[['series','직렬연결'],['parallel','병렬연결']],'series'),range('V','공급 전압',3,24,1,12,'V'),range('R1','저항 R₁',2,20,1,6,'Ω'),range('R2','저항 R₂',2,20,1,6,'Ω')],
capacitor:[select('mode','회로 상태',[['charge','전지 연결 · 충전'],['hold','전지 분리 · 유지'],['discharge','저항 연결 · 방전']],'charge')],
magnetism:[select('type','자성체 종류',[['ferro','강자성체 · 철'],['para','상자성체 · 알루미늄'],['dia','반자성체 · 구리']],'ferro'),range('B','외부 자기장 (상대값)',-10,10,1,6,'')],
motor:[select('mode','에너지 전환 장치',[['speaker','스피커'],['motor','전동기']],'speaker'),range('I','전류 설정',-5,5,1,3,''),range('f','신호 주파수 (느린 화면)',.2,2,.2,.8,'Hz')],
induction:[range('speed','자석 이동 속력',.5,2,.5,1,'배'),range('N','코일 감은 수',10,60,10,30,'회')],
interference:[range('lambda','빛의 파장',400,700,10,550,'nm'),range('d','슬릿 사이 간격',.1,.5,.02,.2,'mm'),range('L','스크린까지 거리',1,3,.1,2,'m')],
lens:[range('u','물체 거리',4,60,1,24,'cm'),range('f','초점거리',8,20,1,12,'cm')],
duality:[range('lambda','빛의 파장',300,800,10,500,'nm'),range('intensity','빛의 세기',1,10,1,5,'상대값')],
spectrum:[range('high','처음 에너지 준위 n',3,6,1,3,''),range('low','나중 에너지 준위 n',1,2,1,2,'')],
semiconductor:[select('mode','물질 / 소자',[['conductor','도체의 에너지띠'],['semi','반도체의 에너지띠'],['insulator','부도체의 에너지띠'],['diode','p-n 접합 다이오드']],'diode'),range('V','p쪽 전압 − n쪽 전압',-2,2,.1,1,'V')],
relativity:[range('beta','우주선 속력',0,.99,.01,.8,'c')]
};

import {graphs,drawGraph} from './graphs.js'
import {icon} from './art.js'
import {models,period,f} from './scenes.js'
import {circuit,clamp} from './physics.js'
const near=(a,b)=>Math.abs(a-b)<1e-5
export const missions={
balance:['왼쪽 추를 오른쪽보다 2배 무겁게 놓고 시소를 수평으로 맞춰 보세요.','무거운 추의 거리를 더 짧게 해 보세요.',p=>p.ml===2*p.mr&&near(p.rl*2,p.rr)],
motion:['오른쪽으로 출발해 2초 뒤에 방향을 바꾸게 해 보세요.','처음 속도가 4 m/s라면 가속도는 −2 m/s²여야 해요.',p=>p.v0>0&&near(p.v0+2*p.F/p.m,0)],
momentum:['두 카트가 충돌한 뒤 서로 붙어 정지하게 해 보세요.','두 카트의 처음 운동량이 크기가 같고 부호가 다르게 설정하세요.',p=>p.kind==='stick'&&p.m1*p.u1===-p.m2*p.u2],
energy:['수평 용수철에 에너지를 20 J만큼 저장해 보세요.','½ × 용수철 상수 × 변형량²을 계산해요.',p=>p.mode==='spring'&&near(.5*p.k*p.A**2,20)],
thermal:['카트가 미끄러지다 멈출 때 내부 에너지가 50 J 늘어나게 해 보세요.','마찰이 있어도 처음 운동 에너지의 크기를 먼저 계산하세요. 질량 4 kg으로 시도해 보세요.',p=>p.m*p.v0**2===100],
engine:['열 300 J을 받아 120 J의 일을 하도록 바꿔 보세요.','일을 받은 열로 나누면 효율이에요.',p=>p.Q===300&&p.eta===40],
charge:['전기장이 왼쪽일 때 전하가 오른쪽으로 힘을 받도록 해 보세요.','전기장은 전위가 높은 곳에서 낮은 곳을 향해요.',p=>p.sign==='negative'&&p.V<0],
circuit:['공급 전압 12 V에서 두 저항의 총전력을 48 W로 만들어 보세요.','필요한 합성 저항은 3 Ω이에요. 같은 저항 두 개를 병렬로 연결해 보세요.',p=>p.V===12&&near(circuit(p.V,p.R1,p.R2,p.mode).P,48)],
capacitor:['완전히 충전된 축전기를 방전해 충전도가 35~40%인 순간을 찾으세요.','방전 모드를 선택하고 시간 막대를 1초 근처로 옮겨 보세요.',(p,t)=>p.mode==='discharge'&&Math.exp(-t)>=.35&&Math.exp(-t)<=.4],
magnetism:['자기장은 오른쪽으로, 자화 방향은 왼쪽으로 맞춰 보세요.','반자성체는 외부 자기장과 반대 방향으로 약하게 자화돼요.',p=>p.B>0&&p.type==='dia'],
motor:['전동기를 반시계 방향으로 돌려 보세요.','장치를 바꾸고 전류의 부호를 바꿔 보세요.',p=>p.mode==='motor'&&p.I<0],
induction:['자석이 코일에 가장 가깝고 유도 신호가 거의 0인 순간을 찾으세요.','시간 막대를 정확히 중간에 놓으세요. 자석이 돌아서는 순간이에요.',(p,t)=>Math.abs(t*p.speed-3)<.005],
interference:['밝은 무늬 사이 간격을 5 mm로 만드세요.','틈 간격 0.2 mm, 스크린 거리 2 m에서 파장만 바꿔 보세요.',p=>near(p.lambda*p.L/(1000*p.d),5)],
lens:['물체 크기의 2배인 바로 선 허상을 만들어 보세요.','물체를 초점과 렌즈의 중간에 놓아 보세요.',p=>2*p.u===p.f],
duality:['빛의 세기를 최대로 높이고도 전자가 나오지 않게 해 보세요.','파장을 늘리면 광자 하나의 에너지가 낮아져요.',p=>p.intensity===10&&1240/p.lambda<2.2],
spectrum:['수소에서 파장이 약 486 nm인 가시광선을 방출시켜 보세요.','나중 준위를 2로 놓고 처음 준위를 하나씩 올려 보세요.',p=>p.high===4&&p.low===2],
semiconductor:['다이오드의 공핍층을 평형 상태보다 넓혀 보세요.','p쪽 전위를 n쪽보다 낮게 맞추세요.',p=>p.mode==='diode'&&p.V<0],
relativity:['지구에서 10초가 흐르는 동안 우주선에서는 8초가 흐르게 해 보세요.','속력을 0.60c로 놓고 재생하거나 시간 막대를 끝까지 움직이세요.',(p,t)=>p.beta===.6&&t===10]
}
const $=s=>document.querySelector(s)
const show=(k,p)=>!({A:p.mode!=='spring',k:p.mode!=='spring',h:p.mode!=='fall',V:p.mode&&['conductor','semi','insulator'].includes(p.mode),f:p.mode==='motor'})[k]
const textVal=(c,v)=>c.options?c.options.find(i=>i[0]===v)[1]:f(v)+' '+c.unit
export function params(id,q=new URLSearchParams()){
 return Object.fromEntries(configs[id].map(c=>{
  const v=q.get(c.key),n=Number(v)
  return [c.key,v===null?c.value:c.options?(c.options.some(([val])=>val===v)?v:c.value):Number.isFinite(n)&&n>=c.min&&n<=c.max&&near((n-c.min)/c.step,Math.round((n-c.min)/c.step))?Number(n.toFixed(3)):c.value]
 }))
}
const calcTime=(v,d)=>clamp(Number(v)||0,0,d)
export function startLab(l,query,addNote,flash,complete){
 const id=l.id,cs=configs[id], [goal,hint,test]=missions[id]
 let p=params(id,query),d=period(id,p),t=calcTime(query.get('t')??(id==='relativity'?10:0),d),a=null,run=false,previous=0,frame,speed=1
 $('#experiment').innerHTML=`<div class="work"><section class="monitor panel"><div class="toolrow"><b>${icon('lab')} 실험 화면</b><button class="quiet" id="compare">${icon('compare')} 기준 저장</button><button class="square" id="expand" aria-label="화면 확대" title="화면 확대">${icon('expand')}</button></div>
 <div id="panes"><div id="fixed" hidden></div><div id="live"></div></div>
 <div class="player" id="player"><button class="primary" id="play"></button><input type="range" aria-label="경과 시간" min="0" max="1000" step="1" id="seek"><output id="elapsed"></output><select id="speed" aria-label="재생 속도"><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></div>
 ${graphs[id]?'<details class="relation"><summary>관계 그래프 보기 · CSV 저장</summary><div id="graph"></div></details>':''}<div class="interpret"><b>${icon('bulb')} 왜 그럴까요?</b><p id="reason"></p></div>
 </section>
 <aside class="control panel"><div class="toolrow"><b>${icon('chart')} 실험 조건</b><button class="quiet" id="reset">${icon('reset',16)} 초기화</button></div>
 <div id="variables"></div><button class="outline copy" id="copy">${icon('link',17)} 이 조건 링크 복사</button>
 <div class="mission"><b id="missionState"></b><p>${goal}</p><details><summary>힌트 보기</summary><p>${hint}</p></details></div></aside></div>
 <div class="columns"><section class="panel reading"><h3>따라 해 보기</h3><ol>${l.steps.map(s=>`<li>${s}</li>`).join('')}</ol><details><summary>실험의 가정과 한계</summary><p>${l.model}</p></details></section><section class="panel reading"><h3>${icon('note')} 관찰 기록</h3><p>저장할 때 실험 조건과 측정값이 함께 기록돼요.</p><textarea id="observation" rows="3" placeholder="어떤 조건을 바꿨고, 무엇이 달라졌나요?" aria-label="관찰 내용" maxlength="3000"></textarea><button id="write" class="primary">탐구 노트에 저장</button></section></div>`
 function variables(){
  $('#variables').innerHTML=cs.filter(c=>show(c.key,p)).map(c=>`<div class="variable"><div><label for="v-${c.key}">${c.label}</label>${c.options?'':`<output id="out-${c.key}">${textVal(c,p[c.key])}</output>`}</div>${c.options?`<select data-k="${c.key}" id="v-${c.key}">${c.options.map(([v,k])=>`<option value="${v}" ${v===p[c.key]?'selected':''}>${k}</option>`).join('')}</select>`:`<input data-k="${c.key}" type="range" id="v-${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${p[c.key]}">`}</div>`).join('')
 }
 function snap(){
  const r=models[id](p,t),conditions=cs.filter(c=>show(c.key,p)).map(c=>c.label+' '+textVal(c,p[c.key])).concat(d?['시간 '+f(t,3)+' s']:[]).join(' · ')
  const q=new URLSearchParams({...p,t:String(t)})
  return {...r,conditions,url:`#lesson/${id}/lab?${q}`,summary:conditions+'\n'+Object.entries(r.values).map(([k,v])=>k+' '+v).join(' · ')}
 }
 function screen(s,label=''){
  return `${label?`<div class="compareLabel"><strong>${label}</strong>${s.conditions}</div>`:''}<div class="viewport"><svg viewBox="0 0 640 320" role="img" aria-label="${l.short} 실험. ${s.summary}">${s.art}</svg></div><div class="readouts">${Object.entries(s.values).map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`
 }
 let signature=''
 function display(){
  if(graphs[id] && signature!==JSON.stringify(p)){
   signature=JSON.stringify(p)
   drawGraph($('#graph'),id,p,cs)
  }
  const s=snap()
  $('#live').innerHTML=screen(s,a?'B · 현재':'')
  $('#reason').textContent=s.reason
  $('#player').hidden=!d
  $('#seek').value=d?t/d*1000:0
  $('#elapsed').textContent=t.toFixed(2)+' / '+d.toFixed(2)+' s'
  const ok=test(p,t),el=$('#missionState')
  if(el.dataset.ok!==String(ok)){
   el.dataset.ok=ok
   el.innerHTML=icon(ok?'check':'target')+(ok?'미션 성공!':'도전 미션')
   el.parentElement.classList.toggle('success',ok)
   if(ok)complete(id)
  }
 }
 function btn(){
  $('#play').innerHTML=icon(run?'pause':t>=d?'reset':'play',15)+(run?'정지':t>=d?'다시':'재생')
 }
 function pause(){run=false;cancelAnimationFrame(frame);btn()}
 function tick(now){
  if(!run)return
  if(now-previous>=32){
   t=Math.min(t+Math.min(.12,(now-previous)/1000)*speed,d)
   previous=now;display()
   if(t>=d){pause();return}
  }
  frame=requestAnimationFrame(tick)
 }
 $('#play').onclick=()=>{
  if(run)return pause()
  if(t>=d)t=0
  previous=performance.now();run=true;btn();frame=requestAnimationFrame(tick)
 }
 $('#speed').onchange=e=>speed=+e.target.value
 $('#seek').oninput=e=>{t=d*(+e.target.value/1000);pause();display()}
 $('#variables').oninput=e=>{
  const k=e.target.dataset.k
  if(!k)return
  const c=cs.find(c=>c.key===k)
  p[k]=c.options?e.target.value:+e.target.value
  const before=d
  d=period(id,p)
  if(before!==d)t=before?d*t/before:0
  if(c.options&&id==='capacitor')t=0
  if(c.options){variables();$('#v-'+k).focus({preventScroll:true})}
  else $('#out-'+k).textContent=textVal(c,p[k])
  pause();display()
 }
 function compare(base){
  a=base;$('#fixed').hidden=!a;$('#fixed').innerHTML=a?screen(a,'A · 고정'):''
  $('#panes').classList.toggle('paired',!!a)
  $('#compare').innerHTML=icon('compare')+(a?'비교 종료':'기준 저장')
  display()
 }
 $('#compare').onclick=()=>{pause();compare(a?null:snap());if(a)flash('A를 고정했어요. 조건을 바꾸면 B에 반영돼요.')}
 $('#reset').onclick=()=>{p=params(id);d=period(id,p);t=id==='relativity'?10:0;speed=1;$('#speed').value='1';pause();variables();compare(null)}
 const zoom=()=>{
  const z=$('.monitor').classList.toggle('wide')
  $('#expand').setAttribute('aria-label',z?'화면 축소':'화면 확대')
  $('#expand').title=z?'화면 축소':'화면 확대'
  document.querySelectorAll('.viewport').forEach(el=>el.scrollLeft=(el.scrollWidth-el.clientWidth)/2)
  $('.monitor').scrollIntoView({block:'start'})
 }
 $('#expand').onclick=zoom
 $('#copy').onclick=async()=>{
  const url=location.href.split('#')[0]+snap().url
  try{await navigator.clipboard.writeText(url);flash('현재 조건과 시점을 복사했어요.')}catch{prompt('아래 주소를 복사하세요.',url)}
 }
 $('#write').onclick=()=>{
  pause()
  const input=$('#observation'),s=snap()
  if(!input.value.trim()){input.focus();flash('관찰한 내용을 적어 주세요.');return}
  addNote({lesson:id,text:input.value.trim(),snapshot:(a?'A · '+a.summary+'\nB · ':'')+s.summary,url:s.url,base:a?.url})
  input.value=''
 }
 variables();display();btn()
 return ()=>cancelAnimationFrame(frame)
}

