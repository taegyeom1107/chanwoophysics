const glyph={
orbit:'<ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(-38 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(38 12 12)"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>',
book:'<path d="M12 5q-4-3-10-1v15q6-2 10 1 4-3 10-1V4q-6-2-10 1v15"/>',
lab:'<path d="M8 3h8m-6 0v6L3.5 19a1.3 1.3 0 0 0 1 2h15a1.3 1.3 0 0 0 1-2L14 9V3M7 14h10"/>',
quiz:'<rect x="5" y="4" width="15" height="17" rx="2"/><rect x="9" y="2" width="7" height="4" rx="1" fill="white"/><path d="m9 14 2 2 5-6"/>',
note:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4M11 9h5M11 13h4"/>',
save:'<path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z"/>',
search:'<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
play:'<path d="M6 4Q6 2 8 3l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" stroke="none"/>',
pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
compare:'<rect x="2" y="4" width="8" height="16" rx="2"/><rect x="14" y="4" width="8" height="16" rx="2"/>',
link:'<path d="m10 14 4-4M8 10l-4 4a4.25 4.25 0 0 0 6 6l4-4m2-2 4-4a4.25 4.25 0 0 0-6-6l-4 4"/>',
check:'<path d="m4 12 5 5L20 6"/>',x:'<path d="m5 5 14 14M5 19 19 5"/>',
bolt:'<path d="M14 2 4 14h7l-1 8L20 9h-7Z"/>',
bulb:'<path d="M9 18h6m-5 3h4m-5-6q0-1-2-3a7 7 0 1 1 10 0q-2 2-2 3Z"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7v.5"/>',
expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
star:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z"/>',
time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
chart:'<path d="M4 3v17h17M8 15l4-5 3 2 5-7"/>'
}
export const icon=(i,n=19,fill=false)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${glyph[i]||glyph.orbit}</svg>`;
export const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
export const path=(d,c,w=2,extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const rect=(x,y,w,h,c,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
export const ellipse=(x,y,rx,ry,col,sw=0,stroke='none')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}" stroke-width="${sw}" stroke="${stroke}"/>`;
export const label=(x,y,t,col='#e9f4ff',sz=17,align='middle')=>`<text x="${x}" y="${y}" fill="${col}" font-size="${sz}" text-anchor="${align}" font-weight="600" dominant-baseline="middle">${t}</text>`;
export function arrow(x,y,X,Y,c,w=3){
 if(Math.hypot(X-x,Y-y)<1)return '';
 return path(`M${x} ${y}L${X} ${Y}`,c,w)+`<path transform="translate(${X},${Y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})" fill="${c}" d="M2 0 -10 -6 -8 0 -10 6Z"/>`;
}
export const metal=(x,y,clr)=>ellipse(x,y,11,28,'none',4,clr);
export const ball=(x,y,r,c)=>dot(x,y,r,c)+ellipse(x-r*.3,y-r*.48,r*.37,r*.16,'#ffffff99');
export const plane=(x,y,content,rot=0,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${content}</g>`;
export const cube=(x,y,w,h,c,side,top)=>plane(x,y,rect(0,0,w,h,c,2)+`<path d="M0 0l12-9h${w}l-12 9Z" fill="${top}"/><path d="M${w} 0l12-9v${h}l-12 9Z" fill="${side}"/>`);
export const magnet=(x,y)=>plane(x,y,cube(0,0,56,41,'#f4535b','#c33f4b','#ff8989')+cube(56,0,56,41,'#396be8','#203bae','#699cff')+label(27,22,'N','white',22)+label(84,22,'S','white',22));
export function cart(x,y,col,name=''){
 return plane(x,y,rect(-42,-41,84,34,col,6)+rect(-37,-38,74,4,'#ffffff69',2)+rect(-47,-14,94,8,'#697898',3)+[-28,28].map(xx=>dot(xx,-6,10,'#223458')+dot(xx,-6,5,'#c6d9f0')+dot(xx,-6,2,'#5d7296')).join('')+label(0,-24,name,'#132b55',16))
}
const ink='#36497a',violet='#7551ea',blue='#4066ec',gold='#ff9e37',teal='#24bba6',pale='#b5c7f2';
const axis=path('M48 135H312',ink,2);
const glass=ellipse(180,88,14,66,'#85d9fa9c',2,'#388bee')+path('M179 30Q165 90 179 146','#ecfcff',4);
const plate=(x,col)=>cube(x,48,15,95,col,ink,'#ffffffaa');
const coil=repeat(8,i=>metal(190+12*i,94,'#bf5c17')+ellipse(190+12*i,92,11,28,'none',2.4,'#ffac4d'));
const cards={
momentum:axis+plane(0,0,cart(106,131,'#709aff','A')+cart(251,131,'#ffb159','B'))+arrow(72,67,146,67,blue)+arrow(283,67,222,67,'#ef803b')+path('M177 78l-7-18m15 18 8-18m-10 43 10-8-10 17',gold,3),
motion:axis+cart(186,131,'#7194ff','m')+arrow(152,60,245,60,blue,4)+label(200,40,'F',blue,18)+path('M78 98h51M91 112h25M116 83h24',blue),
induction:plane(179,88,path('M-112-29Q0-93 100-35M-117 28Q-11 86 111 38','#e69862',1.5,'stroke-dasharray="4 6"')+magnet(-129,-15)+plane(-167,-94,coil),-12)+arrow(126,43,171,33,ink,2.6),
lens:path('M39 89H321','#5597a9',1.4,'stroke-dasharray="5 5"')+glass+arrow(75,89,75,41,teal,4)+path('M75 41H180L283 137M75 41L283 137','#ff804f',2.6)+arrow(283,89,283,137,blue,4)+dot(232,89,3,ink)+label(232,105,'F',ink,13),
balance:plane(180,107,`<path d="M0 0l-24 41h48Z" fill="#536899"/>`+plane(0,0,rect(-119,-5,238,10,'#9874e9')+cube(-92,-46,40,40,'#608bff','#3c5ce4','#90adff')+cube(46,-57,51,51,'#ffab4a','#ee7931','#ffcc79'),6)+dot(0,0,6,'#293d69')),
energy:path('M51 45H311M180 45v93M180 137Q240 137 262 91',ink,2,'stroke-dasharray="4 5"')+path('M180 45l81 47',ink,3)+dot(180,45,7,ink)+ball(261,92,20,gold)+ball(180,137,16,'#4768ec60'),
thermal:axis+cart(191,131,'#ffb057','m')+arrow(161,67,108,67,'#e55a32')+path('M199 76q-9-10 0-20t0-19m21 39q-9-10 0-20t0-19','#f28737',3),
engine:rect(57,66,67,52,'#ff824a')+arrow(132,93,165,93,ink)+dot(194,93,23,ink)+dot(194,93,13,'white')+arrow(217,76,265,38,teal,5)+arrow(217,109,277,143,blue,5)+label(91,93,'Q','white',23),
charge:plate(70,'#ff7164')+plate(265,blue)+repeat(3,i=>arrow(106,61+i*34,245,61+i*34,'#8594d9',2))+ball(176,94,23,'#f96455')+label(176,96,'+','white',26),
circuit:path('M78 85V44H275V138H78V98',ink,3)+rect(143,31,74,26,'#f6b359',8)+rect(143,125,74,26,'#f6b359',8)+repeat(3,i=>rect(159+i*16,31,5,26,[ink,'#e55c34','#9556c2'][i],0)+rect(159+i*16,125,5,26,[ink,'#e55c34','#9556c2'][i],0))+path('M58 85h40M67 98h22',blue,4),
capacitor:plate(120,'#ff7262')+plate(221,blue)+repeat(3,i=>label(161,62+i*35,'+','#ec535a',22)+label(200,62+i*35,'−',blue,22))+path('M120 91H71M248 91h48',ink,3),
magnetism:repeat(4,i=>ellipse(181,90,98+i*9,31+i*11,'none',1.9,'#aa99ee'))+plane(180,88,magnet(-62,-14),-23),
motor:plane(164,90,cube(-65,-43,98,91,'#374979','#213867','#7386ae')+ellipse(-15,1,35,37,'#192c56',4,'#a6b5d4')+ball(-15,1,18,'#5466ab')+repeat(3,i=>path(`M${62+15*i} ${-16-i*9}q${18+7*i} ${16+i*9} 0 ${32+i*18}`,violet,3))),
interference:path('M118 26v34m0 10v40m0 10v30',ink,5)+repeat(6,i=>path(`M${42+12*i} 31v113`,'#629ddd',1.7)+[65,115].map(y=>path(`M118 ${y-14-i*15}a${14+i*15} ${14+i*15} 0 0 1 0 ${28+i*30}`,i%2?violet:teal,2)).join(''))+repeat(7,i=>rect(253,33+i*17,14,9,violet,1)),
duality:cube(153,53,35,89,ink,'#293a68',pale)+repeat(3,i=>path(`M49 ${36+27*i}q8-10 16 0t16 0t16 0t16 0t16 0`,'#e69d15',3)+ball(230+i*20,48+37*i,9,blue)),
spectrum:repeat(4,i=>path(`M57 ${40+[0,17,45,100][i]}H177`,blue,3)+rect(211+i*20,34,7,112,[violet,blue,teal,'#fc6551'][i]))+arrow(122,57,122,139,gold,3),
semiconductor:cube(75,53,104,85,'#ff937f',ink,'#ffbcb0')+cube(179,53,104,85,'#698bfa',ink,'#b6c8ff')+label(128,95,'p','white',31)+label(235,95,'n','white',31),
relativity:`<image href="ship.svg" width="229" height="110" x="60" y="30" transform="rotate(-19 170 85)"/>`
}
export const cover=id=>`<svg class="cover" viewBox="0 0 360 174" aria-hidden="true"><ellipse cx="180" cy="153" rx="104" ry="6" fill="#344c9b" opacity=".07"/>${cards[id]}</svg>`;

