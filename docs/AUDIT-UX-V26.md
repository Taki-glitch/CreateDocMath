# Audit UX — CreateDocMaths v26 (phase 0)

État des lieux établi sur le code réel de `main` (après les PR #12 à #16). **Aucun code applicatif n'est modifié par ce document.** Les phases suivantes ne démarrent qu'après validation.

## 1. Ce qui est déjà fait (ne pas refaire)

| Demande du prompt | État | Où |
|---|---|---|
| Accueil avec les cinq espaces | **Fait** (lot 1) | `accueil.js` : 6 accès rapides, séquences récentes avec avancement, 5 espaces, état de sauvegarde |
| Accueil adapté à la base vide | **Partiel** : message d'une ligne, mais voir §3 (séquence cachée) | `accueil.js`, `untouched()` |
| Barre simplifiée, onglets de vue, fil d'Ariane, menu « Plus » | **Fait** (lot 2) | `index.html` `#mbar`, `#crumb`, `#vtabs` |
| Charte graphique commune (marine, focus, bandeau) | **Fait** (lot C) | variables `--bar`, `--bar-h`, `--side`, `--focus` |
| Bouton Accueil depuis le cahier | **Fait** | `cahier.js` |
| Sections repliables dans l'éditeur | **Partiel** : 5 `<details>` (Séquence/BO, Séance, Déroulement, Analyse, Obstacles) + Multi-agenda | `index.html` ~l.791-826 |
| Import NotebookLM / Gemini | **Existe** : aperçu et refus sans toucher aux données (« Import impossible ») ; pas de parcours en étapes | `index.html` ~l.599, `docs/IMPORT-IA.md` |
| Liaison séquence ↔ cahier avec aperçu et validation | **Existe** (`cahier-liaison.js`) | à rendre plus visible seulement |
| Version de cache, tests (100 scénarios), intégration continue | **Fait** | `sw.js`, `tests/run.js`, `.github/workflows` |

## 2. Ce qui n'existe pas du tout (vérifié par recherche dans le code)

- **Mode simple / avancé** : aucun réglage, aucune clé de stockage, aucun filtrage des champs.
- **Assistant de première utilisation / tutoriel** : aucun. L'« Aide » est un `alert()` de raccourcis clavier (`data-a="help"`, ~l.1120).
- **Champ de dernière modification** (`maj`) sur séquences et séances : absent. « Reprendre » se base donc sur `db.cur` et le statut, pas sur une date.
- **Modèles de cahiers** (cours / activités / exercices / complet) : absents.
- **Guide utilisateur** `docs/GUIDE-UTILISATEUR.md` : absent.

## 3. Difficultés pour un nouvel utilisateur

1. **Donnée cachée au premier lancement** (contraire au §6.5 du prompt). `fixDb()` / `legacyLoad()` appellent `addSeq()` si la base est vide : une « Nouvelle séquence » + une séance de 3 phases sont créées sans que l'utilisateur l'ait demandé. Même chose après suppression de tout (l. 482-483, 725, 1101, 1105). Conséquences : l'accueil ne peut distinguer « vide » que par heuristique (`untouched()`), et « Créer une séance » de l'accueil s'appuie sur `db.seqs[0]`.
2. **Éditeur dense dès l'ouverture** : 5 sections ouvertes (`<details open>`), des dizaines de champs (BO, capacités, objectifs, prérequis, TICE, déroulement, analyse, aides, compétences…). Un débutant ne sait pas par où commencer.
3. **Pas d'aide contextuelle** près des champs (objectifs, prérequis, analyse didactique…).
4. **Aide = `alert()`** : peu accessible (lecteur d'écran, mobile), non mise en forme.
5. **« Créer une séance » en accès rapide** sur l'accueil : ambigu (dans quelle séquence ?). Le prompt demande de prioriser *Créer une séquence / Reprendre / Créer un cahier / Importer une séquence IA* ; aujourd'hui l'import IA est caché dans l'espace 5, tandis que « Importer un fichier JSON » mélange sauvegarde et séquence IA.
6. **Import IA sans parcours** : un seul aperçu, pas d'étapes (format → aperçu → séances détectées → manquants → non reconnus → confirmation). Les messages d'erreur sont déjà non destructifs, mais le vocabulaire reste technique à certains endroits (à relire).

## 4. Parcours trop complexes

- Première séquence : accueil → « Créer une séquence » → éditeur plein écran avec ~30 champs, sans guide.
- Du chapitre au cahier élève : séquence → ouvrir le cahier → créer un cahier → chapitre → « Séquences associées » → importer des contenus : 6 étapes dont 3 non signalées.
- Retrouver une fonction du suivi : accueil → espace → fenêtre → vue (3 clics) ; acceptable mais inconnu des débutants.

## 5. Fonctionnalités difficiles à trouver

Banque d'obstacles (section repliée de l'éditeur), multi-agenda (repliée, facultative), enregistrer comme modèle, import d'une séquence IA, dossier de sauvegarde automatique (Chrome/Edge), couverture du B.O.

## 6. Doublons

- Création de séance : accueil, menu Séance, menu Séquence.
- Import : accueil (« Importer un fichier JSON »), espace 5 (deux entrées), menu Plus.
- Banques : accueil (« Retrouver mes ressources »), espace 3, Plus, accès depuis l'éditeur.
- Aide / Paramètres : accueil, barre, menu Plus.

À conserver (l'accès multiple est utile) mais à nommer de façon identique partout.

## 7. Vocabulaire

À harmoniser : « séquence » vs « chapitre » (le cahier dit chapitre), « fiche » vs « séance » vs « préparation », « BO » vs « programme ». Proposition : *séquence = chapitre de préparation ; chapitre = chapitre du cahier élève ; fiche = document imprimé*. Définir ces trois mots dans l'assistant et le guide.

## 8. Mobile

Barre du bas (`#bnav`), navigation Formulaire/Aperçu et accueil responsive existent. **À vérifier** (non testé dans cet audit) : parcours complet « première séquence » sur téléphone, longueur du formulaire (défilement), tailles de zones tactiles des modales de l'assistant à venir.

## 9. Plan détaillé proposé

Chaque phase = une PR séparée, tests existants conservés, version `APP_BUILD` incrémentée, README et docs mis à jour. Aucune migration destructive.

| Phase | Contenu | Risque | Données |
|---|---|---|---|
| **1 — Accueil v2** | Accès rapides : Créer une séquence · Reprendre mon travail · Créer un cahier élève · Importer une séquence IA (séparé de l'import de sauvegarde) ; descriptions des 5 espaces reprises du prompt ; champ facultatif `maj` (voir ci-dessous) ; message de bienvenue complet en base vide (qu'est-ce qu'une séquence, où sont les données) | Faible | `maj` facultatif |
| **1bis — Fin de la séquence cachée** | À l'ouverture, ne plus créer de séquence : accueil propose « Créer » ou « Importer ». L'éditeur n'est affiché que s'il existe une séquence. Garde-fou : `db.cur` nul toléré partout | **Moyen** : `fixDb` est appelé à 6 endroits ; beaucoup de tests supposent une séquence présente | aucune migration, anciennes bases inchangées |
| **2 — Mode simple / avancé** | Réglage localStorage `cdm3_mode` (défaut : simple pour une base vide ; **avancé pour toute base existante**, pour ne rien changer aux habitués) ; en simple : sections Analyse, Obstacles, Multi-agenda, Compétences, BO détaillé masquées par `hidden` CSS, jamais supprimées ; mêmes données, même éditeur ; interrupteur dans Paramètres | Faible à moyen (CSS + tests de conservation des champs) | aucune |
| **3 — Assistant de démarrage** | Fenêtre en 6 étapes (séquence → objectifs/BO → séances → une séance → aperçu → cahier), facultatif, « Passer », « Retour », reprenable (état dans localStorage), clavier + mobile ; crée réellement la séquence à l'étape 1 | Moyen | séquence normale |
| **4 — Éditeur** | Sept sections du prompt (regroupement des `<details>` existants), aide courte repliable, indicateur d'état de la séance, actions contextuelles (« Créer une fiche élève » ajouté) | Moyen (index.html dense) | aucune |
| **5 — Cahier** | Modèles de cahier (4), lien préparation ↔ chapitre visible, explication des trois versions de corrigés dans l'export | Faible | nouveau champ facultatif `modele` |
| **6 — Ressources et import IA** | Catégories de la banque, import en étapes (réutilise le validateur existant, aucune sortie réseau), messages en clair | Moyen | aucune |
| **7 — Design, mobile, accessibilité** | Passe sur modales, contrastes, labels, repliables ; tests téléphone | Faible | aucune |
| **8 — Validation** | Suite complète, Chrome + Firefox (+ WebKit si possible), guide `docs/GUIDE-UTILISATEUR.md` | — | — |

### Points qui demandent votre décision

1. **Champ `maj`** : l'ajouter (horodatage mis à jour à chaque modification de séquence/séance) pour que « Reprendre » et « Récents » soient exacts. Sans lui, impossible de dire « récemment modifié » (le prompt interdit de présenter une séquence simplement créée comme telle). Aucune migration : les anciennes fiches n'ont pas de `maj` et sont classées après les autres.
2. **Phase 1bis** (supprimer la séquence cachée) : c'est le seul point à risque réel. Recommandé, mais je propose de la livrer **seule**, après la phase 1.
3. **Mode par défaut pour les bases existantes** : « avancé » (rien ne change pour vous) ou « simple » (plus léger mais masque des sections que vous utilisez) ?
4. **Ordre** : je suggère 1 → 1bis → 2 → 3, puis 4 à 8.

## 10. Vérifications faites pour cet audit

Lecture de `index.html`, `accueil.js`, `cahier.js`, `tests/run.js`, `docs/*` et recherche textuelle de « mode », « assistant », « tutoriel », « maj » dans le code. Les tests n'ont **pas** été relancés pour ce document (aucun code modifié) ; dernier résultat connu avant fusion des PR #15/#16 : 102 réussis, 0 échec.
