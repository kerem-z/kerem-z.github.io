// Real content of the site, used by every design. Article text inside the blog designs is sample text.
export const NAME = "Kerem Zengin";
export const LEAD = "Hi, I'm Kerem, research assistant at Institute of Applied Mathematics, METU.";
export const TOPICS = ["type theory", "explainable AI", "category theory", "cognitive science", "philosophy of mind"];
export const POSTS = [
  ["The symbol and the apple", "Symbol grounding", "A small closed dictionary, the loops in it, and how many words must be learned from the world first.", "/symbol-grounding.gif"],
  ["Shapes under the door", "Chinese room", "Work a real rule book by hand and see how slow the room would be.", "/chinese-room.gif"],
  ["A sentence that talks about itself", "Self-reference", "A sentence that flips, and a short program that prints its own text.", "/escher-drawing-hands.jpg"],
  ["What Mary had not seen", "Knowledge argument", "Every physical note about red, then the door opens.", "/mary-room.svg"],
  ["Memorize, then generalize", "Grokking", "A small network learns addition mod 23, and understands it thousands of steps later.", "/grokking.svg"],
  ["Five features in two dimensions", "Superposition", "A toy model that stores more features than it has room for.", "/superposition.svg"],
  ["Proving a network cannot be fooled", "Verification", "Interval bounds, linear relaxations, and branch and bound on a tiny network.", "/verification.svg"],
];
export const COURSES = [
  ["MATH 119", "Calculus with Analytic Geometry", "Fall 2026", "Functions, limits, derivatives, integrals", "/newton.jpg"],
  ["IAM529", "Applied Nonlinear Dynamics", "Fall 2025", "Bifurcations, chaos, stability", "/poincare.jpg"],
  ["IAM775", "Reproducing Kernel Hilbert Spaces", "Spring 2024", "Functional analysis, kernel methods", "/Hilbert.jpg"],
];
export const WORKS = [
  ["Physics-Informed Neural Networks for Eigenvalue Problems: Laplace and Steklov Settings", "K. Zengin", "MSc thesis, Institute of Applied Mathematics, METU", "2026", "in preparation"],
  ["Formal guarantees for local explanations", "K. Zengin", "Working notes", "2026", "in preparation"],
  ["Verifying Neural Networks Against Convolutional Perturbations: a reproduction", "K. Zengin", "Course project, CENG7880, METU", "2026", "code public"],
];
export const ROOM = [
  "Imagine a person who knows no Chinese, alone in a closed room. Papers with Chinese signs come in under the door. The person has a rule book, written in English, that says which signs to send back.",
  "The rules are good. People outside read the replies and are sure that someone in the room speaks Chinese. Yet the person inside only compares shapes. No sign means anything to them.",
  "John Searle told this story in 1980. His point was about computers: a program also moves signs by rules. If the person does not understand Chinese by following the rules, then a computer does not understand it by running them.",
  "The best known reply says that we look at the wrong thing. The person does not understand, but the whole system does: the person, the book, the papers and the room together.",
  "Searle answers that the person could learn the whole book by heart and leave the room. Now the system is inside one head, and there is still no understanding of Chinese.",
];
const PRE = String.raw`const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),soft=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k;
const page=()=>scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
const through=e=>{const r=e.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))};
const onscroll2=f=>{let w=0;const g=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;f()})}};addEventListener("scroll",g,{passive:true});addEventListener("resize",g);f()};
const watch=(l,f,m)=>{const o=new IntersectionObserver(e=>e.forEach(x=>f(x.target,x.isIntersecting)),{rootMargin:m||"-45% 0px -45% 0px"});l.forEach(x=>o.observe(x))};
const canvas=(c,draw)=>{const g=c.getContext("2d");return(...a)=>{const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);draw(g,w,h,...a)}};
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a");if(!a)return;const h=a.getAttribute("href")||"";if(h[0]==="#"){e.preventDefault();const t=h.length>1&&document.getElementById(h.slice(1));if(t)t.scrollIntoView({behavior:"smooth"})}});`;
// The full document of one design. `fonts` is optional CSS with the site's own font files.
export const build = (d, fonts = "") => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d.id} ${d.name}</title><style>${fonts}
:root{--serif:var(--site-serif,"Newsreader"),"TeX Gyre Pagella",Palatino,Georgia,serif;--mono:var(--site-mono,"IBM Plex Mono"),ui-monospace,Menlo,monospace;--sans:"Helvetica Neue",Helvetica,"Liberation Sans",Arial,sans-serif;--times:"Times New Roman","Liberation Serif",Times,serif}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0}img{max-width:100%}canvas,svg{display:block}button{font:inherit;color:inherit;cursor:pointer}a:focus-visible,button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01s!important;animation-iteration-count:1!important}}
${d.css}</style></head><body>${d.html}<script>${PRE}
${d.js || ""}</script></body></html>`;
