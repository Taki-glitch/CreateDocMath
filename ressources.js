/* Hub « Mes ressources » (phase 6).
   Ne stocke rien et ne modifie aucune donnée : il regroupe, par catégorie, les outils existants (banque d'exercices,
   banque d'obstacles, modèles, cahiers) et propose une recherche commune. Chaque ressource s'ouvre dans l'outil habituel.
   Dépendances globales : db, $, esc, norm, modal, bankOpen, modelsOpen, DIFF_DATA (facultatif), BK_CAT, BK_T, CAH, HOME, ACT via accueil.js. */
(function(){
'use strict';
const bk=()=>Array.isArray(db.bank)?db.bank:[],md=()=>(Array.isArray(db.models)?db.models:[]).concat(Array.isArray(db.seqModels)?db.seqModels:[]),
 df=()=>typeof DIFF_DATA!=='undefined'&&Array.isArray(DIFF_DATA)?DIFF_DATA:[],
 inCat=(x,c)=>(typeof BK_CAT!=='undefined'?BK_CAT[c]:[]).includes(x.type||'exercice');
const CATS=[
 ['ex','📝','Exercices','Énoncés et corrigés à réutiliser : exercices, questions flash, calcul mental, problèmes, remédiation.','Ouvrez la banque, cherchez, puis « Insérer » : une copie indépendante est ajoutée à la séance en cours.',()=>bk().filter(x=>inCat(x,'ex')).length],
 ['act','🧩','Activités','Activités de découverte, consignes, exemples corrigés et traces écrites toutes prêtes.','Même principe : « Insérer » copie l’activité dans l’activité ou la trace écrite de la séance.',()=>bk().filter(x=>inCat(x,'act')).length],
 ['obst','💡','Obstacles','Difficultés classiques des élèves (par thème et niveau), avec aides possibles.','Ouvrez une séance, puis cliquez sur « + » : l’obstacle est ajouté à « Difficultés potentielles ».',()=>df().length],
 ['models','★','Modèles','Trames de séances et de séquences, les vôtres ou celles de l’application.','Choisissez un modèle : une nouvelle séance (ou séquence) est créée à partir de cette trame.',()=>md().length+(typeof MODELS!=='undefined'&&MODELS?Object.keys(MODELS).length:0)],
 ['cahier','📓','Documents personnels','Vos cahiers modèles pour les élèves et vos fichiers importés.','Ouvrez un cahier pour le modifier ; les imports se trouvent dans « Mes documents et sauvegardes ».',()=>null]
];
function find(q){const w=norm(q).split(/\s+/).filter(Boolean);if(!w.length)return[];const ok=t=>{t=norm(t);return w.every(k=>t.includes(k))},R=[];
 bk().forEach(x=>{if(ok([x.titre,x.enonce,x.notions,x.mots,x.domaine].join(' ')))R.push([inCat(x,'act')?'act':'ex',x.titre||'(sans titre)',(typeof BK_T!=='undefined'&&BK_T[x.type])||'Exercice','bk:'+x.id])});
 df().forEach((x,i)=>{if(ok(x[0]+' '+x[1]+' '+x[2]))R.push(['obst',x[1],x[0],'ob:'+x[1]])});
 (md().concat(typeof MODELS!=='undefined'&&MODELS?Object.values(MODELS):[])).forEach(x=>{if(x&&ok(x.label||''))R.push(['models',x.label,'Modèle','mo:'])});
 return R}
function body(q){const R=q?find(q):null;
 if(R){if(!R.length)return'<p class="res-n">Aucune ressource ne correspond à « '+esc(q)+' ». Essayez un seul mot (« fraction », « Thalès »…).</p>';
  const by={};R.forEach(r=>(by[r[0]]=by[r[0]]||[]).push(r));
  return CATS.filter(c=>by[c[0]]).map(c=>'<h4 class="res-h">'+c[1]+' '+esc(c[2])+' <small>('+by[c[0]].length+')</small></h4><div class="res-l">'+by[c[0]].slice(0,8).map(r=>'<button type="button" class="hub-i" data-k="'+esc(r[3])+'"><span aria-hidden="true">'+c[1]+'</span><span><b>'+esc(r[1])+'</b><small>'+esc(r[2])+'</small></span></button>').join('')+(by[c[0]].length>8?'<p class="res-n">… et '+(by[c[0]].length-8)+' autre(s) : ouvrez la catégorie pour tout voir.</p>':'')+'</div>').join('')}
 return'<div class="res-g">'+CATS.map(c=>{const n=c[5]();return'<button type="button" class="res-c" data-k="'+c[0]+'"><span class="res-t"><span aria-hidden="true">'+c[1]+'</span> <b>'+esc(c[2])+'</b>'+(n==null?'':' <small>'+n+'</small>')+'</span><span class="res-d">'+esc(c[3])+'</span><span class="res-u"><b>Comment l’utiliser :</b> '+esc(c[4])+'</span></button>'}).join('')+'</div>'}
function open(){return modal('📚 Mes ressources','<div class="res"><input type="search" id="resq" placeholder="🔎 Rechercher une ressource : fraction, Thalès, calcul mental…" aria-label="Rechercher dans toutes les ressources"><div id="resb">'+body('')+'</div></div>',[['ok','Fermer']],{esc:'ok',init:(m,close)=>{const b=m.querySelector('#resb'),i=m.querySelector('#resq');
  const go=e=>{const t=e.target.closest('[data-k]');if(t)close(t.dataset.k)};b.addEventListener('click',go);
  i.addEventListener('input',()=>{b.innerHTML=body(i.value.trim())});try{i.focus()}catch(e){}}}).then(k=>{if(!k||k==='ok')return;
  const A=window.ACT_RES||{};if(A.hide)A.hide();
  if(k==='ex'||k==='act')bankOpen(null,k);
  else if(k==='obst'){if(A.obst)A.obst()}
  else if(k==='models')modelsOpen();
  else if(k==='cahier')CAH.open();
  else if(k.indexOf('bk:')===0)bankOpen(k.slice(3));
  else if(k.indexOf('ob:')===0){if(A.obst)A.obst();setTimeout(()=>{const s=$('dfs');if(s){s.value=k.slice(3);if(typeof dfList==='function')dfList()}},60)}
  else if(k.indexOf('mo:')===0)modelsOpen()})}
window.RES={open,find};
})();
