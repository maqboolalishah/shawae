export const rs=n=>'Rs '+n.toLocaleString('en-PK');
export const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let n=0;export function bag(k=1){n+=k;document.querySelectorAll('.bagpop').forEach(e=>{e.textContent=n;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');});}
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));export const lerp=(a,b,t)=>a+(b-a)*t;export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
