# LSINC1201_ProjetFinal

Techniques d'interaction et de visualisation: construction d'une  visualisation interactive en D3 accompagnée d'une démarche de conception centrée utilisateur.

## Jeu de données

Budget Participatif de Paris (Paris Open Data)

## Membres

- Belbachir Lallia
- Benidir Nadine

## Lancer la visualisation

### Prérequis

- Avoir un navigateur web (chrome, edge, firefox,...ect)
- Avoir l'extension Live Server de Visual Studio Code pour pouvoir ouvrir un serveur local

### Exécution 
 1. Cloner ou télécharger le dépôt GitHub 
 2. Ouvrir le dossier du projet dans Visual Studio Code 
 3. Aller dans le répertoire `source` puis ouvrir le fichier `index.html` avec Live Server 
 4. Le navigateur s'ouvrira automatiquement à l'adresse locale du projet
 5. La visualisation est alors accessible et interactive

 ### Structure du projet

- `index.html` : point d'entrée de la visualisation
- `source/js/script.js` : chargement des données et coordination des visualisations
- `source/js/carte.js` : carte interactive des arrondissements
- `source/js/treemap.js` : treemap des budgets
- `source/js/budget.js` : budget par direction pilote
- `source/js/charts.js` : graphiques sur l'avancement des opérations
- `source/js/filtres.js` : gestion des filtres
- `source/css/style.css` : mise en page et style
- `source/data/` : jeux de données
- `source/python/nettoyage.py` : prétraitement des données