import {g,relativity,circuit,collision,photo,spectrum,friction} from './physics.js'
import {path as P,label as T,dot as D} from './art.js'

// 하나의 독립 변수만 바꾸고, 실험에서 고른 나머지 조건은 고정합니다.
export const graphs={
 balance:['rl','왼쪽 거리 (m)','왼쪽 돌림힘 (N·m)',p=>g*p.ml*p.rl,'축에서 멀수록 같은 질량으로 더 큰 돌림힘을 만들어요.'],
 motion:['m','질량 (kg)','가속도 (m/s²)',p=>p.F/p.m,'알짜힘이 같으면 질량이 2배일 때 가속도의 크기는 절반이에요.'],
 momentum:['u1','첫 카트 속도 (m/s)','충돌 후 A 속도 (m/s)',p=>collision(p.m1,p.m2,p.u1,p.u2,p.kind).v1,'0 아래의 값은 충돌한 뒤 A가 왼쪽으로 움직인다는 뜻이에요.'],
 energy:['m','질량 (kg)','역학적 에너지 (J)',p=>p.mode==='fall'?p.m*g*p.h:.5*p.k*p.A**2,'자유낙하에서는 질량이 클수록 같은 높이에서 에너지가 커져요. 용수철에서는 처음 변형량과 용수철 상수가 같으면 에너지가 같아요.'],
 thermal:['v0','처음 속력 (m/s)','정지 거리 (m)',p=>friction(p.m,p.mu,p.v0,200).x,'속력이 두 배가 되면 끝까지 미끄러지는 거리는 네 배가 돼요.'],
 engine:['eta','열효율 (%)','한 일 (J)',p=>p.Q*p.eta/100,'같은 열을 받을 때 열효율이 높을수록 더 많은 일을 해요.'],
 circuit:['V','공급 전압 (V)','총전력 (W)',p=>circuit(p.V,p.R1,p.R2,p.mode).P,'저항과 연결 방법이 같을 때 전압을 2배로 올리면 전력은 4배로 커져요.'],
 induction:['speed','이동 속력 (배)','최대 신호 (상대값)',p=>Math.PI*Math.sqrt(3)/8*p.speed*p.N/30,'같은 코일과 경로에서는 자석의 이동 속력이 빨라지는 비율만큼 최대 신호도 커져요.'],
 interference:['d','슬릿 간격 (mm)','밝은 무늬 간격 (mm)',p=>p.lambda*p.L/(1000*p.d),'두 틈이 멀어질수록 오히려 스크린의 밝은 줄은 더 가까워져요.'],
 duality:['lambda','파장 (nm)','광자 에너지 (eV)',p=>photo(p.lambda).E,'광자 에너지가 일함수 2.2 eV를 넘을 만큼 파장이 짧아야 전자가 나와요.'],
 spectrum:['high','처음 준위 n','방출 파장 (nm)',p=>spectrum(p.high,p.low).lambda,'나중 준위가 같을 때 처음 준위가 높아지면 광자의 에너지가 커져 파장이 짧아져요. 정수 준위만 가능해요.'],
 relativity:['beta','속력 (c)','우주선 시간 (s)',p=>10*relativity(p.beta).ratio,'지구 기준 10초로 고정했어요. 광속에 가까워질수록 속력을 조금만 바꿔도 시간 차이가 크게 변해요.']
}
const tidy=(x,d=3)=>Number(x.toFixed(d))
export function series(id,p,cs){
 const [key,xName,yName,fn,text]=graphs[id],c=cs.find(v=>v.key===key)
 const rows=Array.from({length:1+Math.round((c.max-c.min)/c.step)},(_,i)=>{
  const x=tidy(c.min+c.step*i)
  return [x,fn({...p,[key]:x})]
 })
 const value = fn(p)
let message = text

if (id === 'motion') {
  if (value === 0) {
    message = '알짜힘이 0 N이므로 가속도는 0 m/s²예요. 처음 속도가 유지돼요.'
  } else {
    const direction = value > 0 ? '오른쪽' : '왼쪽'
    message = `알짜힘 ${p.F} N을 질량 ${p.m} kg으로 나누면 가속도는 ${tidy(value)} m/s²예요. 가속도 방향은 ${direction}이에요. ${text}`
  }
}

return {xName, yName, rows, current: p[key], value, text: message, key}
}
export function drawGraph(el,id,p,cs){
 const {xName,yName,rows,current,value,text,key}=series(id,p,cs)
 const low=rows[0][0],high=rows.at(-1)[0],ys=rows.map(r=>r[1]),min=Math.min(...ys,0),max=Math.max(...ys,0)|| (min<0?0:1)
 const x=n=>81+(n-low)*475/(high-low),y=n=>221-(n-min)*174/(max-min)
 const grid=Array.from({length:5},(_,i)=>{
  const n=min+(max-min)*i/4
  return P(`M81 ${y(n)}H556`,n===0?'#9faecb':'#e4e8f2')+T(70,y(n),tidy(n,2),'#5f6d87',15,'end')
 }).join('')
 const line=id==='spectrum'?'':P(rows.map(([u,v],i)=>(i?'L':'M')+x(u)+' '+y(v)).join(' '),'#5162ed',3)
 el.innerHTML=`<div class="graphHeader"><b>${xName} → ${yName}</b><button id="csv" class="outline">CSV 저장 ↓</button></div>
 <p>다른 조건은 그대로 두고 ${cs.find(c=>c.key===key).label} 값만 바꾼 결과예요. 주황색 점이 현재 조건이에요.</p>
 <svg class="graph" viewBox="0 0 620 290" role="img" aria-label="${xName} ${current}일 때 ${yName} ${tidy(value)}">
 ${T(52,21,yName,'#29365a',17,'start')}${grid}${line}
 ${rows.map(([u,v])=>D(x(u),y(v),rows.length<20?4:1.7,'#5162ed')).join('')}
 ${P(`M${x(current)} ${y(value)}V221`,'#ee8639',2,'stroke-dasharray="4 4"')}${D(x(current),y(value),7,'#ff8029')}
 ${T(81,243,low,'#5f6d87',16)}${T(556,243,high,'#5f6d87',16)}${T(320,274,xName,'#29365a',17)}
 ${x(current)>125&&x(current)<510?T(x(current),244,current,'#b45215',17):''}</svg>
 <b>${current} → ${tidy(value)}</b><p>${text}</p>`
 el.querySelector('#csv').onclick=()=>{
  const fixed=cs.filter(c=>c.key!==key&&(id!=='energy'||(p.mode==='fall'?!['k','A'].includes(c.key):c.key!=='h')))
  const csv=[[xName,yName,...fixed.map(c=>c.label+(c.unit?' ('+c.unit+')':''))],...rows.map(([u,v])=>[u,tidy(v,8),...fixed.map(c=>c.options?c.options.find(([s])=>s===p[c.key])[1]:p[c.key])])].map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}))
  a.download='physics-'+id+'.csv'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}

