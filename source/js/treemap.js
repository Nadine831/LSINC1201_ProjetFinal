//compter les projets par thématique

function afficherTreemap(projets) {
    const projetsParTheme = d3.rollup(
        projets,
        operations => new Set(
            operations.map(operation => operation.id_projet)).size,
            operation => operation.thematique
    );

    console.log("Projets par thématique :", projetsParTheme);

    const themes = Array.from(projetsParTheme,
        ([nom, nombre]) => ({nom: nom, nombre: nombre})
    );

    const racine = d3.hierarchy({ children: themes })
        .sum(d => d.nombre || 0)
        .sort((a, b) => b.value - a.value);

    d3.treemap()
        .size([600, 400])
        .padding(3)
        (racine);

    //dessine les rectangles de la map

    const svg = d3.select("#treemap").selectAll("svg")
        .data([null]).join("svg")
        .attr("viewBox", "0 0 600 400")
        .style("width", "100%")
        .style("display", "block");
    // couleurs des rectengles

    const maximum = d3.max(themes, d => d.nombre);

    const couleurTheme = d3.scaleLinear()
        .domain([0, maximum / 2, maximum])
        .range(["#C1DADF", "#0C7B93", "#142850"]);
    
    const rectangles = svg.selectAll("rect")
        .data(racine.leaves(), d => d.data.nom).join("rect")
        .attr("x", d => d.x0)
        .attr("y", d => d.y0)
        .attr("width", d => d.x1 - d.x0)
        .attr("height", d => d.y1 - d.y0)
        .attr("fill", d => couleurTheme(d.value));

    rectangles.selectAll("title").data(d => [d]).join("title")
        .text(d => d.data.nom + " : " + d.value + " projets");
    
    //ajout le nom et le nbre de projets
    const textes = svg.selectAll("text.theme")
        .data(racine.leaves(), d => d.data.nom).join("text")
        .attr("class", "theme")
        .attr("x", d => d.x0 + 8)
        .attr("y", d => d.y0 + 18)
        .attr("fill", d => d3.lab(couleurTheme(d.value)).l > 60 ? "#142850" : "white")
        .attr("font-size", 12)
        .attr("pointer-events", "none");

    textes.each(function(d) {
        const texte = d3.select(this);
        const largeur = d.x1 - d.x0;
        const hauteur = d.y1 - d.y0;

        texte.text("");

    if (largeur < 55 || hauteur < 38) {
        if (largeur >= 25 && hauteur >= 20) {
            texte.attr("y", d.y0 + 15).text(d.value);
        }
        return;
    }

        let nom = d.data.nom;
        const ligne = texte.append("tspan").text(nom);

        while (ligne.node().getComputedTextLength() > largeur - 16 && nom.length > 0) {
            nom = nom.slice(0, -1);
            ligne.text(nom + "…");
        }

        texte.append("tspan")
            .attr("x", d.x0 + 8).attr("dy", 16)
            .text(d.value + " projets");
    });
}