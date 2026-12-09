function afficherBudget(operations){
    const budgets = d3.rollup(
        //on sum le budget des opér. par direction et par échelle => budget = [direction, echelle]
        operations,
        lignes => d3.sum(lignes, d => d.budget_par_operation),
        d => d.direction_pilote, 
        d => d.echelle_budget
    );
    
    // creation d'un tableau utilisable par notre visu
    //pour chaque direction savoir budget total, celui gérer par l'arrondissement et celui par les parisiens
    const directions = [];
    for(const[nom, parEchelle] of budgets){
        const parisien = parEchelle.get("Budget participatif parisien") || 0;
        const total = d3.sum(Array.from(parEchelle.values()));

        directions.push({
            nom: nom,
            arrondissement: total - parisien,
            parisien: parisien,
            total: total
        });
    }
    directions.sort((a, b) => b.total - a.total);

    //par soucis de clarté pour la visu, seuls 8 direction affiché, le reste regroupé
    const affichees = directions.slice(0, 8);
    const regrouper = directions.slice(8);
    if(regrouper.length > 0){
        affichees.push({
            nom: "Autres directions (" + regrouper.length + ")",
            arrondissement: d3.sum(regrouper, d=> d.arrondissement),
            parisien: d3.sum(regrouper, d=> d.parisien),
            total: d3.sum(regrouper, d=> d.total)
        });
    }

    //gestion erreur: situation: pas d'opérations!
    d3.select("#budget").selectAll(".message-vide").remove();
    if (affichees.length === 0) {
        d3.select("#budget")
        .append("p")
        .attr("class", "message-vide")
        .text("Aucune opération pour ce choix.");
    }

    //gestion des proportions de nos barres:
    const maxi = d3.max(affichees, d=> d.total) || 1;
    const largeur = d3.scaleLinear()
                    .domain([0, maxi]) 
                    .range([0, 100]);

    //fonction qui gère l'affichage des montants, au lieu de 1100023, on a 1,1M€
    function enEuro(valeur){
        let decimale = 1;
        if(valeur < 1000000){
            decimale = 2;
        }
        return (valeur/1000000).toLocaleString("fr-BE", {maximumFractionDigits: decimale}) + " M€";

    }
    //Affiche le budget total
    const totalBudget = d3.sum(directions, direction => direction.total);

        d3.select("#total-budget")
            .text(`(${enEuro(totalBudget)})`);

    //affichage au survol(title) des budgets
    const lignes = d3.select("#budget")
                  .selectAll(".ligne-budget")
                  .data(affichees, d=> d.nom)
                  .join("div") 
                  .attr("class", "ligne-budget")
                  .attr("title", d=> d.nom + " : " + enEuro(d.total)
                        + " (arrondissement " + enEuro(d.arrondissement)
                        + ", parisien " + enEuro(d.parisien) + ")");

    
    //raccourcissement du nom pour + de clareté
    lignes.selectAll(".texte-budget")
          .data(d => [d])
          .join("span")
          .attr("class", "texte-budget")
          .text(d => d.nom.replace(/^Direction (des |de la |de l’ |du |de )/, ""));

    const zones = lignes.selectAll(".zone-budget")
                        .data(d => [d])
                        .join("div")
                        .attr("class", "zone-budget");

    const pistes = zones.selectAll(".piste-budget")
                        .data(d => [d])
                        .join("div")
                        .attr("class", "piste-budget");

    pistes.selectAll(".barre-budget-arrondissement")
          .data(d => [d])
          .join("div")
          .attr("class", "barre-budget-arrondissement")
          .style("width", d => `${largeur(d.arrondissement)}%`);

    pistes.selectAll(".barre-budget-parisien")
          .data(d => [d])
          .join("div")
          .attr("class", "barre-budget-parisien")
          .style("width", d => `${largeur(d.parisien)}%`);

    zones.selectAll(".montant-budget")
         .data(d => [d])
         .join("span")
         .attr("class", "montant-budget")
         .text(d => enEuro(d.total));

}