/* Assistant « Mon premier chapitre » (phase 3).
   Facultatif, court, reprenable. Il ne stocke aucune donnée pédagogique à part : tout ce qu'il saisit est écrit directement dans
   la séquence et la séance (champs ordinaires, aucun nouveau champ). Seul l'état d'avancement (étape, séquence concernée,
   terminé ou non) est mémorisé localement sous la clé « cdm3_wiz », sans lien avec les données.
   Dépendances globales : db, S, Q, $, esc, addSeq, addSeance, show, changed, modelsOpen, smallScr, mvGo, toast, setMode, CAH, HOME. */
(function(){
'use strict';
const KEY='cdm3_wiz',N=6;
let el=null,open=false,from='',opener=null,st={step:1,qid:'',done:false};
const NIVS=['6e','5e','4e','3e','2de','1re'];

const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&typeof v==='object')st={step:Math.min(N,Math.max(1,+v.step||1)),qid:String(v.qid||''),done:!!v.done}}catch(e){}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const seq=()=>db.seqs.find(q=>q.id===st.qid)||null;
const seances=()=>db.seances.filter(s=>s.seq===st.qid).sort((a,b)=>(+a.numero||0)-(+b.numero||0));
/* séance préparée à l'étape 4 : la séance courante si elle est dans la séquence, sinon la première */
function seance(){const L=seances();return L.find(s=>s.id===db.cur)||L[0]||null}

const CSS='#wiz{position:fixed;inset:0;z-index:95;background:rgba(15,22,29,.55);display:flex;align-items:center;justify-content:center;padding:12px}#wiz[hidden]{display:none}'
+'#wiz .wz{background:#fff;color:#1f2a37;width:min(680px,100%);max-height:100%;overflow:auto;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.35);display:flex;flex-direction:column}'
+'#wiz header{background:var(--bar,#1b365d);color:#fff;padding:12px 18px;border-radius:12px 12px 0 0}#wiz header b{font-size:13px;font-weight:600;opacity:.9}#wiz h2{margin:2px 0 0;font-size:20px;color:#fff}'
+'#wiz .wp{height:6px;background:#ffffff40;border-radius:3px;margin-top:8px}#wiz .wp i{display:block;height:100%;background:#f2a900;border-radius:3px}'
+'#wiz .wb{padding:16px 18px;font-size:16px;line-height:1.5}#wiz .wb p{margin:0 0 10px}#wiz label{display:block;font-weight:600;margin:10px 0 4px}#wiz label small{font-weight:400;color:#5b6b7a;display:block}body.dark #wiz label small{color:#9db0c2}'
+'#wiz input,#wiz textarea{width:100%;font:inherit;font-size:16px;padding:8px 10px;border:1px solid #c5ced6;border-radius:8px}#wiz .row{display:flex;gap:10px;flex-wrap:wrap}#wiz .row>div{flex:1 1 140px}'
+'#wiz .wf{position:sticky;bottom:0;background:inherit;border-radius:0 0 12px 12px;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;padding:12px 18px;border-top:1px solid #e1e6eb}#wiz .wf>span{display:flex;gap:8px;flex-wrap:wrap}'
+'#wiz button{font:inherit;font-size:15px;min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #c5ced6;background:#fff;color:#1f2a37;cursor:pointer}#wiz button.pri{background:var(--acc,#0f5e73);border-color:var(--acc,#0f5e73);color:#fff;font-weight:600}#wiz button:disabled{opacity:.5;cursor:default}'
+'#wiz button.lk{border:0;background:none;color:var(--acc,#0f5e73);text-decoration:underline;padding:8px 4px}#wiz .ok{background:#e8f4ee;border-radius:8px;padding:8px 12px;margin:8px 0}'
+'#wiz :focus-visible{outline:3px solid var(--focus,#f2a900);outline-offset:2px}body.dark #wiz .wz{background:#1a2631;color:#e3eaf1}body.dark #wiz input,body.dark #wiz textarea,body.dark #wiz button{background:#0f161d;color:#e3eaf1;border-color:#2c3b4a}body.dark #wiz button.pri{background:var(--acc,#0f5e73);color:#fff}body.dark #wiz .ok{background:#16342a}'
+'@media print{#wiz{display:none!important}}';

function fld(k,label,help,val,rows,ph,extra){const v=esc(val||'');
 return '<label for="wz-'+k+'">'+esc(label)+(help?'<small>'+esc(help)+'</small>':'')+'</label>'+(rows?'<textarea id="wz-'+k+'" data-w="'+k+'" rows="'+rows+'" placeholder="'+esc(ph||'')+'">'+v+'</textarea>':'<input id="wz-'+k+'" data-w="'+k+'" value="'+v+'" placeholder="'+esc(ph||'')+'"'+(extra||'')+'>')}

const TITLES=['Créer une séquence','Définir les objectifs','Organiser les séances','Préparer une séance','Prévisualiser le document','Créer le cahier élève'];

function body(){const q=seq(),s=seance();
 switch(st.step){
 case 1:return '<p>Une <b>séquence</b> correspond à un chapitre ou à un ensemble de séances autour d’un thème.</p>'
  +fld('nom','Nom du chapitre','Par exemple : Théorème de Pythagore',q?q.nom:'',0,'Nom du chapitre')
  +'<div class="row"><div>'+fld('niveau','Niveau','',q?q.niveau:'',0,'3e',' list="wz-niv"')+'<datalist id="wz-niv">'+NIVS.map(n=>'<option value="'+n+'">').join('')+'</datalist></div><div>'+fld('classe','Classe','',q?q.classe:'',0,'3A')+'</div></div>'
  +'<p><small>Rien d’autre n’est obligatoire : vous pourrez tout modifier ensuite dans l’éditeur.</small></p>';
 case 2:return '<p>Ces champs sont <b>facultatifs</b> : renseignez ce qui vous est utile aujourd’hui.</p>'
  +fld('bo','Contenus du programme','Ce que le programme officiel demande de traiter.',q?q.bo:'',4)
  +fld('capacites','Capacités attendues','Ce que les élèves doivent savoir faire.',q?q.capacites:'',4)
  +fld('cadre','Objectifs généraux','Où se place ce chapitre dans votre progression.',q?q.cadre:'',3)
  +'<p><button type="button" class="lk" data-wa="bo">🔎 Chercher dans le programme officiel (B.O.)</button></p>';
 case 3:{const L=seances();return '<p>Une séquence contient <b>plusieurs séances</b>. Vous en avez actuellement <b>'+L.length+'</b>'+(L.length?' : '+L.map(x=>'S'+esc(x.numero)+' – '+esc(x.nom||'(sans nom)')).join(', '):'')+'.</p>'
  +'<p><button type="button" data-wa="addseance">＋ Ajouter une séance</button> <button type="button" data-wa="model">★ Utiliser un modèle</button> <button type="button" data-wa="import">📂 Importer une séance existante</button></p>'
  +'<p><small>Utiliser un modèle ou importer ferme l’assistant ; vous pourrez le reprendre depuis l’accueil.</small></p>'}
 case 4:return s?'<p>Préparons la séance <b>S'+esc(s.numero)+'</b>. Trois phases de déroulement sont déjà proposées ; vous les ajusterez dans l’éditeur.</p>'
  +fld('s-nom','Nom de la séance','Par exemple : Découverte du théorème.',s.nom,0)
  +'<div class="row"><div>'+fld('s-duree','Durée (minutes)','',s.duree,0,'55',' type="number" min="1"')+'</div></div>'
  +fld('s-objectifs','Objectifs','Ce que les élèves doivent apprendre à la fin de la séance.',s.objectifs,3)
  +fld('s-prereq','Prérequis','Ce que les élèves doivent déjà savoir pour réussir cette séance.',s.prereq,3)
  +fld('s-activite','Activité','L’énoncé ou les questions posées aux élèves (facultatif).',s.activite,4)
  +fld('s-trace','Trace écrite','Ce que les élèves doivent retenir et copier (facultatif).',s.trace,4)
  :'<p>Aucune séance à préparer pour l’instant : revenez à l’étape précédente pour en ajouter une.</p>';
 case 5:return '<p>Le <b>document final</b> est la fiche que vous imprimerez ou exporterez. Vous pouvez le consulter à tout moment dans l’éditeur.</p>'
  +'<p><button type="button" class="pri" data-wa="preview">📄 Voir le document final</button></p>'
  +'<ul><li><b>Modifier</b> : revenez au formulaire, l’aperçu se met à jour tout seul.</li><li><b>Imprimer ou PDF</b> : menu ⋯ Plus → « Imprimer / enregistrer en PDF ».</li><li><b>Word</b> : menu ⋯ Plus → « Exporter en Word ».</li></ul>';
 default:return '<p>La <b>préparation</b> est votre document d’enseignant (déroulement, analyse, corrigés). Le <b>cahier élève</b> est le document que lisent vos élèves : vous choisissez ce que vous y reprenez.</p>'
  +'<p>Dans le cahier : « + Cahier » (si besoin), puis <b>« + Chapitre depuis une séquence… »</b> pour importer les contenus de votre séquence, en choisissant les éléments à reprendre. Vous complétez ensuite librement.</p>'
  +'<p><button type="button" class="pri" data-wa="cahier">📚 Ouvrir le cahier élève</button></p>'}}

function render(){const first=st.step===1,last=st.step===N,noSeq1=st.step===1&&!seq();
 el.innerHTML='<div class="wz" role="dialog" aria-modal="true" aria-labelledby="wz-t"><header><b>Assistant · étape '+st.step+' sur '+N+'</b><h2 id="wz-t">'+esc(TITLES[st.step-1])+'</h2><div class="wp" role="progressbar" aria-valuemin="1" aria-valuemax="'+N+'" aria-valuenow="'+st.step+'" aria-label="Avancement de l’assistant"><i style="width:'+Math.round(100*st.step/N)+'%"></i></div></header>'
  +'<div class="wb" id="wz-b">'+body()+'</div>'
  +'<div class="wf"><span><button type="button" data-wa="back"'+(first?' disabled':'')+'>← Retour</button></span><span><button type="button" data-wa="close">Fermer</button><button type="button" data-wa="skip"'+(last?' hidden':'')+'>Passer cette étape</button><button type="button" class="pri" data-wa="next"'+(noSeq1?' disabled':'')+'>'+(last?'Terminer':'Continuer')+'</button></span></div></div>';
 const f=el.querySelector('input,textarea,.pri');if(f)f.focus()}

/* ---- écriture directe dans les champs ordinaires, comme le fait le formulaire de l'éditeur ---- */
let draft={};
function touch(){const s=seance();if(s)db.cur=s.id;changed()}
function onInput(e){const t=e.target,k=t.dataset.w;if(!k)return;
 if(k.startsWith('s-')){const s=seance();if(!s)return;const f=k.slice(2);s[f]=f==='duree'?(+t.value||0):t.value;touch();return}
 if(st.step===1){let q=seq();
  if(!q){draft[k]=t.value;if(!(draft.nom||'').trim())return;addSeq();q=db.seqs[db.seqs.length-1];st.qid=q.id;Object.assign(q,draft);draft={};save();show();const nx=el.querySelector('[data-wa=next]');if(nx)nx.disabled=false;touch();return}
  q[k]=t.value;touch();return}
 const q=seq();if(!q)return;q[k]=t.value;touch()}

function go(n){st.step=Math.min(N,Math.max(1,n));save();if(st.step===4){const s=seance();if(s){db.cur=s.id;show()}}render()}
function release(){document.querySelectorAll('[data-wizi]').forEach(x=>{x.inert=false;delete x.dataset.wizi})}
function close(back){if(!open)return;open=false;el.hidden=true;release();document.body.classList.remove('wiz-open');
 if(back&&from==='home'&&window.HOME)HOME.show();else try{opener&&opener.focus&&opener.focus()}catch(e){}}
/* sortie vers l'éditeur ou un autre outil : l'état est conservé, l'assistant se reprend depuis l'accueil */
function leave(fn){save();close(false);fn()}

function act(a){switch(a){
 case 'back':go(st.step-1);break;
 case 'skip':go(st.step+1);break;
 case 'next':if(st.step===N){st.done=true;save();close(true);try{toast('Assistant terminé : vous retrouvez tout dans l’éditeur et le cahier.')}catch(e){}}else go(st.step+1);break;
 case 'close':save();close(true);break;
 case 'bo':leave(()=>{try{setMode('avance')}catch(e){}if(seance())db.cur=seance().id;show();const b=$('bop');if(b)try{b.scrollIntoView({block:'center'})}catch(e){}if(smallScr())mvGo('form')});break;
 case 'addseance':if(seq()){addSeance(st.qid);show();render()}break;
 case 'model':leave(()=>{if(seance())db.cur=seance().id;show();modelsOpen()});break;
 case 'import':leave(()=>{if(seance())db.cur=seance().id;show();$('impf').click()});break;
 case 'preview':leave(()=>{if(seance())db.cur=seance().id;bv='';show();if(smallScr())mvGo('prev')});break;
 case 'cahier':leave(()=>CAH.open());break}}

function mk(){if(el)return;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
 el=document.createElement('div');el.id='wiz';el.hidden=true;document.body.append(el);
 el.addEventListener('click',e=>{const b=e.target.closest('[data-wa]');if(b&&!b.disabled)act(b.dataset.wa);else if(e.target===el)act('close')});
 el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();act('close');return}
  if(e.key==='Tab'){const F=[...el.querySelectorAll('button:not(:disabled):not([hidden]),input,textarea')].filter(x=>x.offsetParent!==null);if(!F.length)return;const a=F[0],z=F[F.length-1];
   if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}},true)}

function start(opt){opt=opt||{};mk();load();
 if(opt.restart||st.done||(st.qid&&!seq()&&st.step>1)){st={step:1,qid:'',done:false}}
 if(st.step>1&&!seq())st.step=1;
 from=opt.from||(window.HOME&&HOME.isOpen&&HOME.isOpen()?'home':'');if(window.HOME&&HOME.isOpen&&HOME.isOpen())HOME.hide();
 draft={};opener=document.activeElement;open=true;document.body.classList.add('wiz-open');
 document.querySelectorAll('body>*:not(#wiz):not(.mdl):not(script):not(style):not(#toast):not(#boot)').forEach(x=>{if(!x.inert){x.inert=true;x.dataset.wizi='1'}});
 save();el.hidden=false;render()}

load();
window.WIZ={start,isOpen:()=>open,
 /* en cours = commencé, non terminé : l'accueil propose de le reprendre */
 inProgress(){load();return!st.done&&!!st.qid&&!!seq()},step(){load();return st.step}};
})();
