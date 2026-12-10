/* Page d'accueil de CreateDocMaths (lot 1).
   Simple lanceur : aucune donnée propre, aucun stockage parallèle. Tout est lu dans `db` (séquences, séances, séance courante)
   et chaque bouton appelle une fonction qui existe déjà dans index.html ou cahier.js.
   Dépendances globales : db, S, Q, $, esc, addSeq, show, preview, bankOpen, modelsOpen, calOpen, storPanel, fsPick, exportBackup,
   cmdk, modal, smallScr, mvGo, OQ, CAH. Affichée à l'ouverture ; retour par le bouton « 🏠 Accueil » de la barre de menus. */
(function(){
'use strict';
const $h=id=>document.getElementById(id);
let el=null,open=false,mo=null,opener=null;

/* ---- lecture des données existantes ---- */
const untouched=()=>db.seqs.length===0||db.seqs.length===1&&db.seances.length<=1&&(db.seqs[0].nom||'')==='Nouvelle séquence'&&!(db.seqs[0].bo||'').trim()&&db.seances.every(s=>!(s.objectifs||'').trim()&&(s.nom||'')==='Nouvelle séance');
function seqInfo(q){const ss=db.seances.filter(x=>x.seq===q.id).sort((a,b)=>a.numero-b.numero),done=ss.filter(s=>s.statut==='prete'||s.statut==='faite').length;
 return{q,ss,done,cur:ss.some(s=>s.id===db.cur)}}
/* « récents » : classés par date de dernière modification (champ facultatif `maj`, absent des anciennes données).
   Les séquences sans `maj` passent après, la séquence de la séance courante d'abord, puis les plus récemment créées : une séquence seulement créée n'est jamais présentée comme « modifiée ». */
const majOf=x=>Math.max(+x.q.maj||0,...x.ss.map(s=>+s.maj||0));
function recents(){const L=db.seqs.map(seqInfo);L.forEach(x=>x.maj=majOf(x));L.reverse();L.sort((a,b)=>(b.maj-a.maj)||((b.cur?1:0)-(a.cur?1:0)));return L.slice(0,4)}
const dFr=ms=>{try{return new Date(ms).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}catch(e){return''}};

/* ---- actions : chaque entrée réutilise une fonction existante ---- */
function toEditor(){hide()}
function resume(qid){const ss=db.seances.filter(x=>x.seq===qid).sort((a,b)=>a.numero-b.numero),rec=ss.filter(x=>+x.maj).sort((a,b)=>b.maj-a.maj)[0],c=rec||ss.find(x=>x.id===db.cur)||ss.find(x=>x.statut!=='faite')||ss[ss.length-1];
 hide();if(c){db.cur=c.id;try{OQ.set(qid,true)}catch(e){}show();if(smallScr())mvGo('form')}}
function view(v){hide();bv=v;preview();if(smallScr())mvGo('prev')}
const ACT={
 prep:()=>toEditor(),
 newq:()=>{hide();addSeq();show();if(smallScr())mvGo('form')},
 news:()=>{hide();const s=S();if(s||db.seqs.length)addSeance(s?s.seq:db.seqs[0].id);else addSeq();show();if(smallScr())mvGo('form')},
 imp:()=>{hide();$('impf').click()},
 aiimp:()=>{hide();$('aif').click()},
 last:()=>{const L=recents(),s=S();if(!db.seqs.length)return;resume(L.length&&L[0].maj?L[0].q.id:(s?s.seq:db.seqs[0].id))},
 cahier:()=>{hide();CAH.open()},
 search:()=>{hide();cmdk()},
 res:()=>{if(window.RES){window.ACT_RES={hide,obst:ACT.obst};RES.open()}else ACT.bank()},
 bank:()=>{hide();bankOpen()},
 models:()=>{hide();modelsOpen()},
 wiz:()=>{hide();WIZ.start({from:'home'})},
 wizrestart:()=>{hide();WIZ.start({from:'home',restart:true})},
 mode:()=>{setMode(modeGet()==='simple'?'avance':'simple')},
 obst:()=>{hide();if(modeGet()==='simple')setMode('avance');const d=$('dfd');if(d){d.open=true;try{d.scrollIntoView({block:'center'})}catch(e){}}if(smallScr())mvGo('form')},
 annee:()=>view('annee'),texte:()=>view('texte'),comp:()=>view('comp'),cov:()=>view('cov'),
 cal:()=>{hide();calOpen()},
 exp:()=>{exportBackup()},
 stor:()=>{hide();storPanel()},
 fs:()=>{fsPick()},
 dark:()=>{const b=document.querySelector('#mbar [data-a="dark"]');if(b)b.click()},
 help:()=>{const b=document.querySelector('#mbar [data-a="help"]');if(b)b.click()}
};
/* espaces à plusieurs outils : une courte liste, jamais de sous-menu imbriqué */
const HUB={
 res:['Mes ressources',[['bank','📚','Banque d’exercices','Énoncés et corrigés à réutiliser'],['obst','💡','Banque d’obstacles','Difficultés classiques, à ajouter à une séance'],['models','★','Modèles de séances et de séquences','Partir d’une trame plutôt que d’une page vide']]],
 suivi:['Mon suivi pédagogique',[['annee','📅','Progression annuelle','Toutes les séquences de l’année'],['cal','🗓','Calendrier','Vue mois, semaine ou liste'],['texte','📓','Cahier de textes','Ce qui a été fait, séance par séance'],['comp','🎯','Suivi des compétences','Prévues, travaillées, évaluées'],['cov','📊','Couverture du B.O.','Contenus du programme traités ou non']]],
 docs:['Mes documents et sauvegardes',[['imp','📂','Importer une sauvegarde ou un fichier','.zip ou .json'],['aiimp','🤖','Importer une séquence produite par une IA','.json (NotebookLM, Gemini)'],['exp','💾','Exporter une sauvegarde (.zip)','Tout est copié dans un seul fichier'],['stor','🛟','Stockage et sauvegardes','État des données, copies de sécurité'],['fs','📁','Dossier de sauvegarde automatique','Chrome ou Edge uniquement']]],
 params:['Paramètres',[['mode','🎚','Mode d’utilisation : Simple ou Avancé','',true],['dark','🌙','Mode sombre','Activer ou désactiver'],['stor','🛟','Stockage et sauvegardes','État des données'],['help','?','Raccourcis clavier et aide','']]]
};
function hub(k){if(k==='res'&&window.RES){window.ACT_RES={hide,obst:ACT.obst};RES.open();return}
 const [t,items]=HUB[k];
 const html='<div class="hub-l">'+items.map(i=>i[0]==='mode'?['mode','🎚','Mode d’utilisation : '+(modeGet()==='simple'?'Simple':'Avancé'),modeGet()==='simple'?'Cliquez pour passer en mode Avancé (toutes les sections)':'Cliquez pour passer en mode Simple (l’essentiel)']:i).map(i=>'<button type="button" class="hub-i" data-k="'+i[0]+'"><span aria-hidden="true">'+i[1]+'</span><span><b>'+esc(i[2])+'</b>'+(i[3]?'<small>'+esc(i[3])+'</small>':'')+'</span></button>').join('')+'</div>';
 modal(t,html,[['ok','Fermer']],{init:(m,close)=>m.querySelectorAll('.hub-i').forEach(b=>b.onclick=()=>close(b.dataset.k))}).then(k=>{if(k&&k!=='ok'&&ACT[k])ACT[k]()})}

/* ---- rendu ---- */
function card(cls,act,ico,title,desc,hubk){return '<button type="button" class="'+cls+'" '+(hubk?'data-hub="'+hubk+'"':'data-h="'+act+'"')+'><span class="hi" aria-hidden="true">'+ico+'</span><span class="ht">'+esc(title)+'</span><span class="hd">'+esc(desc)+'</span></button>'}
function render(){
 const R=recents(),fresh=untouched();
 const rec=fresh?'<p class="h-empty">Vous n’avez pas encore de séquence. Créez la première : une séquence regroupe les séances d’un chapitre.</p>'
  :'<div class="h-rec">'+R.map(x=>{const q=x.q,n=x.ss.length,pc=n?Math.round(100*x.done/n):0,cs=db.seances.find(s=>s.id===db.cur);
   return '<button type="button" class="h-r" data-r="'+esc(q.id)+'"><b>'+esc(q.nom||'(sans nom)')+'</b><span>'+esc([q.niveau,q.classe].filter(Boolean).join(' · ')||'Niveau non précisé')+'</span><span>'+n+' séance'+(n>1?'s':'')+' · '+x.done+' prête'+(x.done>1?'s':'')+' ou faite'+(x.done>1?'s':'')+'</span>'+(x.maj?'<span>Modifiée le '+esc(dFr(x.maj))+'</span>':'')+'<span class="bar" role="img" aria-label="Avancement : '+pc+' %"><i style="width:'+pc+'%"></i></span>'+(x.cur&&cs?'<small>Dernière séance ouverte : S'+esc(cs.numero)+(cs.nom?' – '+esc(cs.nom):'')+'</small>':'')+'</button>'}).join('')+'</div>';
 el.innerHTML='<header class="h-bar"><div class="h-in"><div><h1>CreateDocMaths</h1><p class="h-sub">Préparez vos cours, construisez vos séquences et créez les documents de vos élèves.</p></div>'
  +'<div class="h-tools"><button type="button" class="h-b" data-h="search" aria-label="Rechercher dans tout le contenu (Ctrl+K)">🔎 Rechercher <kbd>Ctrl K</kbd></button><button type="button" class="h-b" data-hub="params">⚙ Paramètres</button><button type="button" class="h-b" data-h="help">? Aide</button></div></div></header>'
  +'<div class="h-w"><div class="h-state" id="h-st" role="status"></div>'
  +(fresh?'<section class="h-welcome" aria-labelledby="h-bv"><h2 id="h-bv">Bienvenue</h2><p>Une <b>séquence</b> regroupe les séances d’un chapitre (par exemple « Théorème de Pythagore », en quatre séances). Commencez par en créer une : vous préparerez ensuite chaque séance, puis le cahier de vos élèves.</p><p>Vos données restent <b>dans ce navigateur, sur cet appareil</b> : rien n’est envoyé sur internet. Exportez de temps en temps une sauvegarde (espace « Mes documents et sauvegardes »).</p></section>':'')
  +'<h2>Par où commencer ?</h2><div class="h-grid h-q">'
  +card('h-c pri','newq','＋','Créer une séquence','Un chapitre, avec ses séances')
  +(fresh?card('h-c','imp','📂','Importer un fichier existant','Une sauvegarde .zip ou .json'):card('h-c','last','▶','Reprendre mon travail','Retrouver la dernière séance modifiée'))
  +card('h-c','cahier','📚','Créer un cahier élève','Le cahier que lisent vos élèves')
  +card('h-c','aiimp','🤖','Importer une séquence IA','Fichier .json produit par NotebookLM ou Gemini')+'</div>'
  +'<p class="h-wz"><button type="button" class="btn" data-h="wiz">🧭 '+(window.WIZ&&WIZ.inProgress()?'Reprendre l’assistant (étape '+WIZ.step()+' sur 6)':'Assistant : préparer mon premier chapitre pas à pas')+'</button>'+(window.WIZ&&WIZ.inProgress()?' <button type="button" class="btn" data-h="wizrestart">Recommencer</button>':'')+'</p>'
  +(fresh?'':'<h2>Mes séquences récentes</h2>'+rec)+'<div id="h-cah"></div>'
  +'<h2>Mes cinq espaces</h2><div class="h-grid h-s">'
  +card('h-c sp','prep','1','Préparer mes cours','Créez vos séquences, préparez vos séances et construisez vos documents pédagogiques.')
  +card('h-c sp','cahier','2','Créer mes cahiers élèves','Transformez vos préparations en documents destinés à vos élèves.')
  +card('h-c sp','','3','Mes ressources','Retrouvez vos exercices, modèles et activités pour gagner du temps.','res')
  +card('h-c sp','','4','Mon suivi pédagogique','Suivez votre progression, vos compétences et votre calendrier.','suivi')
  +card('h-c sp','','5','Mes documents et sauvegardes','Importez, exportez et protégez vos documents.','docs')+'</div>'
  +'<p class="h-foot">Toutes vos données restent dans ce navigateur. Pour revenir ici : bouton « 🏠 Accueil » de la barre du haut.</p></div>';
 mirror();cahiers()}
function cahiers(){if(!window.CAH||!CAH.peek)return;CAH.peek().then(L=>{const h=$h('h-cah');if(!h||!open||!L.length)return;
 h.innerHTML='<h2>Mes cahiers récents</h2><div class="h-rec">'+L.map(c=>'<button type="button" class="h-r" data-cah="'+esc(c.id)+'"><b>'+esc(c.nom)+'</b><span>'+c.n+' chapitre'+(c.n>1?'s':'')+'</span>'+(c.maj?'<span>Modifié le '+esc(dFr(Date.parse(c.maj)))+'</span>':'')+'</button>').join('')+'</div>'})}
function mirror(){if(!open)return;const a=$h('st'),b=$h('stbn'),t=$h('h-st');if(t)t.innerHTML=(a?a.innerHTML:'')+(b&&b.innerHTML?'<div>'+b.innerHTML+'</div>':'')}

/* ---- ouverture / fermeture (même principe que le cahier : le reste de l'application est rendu inerte) ---- */
function mk(){if(el)return;el=document.createElement('main');el.id='home';el.setAttribute('aria-label','Accueil CreateDocMaths');el.hidden=true;document.body.append(el);
 el.addEventListener('click',e=>{const h=e.target.closest('[data-h]'),k=e.target.closest('[data-hub]'),r=e.target.closest('[data-r]'),cb=e.target.closest('[data-cah]');
  if(h&&ACT[h.dataset.h])ACT[h.dataset.h]();else if(k)hub(k.dataset.hub);else if(r)resume(r.dataset.r);else if(cb){const id=cb.dataset.cah;hide();CAH.open().then(()=>CAH.sel(id))}})}
function showHome(){mk();if(open){render();return}opener=document.activeElement;open=true;render();el.hidden=false;document.body.classList.add('home-open');
 document.querySelectorAll('body>*:not(#home):not(.mdl):not(script):not(style):not(#toast):not(#boot)').forEach(x=>{if(!x.inert){x.inert=true;x.dataset.homei='1'}});
 const st=$h('st'),sb=$h('stbn');if(!mo&&window.MutationObserver){mo=new MutationObserver(mirror);[st,sb].forEach(n=>n&&mo.observe(n,{childList:true,subtree:true,characterData:true}))}
 const f=el.querySelector('.h-c');if(f)f.focus()}
function hide(){if(!open)return;open=false;el.hidden=true;document.body.classList.remove('home-open');document.querySelectorAll('[data-homei]').forEach(x=>{x.inert=false;delete x.dataset.homei});if(mo){mo.disconnect();mo=null}}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a="home"]');if(b){e.preventDefault();showHome()}});
/* Ctrl+K depuis l'accueil : on passe à l'éditeur, la recherche existante s'ouvre ensuite normalement */
addEventListener('keydown',e=>{if(open&&(e.ctrlKey||e.metaKey)&&(e.key||'').toLowerCase()==='k')hide()},true);

window.HOME={show:showHome,hide,isOpen:()=>open,
 /* appelé à la fin du démarrage ; sessionStorage « cdm_home=0 » (ou #editeur) permet d'ouvrir directement l'éditeur */
 boot(){let skip=false;try{skip=sessionStorage.getItem('cdm_home')==='0'||location.hash==='#editeur'}catch(e){}if(!skip)showHome()}};
if(typeof db!=='undefined'&&$h('boot')&&$h('boot').hidden)HOME.boot();
})();
