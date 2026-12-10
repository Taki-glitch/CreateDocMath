# Refonte de l'expérience utilisateur : audit (lot 0) et suivi des lots

Principe : **simplifier sans rien retirer**. Aucune migration de données, aucune nouvelle structure de stockage. Un lot = une livraison testable ; validation avant chaque lot structurel.

## 1. État de départ (lot 0)

Mesuré sur le dépôt livré (build v23) :

| Élément | Constat |
|---|---|
| Démarrage | l'éditeur s'ouvre directement : barre de menus (Fichier, Séquence, Séance, Affichage), liste, formulaire, aperçu. Aucune orientation pour un nouvel utilisateur. |
| Menus | **Fichier** 12 commandes, **Séquence** 8, **Séance** 8, **Affichage** 14 ; certaines commandes sont en double (Couverture du B.O. et Suivi des compétences : Séquence et Affichage ; export Word / PDF : barre et menu Fichier). |
| Outils cachés | banque d'exercices, modèles, calendrier, stockage : uniquement dans les menus ; banque d'obstacles : dans un volet replié de la fiche. |
| Cahier de l'élève | module séparé (`cahier.js`, `cahier-liaison.js`), ouvert depuis Affichage ▸ « Cahier modèle de l'élève… ». La création d'un cahier **depuis une séquence** n'est pas visible depuis la séquence. |
| Données | `cdm3db` (séquences, séances, noyau), `cdm3cahiers` (cahiers), `cdm3h` (dossier de sauvegarde). **Aucune date de dernière modification** n'est enregistrée sur les séquences ni les séances. |
| Tests | suite Playwright : 96 tests au départ (dont ceux du multi-agenda). **2 échecs déjà présents avant le lot 1** : `cahier phase 3 : module chargé à la demande` et `hygiène du dépôt` (dossier `.patch/` et archive ZIP encore dans le dépôt, workflow GitHub Actions absent). Non corrigés ici : ils relèvent du lot H de `docs/ROADMAP.md`. |

## 2. Risques identifiés

1. **Couplage global** : `cahier*.js` dépendent de ≈ 20 identifiants globaux d'`index.html` (test « contrat des fonctions partagées »). Les nouveaux composants vivent dans des fichiers dédiés et n'appellent que des fonctions existantes.
2. **Tests qui supposent l'éditeur visible au démarrage** : l'accueil les masquerait. Le harnais fixe donc `sessionStorage.cdm_home=0` par défaut (`ctx()`), et seuls les tests de l'accueil l'omettent. Les utilisateurs peuvent aussi ouvrir l'éditeur directement avec `index.html#editeur`.
3. **Accessibilité** : l'accueil rend le reste de l'application inerte (même principe que le cahier) pour que le clavier et les lecteurs d'écran ne tombent pas derrière.
4. **« Reprendre mon travail »** : sans date de modification enregistrée, on ne peut pas trier par récence réelle. Choix du lot 1 : séquence de la séance courante d'abord, puis séquences les plus récemment créées. Ajouter une date de modification serait un changement de données : **à valider** (voir §5).

## 3. Navigation cible (proposition, lot 2)

Six entrées : **Accueil · Préparer mes cours · Cahiers élèves · Mes ressources · Mon suivi pédagogique · Documents et sauvegardes**.

Répartition des commandes actuelles :

| Espace | Commandes reprises |
|---|---|
| Préparer mes cours | Nouvelle séquence / séance, dupliquer, copier pour une autre classe, renuméroter, monter / descendre, importer une séquence IA, fiche de séance / séquence / cahier complet / fiche élève, Word, PDF, mode classe, trame seule |
| Cahiers élèves | Cahier modèle de l'élève (créer, importer depuis une séquence, banque, export) |
| Mes ressources | Banque d'exercices, banque d'obstacles, bibliothèque de modèles, enregistrer comme modèle |
| Mon suivi pédagogique | Progression annuelle, calendrier, cahier de textes, suivi des compétences, couverture du B.O. |
| Documents et sauvegardes | Importer, exporter (.zip), partager séance / séquence (.json), stockage et sauvegardes, dossier automatique, mode sombre, aide |

Boutons contextuels : n'afficher que les actions de l'élément actif (séquence, séance, cahier). Menus historiques conservés en mode avancé (lot 3) pour ne pas perdre les habitudes.

## 4. Lots

| Lot | État | Contenu |
|---|---|---|
| 0 | fait | ce document |
| 1 | **fait** | page d'accueil (`accueil.js`) : cinq espaces, accès rapides, reprise, indicateur de sauvegarde, paramètres, aide, recherche Ctrl+K, responsive |
| 2 | **fait (barre)** | barre simplifiée : 3 menus au lieu de 4, onglets de vue, fil d'Ariane (voir ci-dessous). Charte graphique commune : PR séparée |
| 3 à 8 | à faire | mode débutant / avancé, tutoriel, assistant, liaisons, bibliothèque, publication |

### Lot 1 : comportement

- Affichée à l'ouverture ; bouton « 🏠 Accueil » dans la barre de menus pour y revenir ; `index.html#editeur` ouvre directement l'éditeur.
- **Aucune donnée propre** : tout est lu dans `db` ; chaque bouton appelle une fonction existante (`addSeq`, `addSeance`, `bankOpen`, `modelsOpen`, `calOpen`, `storPanel`, `exportBackup`, `CAH.open`, `cmdk`…).
- Espaces 3, 4 et 5 ouvrent une courte liste d'outils (une seule fenêtre, pas de sous-menu).
- Jamais imprimée (`#home` masquée à l'impression).

## 5. Points à valider avant le lot suivant

1. Ordre de « Reprendre mon travail » : acceptable sans date de modification, ou ajouter un champ facultatif `maj` aux séquences (écrit à chaque modification, tolérant pour les anciennes fiches) ?
2. Lot 2 : la navigation latérale remplace-t-elle la barre de menus, ou la barre reste-t-elle en mode avancé ?
3. Corriger dès maintenant les deux tests déjà en échec (lot H : suppression de `.patch/` et du ZIP, ajout de `.github/workflows/tests.yml`) ?

## 6. Lot 2 : barre simplifiée

- **Onglets de vue** toujours visibles : Séance, Séquence, Cahier complet, Fiche élève (remplacent la moitié du menu « Affichage »).
- **Fil d'Ariane** : « Séquence › Séance » dans la barre (masqué sous 1350 px).
- **Trois menus** au lieu de quatre : « Séquence ▾ » et « Séance ▾ » (inchangés), et **« ⋯ Plus ▾ »** qui fusionne « Fichier » et « Affichage » en deux groupes (Mes outils ; Documents et sauvegardes) plus « Trame seule ».
- Les doublons sont supprimés (Couverture du B.O. et Suivi des compétences : uniquement dans « Séquence »). **Aucune commande n'est retirée** : un test vérifie que les 40 commandes de l'ancienne barre existent toujours.
- Word, PDF et le menu « Plus » passent en icônes sous 1500 px (nom accessible conservé). Le menu « Plus » est aligné à droite pour ne pas sortir de l'écran.
- Tests adaptés (pas supprimés) : vues par onglets, « Trame seule » dans « Plus », 3 menus au lieu de 4.

## 8. Charte graphique commune (lot C)

- Une seule palette de barre : `--bar` #1b365d (marine), `--bar-h` survol, `--side` panneau latéral, `--focus` #f2a900 (anneau de focus partagé), `--r` rayon des boutons.
- Accueil : bandeau marine pleine largeur (titre blanc, boutons Rechercher / Paramètres / Aide au style de la barre).
- Éditeur : barre, menu latéral et navigation mobile utilisent les mêmes variables.
- Cahier : barre alignée sur les mêmes variables + bouton « 🏠 Accueil ».
- `theme-color` (HTML et manifeste) = #1b365d. Mode sombre et impression inchangés. Aucune donnée touchée.

## 9. Phase 1 — accueil v2 (v27)

- Quatre accès rapides : Créer une séquence · Reprendre mon travail · Créer un cahier élève · Importer une séquence IA. Base vide : « Reprendre » est remplacé par « Importer un fichier existant ».
- « Créer une séance », « Importer un fichier JSON » et « Retrouver mes ressources » ne sont plus sur l'accueil ; ils restent dans les menus et les espaces (aucune fonction supprimée).
- Descriptions des cinq espaces reprises du cahier des charges. Message de bienvenue complet en base vide (qu'est-ce qu'une séquence, où sont les données).
- **Champ facultatif `maj`** (horodatage en ms) sur séquences et séances, posé à chaque modification de séance (`changed()`). Aucune migration : les anciennes données n'en ont pas et sont classées après celles qui en ont ; ouvrir ou créer ne pose pas `maj`.
- « Reprendre mon travail » ouvre la dernière séance modifiée ; « Mes séquences récentes » affiche « Modifiée le … » uniquement si `maj` existe.
- « Mes cahiers récents » : lecture seule via `CAH.peek()` (ne normalise ni n'écrit rien) ; un clic ouvre le cahier choisi.
- Non traité ici (phase 1bis) : la séquence créée automatiquement au premier lancement.

## 10. Phase 1bis — plus de séquence créée en cachette (v28)

- Une installation neuve (ou une base vidée) reste **vide** : `addSeq()` n'est plus appelé automatiquement au démarrage, après une suppression, ni après un import refusé.
- Éditeur sans séquence : vue « Aucune séquence pour le moment » (Créer une séquence · Importer · Importer une séquence IA · Partir d'un modèle), sur ordinateur comme sur téléphone. L'accueil affiche la bienvenue.
- Les commandes qui supposent une séance (impression, Word, dupliquer, mode classe…) sont ignorées avec le message « Créez d'abord une séquence. » ; « Séance → Nouvelle séance » crée alors une séquence. Annuler une suppression et le modèle de séance fonctionnent sans séance.
- Aucune migration : les bases existantes sont inchangées (y compris une ancienne séquence « Nouvelle séquence » vide, simplement détectée comme vierge par l'accueil).
- Tests : le helper `booted()` crée une séquence quand la base est vide (comme le bouton), car les tests supposaient une séquence d'office ; 1 assertion adaptée (démarrage « fiches vides » = base vide) ; 2 nouveaux tests (vue vide + toutes les commandes tolérées + persistance + suppression/annulation ; accueil/import/accès direct).
- Limite connue : en vue vide, les onglets de vue et « Mode classe » restent visibles (inactifs, message d'aide).

## 11. Phase 2 — mode simple / avancé (v29)

- Réglage local `cdm3_mode` (`simple` ou `avance`), jamais lié aux données.
- **Choix par défaut** (une seule fois, puis mémorisé) : base vide ou séquence vierge → **simple** ; toute base contenant du travail → **avancé** (rien ne change pour un utilisateur existant).
- Même éditeur, mêmes champs, mêmes fonctions : en mode simple, les sections avancées reçoivent la classe `.adv` et sont masquées en CSS (`display:none`). Rien n'est supprimé, vidé ni modifié ; l'aperçu, l'impression, les exports et la sauvegarde sont identiques dans les deux modes.
- **Visible en simple** : séquence (nom, niveau, classe), séance (n°, date, durée, nom, type, état, étiquettes, objectifs, prérequis), déroulement (phases et leurs réglages, travail personnel, activité, trace écrite), contrôle de la fiche.
- **Masqué en simple** : références et contenus du B.O., capacités, cadre, recommandations, couverture et suivi des compétences, prérequis TICE, objectifs de fin de séance, titre d'activité, analyse didactique (difficultés, différenciation, compétences, choix didactiques, évaluation), banque d'obstacles, multi-agenda, synthèse de la fiche séquence, panneau « Compétences de la séquence ».
- **Changer de mode** : menu `⋯ Plus` → « Mode : … », ou Accueil → Paramètres → « Mode d'utilisation », ou bouton en bas du formulaire en mode simple. « Banque d'obstacles » (depuis l'accueil) passe automatiquement en avancé.
- Limites connues : en mode simple, le contrôle de la fiche peut encore mentionner un champ masqué ; la recherche Ctrl+K trouve aussi le contenu des champs masqués.
- Tests : les tests historiques tournent en mode avancé (`ctx()` l'impose, `ctx({mode:'defaut'})` laisse le choix automatique) ; 1 nouveau test (défauts, visibilité, conservation des données, bascule, persistance, accueil).

## 12. Phase 3 — assistant « Mon premier chapitre » (v30)

- Nouveau module `assistant.js` (ajouté au cache hors ligne), ouvert depuis l'accueil : « Assistant : préparer mon premier chapitre pas à pas ». Facultatif : l'éditeur reste accessible partout, l'assistant ne bloque rien.
- Six étapes : 1 créer la séquence (nom, niveau, classe) · 2 objectifs (contenus, capacités, objectifs généraux, recherche dans le B.O.) · 3 organiser les séances (ajouter, modèle, import) · 4 préparer une séance (nom, durée, objectifs, prérequis, activité, trace écrite, avec aide courte) · 5 prévisualiser (modifier, imprimer, Word, PDF) · 6 cahier élève (différence préparation / cahier, « + Chapitre depuis une séquence… »).
- Boutons : Retour, Passer cette étape, Continuer / Terminer, Fermer (Échap). Fenêtre accessible (rôle dialog, focus piégé, barre de progression, clavier), adaptée au téléphone (boutons toujours visibles en bas).
- **Création réelle, sans donnée parallèle** : la séquence n'est créée qu'à la saisie d'un nom ; tout est écrit dans les champs ordinaires (séquence, séance) avec la date `maj`. Seul l'état d'avancement (`cdm3_wiz` : étape, séquence, terminé) est local. Les données existantes ne sont jamais modifiées ; « Recommencer » ne supprime rien.
- Reprise : l'accueil affiche « Reprendre l'assistant (étape n sur 6) » tant qu'il n'est pas terminé. Sortir vers un modèle, un import, l'aperçu, le B.O. ou le cahier conserve l'étape.
- Limites : les étapes « modèle », « import » et « B.O. » quittent l'assistant (l'outil existant s'ouvre) ; le cahier n'est pas créé automatiquement (l'assistant indique le bouton à utiliser).
- Tests : 2 nouveaux (parcours complet, Échap, reprise, clavier, création réelle ; données existantes intactes, téléphone sans débordement, recommencer).

## 13. Phase 4 — éditeur de préparation plus lisible (v31)

- **Sept sections** (mêmes champs, mêmes identifiants, mêmes données ; seul l'ordre change) : 1 Informations générales · 2 Programme et objectifs · 3 Préparation pédagogique · 4 Déroulement · 5 Activité et trace écrite · 6 Analyse et différenciation · 7 Documents et illustrations. Chaque section se replie. Le multi-agenda et la banque d'obstacles restent dans la section 6, la synthèse de la fiche séquence dans la 7 ; la saisie des images passe de l'analyse à la section 7.
- **Mode simple** : les sections 1, 4, 5 et 7 (images) restent visibles ; dans les sections 2 et 3 seuls objectifs et prérequis restent ; la section 6 et les champs avancés sont masqués (voir §11).
- **Aide contextuelle** : phrases courtes sous les champs complexes (objectifs, prérequis, activité, trace écrite, difficultés, aides, travail personnel, B.O.) et sous « Déroulement » et « Analyse ». Facultative : menu `⋯ Plus` → « Aide sous les champs » (réglage local `cdm3_aide`).
- **Barre de contexte** en haut du formulaire (reste visible au défilement) : séquence › séance actives, badge d'état (À préparer / Prête / Faite en classe), « Séance 2 sur 4 · 1 prête ou faite », document affiché dans l'aperçu.
- **Actions contextuelles** dans cette barre, qui réutilisent les commandes existantes : Dupliquer, Modèle (enregistrer comme modèle), Exporter (cette séance, .json), Fiche élève, Supprimer. Masquée quand il n'y a aucune séquence.
- Aucun champ de données ajouté, aucune migration. L'identifiant `#cbar` du mode classe n'est pas réutilisé (la barre s'appelle `#ctxbar`).
- Tests : 2 nouveaux (sections, champs conservés, repli, aide, barre, actions ; mode simple, téléphone, barre fixe).

## 14. Phase 5 — cahier élève plus accessible (v32)

- **Modèles de cahier** (« + Depuis un modèle… » dans la barre du cahier et dans l'écran vide) : Cahier vide, de cours (attendus + trace écrite), d'activités (découverte + situation-problème), d'exercices (exercices + révision), complet (les six types de blocs). Simples points de départ : un chapitre avec quelques blocs, que l'on modifie librement. « + Cahier » reste un cahier vide, comme avant.
- **Étapes** : l'écran « aucun cahier » liste les neuf grandes étapes (créer, chapitre, importer une préparation, activités, traces écrites, exercices, tâches complexes, évaluations, exporter).
- **Lien préparation ↔ cahier visible** : la liste des chapitres affiche la séquence associée (🔗), chaque bloc importé indique son origine (« importé de … »), et une note rappelle que cahier et préparation sont indépendants (rien n'est écrasé, réimport avec aperçu et validation, corrigés enseignants séparés). Le système d'import existant n'est pas modifié.
- **Versions et corrigés** : bouton « Que contient chaque version ? » (Enseignant / Élève avec corrigés / Élève sans corrigés, options en ligne et PDF) et phrase d'explication qui suit la version choisie dans l'aperçu.
- Aucune migration, aucun champ de données ajouté. Impression, PDF et export inchangés (nouveaux éléments en classe `.scr`, non imprimés).
- Limite : le lien préparation → cahier (savoir dans quels cahiers une séquence est utilisée) n'est visible que depuis le cahier.
- Tests : 1 nouveau (modèles, annulation, « + Cahier » inchangé, étapes, lien visible, versions, persistance, préparations intactes).

## 15. Phase 6 — ressources et import IA (v33)

- **Hub « Mes ressources »** (`ressources.js`) : cinq catégories — Exercices, Activités (deux filtres de la banque : `BK_CAT`), Obstacles, Modèles, Documents personnels (cahiers modèles) — avec description courte, nombre d'éléments et « Comment l'utiliser ». Recherche commune (titre, énoncé, notions, mots-clés, obstacles, modèles) ; un résultat s'ouvre dans l'outil habituel (banque sur l'élément, obstacles préfiltrés, modèles).
- **Banque d'exercices** : nouveau filtre « Catégorie » (Exercices / Activités), sans changement du stockage ni des types existants.
- **Import IA guidé** : l'aperçu devient un parcours en sept étapes numérotées dans une seule fenêtre (1 fichier ✓, 2 format ✓, 3 séquence, 4 séances détectées, 5 informations manquantes, 6 données non reconnues, 7 validation). Choix assumé : une seule fenêtre défilante plutôt qu'un assistant « Suivant / Retour », pour garder le bouton « Importer comme nouvelle séquence » et les tests existants ; la bannière rappelle que rien n'est importé avant la validation.
- **Sécurité** : aucune écriture avant validation, jamais d'écrasement d'une séquence existante (doublon signalé, nouvelle séquence créée), import JSON natif et sauvegardes inchangés, aucun envoi externe.
- **Erreurs** : `importFail()` — « Ce fichier ne correspond pas au format attendu. » + cause lisible (les erreurs techniques JavaScript sont masquées) + « Vos données existantes n'ont pas été modifiées. Vous pouvez vérifier le fichier et réessayer. »
- Aucun champ de données ajouté ; `ressources.js` ajouté au cache hors ligne.
- Tests : 2 nouveaux (hub, recherche, ouverture filtrée ; import en 7 étapes, aucune écriture avant validation, messages).

## 16. Phase 7 — design, mobile, accessibilité (v34)

- **Méthode** : audit automatisé axe-core (WCAG 2 A/AA) sur l'accueil, l'éditeur, les fenêtres (ressources, banque, assistant), le cahier, en clair et en sombre, à 1280, 390 et 320 px ; contrôle des cibles tactiles, des tailles de police des champs et du débordement.
- **Corrigé** : contrastes du mode sombre (panneau « Bienvenue » blanc sous texte clair, titres de fenêtres bleu marine sur fond sombre, onglet de vue actif blanc sur blanc, description des cartes de l'accueil, petits textes de l'assistant, onglets du cahier sur téléphone) ; couleur de l'en-tête/pied courant de l'aperçu (#667085) ; champs de fenêtres à 16 px et 40 px de haut sur téléphone ; case « Favoris » avec zone tactile.
- **Ajouté** : `prefers-reduced-motion`, `forced-colors`.
- **Inchangé** : mise en page d'impression (seule la teinte grise de l'en-tête courant), données, exports.
- **Limite** : l'audit couvre les écrans listés ; les autres (calendrier, mode classe, fiche élève) restent à passer en phase 8 (validation complète).
- Tests : 1 nouveau (axe-core sur 3 largeurs × clair/sombre, cibles tactiles, débordement).

## 17. Phase 8 — validation complète et guide (v35)

- **Audit des écrans restants** (axe-core, WCAG 2 A/AA, clair/sombre, 1280 et 390 px) : calendrier, fiche élève, cahier complet, cahier de textes, progression, séquence, mode classe, palette Ctrl+K, aide, raccourcis, stockage, compétences, modèles, banque, import IA, volets.
- **Corrigé** : calendrier (grille sans lignes `row`, séances en `role=button` contenant un bouton, jours hors mois en opacité → contraste), textes d'aide du calendrier et de la palette en mode sombre.
- **Impression** : PDF A4 généré et relu (texte extrait, fond blanc même avec le mode sombre actif).
- **Guide** : `docs/GUIDE-UTILISATEUR.md` (14 rubriques).
- **Tests** : 2 nouveaux (parcours complet sur 2 largeurs ; axe-core sur les vues). Suite complète exécutée en Chromium.
- **Limite honnête** : Firefox et WebKit (Safari) non testables dans l'environnement (téléchargement des navigateurs refusé). Points à contrôler à la main sur Safari/iPhone : impression PDF, saisie des champs (zoom), IndexedDB en navigation privée, installation PWA.
- **Bilan des phases** : 0 audit · 1/1bis accueil · 2 modes · 3 assistant · 4 éditeur · 5 cahier · 6 ressources/import IA · 7 design/mobile/accessibilité · 8 validation.

