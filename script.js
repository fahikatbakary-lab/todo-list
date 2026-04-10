// ═══════════════════════════════════════════════════════════════
//  FICHIER : script.js
//  RÔLE    : La LOGIQUE de notre Todo List (le cerveau)
//
//  Organisé en 8 sections :
//  1. Sélection des éléments du DOM
//  2. L'état de l'application (les données)
//  3. Fonctions utilitaires
//  4. LocalStorage (sauvegarde)
//  5. Affichage (rendu visuel)
//  6. Actions (ajouter, cocher, supprimer)
//  7. Événements (les déclencheurs)
//  8. Initialisation au démarrage
//
//  CONCEPT CLÉ : Le DOM
//  → Chaque élément HTML devient un "objet" que JavaScript peut
//    lire, modifier, créer ou supprimer.
// ═══════════════════════════════════════════════════════════════


// ── 1. SÉLECTION DES ÉLÉMENTS ───────────────────────────────
//
//  Avant de manipuler un élément HTML, on doit le "trouver".
//  document.getElementById('xxx') → trouve l'élément id="xxx"
//  document.querySelectorAll('.xxx') → trouve TOUS les class="xxx"
//
//  On utilise "const" car ces références ne changeront jamais.
// ────────────────────────────────────────────────────────────

const taskInput   = document.getElementById('taskInput');    // Le champ de saisie
const addBtn      = document.getElementById('addBtn');       // Bouton "Ajouter"
const taskList    = document.getElementById('taskList');      // La liste <ul>
const taskCount   = document.getElementById('taskCount');     // Le compteur en bas
const clearDone   = document.getElementById('clearDone');     // Bouton "Effacer terminées"
const toggleTheme = document.getElementById('toggleTheme');   // Bouton 🌙/☀️
const filterBtns  = document.querySelectorAll('.filter-btn'); // Les 3 boutons filtre
// NOTE : querySelectorAll retourne une NodeList (similaire à un tableau).


// ── 2. L'ÉTAT DE L'APPLICATION ──────────────────────────────
//
//  L'état ("state") = les DONNÉES de l'application à un instant T.
//
//  "tasks" est un TABLEAU d'objets. Chaque objet représente une tâche :
//  {
//    id:   "task_1703123456789",  ← identifiant unique
//    text: "Finir mon PCT",       ← le texte de la tâche
//    done: false                  ← terminée ou non (true/false)
//  }
//
//  On utilise "let" (pas "const") car ces valeurs vont changer.
// ────────────────────────────────────────────────────────────

let tasks = [];             // Tableau vide au départ
let currentFilter = 'all';  // Filtre actif par défaut : toutes les tâches


// ── 3. FONCTIONS UTILITAIRES ─────────────────────────────────

// Génère un identifiant unique pour chaque tâche.
// Date.now() → nombre de millisecondes depuis le 01/01/1970.
// Résultat : "task_1703123456789" → toujours différent.
// Pourquoi ? Pour identifier précisément une tâche même si
// deux tâches ont le même texte.
function generateId() {
  return 'task_' + Date.now();
}

// Met à jour le texte du compteur en bas de la liste.
// Exemple : "3 tâches · 1 terminée · 2 restantes"
// Appelée à chaque changement dans la liste.
function updateCounter() {
  const total     = tasks.length;
  // .filter() crée un nouveau tableau avec uniquement les tâches terminées.
  // .length → compte combien il y en a.
  const done      = tasks.filter(t => t.done).length;
  const remaining = total - done;

  if (total === 0) {
    taskCount.textContent = 'Aucune tâche';
  } else {
    // Les backticks `` permettent d'insérer des variables dans du texte.
    // ${variable} → injecte la valeur de la variable dans le texte.
    // Opérateur ternaire : condition ? siVrai : siFaux
    // → Ajoute un "s" au pluriel si nécessaire.
    taskCount.textContent =
      `${total} tâche${total > 1 ? 's' : ''} · ` +
      `${done} terminée${done > 1 ? 's' : ''} · ` +
      `${remaining} restante${remaining > 1 ? 's' : ''}`;
  }
}


// ── 4. LOCAL STORAGE ─────────────────────────────────────────
//
//  LocalStorage = tiroir de rangement dans le navigateur.
//
//  SANS LocalStorage : fermer l'onglet → tout disparaît (RAM).
//  AVEC LocalStorage : les données restent sur le disque.
//
//  LIMITATION : LocalStorage stocke uniquement du TEXTE.
//  Notre tableau "tasks" est un objet JS → on doit le convertir.
//  JSON.stringify → objet JS   vers   texte  (pour stocker)
//  JSON.parse    → texte       vers   objet JS (pour utiliser)
// ────────────────────────────────────────────────────────────

// Sauvegarde le tableau "tasks" dans le navigateur.
// Avant : [{ id: "task_1", text: "Faire les courses", done: false }]
// Après JSON.stringify : '[{"id":"task_1","text":"Faire les courses","done":false}]'
function sauvegarder() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Récupère les tâches sauvegardées au démarrage.
// localStorage.getItem → retourne le texte stocké (ou null si rien).
// JSON.parse → retransforme le texte en tableau JS utilisable.
function charger() {
  const data = localStorage.getItem('tasks');
  if (data) {
    // data n'est pas null → des tâches ont été sauvegardées
    tasks = JSON.parse(data);
  }
  // Sinon, tasks reste [] (sa valeur initiale)
}


// ── 5. AFFICHAGE ─────────────────────────────────────────────
//
//  C'est LE CŒUR de l'application.
//  Appelée à CHAQUE changement (ajout, suppression, filtre...).
//
//  Son travail en 4 étapes :
//  1. Filtrer les tâches selon le filtre actif
//  2. Gérer le cas "liste vide"
//  3. Créer un <li> pour chaque tâche
//  4. Mettre à jour le compteur
// ────────────────────────────────────────────────────────────

function afficherTaches() {

  // ÉTAPE 1 : Filtrer les tâches à afficher ──────────────────

  let tachesAAfficher = tasks; // Par défaut : toutes

  if (currentFilter === 'active') {
    // .filter() → crée un nouveau tableau avec uniquement les éléments
    // qui passent le test. Ici : les tâches où done est false.
    // Le ! inverse : !false = true, !true = false
    tachesAAfficher = tasks.filter(t => !t.done);
  } else if (currentFilter === 'done') {
    tachesAAfficher = tasks.filter(t => t.done);
  }
  // Si currentFilter === 'all' → on garde le tableau complet

  // ÉTAPE 2 : Cas "liste vide" ───────────────────────────────

  if (tachesAAfficher.length === 0) {
    // .innerHTML → définit le contenu HTML d'un élément.
    // Message adapté selon le filtre actif.
    taskList.innerHTML = `
      <li class="empty-message">
        ${currentFilter === 'all'    ? '🎉 Aucune tâche — ajoutes-en une !' :
          currentFilter === 'active' ? '✅ Tout est terminé !' :
                                       '📝 Aucune tâche terminée'}
      </li>
    `;
    updateCounter();
    return; // On s'arrête ici, pas besoin de créer des <li>
  }

  // ÉTAPE 3 : Vider puis reconstruire la liste ───────────────

  taskList.innerHTML = ''; // Vide tout le contenu actuel

  // .forEach() → parcourt chaque élément du tableau un par un.
  // "task" représente la tâche en cours dans la boucle.
  tachesAAfficher.forEach(task => {

    // document.createElement('li') → crée un <li> en mémoire
    // (pas encore dans la page, juste en mémoire)
    const li = document.createElement('li');

    // Classes CSS : "task-item" toujours + "done" si la tâche est terminée.
    // La classe "done" déclenche le style CSS qui barre le texte.
    li.className = `task-item ${task.done ? 'done' : ''}`;

    // dataset.id → crée un attribut "data-id" sur le <li>.
    // On y stocke l'id unique de la tâche.
    // Plus tard : quand l'utilisateur clique, on récupère cet id
    // pour savoir QUELLE tâche a été cliquée.
    li.dataset.id = task.id;

    // innerHTML → définit le contenu HTML du <li>.
    // 3 éléments : checkbox + texte + bouton supprimer
    li.innerHTML = `
      <input
        type="checkbox"
        ${task.done ? 'checked' : ''}
        aria-label="Marquer comme terminée"
      >
      <span class="task-text">${task.text}</span>
      <button class="delete-btn" title="Supprimer">🗑</button>
    `;

    // .appendChild(li) → ajoute le <li> à la fin du <ul>.
    // Maintenant l'élément est dans la page et visible.
    taskList.appendChild(li);
  });

  // ÉTAPE 4 : Mettre à jour le compteur ─────────────────────
  updateCounter();
}


// ── 6. ACTIONS SUR LES TÂCHES ────────────────────────────────
//
//  SCHÉMA DE CHAQUE ACTION :
//  1. Modifier le tableau "tasks"
//  2. Sauvegarder dans LocalStorage
//  3. Rafraîchir l'affichage
// ────────────────────────────────────────────────────────────

// AJOUTER une nouvelle tâche
function ajouterTache() {

  // .value → récupère le texte tapé dans le champ.
  // .trim() → supprime les espaces au début et à la fin.
  //   "  Faire les courses  " → "Faire les courses"
  //   "   " → "" (chaîne vide)
  const text = taskInput.value.trim();

  // Si le texte est vide → on ne fait rien, juste signaler l'erreur.
  // !text est vrai car "" est "falsy" en JavaScript.
  if (!text) {
    taskInput.focus();

    // Bordure rouge pour signaler l'erreur
    taskInput.style.borderColor = 'red';

    // setTimeout → exécute une action APRÈS un délai (en millisecondes).
    // Ici : remet la bordure à la normale après 1 seconde (1000ms).
    setTimeout(() => taskInput.style.borderColor = '', 1000);

    return; // On sort de la fonction, rien n'est ajouté
  }

  // Crée un OBJET tâche avec 3 propriétés.
  // Un objet JavaScript : { clé: valeur, clé: valeur }
  const nouvelleTache = {
    id:   generateId(), // Identifiant unique
    text: text,         // Le texte saisi
    done: false         // Pas encore terminée
  };

  // .unshift() → ajoute au DÉBUT du tableau.
  // (contrairement à .push() qui ajoute à la fin)
  // → La nouvelle tâche apparaît EN PREMIER dans la liste.
  tasks.unshift(nouvelleTache);

  sauvegarder();    // Sauvegarde dans LocalStorage
  afficherTaches(); // Rafraîchit l'affichage

  taskInput.value = ''; // Vide le champ
  taskInput.focus();    // Remet le curseur dans le champ
}

// COCHER / DÉCOCHER une tâche
// @param id → l'identifiant unique de la tâche à modifier
function toggleTache(id) {

  // .find() → retourne le PREMIER élément du tableau qui correspond.
  // Ici : la tâche dont l'id correspond à celui passé en paramètre.
  const tache = tasks.find(t => t.id === id);

  if (tache) {
    // L'opérateur ! inverse un booléen :
    // !false → true  (non terminée → terminée)
    // !true  → false (terminée → non terminée)
    tache.done = !tache.done;

    sauvegarder();
    afficherTaches();
  }
}

// SUPPRIMER une tâche
// @param id → l'identifiant unique de la tâche à supprimer
function supprimerTache(id) {

  // .filter() → crée un NOUVEAU tableau avec toutes les tâches
  // SAUF celle dont l'id correspond.
  // !== signifie "n'est PAS égal à"
  // Exemple : tasks = [A, B, C] → supprimerTache(B.id) → tasks = [A, C]
  tasks = tasks.filter(t => t.id !== id);

  sauvegarder();
  afficherTaches();
}

// EFFACER toutes les tâches terminées
function effacerTerminees() {
  // Garde seulement les tâches NON terminées (!t.done)
  tasks = tasks.filter(t => !t.done);

  sauvegarder();
  afficherTaches();
}


// ── 7. ÉVÉNEMENTS ────────────────────────────────────────────
//
//  addEventListener(typeÉvénement, fonctionÀExécuter)
//  → "Quand cet événement se produit sur cet élément, exécute cette fonction"
//
//  CONCEPT CLÉ : La Délégation d'Événements
//  → Au lieu d'un événement par tâche (100 tâches = 100 événements),
//    on met UN SEUL événement sur le parent (le <ul>).
//  → Plus performant et fonctionne pour les tâches ajoutées après coup.
// ────────────────────────────────────────────────────────────

// Clic sur le bouton "Ajouter"
addBtn.addEventListener('click', ajouterTache);

// Touche Entrée dans le champ de saisie
// L'objet "e" (event) contient les infos sur l'événement.
// e.key → le nom de la touche appuyée ("Enter", "Escape", "a"...)
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') ajouterTache();
});

// DÉLÉGATION D'ÉVÉNEMENTS — clics sur les tâches
// e.target → l'élément exact qui a été cliqué.
// .closest('.task-item') → remonte dans les parents jusqu'à trouver un <li>.
taskList.addEventListener('click', (e) => {

  // Trouve le <li> parent de ce qui a été cliqué
  const li = e.target.closest('.task-item');

  // Si clic en dehors d'une tâche → on ignore
  if (!li) return;

  // Récupère l'id de la tâche depuis l'attribut data-id
  const id = li.dataset.id;

  if (e.target.type === 'checkbox') {
    // Clic sur la case à cocher → cocher/décocher
    toggleTache(id);
  } else if (e.target.classList.contains('delete-btn') ||
             e.target.closest('.delete-btn')) {
    // Clic sur le bouton supprimer (🗑)
    supprimerTache(id);
  }
});

// Clics sur les boutons de filtre
// filterBtns est une NodeList → .forEach() pour parcourir chaque bouton.
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // 1. Retire "active" de tous les boutons
    filterBtns.forEach(b => b.classList.remove('active'));
    // 2. Ajoute "active" sur le bouton cliqué
    btn.classList.add('active');
    // 3. Met à jour le filtre actif
    // btn.dataset.filter → lit l'attribut data-filter du bouton HTML
    currentFilter = btn.dataset.filter;
    // 4. Rafraîchit l'affichage avec le nouveau filtre
    afficherTaches();
  });
});

// Bouton "Effacer terminées"
clearDone.addEventListener('click', effacerTerminees);

// Bouton thème 🌙/☀️
// .classList.toggle('dark') → ajoute "dark" si absent, retire si présent.
// → C'est comme un interrupteur ON/OFF.
// Quand <body> a la classe "dark" → le CSS body.dark { } s'active.
toggleTheme.addEventListener('click', () => {
  document.body.classList.toggle('dark');

  // Change l'emoji selon le thème actuel
  toggleTheme.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';

  // Sauvegarde la préférence de thème
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});


// ── 8. INITIALISATION AU DÉMARRAGE ──────────────────────────
//
//  'DOMContentLoaded' → se déclenche quand tout le HTML est chargé.
//  C'est le bon moment pour charger les données et afficher les tâches.
//
//  Si on ne l'utilise pas et que le script est en haut du <body>,
//  JavaScript essaierait de manipuler des éléments inexistants → erreur !
//  Ici le script est en bas du <body>, donc c'est une sécurité en plus.
// ────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {

  // 1. Charge les tâches depuis LocalStorage
  //    Première visite → tableau reste vide [].
  //    Visites suivantes → tâches récupérées.
  charger();

  // 2. Affiche les tâches dans la page
  afficherTaches();

  // 3. Restaure le thème préféré de l'utilisateur
  const theme = localStorage.getItem('theme');
  if (theme === 'dark') {
    document.body.classList.add('dark');
    toggleTheme.textContent = '☀️';
  }
});


// ═══════════════════════════════════════════════════════════════
//  RÉSUMÉ DU FLUX DE L'APPLICATION :
//
//  1. Page charge → DOMContentLoaded
//  2. charger() récupère les tâches depuis LocalStorage
//  3. afficherTaches() les affiche dans le HTML
//  4. L'utilisateur interagit (ajouter, cocher, supprimer, filtrer)
//  5. L'action modifie le tableau "tasks"
//  6. sauvegarder() écrit le nouveau tableau dans LocalStorage
//  7. afficherTaches() reconstruit l'affichage
//  8. → Retour à l'étape 4 (cycle infini d'interactions)
// ═══════════════════════════════════════════════════════════════