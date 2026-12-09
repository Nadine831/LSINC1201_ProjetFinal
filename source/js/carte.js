//création d'une vue innovante: carte interactive de paris et ses arrondissements

const largeurCarte = 500;
const hauteurCarte = 300;

//svg carte + viewbox(redimension proportionnelle)
const svgCarte = d3.select("#carte")
                 .append("svg")
                 .attr("viewBox", `0 0 ${largeurCarte} ${hauteurCarte + 70}`);

function creationParis(arrondissements, projets){
    //rollup(data, reducer, key1, key2…)
    //regroupe opération par arrondissement et compte combien dans chacun
    const nbOperations = d3.rollup(
        projets,
        operations => operations.length,
        operation => operation.arrondissement
    );
    //création de séquence bleu dégradé qui s'étend en fonction du nbre d'opérations
    const couleur = d3.scaleSequential()
                    .domain([0, d3.max(Array.from(nbOperations.values()))])
                    .interpolator(d3.interpolateBlues);

    //Transforme chaque ligne d'arrondissements.csv en objet GeoJSON ("Feature")
    const contours = [];
    for(const arrondissement of arrondissements){
        const contour = {
            type: "Feature",
            geometry: JSON.parse(arrondissement["Geometry"]),
            properties: {
                nom: arrondissement["Nom de l’arrondissement"],
                code: arrondissement["Numéro d’arrondissement INSEE"]
            }
        };
        contours.push(contour);
    }

    //Rassemble tous les arrondissements pour caler la projection Mercator sur la taille choisie
    const paris = { type: "FeatureCollection", features: contours };
    const projection = d3.geoMercator().fitSize([largeurCarte, hauteurCarte], paris);
    const chemin = d3.geoPath().projection(projection);

    // dessine chaque arrondissement
    const formes = svgCarte.selectAll("path")
                   .data(contours)
                   .join("path")
                   .attr("class", "arrondissement")
                   .attr("d", chemin)
                   .attr("fill", d => couleur(nbOperations.get(d.properties.code) || 0))
                   .attr("stroke", "white");

    // ajoute num de l'arrondissement au centre (arr.12 a une forme bizarre)
    svgCarte.selectAll(".numero-arrondissement")
            .data(contours)
            .join("text")
            .attr("class", "numero-arrondissement")
            .attr("x", d => {
                const centre = chemin.centroid(d);
                let positionX = centre[0];
                if(d.properties.code === "75112"){
                    positionX -= 50;
                }
                return positionX;
            })
            .attr("y", d => {
                const centre = chemin.centroid(d);
                return centre[1];
            })
            .text(d => {
                const numero = Number(d.properties.code.slice(-2));
                return numero === 1 ? "1er" : numero + "e";});


    //infobulle au survol(nom + nbre opérations)
    formes.append("title")
          .text(d => d.properties.nom.replace(/ardt\.?/gi, "arr.") + " : "
                + (nbOperations.get(d.properties.code) || 0)
                + " opérations");

    // Dégradé utilisé dans la légende sous la carte
    const degrade = svgCarte.append("defs")
                    .append("linearGradient")
                    .attr("id", "degrade-carte");

    //création des couleurs pour le dégradé
    for (let i = 0; i <= 10; i++) {
        degrade.append("stop")
               .attr("offset", (i * 10) + "%")
               .attr("stop-color", d3.interpolateBlues(i / 10));
    }

    // Groupe légende sous la carte
    const legende = svgCarte.append("g")
                    .attr("transform", "translate(30," + (hauteurCarte + 15) + ")");

    legende.append("text")
           .text("Nombre d’opérations")
           .attr("font-size", 12);

    legende.append("rect")
           .attr("y", 8)
           .attr("width", 220)
           .attr("height", 12)
           .attr("fill", "url(#degrade-carte)");

    const echelleLegende = d3.scaleLinear()
                           .domain(couleur.domain())
                           .range([0, 220]);

    legende.append("g")
           .attr("transform", "translate(0,20)")
        .call(
            d3.axisBottom(echelleLegende)
            .ticks(5)
            .tickFormat(d3.format("d"))
        );

    
    //mettre l'arrondissement qu'on survol au premier plan    
    formes.on("mousemove", function () {
        const zone = d3.select(this);

        if (!zone.classed("au-premier-plan")) {
            formes.classed("au-premier-plan", false);
            zone.classed("au-premier-plan", true).raise();
            svgCarte.selectAll(".numero-arrondissement").raise();
        }
    });
        
    //sélectionne ou désélectionne un arrondissement au clic, puis met à jour les autres graphiques
    formes.on("click", (event, d) => {
        event.stopPropagation();
        const zone =  d3.select(event.currentTarget);
        const dejaChoisi = zone.classed("choisi");
        formes.classed("choisi", false);
        
        if (dejaChoisi) {
            clickOnarrondissement = null;
        } 
        else {
            clickOnarrondissement = d.properties.code;
            zone.classed("choisi", true).raise();
        }
        svgCarte.selectAll(".numero-arrondissement").raise();
        graphUpdate();
    })
}