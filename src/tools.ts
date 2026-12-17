import { $ } from './views'

const handle='<path d="M-10 57Q0 53 10 57L9 112Q0 121 -9 112Z" fill="#442839"/><path d="M-6 63V106" stroke="#955959"/><circle cy="68" r="3" fill="#ffc250"/><circle cy="101" r="3" fill="#ffc250"/>'
export function tools(){
 for(const id of ['knife','fork']){
  const knife=id==='knife'
  const b=document.createElement('button')
  b.id=id;b.className='handtool';b.setAttribute('aria-label',knife?'Cut potato':'Mash potato')
  b.innerHTML=`<svg viewBox="-24 -4 48 128" stroke="#301d33" stroke-width="2.8" stroke-linejoin="round"><defs><linearGradient id="steel-${id}"><stop stop-color="#7097b1"/><stop offset=".45" stop-color="#f7ffff"/><stop offset="1" stop-color="#91b6cb"/></linearGradient></defs><path fill="url(#steel-${id})" d="${knife?'M5 0Q-16 18 -16 55L7 59Z':'M-5 57V38Q-19 34 -17 2H-13L-10 25H-7L-5 1H-2L0 25H3L6 1H9L10 25H13L16 2H19Q20 35 5 38V57Z'}"/>${handle}</svg>`
  $('world').appendChild(b)
 }
 const line=document.createElement('div');line.id='scoreLine';$('world').appendChild(line)
}
export function releaseTools(){
 for(const id of ['knife','fork']){
  const b=$(id);b.classList.remove('held');b.removeAttribute('style')
 }
 $('scoreLine').hidden=true
}
export function follow(fork:boolean,x:number,y:number,sx:number,sy:number){
 const b=$(fork?'fork':'knife')
 b.classList.add('held')
 b.style.left=x-24+'px';b.style.top=y-4+'px'
 b.style.rotate=fork?'29deg':x>248?'51deg':'-47deg'
 if(fork)return
 const line=$('scoreLine'),horizontal=Math.abs(x-sx)>Math.abs(y-sy)
 const lo=horizontal?96:501,hi=horizontal?304:646
 const a=horizontal?sx:sy,z=horizontal?x:y
 const start=Math.max(lo,Math.min(a,z)),end=Math.min(hi,Math.max(a,z))
 line.hidden=end<=start||Math.abs(horizontal?y-573:x-200)>(horizontal?79:113)
 Object.assign(line.style,{left:(horizontal?start:200)+'px',top:(horizontal?573:start)+'px',width:Math.max(0,end-start)+'px',rotate:horizontal?'0deg':'90deg'})
}
