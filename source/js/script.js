//chargement des csv

let allOperations = []; //mémoire des opér du csv

Promise.all([
    d3.csv("data/dataset_final.csv"), 
    d3.dsv(";", "data/arrondissements.csv")])
    .then(([projets, arrondissements]) => {
        allOperations = projets;
        creationParis(arrondissements, allOperations);
        initialiserFiltres();
        graphUpdate();
    });