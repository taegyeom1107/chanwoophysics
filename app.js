import {units,lessons} from './content.js'
import {startLab} from './simulations.js'
import {relativity} from './physics.js'
import {icon,cover} from './art.js'
import {bank,correct} from './questions.js'

const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const find=id=>lessons.find(l=>l.id===id)
const unit=l=>units[l.unit-1].title
const storage='physics-on-v1'
const state={done:[],bookmarks:[],notes:[],answers:{},missions:[],last:''}
try{
 const data=JSON.parse(localStorage.getItem(storage))||{}
 for(const k of ['done','bookmarks','missions'])if(Array.isArray(data[k]))state[k]=data[k].filter(find)
 if(Array.isArray(data.notes))state.notes=data.notes.filter(x=>x&&find(x.lesson)&&typeof x.text==='string')
 state.last=find(data.last)?.id||''
 if(data.answers&&typeof data.answers==='object')state.answers=data.answers
 for(const l of lessons)bank(l).forEach((q,i)=>{
  if(q.type==='변형 계산'&&data.custom?.[l.id+'-'+i]!==q.question)delete (state.answers[l.id]||{})[i]
 })
}catch{}
let timer,cleanup=()=>{},layout='grid',beta=.8
function flash(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').classList.add('on');timer=setTimeout(()=>$('#toast').classList.remove('on'),2700)}
function save(){
 state.custom={}
 for(const l of lessons)bank(l).forEach((q,i)=>{if(q.type==='변형 계산')state.custom[l.id+'-'+i]=q.question})
 try{localStorage.setItem(storage,JSON.stringify(state));return true}catch{flash('기기에 저장하지 못했어요. 탐구 노트를 파일로 내려받아 주세요.');return false}
}
const nav=[['labs','실험실'],['concepts','개념 사전'],['quiz','문제 풀이'],['notebook','탐구 노트']]
const brand=`<a href="#home" class="brand">${icon('orbit',37)}<span>물리온</span></a>`
function shell(section,body){
 $('#app').innerHTML=`<header><div class="container top">${brand}<nav>${nav.map(([k,title])=>`<a class="${section===k?'active':''}" href="#${k}">${title}</a>`).join('')}</nav><div class="tools"><span class="edition">2022 개정 물리학</span><a class="square ${section==='bookmarks'?'active':''}" aria-label="북마크" title="북마크" href="#bookmarks">${icon('save',22)}</a><button class="square" data-info title="학습 안내" aria-label="학습 안내">${icon('info',22)}</button></div></div></header><main id="main" class="container" tabindex="-1">${body}</main><footer><div class="container">${brand}<span>2022 개정 교육과정 · 고등학교 물리학</span><button class="quiet" data-info>학습 안내 및 출처</button></div></footer>`
}
const saved=l=>state.bookmarks.includes(l.id)
const bookmark=l=>`<button class="square bm ${saved(l)?'selected':''}" data-mark="${l.id}" aria-label="${l.short} 북마크" aria-pressed="${saved(l)}">${icon('save',19,saved(l))}</button>`
const arrow=`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>`
const featured=()=>`<section class="hero">
 <div class="space"><div class="ship"><img src="./ship.svg" alt=""></div>
 <div class="tagClock shipTime"><span>우주선</span><strong id="proper">6.0<small>초</small></strong></div>
 <div class="tagClock earthTime"><span>지구</span><strong>10.0<small>초</small></strong></div></div>
 <div class="pitch"><div class="kicker">${icon('star',16,true)} 추천 실험 <i></i> 특수 상대성 이론</div>
 <h1>우주선에서는 시간이<br>얼마나 느려질까?</h1>
 <div class="dial"><label for="beta">우주선 속력</label><output id="ratio">0.80c</output><input aria-label="우주선 속력, 광속의 배수" id="beta" type="range" min="0" max="0.99" step=".01" value="${beta}"></div>
 <a class="primary" id="enter" href="#lesson/relativity/lab?beta=${beta}">실험 시작하기 ${arrow}</a></div></section>`
function dial(){
 const el=$('#beta')
 if(!el)return
 el.oninput=()=>{
  beta=+el.value
  $('#ratio').textContent=beta.toFixed(2)+'c'
  $('#proper').innerHTML=(10*relativity(beta).ratio).toFixed(1)+'<small>초</small>'
  $('#enter').href=`#lesson/relativity/lab?beta=${beta}`
  el.style.setProperty('--fill',beta/.99*100+'%')
  $('.ship').style.setProperty('--shift',(beta-.8)*100+'px')
  $('.ship').style.animationDuration=4-beta*2+'s'
 }
 el.oninput()
}
const names={balance:'시소와 돌림힘의 평형',motion:'힘과 등가속도 운동',momentum:'두 카트의 충돌과 운동량',energy:'자유낙하와 용수철',thermal:'마찰과 에너지 전환',engine:'열기관과 열효율',charge:'전기장 속의 전하',circuit:'직렬·병렬 회로와 전력',capacitor:'축전기의 충전과 방전',magnetism:'자기장 속의 자성체',motor:'전동기와 스피커',induction:'자석과 코일의 전자기 유도',interference:'이중 슬릿과 빛의 간섭',lens:'볼록렌즈와 상의 형성',duality:'빛의 세기와 광전효과',spectrum:'수소 원자의 선 스펙트럼',semiconductor:'에너지띠와 다이오드',relativity:'시간 팽창과 길이 수축'}
const order='momentum induction lens balance circuit interference motion capacitor duality energy magnetism spectrum thermal motor semiconductor engine charge relativity'.split(' ').map(find)
const badge=l=>`<span class="badge u${l.unit}">${unit(l)}</span>`
const check=(list,l)=>list.includes(l.id)?`<span class="finished">${icon('check',15)} 완료</span>`:''
const card=l=>`<article class="card"><a href="#lesson/${l.id}/lab"><div class="art u${l.unit}">${cover(l.id)}</div><div class="cardText"><div>${badge(l)}${check(state.missions,l)}</div><h3>${names[l.id]} ${arrow}</h3><p>${l.hook}</p></div></a>${bookmark(l)}</article>`
const empty=(s,t='',target='labs',action='실험실 둘러보기')=>`<div class="empty panel">${icon('lab',32)}<h3>${s}</h3><p>${t}</p><a class="outline" href="#${target}">${action} ${arrow}</a></div>`
const search=`<label class="search">${icon('search',19)}<input type="search" id="search" placeholder="실험, 개념 검색" aria-label="실험, 개념 검색"></label>`
const chips=(n=0,all='전체')=>`<div class="chips">${[all,...units.map(u=>u.title)].map((title,i)=>`<button data-unit="${i}" aria-pressed="${i===n}">${title}</button>`).join('')}</div>`
function matches(l,v){return [l.title,l.short,names[l.id],l.tag,l.one,l.hook,l.code,...l.keys,...l.blocks.flat()].join(' ').toLowerCase().replace(/\s/g,'').includes(v.toLowerCase().replace(/\s/g,''))}
function browse(section,n){
 const labs=section==='labs',marks=section==='bookmarks',list=labs?order:marks?lessons.filter(saved):lessons
 shell(section,`${labs?featured():''}<section class="catalog ${labs?'':'subpage'}"><div class="heading"><h2>${labs?'가상 실험실':marks?'북마크':'개념 사전'} <span id="count">${list.length}</span></h2>
 ${labs?'':`<p>${marks?'저장한 실험과 개념을 다시 살펴보세요.':'단원별로 핵심 개념을 읽고, 예시와 자주 하는 실수를 확인하세요.'}</p>`}</div>
 <div class="filters">${chips(n)}${search}${labs||marks?`<div class="layout">${['grid','list'].map((v,i)=>`<button class="square" data-layout="${v}" aria-label="${i?'목록 보기':'카드 보기'}" aria-pressed="${layout===v}">${icon(v,18)}</button>`).join('')}</div>`:''}</div><div id="results"></div></section>`)
 const draw=()=>{
  const ls=list.filter(l=>(!n||l.unit===n)&&matches(l,$('#search').value))
  $('#count').textContent=ls.length
  $('#results').innerHTML=!ls.length?(marks&&!list.length?empty('저장한 실험이 없어요','카드의 북마크 아이콘을 눌러 보세요.'):`<div class="empty panel">${icon('search',26)}<h3>검색 결과가 없어요</h3><button class="outline" id="clear">필터 초기화</button></div>`):labs||marks?`<div class="cards ${layout}">${ls.map(card).join('')}</div>`:units.map(u=>ls.some(l=>l.unit===u.id)?`<section class="unit"><h3>0${u.id}　${u.title}</h3><div class="panel">${ls.filter(l=>l.unit===u.id).map(l=>`<div class="entry"><a href="#lesson/${l.id}/concept"><span class="number">0${l.num}</span><div><h3>${l.title} ${check(state.done,l)}</h3><p>${l.keys.join(' · ')}</p></div></a><a class="quiet" href="#lesson/${l.id}/lab">${icon('lab')} 실험</a>${bookmark(l)}</div>`).join('')}</div></section>`:'').join('')
  if($('#clear'))$('#clear').onclick=()=>{$('#search').value='';$('[data-unit="0"]').click()}
 }
 $('#search').oninput=draw
 $$('[data-unit]').forEach(el=>el.onclick=()=>{n=+el.dataset.unit;$$('[data-unit]').forEach(e=>e.setAttribute('aria-pressed',e===el));draw()})
 $$('[data-layout]').forEach(el=>el.onclick=()=>{layout=el.dataset.layout;$$('[data-layout]').forEach(e=>e.setAttribute('aria-pressed',e===el));draw()})
 dial();draw()
}
function lesson(l,tab,query){
 state.last=l.id;save()
 const path='#lesson/'+l.id+'/',idx=lessons.indexOf(l)
 const dest=tab==='concept'?'concepts':tab==='lab'?'labs':'quiz'
 shell(dest,`<div class="crumb"><a href="#${dest}">${nav.find(n=>n[0]===dest)[1]}</a> › <a href="#concepts/${l.unit}">${unit(l)}</a> › ${l.code}</div>
 <div class="lessonTitle"><h1>${tab==='lab'?names[l.id]:l.title}</h1>${bookmark(l)}</div>
 <div class="tabs">${[['concept','개념 이해','book'],['lab','가상 실험','lab'],['quiz','확인 문제','quiz']].map(([k,v,i])=>`<a href="${path+k}" class="${tab===k?'active':''}">${icon(i,18)} ${v}</a>`).join('')}</div>
 <section id="experiment"></section>
 <div class="nextprev">${idx?`<a href="#lesson/${lessons[idx-1].id}/${tab}">‹ 이전　${lessons[idx-1].short}</a>`:''}${idx<lessons.length-1?`<a href="#lesson/${lessons[idx+1].id}/${tab}">다음　${lessons[idx+1].short} ›</a>`:`<a href="#labs">전체 실험 ›</a>`}</div>`)
 if(tab==='lab'){
  cleanup=startLab(l,query,note=>{
   state.notes.push({...note,id:crypto.randomUUID(),created:new Date().toISOString()})
   if(save())flash('실험값과 관찰 내용을 탐구 노트에 저장했어요.')
  },flash,id=>{if(!state.missions.includes(id)){state.missions.push(id);save()}})
 }else if(tab==='concept'){
  $('#experiment').innerHTML=`<article class="concept panel reading"><div class="intro"><div><small>생각해 보기</small><h2>${l.hook}</h2><p>${l.one}</p></div><div class="art u${l.unit}">${cover(l.id)}</div></div>
  ${l.blocks.map(([title,s],i)=>`<h3><em>0${i+1}</em> ${title}</h3><p>${s}</p>`).join('')}
  <div class="formula"><strong>${l.formula}</strong><p>${l.caption}</p></div><h3>구체적인 예로 살펴보기</h3><p>${l.example}</p><div class="mistake"><b>${icon('bulb')} 여기서 헷갈리기 쉬워요</b><p>${l.mis}</p></div>
  <div class="actions"><button id="done" class="outline"></button><a class="primary" href="${path}lab">실험으로 확인하기 ${arrow}</a></div></article>`
  const update=()=>$('#done').innerHTML=state.done.includes(l.id)?icon('check')+' 학습 완료 취소':'학습 완료 표시'
  update();$('#done').onclick=()=>{toggle('done',l.id);update()}
 }else exercise(l,query)
}


const questions=()=>lessons.flatMap(l=>bank(l).map((q,i)=>({l,q,i,v:state.answers[l.id]?.[i]})))
const wrong=({q,v})=>v!=null&&!correct(q,v)
const type=q=>q.type||'객관식'
function quizzes(query){
 const qs=questions(),bad=qs.filter(wrong),solved=qs.filter(o=>correct(o.q,o.v)),types=[...new Set(qs.map(o=>type(o.q)))]
 let n=0
 shell('quiz',`<div class="subpage heading"><h2>문제 풀이 <span>${qs.length}</span></h2><p>한 문제씩 풀고, 틀린 문제는 오답 모음에서 다시 도전해 보세요.</p></div>
 <div class="progress panel"><div><h3>맞힌 문제　<b>${solved.length} / ${qs.length}</b></h3><progress max="${qs.length}" value="${solved.length}"></progress></div><button class="outline" id="wrongs" aria-pressed="false">${icon('reset',17)} 오답 모음　${bad.length}</button><button id="random" class="primary">랜덤 한 문제 ${arrow}</button></div>
 <div class="filters">${chips()}<select aria-label="문제 유형" id="type"><option value="">모든 유형</option>${types.map(t=>`<option>${t}</option>`).join('')}</select></div><section id="qList"></section>`)
 let errorMode=query.has('wrong'),filtered=[]
 function draw(){
  $('#wrongs').setAttribute('aria-pressed',errorMode)
  filtered=(errorMode?bad:qs).filter(({q,l})=>(!n||l.unit===n)&&(!$('#type').value||type(q)===$('#type').value))
  $('#random').disabled=!filtered.length
  $('#qList').innerHTML=!filtered.length?`<div class="empty panel"><h3>${errorMode?'해당하는 오답이 없어요.':'이 조건의 문제가 없어요.'}</h3><button id="all" class="outline">전체 문제 보기</button></div>`:`<div class="panel">${lessons.map(l=>{
   const set=filtered.filter(e=>e.l.id===l.id)
   if(!set.length)return ''
   return `<div class="entry qRow">${badge(l)}<div><h3>${l.short}</h3><p>${set.map(({q})=>type(q)).filter((t,i,a)=>a.indexOf(t)===i).join(' · ')}</p></div><div class="qnums">${set.map(({i,q,v})=>`<a title="${type(q)}" aria-label="${l.short} ${i+1}번 ${type(q)}" href="#lesson/${l.id}/quiz?q=${i}${errorMode?'&redo=1':''}" class="${v==null?'':correct(q,v)?'ok':'bad'}">${i+1}</a>`).join('')}</div></div>`
  }).join('')}</div>`
  if($('#all'))$('#all').onclick=()=>{errorMode=false;$('#type').value='';$('[data-unit="0"]').click()}
 }
 $('#wrongs').onclick=()=>{errorMode=!errorMode;draw()}
 $('#type').onchange=draw
 $('#random').onclick=()=>{
  const pending=filtered.filter(o=>!correct(o.q,o.v)),opts=pending.length?pending:filtered,{l,i}=opts[Math.floor(Math.random()*opts.length)]
  location.hash=`lesson/${l.id}/quiz?q=${i}&redo=1`
 }
 $$('[data-unit]').forEach(el=>el.onclick=()=>{n=+el.dataset.unit;$$('[data-unit]').forEach(e=>e.setAttribute('aria-pressed',e===el));draw()})
 draw()
}
function exercise(l,query){
 const qs=bank(l),answers=state.answers[l.id]??={},first=qs.findIndex((q,i)=>!correct(q,answers[i]))
 const i=query.has('q')&&Number.isInteger(+query.get('q'))&&qs[+query.get('q')]?+query.get('q'):Math.max(0,first)
 const q=qs[i],multi=Array.isArray(q.answer),url='#lesson/'+l.id+'/quiz?q='
 let response=query.has('redo')?null:answers[i]
 const label=a=>q.unit?a+' '+q.unit:[a].flat().map(j=>q.options[j]).join(' · ')
 function draw(){
  const graded=response!=null,ok=correct(q,response)
  $('#experiment').innerHTML=`<div class="quizBox panel reading"><div class="quizHeader"><b>${type(q)} ${multi?'· 모두 고르세요':''}</b><div class="qnums">${qs.map((v,j)=>`<a href="${url+j}" aria-label="${j+1}번 문제" class="${answers[j]==null?'':correct(v,answers[j])?'ok':'bad'} ${j===i?'now':''}">${j+1}</a>`).join('')}</div></div>
  <h2>${i+1}. ${esc(q.question)}</h2>${q.data?`<table>${q.data.map((row,j)=>`<tr>${row.map(x=>j?`<td>${esc(x)}</td>`:`<th>${esc(x)}</th>`).join('')}</tr>`).join('')}</table>`:''}
  <form id="problem">${q.unit?`<label class="numeric"><input type="number" step="any" required placeholder="숫자로 입력" aria-label="답" value="${esc(response)}" ${graded?'disabled':''}>${esc(q.unit)}</label>`:`<div class="answers ${q.type==='OX'?'ox':''}">${q.options.map((option,j)=>{
    const picked=graded&&[response].flat().includes(j),right=graded&&[q.answer].flat().includes(j)
    return `<label class="${right?'ok':picked?'bad':''}"><input type="${multi?'checkbox':'radio'}" name="opt" value="${j}" ${picked?'checked':''} ${graded?'disabled':''}>${esc(option)}${right?icon('check'):''}</label>`
   }).join('')}</div>`}
  ${graded?`<div role="status" class="feedback ${ok?'ok':'bad'}"><b>${ok?'정답이에요!':'다시 살펴봐요'}</b><p>정답　${esc(label(q.answer))}</p><p>${esc(q.explain)}</p></div>`:''}
  <div class="actions"><a class="quiet" href="#quiz">전체 문제</a>${graded?`<button id="retry" type="button" class="outline">다시 풀기</button><a class="primary" href="${i<qs.length-1?url+(i+1):'#quiz'}">${i<qs.length-1?'다음 문제':'학습 현황'} ${arrow}</a>`:`<button class="primary">정답 확인</button>`}</div></form></div>`
  if(graded)$('#retry').onclick=()=>{response=null;draw()}
  $('#problem').onsubmit=e=>{
   e.preventDefault();if(graded)return
   const picks=$$('#problem input:checked').map(node=>+node.value)
   if(!q.unit&&!picks.length){flash('답을 먼저 선택해 주세요.');return}
   response=q.unit?+$('.numeric input').value:multi?picks:picks[0]
   answers[i]=response
   if(qs.every((question,j)=>correct(question,answers[j]))&&!state.done.includes(l.id))state.done.push(l.id)
   save();draw()
  }
 }
 draw()
}
const date=s=>new Date(s).toLocaleDateString('ko-KR')
const noteLink=(n,key,title)=>String(n[key]).startsWith('#lesson/'+n.lesson+'/lab?')?`<a class="outline" href="${esc(n[key])}">${title} ${arrow}</a>`:''
function notebook(){
 const notes=state.notes.slice().reverse()
 shell('notebook',`<div class="subpage heading"><h2>탐구 노트 <span>${notes.length}</span></h2><p>개념 학습 ${state.done.length} / 18　·　미션 성공 ${state.missions.length} / 18　·　현재 브라우저에 저장돼요.</p></div>
 <div class="actions"><a class="outline" href="#quiz?wrong=1">오답 모음 보기</a>${notes.length?'<button class="primary" id="export">노트 내려받기 (.md)</button>':''}</div>
 <section class="notes">${notes.length?notes.map((n,i)=>`<article class="panel reading"><div class="toolrow"><b>${find(n.lesson).short}</b><small>${date(n.created)}</small><button data-delete="${i}" class="quiet">삭제</button></div><p class="noteText">${esc(n.text)}</p><div class="snapshot">${esc(n.snapshot)}</div><div class="actions">${noteLink(n,'base','A 재현')}${noteLink(n,'url',n.base?'B 재현':'조건 다시 열기')||`<a class="outline" href="#lesson/${n.lesson}/lab">실험 열기</a>`}</div></article>`).join(''):empty('첫 관찰을 기록해 보세요','실험 화면 아래에서 관찰 내용을 작성하면 측정값과 조건이 함께 저장돼요.')}</section>`)
 $$('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('이 관찰 기록을 삭제할까요?')){state.notes.splice(state.notes.indexOf(notes[+b.dataset.delete]),1);save();notebook()}})
 if($('#export'))$('#export').onclick=()=>{
  const txt=notes.map(n=>`## ${find(n.lesson).title} · ${date(n.created)}\n\n${n.text}\n\n${n.snapshot}\n\n`+[n.base,n.url].filter(Boolean).map(u=>location.href.split('#')[0]+u).join('\n\n')).join('\n\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['# 물리온 탐구 노트\n\n'+txt],{type:'text/markdown;charset=utf-8'}));a.download='물리온-탐구노트.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
function toggle(key,id){
 state[key]=state[key].includes(id)?state[key].filter(k=>k!==id):[...state[key],id];save()
}
function render(){
 cleanup();cleanup=()=>{}
 const [route,qs]=location.hash.slice(1).split('?'),[section,sub,tab]=route.split('/'),q=new URLSearchParams(qs)
 if(section==='lesson'&&find(sub))lesson(find(sub),['concept','lab','quiz'].includes(tab)?tab:'concept',q)
 else if(section==='notebook')notebook()
 else if(section==='quiz')quizzes(q)
 else browse(['concepts','bookmarks'].includes(section)?section:'labs',[1,2,3].includes(+sub)?+sub:0)
 document.title=($('.lessonTitle h1')?.textContent||$('.heading h2')?.textContent||'가상 실험실')+' | 물리온'
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const mark=e.target.closest('[data-mark]')
 if(mark){
  const l=find(mark.dataset.mark)
  toggle('bookmarks',l.id);mark.outerHTML=bookmark(l)
  if(location.hash==='#bookmarks')browse('bookmarks',0)
  flash(saved(l)?'북마크에 추가했어요.':'북마크를 해제했어요.')
 }
 if(e.target.closest('[data-info]')){
  $('#dialogBody').innerHTML=`<p>고등학교 일반 선택 과목 물리학의 세 영역을 성취기준별 18개 주제로 나눴어요.</p><h3>실험을 시작하는 법</h3><ol><li>조건을 바꾸기 전에 결과를 예상해 보세요.</li><li>‘기준 저장’을 눌러 A를 고정하고 조건을 하나만 바꿔 보세요. 같은 시점에 B와 비교하면 차이가 잘 보여요.</li><li>미션을 풀고 관찰한 내용을 탐구 노트에 저장하세요. 문제 풀이에서 오답을 다시 풀 수 있어요. 수치 실험 12개에서는 관계 그래프를 열고 CSV로 표본을 내려받을 수 있어요.</li></ol><p>학습 기록은 지금 쓰는 기기와 브라우저에만 저장돼요. 공유 링크에는 현재 실험 조건과 시간만 들어가요. 사이트 열람 권한은 따로 필요해요.</p><h3>교육과정과 모형</h3><p>교육부 고시 제2022-33호 별책 9 과학과 교육과정의 물리학을 기준으로 재구성했어요. 실험은 학습용 이상화 모형이며 자세한 조건은 각 실험의 ‘가정과 한계’에 있어요. 일부 계산은 심화 연습이에요.</p><a href="https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=141&boardSeq=93458&lev=0&m=040401&opType=N&s=moe" target="_blank" rel="noreferrer">교육부 고시 ↗</a>　<a href="https://ncic.re.kr" target="_blank" rel="noreferrer">국가교육과정정보센터 ↗</a>`
  $('#infoDialog').showModal()
 }
 if(e.target.closest('[data-close]'))$('#infoDialog').close()
 if(e.target.closest('.skip')){e.preventDefault();$('#main').focus()}
})
window.addEventListener('hashchange',render)
render()

