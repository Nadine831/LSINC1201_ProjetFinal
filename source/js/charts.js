//compter les operations

function afficherAvancement(operations) {
    const etapes = [
        "Non démarré", "Études", "Procédures",
        "Travaux", "Livraison", "Terminé", "Abandonné"
    ];

    const effectifs = d3.rollup(
        operations,
        lignes => lignes.length,
        d => d.abandon === "1" ? 6 : +d.rang_avancement
    );

    const donnees = etapes.map((etape, rang) => ({
        etape: etape,
        nombre: effectifs.get(rang) ?? 0
    }));

    

    const total = d3.sum(donnees, d => d.nombre);
    
    //Affiche le nombre des opérations par thématique 
    const motOperation = total === 1 ? "opération" : "opérations";
    d3.select("#total-avancement")
        .text(`(${total} ${motOperation})`);
    
        const maximum = d3.max(donnees, d => d.nombre) || 1;

    const largeur = d3.scaleLinear()
        .domain([0, maximum])
        .range([0, 100]);

    const formatPourcentage = new Intl.NumberFormat("fr-BE", {
        style: "percent",
        maximumFractionDigits: 1
    });

    const lignes = d3.select("#avancement")
        .selectAll(".ligne-avancement")
        .data(donnees)
        .join("div")
        .attr("class", "ligne-avancement");

    lignes.classed("abandonne", d => d.etape === "Abandonné");
    lignes.attr("title", d => d.etape + " : " + d.nombre + " opérations");

    lignes.selectAll(".texte-avancement")
        .data(d => [d])
        .join("span")
        .attr("class", "texte-avancement")
        .text(d => d.etape);

    const zones = lignes.selectAll(".zone-avancement")
        .data(d => [d])
        .join("div")
        .attr("class", "zone-avancement");

    zones.selectAll(".barre-avancement")
        .data(d => [d])
        .join("div")
        .attr("class", "barre-avancement")
        .style("width", d => `${largeur(d.nombre)}%`);

    zones.selectAll(".pourcentage-avancement")
        .data(d => [d])
        .join("span")
        .attr("class", "pourcentage-avancement")
        .text(d => formatPourcentage.format(total ? d.nombre / total : 0));

}