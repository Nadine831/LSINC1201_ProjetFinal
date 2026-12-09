//compter les projets par thématique
const largeurTreemap = 600;
const hauteurTreemap = 400;

function afficherTreemap(projets, themeChoisi = "Toutes") {

    //compte le nombres d'operations par projet
    const projetsDuTitre = themeChoisi === "Toutes"
        ? projets
        : projets.filter(operation => operation.thematique === themeChoisi);

    const totalProjets = new Set(
        projetsDuTitre.map(operation => operation.id_projet)
        ).size;

    const motProjet = totalProjets === 1 ? "projet" : "projets";

        d3.select("#total-projets")
            .text(`(${totalProjets.toLocaleString("fr-BE")} ${motProjet})`);
    
    //gestion du cas ou il n'y a aucune opération
    d3.select("#treemap").selectAll(".message-vide").remove();
    if (projets.length === 0) {
        d3.select("#treemap")
            .selectAll("svg")
            .remove();
        d3.select("#treemap")
            .append("p")
            .attr("class", "message-vide")
            .text("Aucune opération pour ce choix.");
        return;
    }

    const projetsParTheme = d3.rollup(
        projets,
        operations => new Set(
            operations.map(operation => operation.id_projet)).size,
            operation => operation.thematique
    );

    //création d'un tableau
    const themes = Array.from(projetsParTheme,
        ([nom, nombre]) => ({nom: nom, nombre: nombre})
    );

    //structure hiérarchique pour le treemap avec taille rectangle proportionnelles au nbres de projets
    const racine = d3.hierarchy({ children: themes })
        .sum(d => d.nombre || 0)
        .sort((a, b) => b.value - a.value);

    //calcul disposition treemap
    d3.treemap()
        .size([largeurTreemap, hauteurTreemap])
        .padding(3)
        (racine);

    //création svg treemap
    const svg = d3.select("#treemap")
               .selectAll("svg")
               .data([null])
               .join("svg")
               .attr("viewBox", `0 0 ${largeurTreemap} ${hauteurTreemap}`)
               .style("width", "100%")
               .style("display", "block");
  
    //couleurs des rectengles, proportionnelle aux nbres de projets
    const maximum = d3.max(themes, d => d.nombre);
    const couleurTheme = d3.scaleLinear()
        .domain([0, maximum / 2, maximum])
        .range(["#C1DADF", "#0C7B93", "#142850"]);

    //rectangle de la thématique choisi en pleine couleur et le reste grisé
    function opacite(d) {
        if (themeChoisi === "Toutes" || d.data.nom === themeChoisi) {
            return 1;
        }
        return 0.25;
    }
    
    //dessiner les rectangles
    const rectangles = svg.selectAll("rect")
        .data(racine.leaves(), d => d.data.nom)
        .join("rect")
        .attr("class", "case-treemap")
        .attr("x", d => d.x0)
        .attr("y", d => d.y0)
        .attr("width", d => d.x1 - d.x0)
        .attr("height", d => d.y1 - d.y0)
        .attr("fill", d => couleurTheme(d.value))
        .attr("opacity", opacite);

    //clic sur un rectangle : choisit la thématique (ou l'annule si déjà choisie)
    rectangles.on("click", (event, d) => {
        if (themeChoisi === d.data.nom) {
            filtreThematique.node().value = "Toutes";
        } 
        else {
            filtreThematique.node().value = d.data.nom;
        }
        graphUpdate();
    });

    //rajout infobulle au survol
    rectangles.selectAll("title")
              .data(d => [d])
              .join("title")
              .text(d => d.data.nom + " : " + d.value + " projets");
    
    //ajout le nom et le nbre de projets dans les rectangles
    const textes = svg.selectAll("text.theme")
                   .data(racine.leaves(), d => d.data.nom).join("text")
                   .attr("class", "theme")
                   .attr("x", d => d.x0 + 8)
                   .attr("y", d => d.y0 + 18)
                   .attr("fill", d => d3.lab(couleurTheme(d.value)).l > 60 ? "#142850" : "white")
                   .attr("opacity", opacite);

    //adapter texte rectangle selon la taille, si trop petit, pas affiché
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