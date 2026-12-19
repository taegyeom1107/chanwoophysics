export const g=9.8;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function motion(F,m,v0,t){const a=F/m;return {a,v:v0+a*t,x:v0*t+.5*a*t*t};}
export function collision(m1,m2,u1,u2,kind){const p=m1*u1+m2*u2;const v1=kind==='stick'?p/(m1+m2):((m1-m2)*u1+2*m2*u2)/(m1+m2);const v2=kind==='stick'?v1:((m2-m1)*u2+2*m1*u1)/(m1+m2);return {v1,v2,p,before:.5*m1*u1*u1+.5*m2*u2*u2,after:.5*m1*v1*v1+.5*m2*v2*v2};}
export function fall(m,h,t){const elapsed=Math.min(t,Math.sqrt(2*h/g)),y=Math.max(0,h-.5*g*elapsed*elapsed),v=g*elapsed;return {y,v,U:m*g*y,K:.5*m*v*v,total:m*g*h};}
export function spring(m,k,A,t){const omega=Math.sqrt(k/m),x=A*Math.cos(omega*t),v=-A*omega*Math.sin(omega*t);return{x,v,U:.5*k*x*x,K:.5*m*v*v,total:.5*k*A*A};}
export function friction(m,mu,v0,t){const stop=v0/(mu*g),s=Math.min(t,stop),v=Math.max(0,v0-mu*g*s),x=v0*s-.5*mu*g*s*s,K=.5*m*v*v,total=.5*m*v0*v0;return {v,x,K,total,heat:total-K,stop};}
export function circuit(V,R1,R2,mode){const R=mode==='series'?R1+R2:R1*R2/(R1+R2),I=V/R,I1=mode==='series'?I:V/R1,I2=mode==='series'?I:V/R2;return{R,I,I1,I2,V1:I1*R1,V2:I2*R2,P:V*I,P1:I1*I1*R1,P2:I2*I2*R2};}
export function lens(f,u){if(Math.abs(u-f)<1e-8)return{v:Infinity,m:Infinity};const v=f*u/(u-f);return{v,m:-v/u};}
export function photo(lambda,work=2.2){const E=1240/lambda;return{E,K:Math.max(0,E-work),emits:E>work};}
export function spectrum(high,low){if(high<=low)return null;const E=13.6*(1/(low*low)-1/(high*high));return {E,lambda:1240/E};}
export function relativity(beta){const gamma=1/Math.sqrt(1-beta*beta);return{gamma,ratio:1/gamma};}
