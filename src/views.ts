import { asset } from './assets'
import {tops,sauces,label} from './shift'
export const $ = <T extends HTMLElement=HTMLElement>(id:string) => document.getElementById(id) as T
export const icon = (name:string) => {
 const shapes:Record<string,string>={
  pause:'<path d="M8 6H14V26H8ZM20 6H26V26H20Z"/>',
  undo:'<path d="M14 4L2 14L14 23V17C25 16 28 23 25 29C35 16 25 9 14 10Z"/>',
  time:'<circle cx="16" cy="16" r="13" fill="#fffade"/><path d="M16 8V16L22 19" stroke-width="3.4" fill="none"/>',
  sound:'<path d="M3 12H9L17 5V27L9 20H3Z"/><path d="M21 11Q26 16 21 21M25 6Q35 16 25 26" fill="none" stroke-width="3"/>',
  mute:'<path d="M3 12H9L17 5V27L9 20H3Z"/><path d="M22 12L30 20M30 12L22 20" stroke-width="3"/>',
  arrow:'<path d="M4 16L16 3L28 16H21V28H11V16Z" fill="white" stroke-width="2.6"/>',
  tick:'<path d="M5 17L12 24L28 7" stroke-width="6" fill="none"/>',
  star:'<path d="M16 2L20.6 11L31 12.5L23 20L25 30L16 25L7 30L9 20L1 12.5L11.4 11Z"/>',
  cut:'<path d="M3 23Q16 26 23 13L18 9ZM18 9L26 2Q34 1 29 8L23 13Z" fill="white"/>'
 }
 return '<svg viewBox="0 0 32 32" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[name]+'</svg>'
}
export function buildWorld(){
 const tray = (k:string)=>`<button data-food="${k}" class="pan" aria-label="${label(k)}"><img src="${asset('./art/'+k+'.webp')}" alt=""><span>${label(k)}</span><i>${icon('tick')}</i></button>`
 const bottle = (k:string)=>`<button data-food="${k}" class="bottle" aria-label="${label(k)}"><img src="${asset('./art/'+k+'.webp')}" alt=""><span>${label(k)}</span><i>${icon('tick')}</i></button>`
 const awning = Array.from({length:10},(_,i)=>`<path d="M${i*40} -5h40v55q-20 23-40 0Z" fill="${i%2?'url(#van)':'url(#ruby)'}" stroke="#55253d" stroke-width="1.6"/>`).join('')
 $('world').innerHTML=`
  <div id="window"><div class="rain"></div><img id="queue" alt=""><div id="cast"></div></div>
  <svg class="awning" viewBox="0 0 400 64"><defs>
  <linearGradient id="ruby" x2="0" y2="1"><stop stop-color="#bb2735"/><stop offset=".4" stop-color="#ff5543"/><stop offset=".72" stop-color="#eb403c"/><stop offset=".76" stop-color="#b32038"/><stop offset="1" stop-color="#f53e38"/></linearGradient>
  <linearGradient id="van" x2="0" y2="1"><stop stop-color="#e69b6d"/><stop offset=".42" stop-color="#fffceb"/><stop offset=".73" stop-color="#fff2cc"/><stop offset=".77" stop-color="#e1aa79"/><stop offset="1" stop-color="#fff3d1"/></linearGradient></defs>${awning}</svg>
  <div id="hud"><button class="circle" id="pause" aria-label="Pause">${icon('pause')}</button>
  <div class="score"><span class="guest"></span><span id="progress"></span></div>
  <div class="score total"><i class="coin">£</i><span id="cash"></span></div>
  <button class="circle sound" aria-label="Toggle sound"></button></div>
  <div id="ticket"><div id="name"></div><div class="time">${icon('time')}<div><div id="meter"></div></div></div><div id="wants"></div></div>
  <div id="rack">${tops.map(tray).join('')}</div>
  <div id="board"></div>
  <div id="canvas"></div>
  <button id="meal" aria-label="Split potato"></button>
  <div id="cutguide"><span></span>${icon('cut')}</div>
  <div id="hint"></div>
  <div id="bar"><div id="sauces">${sauces.map(bottle).join('')}</div>
   <button class="circle" id="undo" aria-label="Undo last ingredient">${icon('undo')}</button>
   <button id="serve" class="chunk green">Serve ${icon('arrow')}</button>
  </div>
  <div id="mess"></div><div id="caption" role="status"></div><div id="pay"></div>
  <div id="ghost" hidden><img alt=""></div>
  <div id="fx"></div>
 `
}
export const instructions = `<h1>How to play</h1>
<div class="steps">
<p><b>1</b>Drag the knife across, then down. Mash with the fork three times. Taps work too.</p>
<p><b>2</b>Drag toppings onto the potato. Drag again to build a tower. Five extra scoops topple it!</p>
<p><b>3</b>Hold and drag a sauce to drizzle. Let go before the bottle kicks back!</p>
<p><b>4</b>See a shadow? Tap the counter or Keith to scare him off. Bin any spoiled potato.</p>
<p><b>5</b>Flick up to serve. Beat the clock for a bigger tip.</p>
</div><p class="note">You can tap for every action. Tap an added ingredient again to remove it.</p>`
