window.onload = function() {

  // Constantes de la grille et des formes
  const LARGEUR_GRILLE = 12;  // Nombre de cases en largeur
  const HAUTEUR_GRILLE = 20;  // Nombre de cases en hauteur
  const CARREAU = 25;         // Taille en pixels d'une case de la grille
  const LARGEUR_GRILLE_NEXT = 6;  // Largeur en cases pour la prochaine forme
  const HAUTEUR_GRILLE_NEXT = 6;  // Hauteur en cases pour la prochaine forme

  // Position initiale de la forme
  const X_INITIAL = 6;
  const Y_INITIAL = 0;

  // Variables globales
  var canvas;                 // Canvas pour dessiner la grille et les formes
  var ctx;                    // Contexte du canvas
  var grille = new Array(LARGEUR_GRILLE); // Grille de jeu
  var formeSuivante;           // La prochaine forme à afficher
  var formX = X_INITIAL;       // Position X actuelle de la forme
  var formY = Y_INITIAL;       // Position Y actuelle de la forme
  var numForme = 0;            // Numéro de la forme actuelle
  var rotation = 0;            // Rotation actuelle de la forme
  let delay = 500;             // Délai pour le rafraîchissement du canvas (en ms)
  let ctrLignes = 0;  // Compteur de lignes effacées
  let jeuEnCours = true;  // Variable pour contrôler l'état du jeu
  let niveau = 1; // Niveau initial
  let dropInterval = getDropInterval(niveau); // Correspond à 800 ms pour niveau 0
  let compteurPoints = 0;

  const backgroundImages = [
    
   
     'images/zelda.jpg', // Image 1
     'images/1600px-The_Super_Mario_Bros.webp', // Image 2
    'images/zelda.jpg',  // Image 3
    'images/H2x1_SNES_SuperMarioKart.jpg',  // Image 3
     'images/flashback-remastered-edition-switch-2522db76.jpg',
     'images/zelda.jpg', // Image 1
     'images/Prince-of-Persia-FI-e1412659018980.webp', // Image 2
    'images/zelda.jpg',  // Image 3
    'images/H2x1_SNES_SuperMarioKart.jpg',  // Image 3
     'images/flashback-remastered-edition-switch-2522db76.jpg',
     'images/zelda.jpg', // Image 1
     'images/1600px-The_Super_Mario_Bros.webp', // Image 2
    'images/zelda.jpg',  // Image 3
    'images/H2x1_SNES_SuperMarioKart.jpg',  // Image 3
     'images/flashback-remastered-edition-switch-2522db76.jpg',
   
// Ajoute d'autres images si nécessaire, sans virgule après la dernière entrée
];

  var currentBackgroundIndex = 0; // Index de l'image actuelle

  

  // Définition des formes avec leurs différentes rotations
  var forme = [
  // Forme T
  [
      [[0,0,0], [1,1,1], [0,1,0]],
      [[0,1,0], [1,1,0], [0,1,0]],
      [[0,1,0], [1,1,1], [0,0,0]],
      [[0,1,0], [0,1,1], [0,1,0]]
  ],
  // Forme Z
  [
      [[0,0,0], [1,1,0], [0,1,1]],
      [[0,1,0], [1,1,0], [1,0,0]]
  ],
  // Forme S
  [
      [[0,0,0], [0,1,1], [1,1,0]],
      [[1,0,0], [1,1,0], [0,1,0]]
  ],
  // Forme L
  [
      [[0,0,0], [1,1,1], [1,0,0]],
      [[1,1,0], [0,1,0], [0,1,0]],
      [[0,0,1], [1,1,1], [0,0,0]],
      [[0,1,0], [0,1,0], [0,1,1]]
  ],
  // Forme J
  [
      [[0,0,0], [1,1,1], [0,0,1]],
      [[0,1,0], [0,1,0], [1,1,0]],
      [[1,0,0], [1,1,1], [0,0,0]],
      [[0,1,1], [0,1,0], [0,1,0]]
  ],
  // Forme O (carré, ne change pas de rotation)
  [
      [[1,1], [1,1]]
  ],
  // Forme I
  [
      [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]],
      [[0,0,1,0], [0,0,1,0], [0,0,1,0], [0,0,1,0]]
  ]
];

  let particules = []; // Tableau contenant les particules

  // Structure de données pour les particules
  class Particule {
      constructor(x, y, couleur) {
          this.x = x;
          this.y = y + CARREAU;
          this.couleur = couleur;
          this.vx = (Math.random() - 0.5) * 4; // Vitesse horizontale aléatoire
          this.vy = Math.random() * -3;        // Vitesse verticale initiale (vers le haut)
          this.gravity = 0.1;                  // Gravité qui affecte la particule
          this.life = 30;                      // Durée de vie de la particule
          this.size = Math.random() * 3 + 2;   // Taille aléatoire de la particule
      }

      // Mise à jour de la position de la particule
      update() {
          this.x += this.vx;
          this.y += this.vy;
          this.vy += this.gravity;  // Applique la gravité
          this.life--;              // Réduit la durée de vie
      }

      // Dessin de la particule sur le canvas
      draw(ctx) {
          ctx.fillStyle = this.couleur;
          ctx.fillRect(this.x, this.y, this.size, this.size);
      }
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Initialisation de la grille de jeu
  function initGrille() {
      for (let x = 0; x < LARGEUR_GRILLE; x++) {
          grille[x] = new Array(HAUTEUR_GRILLE); // Création d'un tableau 2D
          for (let y = 0; y < HAUTEUR_GRILLE; y++) {
              grille[x][y] = -1; // Initialisation des cases à -1 (vide)
          }
      }
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Fonction pour copier la forme actuelle dans la grille
  function copierFormeDansLaGrille() {
      for (let x = 0; x < forme[numForme][rotation].length; x++) {
          for (let y = 0; y < forme[numForme][rotation].length; y++) {
              if (forme[numForme][rotation][y][x] === 1) {
                  grille[formX + x][formY + y] = numForme; // Copier la forme dans la grille

                  // Couleurs des formes
              const couleurContour = couleursFormes[numForme][1];
              const couleurRemplissage = couleursFormes[numForme][0];

                  const posX = (formX + x) * CARREAU;
              const posY = (formY + y) * CARREAU;
                   drawCarreauAvecDegradeEtReflet(ctx, posX, posY, couleurContour, couleurRemplissage);
              }
          }
      }
      // console.table(grille); // Affichage de la grille pour vérification
  }

 // Fonction pour dessiner une forme
      function drawForme() {
          for (let x = 0; x < forme[numForme][rotation].length; x++) {
              for (let y = 0; y < forme[numForme][rotation].length; y++) {
                  if (forme[numForme][rotation][y][x] === 1) {
                      // Couleurs des formes
                      const couleurContour = couleursFormes[numForme][1];
                      const couleurRemplissage = couleursFormes[numForme][0];

                      const posX = (formX + x) * CARREAU;
                      const posY = (formY + y) * CARREAU;

                      // Dessin du carreau avec ombre et reflet
                      drawCarreauAvecDegradeEtReflet(ctx, posX, posY, couleurContour, couleurRemplissage);
                          
                  }
              }
          }
      }

  /////////////////////////////////////////////////
  // fonction qui marche dans le nextctx
  function drawCarreauAvecDegradeEtReflet(contexte, x, y, contour, remplissage) {
      // Vérifie que les couleurs sont des chaînes
      if (typeof contour !== 'string' || typeof remplissage !== 'string') {
          console.error("Les couleurs doivent être des chaînes : ", contour, remplissage);
          return; // Sort de la fonction si ce n'est pas le cas
      }

      // Ajuster le contour pour être plus sombre
      const contourSombre = ajusterCouleur(remplissage, 0.9);  // Couleur plus foncée pour le contour

      // Dessiner le contour
      contexte.fillStyle = contourSombre;
      contexte.fillRect(x, y, CARREAU, CARREAU);  // Dessiner le contour

      // Dessiner le remplissage
      contexte.fillStyle = remplissage;
      contexte.fillRect(x + 1, y + 1, CARREAU - 2, CARREAU - 2);  // Remplissage avec une marge

      // Dessiner un reflet en triangle dans le coin supérieur gauche
      const refletColor = "rgba(255, 255, 255, 0.4)";  // Blanc transparent pour le reflet
      contexte.fillStyle = refletColor;
      contexte.beginPath();
      contexte.moveTo(x + 1, y + 1);  // Coin supérieur gauche
      contexte.lineTo(x + CARREAU, y + 1);  // Coin supérieur droit du triangle
      contexte.lineTo(x + 1, y + CARREAU);  // Coin inférieur gauche du triangle
      contexte.closePath();
      contexte.fill();
  }

  function ajusterCouleur(couleur, facteur) {
          // Convertir la couleur hexadécimale en RGB
      let r = parseInt(couleur.slice(1, 3), 16);
      let g = parseInt(couleur.slice(3, 5), 16);
      let b = parseInt(couleur.slice(5, 7), 16);

      // Ajuster chaque composante (r, g, b) selon le facteur
      r = Math.min(255, Math.max(0, Math.floor(r * facteur)));
      g = Math.min(255, Math.max(0, Math.floor(g * facteur)));
      b = Math.min(255, Math.max(0, Math.floor(b * facteur)));

      // Retourner la nouvelle couleur au format hexadécimal
      return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }


  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Fonction de rafraîchissement du canvas
  let lastDrop = Date.now(); // Enregistre le temps du dernier mouvement vers le bas
  let animationEnCours = false; // Drapeau pour indiquer si une animation est en cours

function refreshCanvas() {
  if (!jeuEnCours) return;  // Arrête le jeu si la variable est à false

  // Efface la grille entière
  ctx.clearRect(0, 0, (LARGEUR_GRILLE * CARREAU), HAUTEUR_GRILLE * CARREAU);

  // Dessine la grille
  drawGrille();

  // Dessine la forme actuelle
  drawForme(numForme, formX, formY, rotation);

  // Animer les particules
  animerParticules();

  // Dessine les particules
  dessinerParticules();

  // Affiche la prochaine forme en dessous du texte "Prochaine forme"
  drawProchaineForme();

  let now = Date.now();
  if (now - lastDrop > dropInterval) {
      formY++; // Met à jour la position Y de la forme pour simuler la chute
      lastDrop = now;

      // Vérifie les collisions
      if (collision()) {
          formY--;  // Remonte la forme si collision

          copierFormeDansLaGrille();  // Copie la forme dans la grille

          // Vérifie les lignes complètes après avoir déposé la forme
          verifierLignes(formY);  // Passer la ligne où la forme a été déposée pour vérifier

          // Remplace la forme actuelle par la prochaine
          numForme = formeSuivante;
          formeSuivante = nouvelleForme();  // Génère une nouvelle forme suivante
          formY = Y_INITIAL;  // Réinitialise la position Y
          formX = X_INITIAL;  // Réinitialise la position X
          rotation = 0;  // Réinitialise la rotation
          
          // Vérifie immédiatement si la nouvelle forme entre en collision (fin de jeu)
          if (collision()) {
              jeuEnCours = false;  // Arrête le jeu si la nouvelle forme entre en collision avec le haut
              ctx.font = "30px Arial";
              ctx.fillStyle = "red";
              ctx.fillText("Game Over", 50, 200);
              return;  // Arrête la fonction
          }
      }
  }

  // Appelle la fonction pour le prochain frame
  requestAnimationFrame(refreshCanvas);
}

  ////////////////////////////////////////////////////
  function mettreAJourAffichage() {
  // Met à jour l'affichage des points
  document.getElementById("pointsDisplay").textContent = "Points : " + compteurPoints;

  // Met à jour l'affichage du niveau
  document.getElementById("levelDisplay").textContent = "Niveau : " + niveau;

  // Met à jour l'affichage des lignes
  document.getElementById("linesDisplay").textContent = "Lignes : " + ctrLignes;
}


  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Fonction de vérification de collision
  function collision() {
      for (let x = 0; x < forme[numForme][rotation].length; x++) {
          for (let y = 0; y < forme[numForme][rotation].length; y++) {
              if (forme[numForme][rotation][y][x] === 1) {
                  const posX = formX + x;
                  const posY = formY + y;

                  // Vérification des collisions avec les bords ou le bas de la grille
                  if ( posX < 0 ||                      // Sortie à gauche
                      posX >= LARGEUR_GRILLE ||        // Sortie à droite
                      posY >= HAUTEUR_GRILLE ||        // Sortie en bas
                      posY < 0 ||                      // Sortie en haut
                      grille[posX][posY] !== -1        // Case déjà occupée dans la grille
                  ) {
                      return true;
                  }
              }
          }
      }
      return false;
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Fonction pour dessiner la grille (avec les formes fixées)
  function drawGrille() {
      for (let x = 0; x < LARGEUR_GRILLE; x++) {
          for (let y = 0; y < HAUTEUR_GRILLE; y++) {
              if (grille[x][y] !== -1) {
                  const couleurContour = couleursFormes[grille[x][y]][1];
                  const couleurRemplissage = couleursFormes[grille[x][y]][0];

                  const posX = x * CARREAU;
                  const posY = y * CARREAU;

              // Dessiner le carreau avec effet de reflet
              drawCarreauAvecDegradeEtReflet(ctx, posX, posY, couleurContour, couleurRemplissage);
              }
          }
      }
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Fonction pour générer une nouvelle forme aléatoire
  function nouvelleForme() {
      return Math.floor(Math.random() * forme.length);
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Fonction dessiner la prochaine forme
function drawProchaineForme() {
  const nextShapeCanvas = document.getElementById("nextShapeCanvas");
  const nextCtx = nextShapeCanvas.getContext("2d");

  // Efface le canvas avant de dessiner la nouvelle forme
  nextCtx.clearRect(0, 0, nextShapeCanvas.width, nextShapeCanvas.height);

  const tailleForme = forme[formeSuivante][0].length;  // Taille de la prochaine forme (ex : 4x4 cases)
  const largeurForme = tailleForme * CARREAU;  // Largeur de la forme en pixels
  const hauteurForme = tailleForme * CARREAU;  // Hauteur de la forme en pixels

  // Calcul des décalages pour centrer la forme
  const offsetX = (nextShapeCanvas.width - largeurForme) / 2;
  const offsetY = (nextShapeCanvas.height - hauteurForme) / 2;

  // Parcourt les cases de la forme suivante
  for (let x = 0; x < forme[formeSuivante][0].length; x++) {
      for (let y = 0; y < forme[formeSuivante][0].length; y++) {
          if (forme[formeSuivante][0][y][x] === 1) {
              const couleurContour = couleursFormes[formeSuivante][1];
              const couleurRemplissage = couleursFormes[formeSuivante][0];

              drawCarreauAvecDegradeEtReflet(nextCtx, offsetX + x * CARREAU, offsetY + y * CARREAU, couleurContour, couleurRemplissage);
          }
      }
  }
}

  
   //////////////////////////////////////////////////////////////////////////////////////////////////
  // Fonction verifier si ligne complète
function verifierLignes(yLigne) {
   let lignesDetruites = 0; // Compteur pour les lignes détruites

  for (let y = 0; y < HAUTEUR_GRILLE; y++) {
      let ligneComplete = true;

      
      for (let x = 0; x < LARGEUR_GRILLE; x++) {
          if (grille[x][y] === -1) { // Si une case est vide (-1)
              ligneComplete = false;
              break; // On peut arrêter la vérification pour cette ligne
          }
      }

      // Si la ligne est complète, on la supprime
      if (ligneComplete) {
          supprimerLigne(y); // Fonction pour supprimer la ligne
          lignesDetruites++; // Incrémente le compteur de lignes détruites
          ctrLignes++; // Incrémente le compteur de lignes
          

          // Incrémenter le niveau toutes les 10 lignes
          if (ctrLignes % 10 === 0) {
              niveau++; // Augmenter le niveau
              dropInterval = getDropInterval(niveau); // Met à jour la vitesse
              console.log(`Niveau: ${niveau}, Vitesse: ${dropInterval}ms`); 
              currentBackgroundIndex = (currentBackgroundIndex + 1) % backgroundImages.length; // Change d'image
            document.body.style.backgroundImage = `url('${backgroundImages[currentBackgroundIndex]}')`; 
        console.log(`url('${backgroundImages[currentBackgroundIndex]}`); 
        console.log(currentBackgroundIndex); 
        updateCouleursFormes(niveau);                               
          }
      }


  }
   // Ajoute les points en fonction du nombre de lignes détruites
  if (lignesDetruites > 0) {
      switch (lignesDetruites) {
          case 1:
              compteurPoints += 40 * niveau;
              break;
          case 2:
              compteurPoints += 100 * niveau;
              break;
          case 3:
              compteurPoints += 300 * niveau;
              break;
          case 4:
              compteurPoints += 1200 * niveau;
              break;
      }
      // Mets à jour l'affichage après chaque modification
          mettreAJourAffichage();
          console.log("Nouveau niveau :", niveau); // Vérifie que le niveau change
      console.log(`Points accumulés : ${compteurPoints}`); // Affiche les points pour vérifier
      // Appelle cette fonction lors de la mise à jour du niveau
      
  }
}

// Fonction pour supprimer une ligne et déplacer toutes les lignes au-dessus vers le bas
function supprimerLigne(ligneASupprimer) {
    // Crée des particules pour chaque bloc de la ligne supprimée
  for (let x = 0; x < LARGEUR_GRILLE; x++) {
      let couleur = couleursFormes[grille[x][ligneASupprimer]][0]; // Récupère la couleur du bloc
      for (let i = 0; i < 10; i++) { // Génère plusieurs particules par bloc
          let particule = new Particule(x * CARREAU, ligneASupprimer * CARREAU, couleur);
          particules.push(particule); // Ajoute la particule au tableau
      }
  }
  // Décaler toutes les lignes au-dessus vers le bas
  for (let y = ligneASupprimer; y > 0; y--) {
      for (let x = 0; x < LARGEUR_GRILLE; x++) {
          grille[x][y] = grille[x][y - 1]; // Copier la ligne au-dessus
          }
  }

  // Réinitialiser la première ligne
  for (let x = 0; x < LARGEUR_GRILLE; x++) {
      grille[x][0] = -1; // Vide la première ligne
  }

}

function animerParticules() {
  // Mise à jour de chaque particule
  for (let i = particules.length - 1; i >= 0; i--) {
      particules[i].update(); // Met à jour la position de la particule
      if (particules[i].life <= 0) {
          particules.splice(i, 1); // Supprime les particules dont la durée de vie est écoulée
      }
  }
}

function dessinerParticules() {
  // Dessine chaque particule
  particules.forEach(particule => particule.draw(ctx));
}


//////////////////////////////////////////////////////////////////////////////////////////////////
  // Vitesse du gérer par dropinterval et le niveau du jeux

          function getDropInterval(niveau) {
  // Liste des intervalles en millisecondes correspondant aux niveaux 0 à 9
  const intervals = [800,800, 717, 633, 550, 467, 383, 300, 217, 133, 100];
  
  if (niveau >= 29) {
      return 17; // Niveau 29+ : 0.017 secondes (17 ms)
  } else if (niveau >= 19) {
      return 33; // Niveau 19-28 : 0.033 secondes (33 ms)
  } else if (niveau >= 16) {
      return 50; // Niveau 16-18 : 0.050 secondes (50 ms)
  } else if (niveau >= 13) {
      return 67; // Niveau 13-15 : 0.067 secondes (67 ms)
  } else if (niveau >= 10) {
      return 83; // Niveau 10-12 : 0.083 secondes (83 ms)
  } else {
      // Pour les niveaux 0 à 9
      return intervals[niveau];
  }
}

//////////////////////////////////////////////////////////////////////////////////////////////////
  // nouvelle couleurs par niveaux
// Couleurs des formes acidulé
  var couleursFormes = [
      ["#ff6961", "#990000"], // Forme 0
      ["#ffb480", "#009900"], // Forme 1
      ["#f8f38d", "#000099"], // Forme 2
      ["#42d6a4", "#999900"], // Forme 3
      ["#08cad1", "#990099"], // Forme 4
      ["#59adf6", "#009999"], // Forme 5
      ["#9d94ff", "#994D00"]  // Forme 6
  ];
function updateCouleursFormes(niveau) {
    if (niveau >= 2) {
        couleursFormes = [
            ["#FF5733", "#C70039"],
            ["#FFC300", "#FF5733"],
            ["#DAF7A6", "#FFC300"],
            ["#900C3F", "#581845"],
            ["#28B463", "#138D75"],
            ["#3498DB", "#2E86C1"],
            ["#F39C12", "#D35400"]
        ];
    }

    if (niveau >= 3) {
        couleursFormes = [
            ["#2FEB80", "#009933"],
            ["#EBA62F", "#996600"],
            ["#2FEBEB", "#006699"],
            ["#EB742F", "#996600"],
            ["#509696", "#660066"],
            ["#4B6B59", "#006666"],
            ["#6B5F4B", "#663300"]
        ];
    }

    if (niveau >= 4) {
        couleursFormes = [
            ["#A87188", "#006633"],
            ["#7182A8", "#664400"],
            ["#A89770", "#004466"],
            ["#71A873", "#664400"],
            ["#534E42", "#440044"],
            ["#534E42", "#004444"],
            ["#332028", "#442200"]
        ];
    }

    if (niveau >= 5) {
        couleursFormes = [
            ["#A87188", "#006633"],
            ["#7182A8", "#664400"],
            ["#A89770", "#004466"],
            ["#71A873", "#664400"],
            ["#534E42", "#440044"],
            ["#534E42", "#004444"],
            ["#332028", "#442200"]
        ];
    }

    if (niveau >= 6) {
        couleursFormes = [
            ["#A8B5AC", "#990000"],
            ["#A4AEA6", "#009900"],
            ["#919A97", "#000099"],
            ["#3B484E", "#999900"],
            ["#1C2426", "#990099"],
            ["#081319", "#009999"],
            ["#000000", "#994D00"]
        ];
    }

    if (niveau >= 7) {
        couleursFormes = [
            ["#e1287e", "#990000"],
            ["#f34f85", "#009900"],
            ["#081693", "#000099"],
            ["#745399", "#999900"],
            ["#848ca4", "#990099"],
            ["#242c44", "#009999"],
            ["#000000", "#994D00"]
        ];
    }

    if (niveau >= 8) {
        couleursFormes = [
            ["#95F0E9", "#990000"],
            ["#BDA69B", "#009900"],
            ["#F06972", "#000099"],
            ["#99B0AE", "#999900"],
            ["#8A766B", "#990099"],
            ["#4C706E", "#009999"],
            ["#573E32", "#994D00"]
        ];
    }

    if (niveau >= 9) {
        couleursFormes = [
            ["#EB69F0", "#990000"],
            ["#69F0D6", "#009900"],
            ["#F06972", "#000099"],
            ["#69F08A", "#999900"],
            ["#9B787A", "#990099"],
            ["#706070", "#009999"],
            ["#60706D", "#994D00"]
        ];
    }

    if (niveau >= 10) {
        couleursFormes = [
            ["#1C34ED", "#990000"],
            ["#1CED52", "#009900"],
            ["#EE1C25", "#000099"],
            ["#EDBE1C", "#999900"],
            ["#984549", "#990099"],
            ["#565C8B", "#009999"],
            ["#886752", "#994D00"]
        ];
    }

    if (niveau >= 12) {
        couleursFormes = [
            ["#17646B", "#990000"],
            ["#16383A", "#009900"],
            ["#B88F73", "#000099"],
            ["#FCD2B5", "#999900"],
            ["#E27831", "#990099"],
            ["#5C2A0D", "#009999"],
            ["#2E1612", "#994D00"]
        ];
    }
    // Ajouter d'autres niveaux si nécessaire
}
  
  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Fonction d'initialisation du canvas et de la grille
  function init() {
      // Création du canvas
      canvas = document.createElement('canvas');
      canvas.width = (LARGEUR_GRILLE * CARREAU);
      canvas.height = HAUTEUR_GRILLE * CARREAU;
      ctx = canvas.getContext('2d');
      // Ajout du canevas à la div
      const container = document.getElementById('canvasContainer');
      container.appendChild(canvas);

      // Initialisation de la grille et des formes
      initGrille();
      numForme = nouvelleForme();
      formeSuivante = nouvelleForme();

      // Initialisation du canvas pour la prochaine forme avec la taille adaptée
      const nextShapeCanvas = document.getElementById("nextShapeCanvas");
      nextShapeCanvas.width = LARGEUR_GRILLE_NEXT * CARREAU;  // 4x4 cases
      nextShapeCanvas.height = HAUTEUR_GRILLE_NEXT * CARREAU; // 4x4 cases
      const nextCtx = nextShapeCanvas.getContext("2d");

      refreshCanvas(); // Début de la boucle de rafraîchissement
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////
  // Gestion des événements clavier
  window.addEventListener("keydown", function (event) {
      switch (event.key) {
          case "ArrowRight":
              formX++;
              if (collision()) formX--;
              break;
          case "ArrowLeft":
              formX--;
              if (collision()) formX++;
              break;
          case "ArrowDown":
              formY++;
              if (collision()) formY--;
              break;
          case "ArrowUp":
              rotation = (rotation + 1) % forme[numForme].length;
              if (collision()) rotation = (rotation - 1 + forme[numForme].length) % forme[numForme].length;
              break;
      }
  });

  // Lancement du jeu
  init();
};
