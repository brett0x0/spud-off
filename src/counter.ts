import { $ } from './views'
import { asset } from './assets'

export function addProps(){
 $('world').insertAdjacentHTML('beforeend','<div id="utensil" hidden></div>')
 $('world').insertAdjacentHTML('beforeend',`
 <button id="slap" hidden aria-label="Slap the counter to scare Keith">
 <svg viewBox="0 0 180 100" aria-hidden="true"><path d="M0 47L27 37Q35 24 49 40Q61 11 115 3L90 17L105 15L71 44Q97 41 126 48L144 37L162 47L152 54L166 69L123 58Q92 67 69 56L110 90L92 86L108 99Q60 90 46 58L26 52Z"/></svg></button>
 <button id="shoo" hidden aria-label="Shoo Keith"><b>!</b></button>
 <button id="bin" aria-label="Discard potato">
 <svg viewBox="0 0 96 114" fill="none" stroke="#321933" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">
 <defs>
 <linearGradient id="enamel"><stop stop-color="#0b5e53"/><stop offset=".24" stop-color="#30c78c"/><stop offset=".57" stop-color="#1b986f"/><stop offset=".85" stop-color="#126b60"/><stop offset="1" stop-color="#164759"/></linearGradient>
 <linearGradient id="tin" x2="0" y2="1"><stop stop-color="#fcffdf"/><stop offset=".4" stop-color="#acd4e3"/><stop offset=".6" stop-color="#6891a2"/><stop offset="1" stop-color="#396581"/></linearGradient>
 </defs>
 <ellipse cx="50" cy="104" rx="36" ry="7.5" fill="#163443" stroke="none" opacity=".4"/>
 <path d="M14 39L21 95Q42 108 76 95L84 39Z" fill="url(#enamel)"/>
 <path d="M23 48L28 91M41 51L42 95M65 49L63 93" stroke="#084438" stroke-width="4.3"/>
 <path d="M26 48L31 90M44 51L45 95M68 49L66 93" stroke="#68ebb3" stroke-width="2.2"/>
 <path d="M10 33L12 46Q51 61 86 46L88 33Z" fill="url(#tin)"/>
 <ellipse cx="49" cy="34" rx="39" ry="11" fill="#342335"/>
 <path d="M16 37Q44 22 82 36" stroke="#1a111f"/>
 <g class="lid"><path d="M35 20V11Q49 4 62 11V20" stroke-width="9"/><path d="M35 20V11Q49 4 62 11V20" stroke="#f0eee3" stroke-width="3"/>
 <path d="M7 34Q47 49 91 34Q88 16 52 16Q12 16 7 34Z" fill="url(#enamel)"/>
 <path d="M9 30Q51 40 90 30L91 38Q50 51 7 38Z" fill="url(#tin)"/>
 <path d="M23 24L34 22" stroke="#7fe59c" stroke-width="3"/></g>
 <path d="M41 74l8-13 8 13H52V84H46V74Z" stroke="#d9ffcb" stroke-width="2" fill="#d9ffcb" transform="rotate(180 49 73)"/>
 </svg></button>
 <button id="oven" hidden aria-label="Take a fresh potato">
  <span class="heater"><i></i><i></i><i></i></span>
  <span class="ovenWindow"><img src="${asset('./art/whole.webp')}" alt=""><img src="${asset('./art/whole.webp')}" alt=""><img src="${asset('./art/whole.webp')}" alt=""></span>
  <span class="handle"></span><b>Grab a fresh spud!</b>
 </button>
 <div id="yell" aria-live="polite"></div>
 <div id="stink" hidden><i></i><i></i><i></i></div>
 <div id="rail"></div>`)
}
