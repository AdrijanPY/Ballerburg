import {icon} from './art.js'
const paths={
 swords:'M3 3l4 1 11 11-3 3L4 7zM14 19l5-5m-2 3 4 4M14 7l3-3 4-1-1 4-3 3M4 14l6 6m-3-3-4 4m2-6 2-2m2 5 2-2',
 down:'M6 9l6 6 6-6', sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 book:'M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 gear:'M10 2h4l.7 2.5 2.3 1.4 2.5-.5 2 3.4-1.8 2v2.4l1.8 2-2 3.4-2.5-.5-2.3 1.4L14 22h-4l-.7-2.5L7 18l-2.5.5-2-3.4 1.8-2v-2.4l-1.8-2 2-3.4L7 6l2.3-1.5zM15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0',
 wind:'M2 8h8a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-3-3M5 16h8a3 3 0 1 1-3 3',
 arrow:'M2 12h19m-7-7 7 7-7 7', target:'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0M12 1v5m0 12v5M1 12h5m12 0h5M12 11v2m-1-1h2',
 close:'M6 6l12 12M6 18 18 6',back:'M21 12H3m7-7-7 7 7 7',
}
export const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
export const $=s=>document.querySelector(s)
export const all=s=>[...document.querySelectorAll(s)]
export function initUI(){
 all('[data-icon]').forEach(el=>el.src=icon(el.dataset.icon,+el.dataset.team))
 all('[data-svg]').forEach(el=>el.innerHTML=svg(el.dataset.svg))
 $('link[rel=icon]').href=icon('logo')
}
