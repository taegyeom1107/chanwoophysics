import {g,clamp,motion,collision,fall,spring,friction,circuit,lens,photo,spectrum,relativity} from './physics.js'
import {path as P,rect as R,dot as D,ellipse as E,label as T,arrow as A,repeat as rep,plane as G,cart,ball,magnet,metal,cube} from './art.js'
const b='#78c8ff',a='#ffbc67',m='#64ecd1',l='#b6a2ff',white='#f4f8ff',gray='#b4c2de',dim='#52648f',deep='#101f41',dash='stroke-dasharray="6 7"'
export const f=(x,n=2)=>Number(x.toFixed(n)).toString()
const bar=(x,y,w,value,max,c)=>R(x,y,w,13,'#344569')+R(x,y,w*clamp(max?value/max:0,0,1),13,c);
const trail=(x,y,w,fn,n=100)=>Array.from({length:n+1},(_,i)=>[x+w*i/n,y+fn(i/n)]).map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ')
const H=(x,y,t,c=gray)=>T(x,y,t,c,16,'start')
const pi=Math.PI
const res=(art,values,reason)=>({art,values,reason})
const unit=(x,s)=>f(x)+' '+s
function axis(x,y,w){return P(`M${x} ${y}h${w}`,'#94a5d2',3)+rep(21,i=>P(`M${x+i*w/20} ${y+4}v${i%5?5:11}`,dim,1.6))}
const bulbs=(col,amt=1)=>`<g opacity="${amt}">${col}</g>`
export const period=(id,p)=>({motion:8,momentum:4,energy:p.mode==='fall'?Math.sqrt(2*p.h/g):2*pi*Math.sqrt(p.m/p.k)*2,thermal:p.v0/(p.mu*g),engine:0,charge:0,circuit:5,capacitor:6,motor:5,induction:6/p.speed,interference:0,lens:0,duality:4,spectrum:0,semiconductor:0,relativity:10})[id]||0
export const models={
balance(p){
 const L=p.ml*g*p.rl,U=p.mr*g*p.rr,d=L-U,x=-p.rl*78,y=p.rr*78,angle=clamp(-d/10,-11,11)
 const weight=(z,mass,c)=>cube(z-23,-55,38,46,c,'#4570be','#eefaff')+T(z-3,-33,mass+' kg',deep,15)+A(z,0,z,33,c)+T(z,54,f(Math.abs(z/78),1)+' m',c,17)
 const scene=P('M52 170H588',dim,2,dash)+`<path d="M320 170l-28 74h56Z" fill="#657ca6"/>`+R(269,242,102,9,'#b0c2df')+G(320,170,R(-267,-9,534,12,'#afc6ec')+weight(x,p.ml,b)+weight(y,p.mr,a),angle)+D(320,170,8,white)+D(320,170,4,dim)
 return res(T(145,35,'왼쪽  '+f(L,1)+' N·m',b,20)+T(495,35,'오른쪽  '+f(U,1)+' N·m',a,20)+scene+T(320,285,Math.abs(d)<.01?'수평을 유지해요':(d>0?'왼쪽':'오른쪽')+'이 내려가요',m,20),{'왼쪽 돌림힘':unit(L,'N·m'),'오른쪽 돌림힘':unit(U,'N·m'),'크기 차이':unit(Math.abs(d),'N·m')},`왼쪽은 ${p.ml} × ${p.rl}, 오른쪽은 ${p.mr} × ${p.rr}예요. 중력가속도가 같아서 두 곱이 같으면 수평을 유지해요.`)
},
motion(p,t){
 const {F,m:mass,v0}=p,calc=t=>motion(F,mass,v0,t),r=calc(t),vmax=Math.max(1,Math.abs(v0),Math.abs(calc(8).v)),xs=[0,calc(8).x,calc(clamp(-v0/(r.a||1),0,8)).x],lo=Math.min(...xs),hi=Math.max(...xs,1),x=u=>108+424*(calc(u).x-lo)/(hi-lo),y=u=>225-50*calc(u).v/vmax;
 const scene=axis(30,121,580)+rep(9,i=>i<=t?D(x(i),116,4,b):'')+cart(x(t),116,b,mass+' kg')+A(x(t),47,x(t)+F*6,47,a,4)+T(320,18,`알짜힘 ${F} N   ·   점은 1초마다 찍은 위치`,a,16)
 return res(scene+P('M90 162V282M90 225H583',dim)+P(`M90 ${y(0)}L570 ${y(8)}`,dim,2,dash)+P(`M90 ${y(0)}L${90+t*60} ${y(t)}`,m,4)+D(90+t*60,y(t),6,m)+T(40,158,'v (m/s)',gray,15)+T(68,181,f(vmax,1),gray,14)+T(68,276,f(-vmax,1),gray,14)+rep(5,i=>T(90+i*120,302,i*2+' s',gray,15)),{'가속도':unit(r.a,'m/s²'),'속도':unit(r.v,'m/s'),'변위':unit(r.x,'m')},`속도 그래프의 기울기는 ${F} ÷ ${mass} = ${f(r.a)} m/s²예요. ${r.a===0?'속도가 그대로 유지돼요.':r.a*r.v<0?'가속도와 속도의 방향이 반대라서 속력이 줄어요.':'그래프가 시간축 아래에 있으면 왼쪽으로 움직여요.'}`)
},
momentum(p,t){
 const {m1,m2,u1,u2,kind}=p,r=collision(m1,m2,u1,u2,kind),scale=100/Math.max(u1,-u2,Math.abs(r.v1),Math.abs(r.v2)),v=t<2?u1:r.v1,w=t<2?u2:r.v2,x=273+(t-2)*scale*v,y=367+(t-2)*scale*w;
 return res(T(320,35,t<2?'충돌 전':t===2?'충돌 직후':kind==='stick'?'충돌 후 · 함께 이동':'충돌 후 · 분리',m,22)+cart(x,159,b,'A '+m1+' kg')+cart(y,159,a,'B '+m2+' kg')+axis(25,164,590)+A(x,88,x+v*scale*.55,88,b,4)+A(y,88,y+w*scale*.55,88,a,4)+T(150,213,'A 속도   '+unit(v,'m/s'),b,20)+T(490,213,'B 속도   '+unit(w,'m/s'),a,20)+R(74,244,492,51,'#233963',12)+T(320,270,`총운동량    ${f(m1*v)}  +  (${f(m2*w)})  =  ${f(r.p)} kg·m/s`,white,19),{'총운동량':unit(r.p,'kg·m/s'),'충돌 전 운동 에너지':unit(r.before,'J'),'충돌 후 운동 에너지':unit(r.after,'J')},kind==='stick'?`두 카트가 붙어 ${unit(r.v1,'m/s')}로 움직여요. 운동 에너지 중 ${unit(r.before-r.after,'J')}가 변형·내부 에너지 등으로 바뀌어요.`:'두 물체가 서로 주고받은 충격량은 크기가 같고 방향이 반대예요. 탄성 충돌에서는 운동 에너지의 합도 같아요.')
},
energy(p,t){
 const isFall=p.mode==='fall',r=isFall?fall(p.m,p.h,t):spring(p.m,p.k,p.A,t);
 const x=174+r.x*117,Y=250-r.y*180/10;
 const visual=isFall?P('M76 70V250H297',dim,2)+rep(6,i=>P(`M70 ${250-i*36}h12`,gray)+T(43,250-i*36,i*2+' m',gray,15))+P(`M90 ${250-p.h*18}H286`,b,1,dash)+ball(177,Y-16,16,b)+T(177,287,'높이 '+unit(r.y,'m'),white,18):P('M25 83V193H315',gray,3)+P('M174 98V222',gray,2,dash)+P('M26 165'+rep(23,i=>`L${26+(x-48)*i/22} ${i%2?177:153}`),a,3)+R(x-22,146,44,45,b)+T(174,244,'자연 길이 기준  '+unit(r.x,'m'),gray,17);
 return res(T(174,31,isFall?'공의 자유낙하':'수평 용수철',white,20)+visual+H(350,63,'위치 에너지',b)+bar(350,87,244,r.U,r.total,b)+H(350,141,'운동 에너지',a)+bar(350,165,244,r.K,r.total,a)+H(350,219,'두 에너지의 합',m)+bar(350,243,244,r.total,r.total,m),{'위치 에너지':unit(r.U,'J'),'운동 에너지':unit(r.K,'J'),'합계':unit(r.total,'J'),'속력':unit(Math.abs(r.v),'m/s')},`${f(r.U)} J + ${f(r.K)} J ≈ ${f(r.total)} J예요. ${isFall?'바닥에 가까워질수록 파란 막대가 짧아지고 주황 막대는 길어져요.':'자연 길이를 지날 때 속력이 가장 커요.'}`)
},
thermal(p,t){
 const r=friction(p.m,p.mu,p.v0,t),stop=r.stop*p.v0/2,x=74+470*r.x/stop;
 return res(T(320,35,`정지 거리  ${unit(stop,'m')}    ·    정지 시간  ${unit(r.stop,'s')}`,white,19)+P('M30 148H610',a,6)+cart(x,141,b,p.m+' kg')+P('M544 67V154',gray,2,dash)+(r.v>.001?A(x,77,x-55,77,a,4):'')+T(74,176,'출발',gray,16)+T(544,176,'정지점',gray,16)+R(55,221,530,22,a,5)+R(55,221,530*r.K/r.total,22,b,5)+T(161,272,'남은 운동 에너지',b)+T(471,272,'증가한 내부 에너지',a),{'이동 거리':unit(r.x,'m'),'속력':unit(r.v,'m/s'),'운동 에너지':unit(r.K,'J'),'내부 에너지 증가':unit(r.heat,'J')},`초기 운동 에너지 ${f(r.total)} J 중 ${f(r.heat)} J가 전환됐어요. 마찰계수를 바꿀 때 정지 거리의 숫자를 비교하세요. 그림은 정지점에 맞춰 축척이 바뀌어요.`)
},
engine(p){
 const work=p.Q*p.eta/100,q=p.Q-work;
 return res(P('M91 161H278',a,42)+P('M321 155Q385 155 403 81H511',m,p.eta*.42)+P('M321 166Q385 166 403 241H511',b,42-p.eta*.42)+R(26,112,110,98,'#913f3b',15)+T(81,142,'고온 열원')+T(81,178,p.Q+' J',a,22)+D(294,160,61,'#405989')+T(294,146,'열기관')+T(294,178,p.eta+'%',m,24)+T(516,40,'외부에 한 일',m,18)+T(516,123,work+' J',white,21)+T(516,197,'내보낸 열',b,18)+T(516,283,q+' J',white,21),{'받은 열':p.Q+' J','한 일':work+' J','방출 열':q+' J'},`받은 열 ${p.Q} J = 일 ${work} J + 방출 열 ${q} J예요. 선의 굵기는 에너지의 비율을 보여 줘요.`)
},
charge(p){
 const E=Math.sign(p.V),sign=p.sign==='positive'?1:-1,dir=E*sign
 return res(T(320,33,'판 사이의 전기장',b,19)+[0,1].map(i=>R(i?520:95,68,25,192,i===0?b:a)+rep(5,j=>T(i?532:107,89+j*38,!E?'':E*(i?-1:1)>0?'+':'−',deep,23))).join('')+(E?rep(5,j=>j===2?'':A(320-171*E,89+j*38,320+171*E,89+j*38,'#5d90ce',2)):'')+ball(320,165,24,sign>0?a:b)+T(320,165,sign>0?'+':'−',deep,24)+(dir?A(320+dir*28,165,320+dir*(32+Math.abs(p.V)*10),165,m,5):'')+T(320,291,E?'초록 화살표는 시험 전하가 받는 힘':'판 사이에 전기력 없음',m,18),{'전위차':p.V+' V','전기장 방향':E===0?'없음':E>0?'오른쪽':'왼쪽','힘의 방향':dir===0?'힘 없음':dir>0?'오른쪽':'왼쪽'},!E?'두 판의 전위가 같아서 전기장이 0이에요.':sign>0?'양전하가 받는 힘은 전기장과 같은 방향이에요.':'전기장 방향은 그대로예요. 음전하가 받는 힘은 전기장의 반대 방향이에요.')
},
circuit(p,t){
 const r=circuit(p.V,p.R1,p.R2,p.mode),ser=p.mode==='series',wire='#a2b8e0'
 const resistor=(x,y,i,c)=>G(x,y,R(-53,-19,106,38,c,7)+T(0,1,`R${i}  ${p['R'+i]} Ω`,deep,18)+T(0,43,`${f(r['V'+i])} V  ·  ${f(r['I'+i])} A`,c,18))
 const flow=(x,y,X,current)=>rep(8,i=>D(x+(X-x)*((i/8+t*.14*Math.sqrt(current))%1),y,4,m))
 return res(P('M76 138V67H561V263H76V167',wire,4)+P('M49 138H103M62 167H90',a,5)+T(39,116,'+',a,20)+T(39,184,'−',a,20)+T(130,152,p.V+' V',a,20)+flow(549,263,95,r.I)+flow(ser?90:192,67,551,r.I1)+(ser?resistor(226,67,1,b)+resistor(439,67,2,a):P('M191 67V164H561',wire,4)+flow(192,164,552,r.I2)+D(191,67,6,white)+D(561,164,6,white)+resistor(378,67,1,b)+resistor(378,164,2,a))+T(320,294,'초록 점은 전류가 흐르는 방향',m,16),{'합성 저항':unit(r.R,'Ω'),'총전류':unit(r.I,'A'),'총전력':unit(r.P,'W'),'전력 R₁ / R₂':`${f(r.P1)} / ${f(r.P2)} W`},ser?`길이 하나라 두 저항에 모두 ${f(r.I)} A가 흘러요. 두 전압의 합은 ${p.V} V예요.`:`두 갈래에 각각 ${p.V} V가 걸려요. 가지 전류의 합은 ${f(r.I1)} + ${f(r.I2)} ≈ ${f(r.I)} A예요.`)
},
capacitor(p,t){
 const q=p.mode==='charge'?1-Math.exp(-t):p.mode==='discharge'?Math.exp(-t):1;
 return res(T(320,35,p.mode==='charge'?'전지에서 에너지를 받아요':p.mode==='hold'?'충전 후 분리한 상태':'완전 충전 후 저항에 연결',white,20)+R(224,72,24,154,a)+R(392,72,24,154,b)+rep(7,i=>i<Math.round(q*7)?T(236,86+21*i,'+',deep,19)+T(404,86+21*i,'−',deep,19)+A(264,86+21*i,377,86+21*i,'#5a86a9',1.6):'')+P('M224 145H98V269H252M416 145H542V269H388',gray,3)+(p.mode==='hold'?P('M252 269l109-27',gray,3):R(247,247,146,44,'#345582')+T(320,269,p.mode==='charge'?'전지  +    −':'저항',m,20)),{'충전도':f(q*100,1)+' %','저장 에너지 비율':f(q*q*100,1)+' %','경과 시간':unit(t,'s')},'각 모드는 별도로 시작해요. 충전은 빈 상태에서, 분리와 방전은 완전히 충전한 상태에서 시작해요. 두 판 사이로 전하가 건너가지는 않아요.')
},
magnetism(p){
 const B=p.B,fer=p.type==='ferro',rev=p.type==='dia',k=B===0?(fer?.25:0):B/10*(fer?1:rev?-.46:.46)
 return res(T(320,33,B?'외부 자기장':'자기장을 제거한 상태',b,18)+(B?A(320-20*B,65,320+20*B,65,b,4):'')+R(88,95,464,143,'#293958',14)+rep(24,i=>{const u=119+57*(i%8),v=121+45*Math.floor(i/8);return k?A(u-17*k,v,u+17*k+Math.sign(k)*7,v,rev?a:m,3):D(u,v,3,dim)})+T(320,275,k===0?'전체 자화가 사라져요':B===0?'잔류 자화가 남은 예시':rev?'외부 자기장과 반대 방향':'외부 자기장과 같은 방향',rev?a:m,19),{'물질':fer?'철':rev?'구리':'알루미늄','외부 자기장':B===0?'없음':B>0?'오른쪽':'왼쪽','자화 방향':!k?'없음':k>0?'오른쪽':'왼쪽'},fer?'강자성체의 자기 구역은 강하게 정렬돼요. 여기서는 오른쪽으로 미리 자화한 철의 잔류 자화를 예로 들어요.':rev?'구리는 외부 자기장에 반대되는 자화가 약하게 생겨요. 반응을 확대해 그렸어요.':'알루미늄은 외부 자기장 방향으로 약하게 자화돼요. 반응을 확대해 그렸어요.')
},
motor(p,t){
 const sp=p.mode==='speaker',I=sp?p.I*Math.sin(2*pi*t*p.f):p.I,d=I*6;
 const cone=R(118,93,120,115,'#476da7')+T(163,153,'자석',white,20)+G(305+d,150,rep(8,i=>metal(-65+8*i,0,a))+P('M0-27 79-82V82L0 27Z',m,4)+A(5,0,5+d*1.8,0,white))+T(418,43,'진동판',m)+P(trail(78,268,484,x=>-21*p.I/5*Math.sin(2*pi*p.f*(t-2+2*x))),a,3)+D(562,268-21*I/5,5,white)
 const motor=R(64,71,101,165,'#b94459')+T(114,153,'N',white,25)+R(475,71,101,165,'#3965b3')+T(526,153,'S',white,25)+rep(5,i=>A(185,88+33*i,456,88+33*i,dim,2))+G(320,154,P('M-52-66H52V66H-52Z',a,8)+D(0,0,8,white),t*p.I*28)+T(320,274,I===0?'정지':I>0?'시계 방향 회전':'반시계 방향 회전',m,20)
 return res(sp?cone:motor,{'장치':sp?'스피커':'전동기','순간 전류':f(I)+' (상대값)','출력':sp?'진동':'회전'},sp?'주황색 곡선은 입력 전류예요. 오른쪽 끝의 점이 위아래로 움직일 때 진동판은 좌우로 오가요.':'전류 방향을 바꾸면 코일이 받는 돌림힘의 방향도 바뀌어요. 정류 과정을 생략한 회전 모형이에요.')
},

induction(p,t){
 const u=t*p.speed/6,s=x=>(1-Math.cos(2*pi*x))/2,e=x=>-2*s(x)*pi*Math.sin(2*pi*x)*p.speed/6*p.N/30,x=62+216*s(u),v=e(u),gain=52/Math.abs(e(1/3))
 const scene=magnet(x,79)+rep(p.N/5,i=>metal(420+i*129/(p.N/5),94,a)+E(420+i*129/(p.N/5),94,14,35,'none',2,a))+(Math.abs(v)>.00001?A(x+61,47,x+61-Math.sign(v)*43,47,m):'')
 return res(scene+T(484,29,'코일 '+p.N+'회',a,18)+P('M70 156V293M70 224H580',dim)+T(39,172,'+'+f(Math.abs(e(1/3))),b,15)+T(39,276,'−'+f(Math.abs(e(1/3))),b,15)+P(trail(70,224,510,i=>-gain*e(i)),b,3)+P(`M${70+510*u} 154v138`,gray,1.5,dash)+D(70+510*u,224-gain*v,7,m)+T(320,304,'유도 기전력 (상대값)    /    시간 →',white,16),{'이동 상태':Math.abs(Math.sin(u*2*pi))<1e-6?'순간 정지':u<.5?'접근':'후퇴','유도 신호':f(v,3),'최대 크기':f(Math.abs(e(1/3)),3)},'자석이 가까워지면 선속이 증가해 신호가 음수이고, 멀어지면 반대예요. 방향이 바뀌는 순간에는 선속이 최대여도 변화율이 0이라 신호가 사라져요. 세로축은 최대 신호에 맞춰져요. 속력을 바꿀 때는 최대 크기의 숫자를 비교하세요.')
},
interference(p){
 const gap=p.lambda*p.L/(1000*p.d),sp=gap*5,c=color(p.lambda),d=p.d*95,L=230+60*p.L
 return res(rep(6,i=>P(`M${36+16*i} 77V243`,c,2))+P(`M134 31V${155-d}m0 10V${155+d}m0 10V289`,white,5)+[-1,1].map((s,j)=>rep(10,i=>{const r=11+i*p.lambda/38;return P(`M134 ${160+s*d-r}a${r} ${r} 0 0 1 0 ${r*2}`,j?m:b,1.6,'opacity=".75"')})).join('')+P(`M${L} 42V278`,gray,3)+R(50,286,119,30,deep)+T(111,301,'이중 슬릿',white,16)+T(L,301,'스크린',white,16)+R(466,34,125,252,'#080f24')+rep(252,i=>bulbs(R(466,34+i,125,1.2,c,0),Math.cos(pi*(i-126)/sp)**2))+P(`M458 160h-12v${sp}h12`,a,3)+T(530,17,'밝은 무늬',a,16),{'밝은 무늬 간격':unit(gap,'mm'),'파장':p.lambda+' nm','화면까지':p.L+' m'},'오른쪽은 스크린을 정면에서 본 모습이에요. 파장과 스크린 거리가 커지면 무늬가 벌어지고, 두 틈의 간격이 커지면 무늬가 촘촘해져요. 왼쪽 곡선의 색은 두 광원을 구별해요.')
},
lens(p){
 const {v,m:mag}=lens(p.f,p.u),ok=isFinite(v),scale=267/Math.max(p.u,p.f,ok?Math.abs(v):0),u=p.u*scale,F=p.f*scale,V=ok?v*scale:0,h=85/Math.max(1,ok?Math.abs(mag):1),Y=ok?-h*mag:0,end=ok&&v>0?V:Math.min(268,191*F/h,106*u/h)
 return res(T(142,28,'물체  '+p.u+' cm',b,18)+T(485,28,!ok?'굴절 후 평행':v>0?'거꾸로 선 실상':'바로 선 허상',m,19)+G(320,159,P('M-300 0H300',dim)+E(0,0,14,112,'#6bcdfa44',2,b)+[-F,F].map(x=>D(x,0,4,gray)+T(x,20,'F',gray,15)).join('')+P(`M${-u} ${-h}H0L${end} ${h*(end/F-1)}M${-u} ${-h}L${end} ${end*h/u}`,a,2.6)+(ok&&v<0?P(`M0 ${-h}L${V} ${Y}L0 0`,a,1.8,dash):'')+A(-u,0,-u,-h,b,4)+(ok?A(V,0,V,Y,m,4):''))+T(320,297,'F   초점     ·     주황색 선   빛의 경로',gray,16),{'상 거리':ok?unit(v,'cm'):'무한대','크기 비':ok?f(Math.abs(mag))+' 배':'정의 불가','스크린에 맺힘':ok&&v>0?'가능':'불가능'},!ok?'물체가 초점 위에 있어 두 광선이 평행하게 나가요.':v>0?'굴절된 빛이 오른쪽 한 점에서 실제로 만나요. 초록 화살표와 파란 물체의 방향을 비교해 보세요.':'퍼지는 빛을 뒤로 연장한 점선이 만나요. 물체와 같은 쪽에 보이는 허상이라 상 거리가 음수예요.')
},
duality(p,t){
 const {E:energy,K,emits}=photo(p.lambda),c=color(p.lambda)
 return res(T(149,41,'입사 광자',c,21)+T(473,41,emits?'방출 전자':'전자 방출 없음',m,20)+R(276,66,46,192,'#8794b4')+rep(p.intensity,i=>{let y=81+i*166/Math.max(1,p.intensity-1),x=47+(t*.77+i*.31)%1*206;return P(trail(x-23,y,23,u=>5*Math.sin(4*pi*u)),c,2.5)+D(x,y,4,c)+(emits?ball(341+((t*.43*Math.sqrt(K)+i*.31)%1)*242,y,7,m):'')})+T(300,291,'금속판   ·   일함수 2.2 eV',white,18),{'광자 에너지':unit(energy,'eV'),'방출 여부':emits?'방출':'미방출','최대 운동 에너지':emits?unit(K,'eV'):'해당 없음'},emits?'광자 한 개의 에너지에서 일함수를 빼면 최대 운동 에너지예요. 같은 파장에서 세기만 높이면 전자 수가 늘어요.':'광자 하나의 에너지가 부족해요. 세기를 최대로 올려도 전자는 나오지 않아요. 파장을 줄여 보세요.')
},
spectrum(p){
 const r=spectrum(p.high,p.low),c=color(r.lambda),Y=i=>[0,257,174,125,90,60,33][i],uv=r.lambda<380
 return res(rep(6,i=>T(58,Y(i+1),'n = '+(i+1),gray,17)+P(`M94 ${Y(i+1)}H277`,dim,3))+A(182,Y(p.high),182,Y(p.low)-3,a,4)+D(182,Y(p.high),7,m)+T(469,76,uv?'자외선 영역':'가시광선 영역',c,21)+R(337,116,264,101,'#070e20')+R(337+(r.lambda-90)*.425,116,5,101,c)+T(337,242,'90',gray,15)+T(601,242,'710 nm',gray,15)+T(320,295,'준위 간격은 보기 쉽게 조정했어요.',gray,16),{'방출 에너지':unit(r.E,'eV'),'파장':unit(r.lambda,'nm'),'영역':uv?'자외선':'가시광선'},'전자가 내려갈 때 두 준위의 에너지 차이만큼 빛이 나와요. 에너지 차이가 클수록 파장이 짧아요.'+(uv?' 자외선은 보이지 않아 보라색으로 표시했어요.':''))
},
semiconductor(p){
 const j=p.mode==='diode',g={conductor:-8,semi:42,insulator:122}[p.mode],on=p.V>0,w=33-p.V*13
 if(!j)return res(R(151,158+g/2,338,106-g/2,b)+R(151,52,338,106-g/2,l)+T(320,80,'전도띠',deep,20)+T(320,236,'원자가띠',deep,20)+A(92,264,92,48,gray)+T(92,289,'에너지',gray)+T(320,158,g<0?'겹침':g<50?'좁은 띠틈':'넓은 띠틈',g<0?deep:white,18),{'띠틈':g<0?'겹침':g<50?'좁음':'넓음','전류 흐름':g<0?'쉬움':g<50?'조건에 따라 달라짐':'어려움'},'전자들이 움직일 수 있는 전도띠까지 필요한 에너지를 비교해 보세요. 도체는 두 띠가 겹치는 예를 그렸어요.')
 return res(R(80,94,240,133,'#8b434f')+R(320,94,240,133,'#365f9f')+R(320-w,94,2*w,133,'#0e1832ac',0)+T(171,67,'p형 · 양공',a,19)+T(477,67,'n형 · 전자',b,19)+rep(12,i=>T(112+i%4*38,121+Math.floor(i/4)*38,'+',a,26)+T(414+i%4*38,121+Math.floor(i/4)*38,'−',b,26))+T(320,250,'공핍층',gray)+(on?A(234,28,406,28,m,4)+A(248,135,363,135,a)+A(385,185,269,185,b):'')+T(320,290,on?'순방향 · 전류는 p에서 n으로':p.V<0?'역방향 · 전류가 거의 없어요':'전압이 0이에요',m,18),{'전압':p.V+' V','공핍층':on?'좁아짐':p.V<0?'넓어짐':'평형','연결':on?'순방향':p.V<0?'역방향':'전압 없음'},'순방향으로 전압을 걸면 양공은 오른쪽, 전자는 왼쪽으로 이동해요. 두 움직임 모두 오른쪽 방향의 전류에 기여해요. 작은 순방향 전압에서 전류는 매우 작을 수 있어요.')
},
relativity(p,t){
 const {ratio}=relativity(p.beta),x=p.beta*110/ratio, k=Math.min(1,203/(x||1)),h=110*k,dx=x*k
 const clock=(x,y,dt,c,title)=>E(x,y,34,34,deep,3,c)+A(x,y,x+23*Math.sin(dt*pi/5),y-23*Math.cos(dt*pi/5),c,3)+H(x+57,y-17,title,c)+T(x+57,y+16,dt.toFixed(2)+' 초',white,24,'start')
 return res(clock(68,74,t,b,'지구 기준 시간')+clock(68,183,t*ratio,a,'우주선 시계')+P(`M341 ${164-h}H577M341 164H577`,dim,4)+P(`M351 164L${351+dx} ${164-h}`,m,3,dash)+D(351+dx,164-h,7,m)+T(460,199,'지구에서 본 빛의 경로',m,16)+T(460,222,'두 거울 사이 · 축척 자동 조정',gray,14)+R(62,254,198,13,b)+R(62,278,198*ratio,13,a)+T(367,259,'정지 길이 100 m',b,17)+T(367,285,'운동 길이 '+f(100*ratio)+' m',a,17),{'지구 기준':unit(t,'s'),'우주선 시계':unit(t*ratio,'s'),'길이 비':f(ratio*100,1)+' %'},`지구 기준 10초가 흐르는 동안 우주선 시계는 ${f(10*ratio)}초 흘러요. 우주선 안에서는 빛이 위아래로 오가요. 지구에서 보면 빛은 우주선을 따라 옆으로도 가야 해요. 빛의 속력 c는 같은데 경로가 길어지니 한 번 왕복하는 데 더 오래 걸려요. 우주선 안의 사람에게는 자기 시계가 평소처럼 가요.`)
}
}
function color(w){return w<450?'#b585ff':w<495?'#69baff':w<520?'#5decdc':w<575?'#74ed80':w<590?'#ffe767':w<625?'#ffac58':'#ff6966'}

