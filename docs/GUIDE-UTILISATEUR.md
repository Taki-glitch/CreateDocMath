# Guide d'utilisation — Fiches de séance de mathématiques

Ce guide s'adresse à l'enseignant qui prépare ses séquences et ses séances. Il décrit l'application **telle qu'elle fonctionne dans la version 34** ; pour le détail technique, voir `README.md`.

> **À retenir** : tout reste dans votre navigateur (rien n'est envoyé sur Internet). Pensez à **exporter régulièrement** vos données (voir §10).

---

## 1. Démarrer en cinq minutes

1. Ouvrez l'application : l'**accueil** s'affiche.
2. Cliquez sur **Créer une séquence** (un chapitre) : donnez-lui un nom et un niveau.
3. Cliquez sur **+ Séance** : renseignez les objectifs et les phases du déroulement (durée, activité, mode actif/collectif).
4. Regardez l'**aperçu** à droite : c'est le document final, prêt à imprimer.
5. **Imprimer / PDF** (ou **Word**) : c'est terminé.

Pas à pas, sans rien oublier : sur l'accueil, **« Assistant : préparer mon premier chapitre »** vous guide en six étapes (facultatif, vous pouvez le quitter ou le reprendre quand vous voulez).

## 2. L'accueil

L'accueil propose :
- quatre accès rapides : **Créer une séquence**, **Reprendre mon travail** (la dernière séance modifiée), **Créer un cahier élève**, **Importer une séquence IA** ;
- cinq espaces : *Préparer*, *Animer*, *Suivre*, *Mes ressources*, *Paramètres* ;
- vos séquences et cahiers récents.

Le bouton **🏠 Accueil** (barre du haut) y ramène à tout moment ; vos données ne sont jamais touchées en passant par l'accueil.

## 3. Mode simple et mode avancé

- **Simple** : l'essentiel (une base vide démarre dans ce mode).
- **Avancé** : tous les champs (analyse didactique, multi-agenda de Bucheton, compétences, etc.).

Changez de mode dans **Accueil ▸ Paramètres ▸ Mode d'utilisation** ou dans le menu **Plus**. **Rien n'est supprimé** : les champs masqués en mode simple réapparaissent en avancé avec leur contenu.

## 4. Séquences et séances

- **Séquence** : un chapitre (nom, niveau, classe, programme, capacités visées, cadre général).
- **Séance** : une heure de cours dans la séquence (numéro, durée, date, type *évaluation*, statut *prête / faite*, étiquettes).
- Dans la liste de gauche : glisser-déposer pour réordonner, **dupliquer**, **renuméroter**, filtrer par texte ou niveau.
- Une **barre de contexte** reste visible en haut de la fiche (séquence › séance, statut) avec les actions utiles : dupliquer, enregistrer comme modèle, exporter, fiche élève, supprimer.
- **Annuler / Rétablir** : `Ctrl + Z` / `Ctrl + Y` (y compris après une suppression).

## 5. Remplir une séance : sept sections

La fiche est découpée en sections repliables :
1. **Informations générales** (numéro, titre, date, durée, type, statut)
2. **Programme et objectifs**
3. **Préparation pédagogique** (pré-requis, outils numériques…)
4. **Déroulement** (phases minutées, mode actif/collectif, support, modalités)
5. **Activité et trace écrite**
6. **Analyse et différenciation** (difficultés, banque d'obstacles, multi-agenda de Bucheton, compétences)
7. **Documents et illustrations** (images, recadrage, légendes)

Conseils :
- Le bouton **?** de la barre de menus affiche l'**aide courte** de chaque champ ; vous pouvez la masquer (menu **Plus** ▸ aide).
- **Mise en forme légère** : `**gras**`, `__souligné__`, `- puce`, `## sous-titre` ; formules avec `$...$` (un clavier de formules est proposé).
- **Programme officiel** : le volet « Chercher dans le programme » ajoute en un clic un contenu ou une capacité du BO.
- **Obstacles classiques** : dans « Difficultés potentielles », ajoutez des obstacles de la banque.
- **Ctrl + K** : palette de commandes et recherche dans toutes vos fiches.

## 6. Aperçu, impression, Word

- L'aperçu est le **document final** (A4). Selon la vue : fiche de séance, fiche de séquence, cahier complet, fiche élève, cahier de textes, progression annuelle.
- **Trame seule** : version courte sans l'analyse didactique.
- **Imprimer / PDF** : utilisez l'impression du navigateur (« Enregistrer au format PDF »). Le nom du fichier est proposé automatiquement.
- **Word** : export approximatif (les formules sont converties en texte, par exemple x², a/b ; pas d'équations modifiables).

## 7. Animer la séance : mode classe

**⏱ Mode classe** affiche la séance phase par phase avec un **minuteur** et une barre de progression. Les phases sont celles que vous avez minutées dans le déroulement.

## 8. Le cahier de l'élève

Ouvrez **Cahier** (menu ou accueil). Principes :
- **+ Cahier** ou **+ Depuis un modèle…** (vide, de cours, d'activités, d'exercices, complet).
- Un cahier contient des **chapitres**, eux-mêmes faits de **blocs** (cours, activité, exercice, corrigé…).
- **Importer une préparation** : copie le contenu d'une séance dans un chapitre. C'est une **copie indépendante** : modifier le cahier ne change pas la séance, et inversement. Le lien (🔗) est seulement rappelé dans la liste.
- **Trois versions** à l'aperçu et à l'impression : Enseignant, Élève avec corrigés, Élève sans corrigés (le bouton **« Que contient chaque version ? »** les décrit).
- Sauvegarde et restauration du cahier : fichier `.json`.

## 9. Mes ressources et import d'une séquence produite par une IA

### Mes ressources
Accueil ▸ **Mes ressources** (ou menu **Mes outils**). Cinq catégories, chacune avec sa description :
**Exercices**, **Activités**, **Obstacles**, **Modèles**, **Documents personnels**. La recherche couvre toutes les catégories. Pour insérer un exercice dans une séance : ouvrez la banque, puis **Insérer** (une copie est ajoutée).

### Importer une séquence IA (NotebookLM, Gemini…)
1. Copiez le prompt fourni (`docs/prompt-notebooklm.txt`) dans l'outil d'IA de votre choix, avec vos documents.
2. Enregistrez le résultat dans un fichier `.json`.
3. Accueil ▸ **Importer une séquence IA** ▸ choisissez le fichier.
4. Une fenêtre en **sept étapes** vous montre : le fichier, le format, la séquence, les séances détectées, les informations manquantes, les données non reconnues, puis la validation.
5. **Rien n'est importé avant** « Importer comme nouvelle séquence ». Une séquence existante n'est **jamais remplacée** ; vous pouvez annuler avec `Ctrl + Z`.

Le fichier est lu dans votre navigateur : **aucun document pédagogique n'est envoyé à un service extérieur par l'application**.

## 10. Sauvegarder et transférer ses données

- Les données sont dans le **navigateur de cet appareil** (non chiffrées). Vider les données du site les efface.
- **Exporter tout** (`Ctrl + Maj + S`) produit un fichier `.zip` ; il est relu et vérifié avant d'être proposé. Faites-le régulièrement.
- **Importer** : même menu ; l'import est « tout ou rien » et annulable.
- Vous pouvez aussi exporter une seule séquence ou une seule séance.
- **Sauvegarde dans un dossier** (Chrome/Edge) : autorisation à renouveler après fermeture du navigateur.
- 🛟 **Stockage et sauvegardes** indique l'espace utilisé.

## 11. Installer l'application et l'utiliser hors connexion

Sur GitHub Pages, l'application est **installable** (menu du navigateur ▸ Installer) et fonctionne **hors connexion** après une première visite. Les formules (KaTeX), les sauvegardes (JSZip) et l'export Word sont embarqués.

## 12. Téléphone et tablette

Sur écran étroit, une seule zone s'affiche à la fois (**Liste / Fiche / Aperçu**) avec une barre en bas. Les boutons sont agrandis. Le **mode sombre** (🌙) est disponible partout.

## 13. En cas de problème

| Situation | Que faire |
|---|---|
| « Ce fichier ne correspond pas au format attendu » | Vos données n'ont **pas** été modifiées. Vérifiez que le fichier a bien été exporté par l'application (ou conforme au format IA), puis réessayez. |
| Un champ a disparu | Vous êtes peut-être en **mode simple** : passez en **avancé** (Accueil ▸ Paramètres). |
| J'ai supprimé par erreur | `Ctrl + Z`, ou le bouton d'annulation affiché juste après la suppression. |
| Les données semblent perdues | Ne videz pas les données du site. Restaurez votre dernier export (§10). |
| La page ne se met pas à jour | Rechargez la page ; l'application reprend le réseau en priorité. |

## 14. Raccourcis utiles

`Ctrl + S` enregistrer · `Ctrl + Maj + S` exporter tout · `Ctrl + Z` / `Ctrl + Y` annuler / rétablir · `Ctrl + K` palette et recherche · `Ctrl + P` imprimer · `Échap` fermer une fenêtre · bouton **?** : liste complète.

---

*Limites connues* : export Word approximatif ; sauvegarde dans un dossier réservée à Chrome/Edge ; stockage du navigateur limité (≈ 5 Mo pour l'ancien stockage, bien davantage avec IndexedDB).
