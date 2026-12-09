//Gestion des filtres et de la réinitialisation

let clickOnarrondissement = null; //aucun arrondissement cliqué

    
    const filtreThematique = d3.select("#filtre-thematique");
    const filtreDateDebut = d3.select("#date-debut");
    const filtreDateFin = d3.select("#date-fin");

    //convertit la valeur de date choisie dans le filtre en objet Date
    function convertirDateFiltre(valeur) {
        if (!valeur) 
            return null;
        const d = new Date(valeur + "T00:00:00");
        if (Number.isNaN(d.getTime())) {
            return null;
        } 
        else {
            return d;
        }
    }

    //lit la colonne "date_debut_etudes" produite par le script pandas (ex. "2021-06-01")
    function lireDateOperation(operation) {
        let dateBrut;

        if(operation.date_debut_etudes === null || operation.date_debut_etudes === undefined){
            dateBrut = "";
        }
        else{
            dateBrut = operation.date_debut_etudes;
        }
        dateBrut = dateBrut.toString().trim();

        if (!dateBrut) 
            return null;

        // Gère "YYYY-MM-DD", "YYYY-MM" ou "YYYY" si jamais
        if (/^\d{4}-\d{2}$/.test(dateBrut)) {
            return new Date(dateBrut + "-01T00:00:00");
        }
        if (/^\d{4}$/.test(dateBrut)) {
            return new Date(dateBrut + "-01-01T00:00:00");
        }

        const d = new Date(dateBrut + "T00:00:00");
        if (Number.isNaN(d.getTime())) {
            return null;
        } 
        else {
            return d;
        }
    }

    //application de tout les filtres actifs sur allOperation
    function graphUpdate() {

        let themeChoisi;
        if (filtreThematique.node()) {
            themeChoisi = filtreThematique.node().value;
        } 
        else {
            themeChoisi = "Toutes";
        }

        const valeurDateDebut = filtreDateDebut.node().value;
        const dateDebut = convertirDateFiltre(valeurDateDebut);

        const valeurDateFin = filtreDateFin.node().value;
        const dateFin = convertirDateFiltre(valeurDateFin);

        //tous les filtres SAUF la thématique : le treemap garde ainsi toutes ses thématiques
        const operationsSansTheme = allOperations.filter(operation => {
            const arrondissementCorrespond = 
                clickOnarrondissement === null ||
                operation.arrondissement === clickOnarrondissement;

            const dateOperation = lireDateOperation(operation);

            //les opération sans dates sont garder si on peut déterminer une période, sinon on les ignores
            const periodeComplete = (valeurDateDebut === "" || valeurDateDebut <= "2015-01-01") && (valeurDateFin === "" || valeurDateFin >= "2027-04-30");
            let apresDebut;
            let avantFin;
            if (dateOperation === null) {
                apresDebut = periodeComplete;
                avantFin = periodeComplete;
            }
            else {
                apresDebut = !dateDebut || dateOperation >= dateDebut;
                avantFin = !dateFin || dateOperation <= dateFin;
            }
                
            return arrondissementCorrespond && apresDebut && avantFin;
        });

        //application du filtre thématique pour les autres vues
        const operationsFiltrees = operationsSansTheme.filter(operation => {
            return themeChoisi === "Toutes" || operation.thematique === themeChoisi;
        });

        afficherTreemap(operationsSansTheme, themeChoisi);
        afficherAvancement(operationsFiltrees);
        afficherBudget(operationsFiltrees);
    }

    function initialiserFiltres(){
        filtreThematique.on("change", graphUpdate);
        filtreDateDebut.on("change", graphUpdate);
        filtreDateFin.on("change", graphUpdate);

        d3.select("#réinitialiser_button").on("click", () => {
            clickOnarrondissement = null;
            d3.selectAll(".arrondissement").classed("choisi", false);

            if (filtreThematique.node()) 
                filtreThematique.node().value = "Toutes";
            if (filtreDateDebut.node()) 
                filtreDateDebut.node().value = "2015-01-01";
            if (filtreDateFin.node()) 
                filtreDateFin.node().value = "2027-04-30";

            graphUpdate();
    
        });
    }