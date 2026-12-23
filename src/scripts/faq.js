(() => {
// Ask the lab: predefined questions with streamed answers
const locale = document.documentElement.lang;
const { prompt, entries: QA } = ({
  "en": {
    "prompt": "Pick a question",
    "entries": [
      [
        "What does Woza Labs do?",
        "We are an applied science and engineering lab for the physical economy. We develop proprietary deep tech, AI and Earth observation for energy, agriculture, forestry, government, climate, mining, natural capital and water, and we deploy it directly into operations.",
        "#woza"
      ],
      [
        "Who do you work with?",
        "Iberdrola, UFD and Moeve in energy, Hazi in forestry, Azpilur in land and urban planning, and Agrology and SIMA in agriculture. That means power grids that anticipate their own failures, risk forecasts from hours to decades ahead, and more than 100 million hectares of farmland modelled or monitored. Some of our most advanced work remains under NDA.",
        "#deployed"
      ],
      [
        "What are you researching right now?",
        "Hectareo-Agri 3.8B, our agricultural language model, is operational and ForestLayer is deployed. Our spatial digital twins for vegetation risk are published, multisensor trials are in validation, and AgriLayer and new geospatial AI models are in development. Climate resilience modelling for infrastructure comes next.",
        "#research"
      ],
      [
        "Which companies have you built?",
        "Three so far: Predicterra for physical climate risk intelligence, Hectareo for Earth observation and agricultural intelligence, and AboveForest for forest intelligence. Each one started as a build in our lab.",
        "#companies"
      ],
      [
        "Who is behind Woza Labs?",
        "A leadership team that has worked together for 15 years: Sebastián Priolo (CEO), Fernando Tadakuma (CDO), Pablo Grotto (CTO) and Federico Hasicic (CRO), with applied scientists and engineers who take technology from the lab to production.",
        "#team"
      ],
      [
        "Where are you based?",
        "Our headquarters are at BAT in Bilbao, and our engineering centre is at the San Sebastián Technology Park, both in the Basque Country.",
        "#contact"
      ],
      [
        "How can we work together?",
        "Two ways. Industry can deploy technology developed in our lab inside their organisation. Partners and investors can build new companies with us around proprietary science, technology and engineering. Write to hello@wozalabs.com.",
        "#contact"
      ]
    ]
  },
  "es": {
    "prompt": "Elige una pregunta",
    "entries": [
      [
        "¿Qué hace Woza Labs?",
        "Somos un laboratorio de ciencia aplicada e ingeniería para la economía real. Desarrollamos tecnología propia, IA y observación de la Tierra para energía, agricultura, sector forestal, gobierno, clima, minería, capital natural y agua, y las integramos directamente en las operaciones.",
        "#woza"
      ],
      [
        "¿Con quién trabajáis?",
        "Con Iberdrola, UFD y Moeve en energía, Hazi en el sector forestal, Azpilur en territorio y urbanismo, y Agrology y SIMA en agricultura. Trabajamos en redes eléctricas que anticipan sus fallos, previsiones de riesgo de horas a décadas y la modelización o monitorización de más de 100 millones de hectáreas agrícolas. Algunos de nuestros proyectos más avanzados están sujetos a acuerdos de confidencialidad.",
        "#deployed"
      ],
      [
        "¿En qué estáis investigando ahora?",
        "Hectareo-Agri 3.8B, nuestro modelo de lenguaje agrícola, está operativo y ForestLayer ya está desplegado. Hemos publicado nuestros gemelos digitales espaciales para estimar el riesgo de la vegetación. Los ensayos multisensor están en validación y AgriLayer y los nuevos modelos de IA geoespacial siguen en desarrollo. Lo siguiente es la modelización de la resiliencia climática de las infraestructuras.",
        "#research"
      ],
      [
        "¿Qué compañías habéis creado?",
        "Tres hasta ahora: Predicterra, dedicada a la inteligencia sobre el riesgo climático físico; Hectareo, a la observación de la Tierra y la inteligencia agrícola; y AboveForest, a la inteligencia forestal. Las tres nacieron de desarrollos de nuestro laboratorio.",
        "#companies"
      ],
      [
        "¿Quién está detrás de Woza Labs?",
        "Un equipo directivo que lleva 15 años trabajando en conjunto: Sebastián Priolo (CEO), Fernando Tadakuma (CDO), Pablo Grotto (CTO) y Federico Hasicic (CRO), junto con científicos e ingenieros que llevan la tecnología del laboratorio a producción.",
        "#team"
      ],
      [
        "¿Dónde estáis?",
        "Nuestra sede está en BAT, en Bilbao, y nuestro centro de ingeniería está en el Parque Tecnológico de San Sebastián, ambos en el País Vasco.",
        "#contact"
      ],
      [
        "¿Cómo podemos trabajar juntos?",
        "Hay dos vías. Las empresas pueden incorporar a sus operaciones tecnología desarrollada en nuestro laboratorio. Los socios e inversores pueden crear nuevas compañías con nosotros a partir de ciencia, tecnología e ingeniería propias. Escríbenos a hello@wozalabs.com.",
        "#contact"
      ]
    ]
  }
})[locale];
// Where each answer comes from: it stays lit on arrival while the rest of the page dims. Same order as the questions.
const SOURCES=[
 '#woza .hero-title',
 '#deployed .trusted-list, #deployed .case-note',
 '#research tbody',
 '#companies .venture-link',
 '#team .team-profile:nth-child(-n+4)',
 '.footer-contact',
 '#contact .wc-block, .footer-contact a[href^="mailto"]'
];
const OFFICES=5; // the addresses are in the contact panel (form.js), not in a section
const DIM=.16,HOLD=6000;
let current=0,dimmed=[],fading=[],lt=0,from=0;
const relight=()=>{clearTimeout(lt);if(!dimmed.length)return;fading=dimmed;fading.forEach(a=>{a.onfinish=()=>a.cancel();a.reverse()});dimmed=[]};
const spotlight=i=>{relight();fading.forEach(a=>a.cancel()); // start from the real opacities, even mid-fade
 const lit=[...document.querySelectorAll(SOURCES[i])],rest=[];
 // Bars that float over the page keep their background, so only their contents dim.
 const walk=el=>{for(const c of el.children){
  if(lit.includes(c)||/^(SCRIPT|STYLE|DIALOG)$/.test(c.tagName))continue;
  if(lit.some(l=>c.contains(l))||c.matches('.ask-dock,.ask,.ask-b')||/sticky|fixed/.test(getComputedStyle(c).position))walk(c);
  else rest.push(c)}};
 walk(document.body);
 dimmed=rest.map(el=>{const o=+getComputedStyle(el).opacity;return el.animate([{opacity:o},{opacity:o*DIM}],{duration:RMq?1:500,easing:'cubic-bezier(.65,0,.35,1)',fill:'both'})});
 lt=setTimeout(relight,HOLD);from=null;requestAnimationFrame(()=>requestAnimationFrame(()=>{from=scrollY}))};
// The slightest scroll, a touch anywhere or a key brings the page back.
addEventListener('scroll',()=>{if(dimmed.length&&from!==null&&Math.abs(scrollY-from)>2)relight()},{passive:true});
for(const type of ['wheel','touchmove','pointerdown'])addEventListener(type,relight,{passive:true});
document.addEventListener('click',e=>{if(!go.contains(e.target))relight()});
addEventListener('keydown',relight);
const $=id=>document.getElementById(id);
const goText=$('askGo').querySelector('.arrow-text'),goLabel=goText.textContent,places=locale==='es'?'Ver las direcciones':'See the addresses';
const ask=$('ask'),panel=$('askPanel'),btn=$('askBtn'),qbox=$('askQ'),list=$('askList'),ans=$('askAns'),qq=$('askQQ'),aa=$('askAA'),act=$('askAct'),go=$('askGo'),rot=$('askRot');
const RMq=matchMedia('(prefers-reduced-motion: reduce)').matches;let tm=0;
const stop=()=>{clearTimeout(tm);clearInterval(tm)};
// Rotating question typed inside the closed bar
let ri=0,rc=0,rdel=false,rt=0;
const rotate=()=>{clearTimeout(rt);if(!panel.hidden)return;const q=QA[ri][0];
 if(!rdel){rc++;rot.textContent=q.slice(0,rc);if(rc>=q.length){rdel=true;rt=setTimeout(rotate,1900);return}rt=setTimeout(rotate,38)}
 else{rc--;rot.textContent=q.slice(0,rc);if(rc<=0){rdel=false;ri=(ri+1)%QA.length;rt=setTimeout(rotate,350);return}rt=setTimeout(rotate,16)}};
if(RMq)rot.textContent=QA[0][0];else rotate();
const open=(v,instant=false)=>{ask.toggleAttribute('data-instant',instant);ask.classList.toggle('open',v);panel.hidden=!v;btn.setAttribute('aria-expanded',v);if(v){clearTimeout(rt);rot.textContent=prompt;showList();qbox.querySelector('button').focus()}else{stop();rc=0;rdel=false;rot.textContent='';if(RMq)rot.textContent=QA[0][0];else rt=setTimeout(rotate,300)}};
const showList=()=>{stop();ans.hidden=true;list.hidden=false};
const answer=i=>{const [q,a,h]=QA[i];if(panel.hidden)open(true);list.hidden=true;ans.hidden=false;qq.textContent=q;go.setAttribute('href',h);goText.textContent=i===OFFICES?places:goLabel;current=i;stop();act.inert=true;act.classList.remove('in');qq.focus();
 if(RMq){aa.textContent=a;act.inert=false;act.classList.add('in');return}
 aa.innerHTML='<span class="ask-dots"><i></i><i></i><i></i></span>';
 tm=setTimeout(()=>{const txt=document.createTextNode(''),car=document.createElement('i');car.className='ask-car';aa.textContent='';aa.append(txt,car);
  const w=a.split(' ');let n=0;tm=setInterval(()=>{n++;txt.data=w.slice(0,n).join(' ')+' ';if(n>=w.length){stop();act.inert=false;act.classList.add('in');tm=setTimeout(()=>car.remove(),1600)}},26)},520)};
QA.forEach(([q],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<span class="n">0${i+1}</span><span class="t"></span><svg class="draw-arrow draw-arrow--inline" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path pathLength="1" d="M0 6H12"/><path pathLength="1" d="M12 6 7.5 1.5"/><path pathLength="1" d="M12 6 7.5 10.5"/></svg>`;b.querySelector('.t').textContent=q;b.addEventListener('click',()=>answer(i));qbox.append(b)});
btn.addEventListener('click',e=>open(panel.hidden,e.detail===0)); // detail is 0 when pressed with the keyboard
$('askBack').addEventListener('click',()=>{showList();qbox.querySelector('button').focus()});
$('askContact').addEventListener('click',()=>open(false)); // the form opens over the page (form.js)
go.addEventListener('click',e=>{if(current===OFFICES&&window.wozaOffices){e.preventDefault();open(false);window.wozaOffices(go);return}
 const light=()=>spotlight(current);open(false);if(window.wozaGlide&&window.wozaGlide(go.hash,light))e.preventDefault();else light()});
addEventListener('keydown',e=>{const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape'&&!panel.hidden){open(false,true);btn.focus()}
 else if(e.key==='/'&&panel.hidden){e.preventDefault();open(true,true)}
 else if(!panel.hidden&&/^[1-7]$/.test(e.key)){e.preventDefault();answer(+e.key-1)}});
document.addEventListener('click',e=>{if(!panel.hidden&&!ask.contains(e.target))open(false)});
})();
