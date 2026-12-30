// Shared filtering for the Examples (examples.md) and Miniapps (miniapps.md)
// pages. The including page must define PAGE = "examples" or "miniapps" and
// provide <div id="filters">, <div id="otherpage"> and <div id="nomatch">.

var FILTERS_HTML = '\
<div class="row">\
<div class="col-sm-6 col-md-2 small">\
   <h5 id="group1-title"><strong>Application (PDE)</strong></h5>\
   <select id="group1" aria-labelledby="group1-title">\
      <option value="all1">All</option>\
      <option value="diffusion">Diffusion</option>\
      <option value="convectiondiffusion">Convection-diffusion</option>\
      <option value="elasticity">Elasticity</option>\
      <option value="maxwell">Electromagnetics</option>\
      <option value="acoustics">Acoustics</option>\
      <option value="graddiv">grad-div</option>\
      <option value="darcy">Darcy</option>\
      <option value="advection">Advection</option>\
      <option value="conduction">Conduction</option>\
      <option value="wave">Wave</option>\
      <option value="compressibleflow">Compressible flow</option>\
      <option value="incompressibleflow">Incompressible flow</option>\
      <option value="meshing">Meshing</option>\
      <option value="nonlocal">Nonlocal</option>\
      <option value="stochastic">Stochastic</option>\
      <option value="freeboundary">Free boundary</option>\
      <option value="particle">Particle Methods</option>\
   </select>\
</div>\
<div class="col-sm-6 col-md-3 small">\
   <h5 id="group2-title"><strong>Finite Elements</strong></h5>\
   <select id="group2" aria-labelledby="group2-title">\
      <option value="all2">All</option>\
      <option value="h1">H1 nodal elements</option>\
      <option value="l2">L2 discontinuous elements</option>\
      <option value="hcurl">H(curl) Nedelec elements</option>\
      <option value="hdiv">H(div) Raviart-Thomas elements</option>\
      <option value="h12">H^{1/2} interfacial elements</option>\
      <option value="hminus12">H^{-1/2} interfacial elements</option>\
   </select>\
</div>\
<div class="clearfix hidden-md hidden-lg"></div>\
<div class="col-sm-6 col-md-3 small">\
   <h5 id="group3-title"><strong>Discretization</strong></h5>\
   <select id="group3" aria-labelledby="group3-title">\
      <option value="all3">All</option>\
      <option value="galerkin">Galerkin FEM</option>\
      <option value="mixed">Mixed FEM</option>\
      <option value="dg">Discontinuous Galerkin (DG)</option>\
      <option value="dpg">Discont. Petrov-Galerkin (DPG)</option>\
      <option value="ldg">Local Discont. Galerkin (LDG)</option>\
      <option value="hdg">Hybridizable Discont. Galerkin (HDG)</option>\
      <option value="hybr">Hybridization</option>\
      <option value="staticcond">Static condensation</option>\
      <option value="nurbs">Isogeometric analysis (NURBS)</option>\
      <option value="amr">Adaptive mesh refinement (AMR)</option>\
      <option value="pa">Partial assembly</option>\
   </select>\
</div>\
<div class="col-sm-6 col-md-4 small">\
   <h5 id="group4-title"><strong>Solver</strong></h5>\
   <select id="group4" aria-labelledby="group4-title">\
      <option value="all4">All</option>\
      <option value="jacobi">Jacobi</option>\
      <option value="gs">Gauss-Seidel</option>\
      <option value="pcg">PCG</option>\
      <option value="minres">MINRES</option>\
      <option value="gmres">GMRES</option>\
      <option value="amg">Algebraic Multigrid (BoomerAMG)</option>\
      <option value="ams">Auxiliary-space Maxwell Solver (AMS)</option>\
      <option value="ads">Auxiliary-space Divergence Solver (ADS)</option>\
      <option value="superlu">SuperLU/STRUMPACK (parallel direct)</option>\
      <option value="umfpack">UMFPACK (serial direct)</option>\
      <option value="newton">Newton method (nonlinear solver)</option>\
      <option value="rk">Explicit Runge-Kutta (ODE integration)</option>\
      <option value="sdirk">Implicit Runge-Kutta (ODE integration)</option>\
      <option value="imexrk">Implicit-explicit Runge-Kutta (ODE integration)</option>\
      <option value="newmark">Newmark (ODE Integration)</option>\
      <option value="symplectic">Symplectic Algorithm (ODE Integration)</option>\
      <option value="lobpcg">LOBPCG, AME (eigensolvers)</option>\
      <option value="sundials">SUNDIALS solvers</option>\
      <option value="petsc">PETSc solvers</option>\
      <option value="slepc">SLEPc eigensolvers</option>\
      <option value="hiop">HiOp solvers</option>\
      <option value="none">None</option>\
   </select>\
</div>\
</div>';

var GROUPS = ["group1", "group2", "group3", "group4"];

var OTHER = (PAGE === "examples") ?
   { page: "miniapps", one: "miniapp", many: "miniapps", title: "Miniapps" } :
   { page: "examples", one: "example", many: "examples", title: "Examples" };

var numShown = 0;                   // matching items on this page
var numOther = 0;                   // matching items on the other page
var otherIds = Object.create(null); // ids of the items on the other page

function showElement(id, show)
{
    //document.getElementById(id).style.display = show ? "block" : "none";

    // workaround because Doxygen splits and duplicates the divs for some reason
    var divs = document.getElementsByTagName("div");
    for (var i = 0; i < divs.length; i++)
    {
       if (divs.item(i).id == id) {
          divs.item(i).style.display = show ? "block" : "none";
       }
    }
    return show ? 1 : 0;
}

// Show/hide an item described on page 'page', or count it if it is described
// on the other page.
function showItem(page, id, show)
{
   if (page === PAGE) {
      numShown += showElement(id, show);
   } else {
      otherIds[id] = true;
      numOther += show ? 1 : 0;
   }
}

function showExample(id, show) { showItem("examples", id, show); }
function showMiniapp(id, show) { showItem("miniapps", id, show); }

function getBooleans(comboId)
{
   combo = document.getElementById(comboId);

   first_selected = false;
   for (i = 0; i < combo.options.length; i++)
   {
      opt = combo.options[i];
      selected = opt.selected || first_selected;
      if (!i) { first_selected = selected; }

      // create a boolean variable named after the option
      this[opt.value] = selected;
   }
}

// Selected option values, excluding the "All" options, e.g. "elasticity&nurbs"
function getQuery()
{
   var ids = [];
   GROUPS.forEach(function(g)
   {
      var combo = document.getElementById(g);
      if (combo.selectedIndex > 0) {
         ids.push(combo.options[combo.selectedIndex].value);
      }
   });
   return ids.join("&");
}

function evaluate()
{
   GROUPS.forEach(getBooleans);

   numShown = 0;
   numOther = 0;

   // example codes
   showExample("ex0",  (diffusion) && h1 && (galerkin) && (gs || pcg || amg));
   showExample("ex1",  (diffusion) && h1 && (galerkin || nurbs || staticcond || pa) && (gs || pcg || umfpack || amg || petsc));
   showExample("ex2",  elasticity && h1 && (galerkin || nurbs || staticcond) && (gs || pcg || umfpack || amg || petsc));
   showExample("ex3",  (maxwell) && hcurl && (galerkin || staticcond || pa) && (gs || pcg || umfpack || ams || petsc));
   showExample("ex4",  graddiv && (hdiv || hminus12) && (galerkin || hybr || staticcond || pa) && (gs || pcg || umfpack || amg || ads || ams || petsc));
   showExample("ex5",  darcy && (l2 || hdiv) && (mixed || hybr || pa) && (gs || jacobi || minres || gmres || umfpack || amg  || petsc));
   showExample("ex6",  (diffusion) && h1 && (galerkin || nurbs || amr || pa) && (gs || pcg || umfpack || amg || petsc));
   showExample("ex7",  (diffusion || meshing) && h1 && (galerkin || amr) && (gs || pcg || umfpack || amg));
   showExample("ex8",  diffusion && (l2 || h1 || hminus12) && dpg && (gs || pcg || umfpack || amg || ads || ams));
   showExample("ex9",  (advection) && l2 && (dg || pa) && (pcg || rk || sundials || petsc || hiop || gmres || sdirk));
   showExample("ex10", elasticity && (l2 || h1) && galerkin && (jacobi || pcg || minres || umfpack || newton || rk || sdirk || sundials || petsc));
   showExample("ex11", diffusion && h1 && (galerkin || nurbs) && (lobpcg || amg || superlu || slepc));
   showExample("ex12", elasticity && h1 && (galerkin || nurbs) && (lobpcg || amg));
   showExample("ex13", maxwell && hcurl && galerkin && (lobpcg || ams));
   showExample("ex14", diffusion && l2 && (dg || pa) && (gs || pcg || gmres || umfpack || amg));
   showExample("ex15", diffusion && h1 && (galerkin || nurbs || amr) && (gs || pcg || umfpack || amg));
   showExample("ex16", conduction && h1 && galerkin && (pcg || jacobi || rk || sdirk || sundials));
   showExample("ex17", elasticity && l2 && dg && (gs || pcg || gmres || umfpack || amg));
   showExample("ex18", compressibleflow && l2 && dg && (rk));
   showExample("ex19", elasticity && h1 && mixed && (gs || gmres || newton || amg));
   showExample("ex20", (elasticity || maxwell || conduction || compressibleflow) && h1 && mixed && symplectic);
   showExample("ex21", elasticity && h1 && (galerkin || amr) && (gs || pcg || umfpack || amg));
   showExample("ex22", (diffusion || maxwell || graddiv) && (h1 || hcurl || hdiv) && galerkin && (gmres || amg || ams || ads));
   showExample("ex23", (diffusion || wave) && h1 && (galerkin || nurbs) && newmark);
   showExample("ex24", (graddiv) && (h1 || hcurl) && (galerkin || pa) && pcg);
   showExample("ex25", (maxwell || wave) && hcurl && galerkin && (gmres || ams));
   showExample("ex26", diffusion && h1 && (galerkin || pa) && (jacobi || pcg || amg));
   showExample("ex27", (conduction || diffusion) && (h1 || l2) && (galerkin || dg) && (gs || pcg || gmres || amg || umfpack));
   showExample("ex28", elasticity && h1 && galerkin && pcg);
   showExample("ex29", diffusion && (h1 || hcurl) && (galerkin || staticcond) && (gs || pcg || amg));
   showExample("ex30", meshing && (h1 || hcurl || hdiv || l2) && (galerkin || nurbs || amr) && none);
   showExample("ex31", maxwell && hcurl && galerkin && (gs || pcg || umfpack || ams));
   showExample("ex32", maxwell && hcurl && galerkin && (lobpcg || ams));
   showExample("ex33", (diffusion || nonlocal) && h1 && galerkin && amg);
   showExample("ex34", maxwell && (hcurl || h1 || hdiv) && galerkin && (pcg || amg || ams));
   showExample("ex35", (diffusion || maxwell || graddiv) && (h1 || hcurl || hdiv) && galerkin && (gmres || amg || ams || ads || superlu || lobpcg));
   showExample("ex36", (diffusion || freeboundary) && h1 && (galerkin || mixed) && (gmres || newton));
   showExample("ex37", elasticity && (l2 || h1) && galerkin && (pcg || amg));
   showExample("ex38", all1 && all2 && all3 && none);
   showExample("ex39", diffusion && h1 && galerkin && all4);
   showExample("ex40", darcy && (l2 || hdiv) && (galerkin || mixed) && (gmres || newton));
   showExample("ex41", (advection || diffusion || convectiondiffusion) && (l2 || h1) && (galerkin || dg) && (pcg || imexrk));

   // nurbs examples
   showExample("nurbs_ex1", diffusion && h1 && nurbs && all4);
   showExample("nurbs_ex3", maxwell && hcurl && nurbs && all4);
   showExample("nurbs_ex5", darcy && hdiv && nurbs && all4);
   showExample("nurbs_ex11", diffusion && all2 && nurbs && all4);
   showExample("nurbs_ex24", all1 && (hcurl || hdiv) && nurbs && all4);

   // hdg examples
   showExample("hdg_ex5",  darcy && (l2 || hdiv || h12) && (mixed || hybr || ldg || hdg || pa) && (gs || jacobi || minres || gmres || umfpack || amg));
   showExample("hdg_ex6",  diffusion && (l2 || hdiv || h12) && (nurbs || hybr || amr || hdg) && (gs || gmres || umfpack || amg));
   showExample("hdg_ex14", diffusion && (l2 || hdiv || h12) && (mixed || hybr || ldg || hdg || pa) && (gs || jacobi || minres || gmres || umfpack || amg));
   showExample("hdg_ex17", elasticity && (l2 || h12) && (dg || hybr || ldg || hdg) && (gs || minres || gmres || umfpack || amg));
   showExample("hdg_ex21", elasticity && (l2 || h12) && (hybr || amr || hdg) && (gs || gmres || umfpack || amg));
   showExample("hdg_ex41", (advection || diffusion || convectiondiffusion) && (l2 || hdiv || h12) && (hybr || ldg || hdg) && (gmres || imexrk || amg));

   // hdg miniapps
   showMiniapp("hdg_anisodiff", diffusion && (l2 || hdiv || h12) && (amr || mixed || hybr || ldg || hdg) && (gs || gmres || umfpack || amg));
   showMiniapp("hdg_convdiff", (advection || diffusion || convectiondiffusion) && (l2 || hdiv || h12) && (mixed || hybr || ldg || hdg) && (gs || gmres || umfpack || sdirk || amg));
   showMiniapp("hdg_mfem-logo", (advection || diffusion || convectiondiffusion) && (l2 || hdiv || h12) && (mixed || hybr || ldg || hdg) && (gs || gmres || umfpack));

   // electromagnetic miniapps
   showMiniapp("volta", maxwell && (l2 || hdiv) && (galerkin || amr) && (pcg || amg));
   showMiniapp("tesla", maxwell && (hdiv || hcurl) && (galerkin || amr) && (pcg || amg || ams));
   showMiniapp("maxwell", (maxwell || conduction || wave) && (hdiv || hcurl) && (galerkin || staticcond || mixed) && (pcg || symplectic));
   showMiniapp("joule", (maxwell || conduction) && (l2 || h1 || hdiv || hcurl) && (galerkin || amr || staticcond) && (pcg || amg || ams || ads || sdirk));
   showMiniapp("lorentz", (maxwell || particle) && all2 && all3 && all4);
   showMiniapp("pic", particle && (h1 || hcurl) && (galerkin) && (pcg || amg || symplectic));

   // meshing miniapps
   showMiniapp("mobius-strip", meshing && all2 && all3 && all4);
   showMiniapp("klein-bottle", meshing && all2 && all3 && all4);
   showMiniapp("toroid", meshing && all2 && all3 && all4);
   showMiniapp("twist", meshing && all2 && all3 && all4);
   showMiniapp("extruder", meshing && all2 && all3 && all4);
   showMiniapp("trimmer", meshing && all2 && all3 && all4);
   showMiniapp("polar-nc", meshing && all2 && all3 && all4);
   showMiniapp("shaper", meshing && all2 && all3 && all4);
   showMiniapp("mesh-explorer", meshing && all2 && all3 && all4);
   showMiniapp("mesh-optimizer", meshing && all2 && all3 && all4);
   showMiniapp("mesh-fitting", meshing && all2 && all3 && all4);
   showMiniapp("minimal-surface", meshing && all2 && (galerkin || amr || pa) && all4);
   showMiniapp("lor-transfer", meshing && (l2 || h1) && all3 && all4);
   showMiniapp("gslib-interpolation", meshing && all2 && all3 && all4);
   showMiniapp("multidomain", meshing && all2 && all3 && all4);

   // shifted methods miniapps
   showMiniapp("extrapolate", advection && l2 && dg && rk);
   showMiniapp("distance", all1 && h1 && galerkin && (pcg || gmres || amg || newton));
   showMiniapp("shifted", all1 && h1 && galerkin && (pcg || gmres || amg || newton));

   // external miniapps
   showMiniapp("laghos", (compressibleflow) && (l2 || h1) && (galerkin || dg || pa) && (rk));
   showMiniapp("remhos", (advection) && (l2) && (galerkin || dg || pa) && (rk));
   showMiniapp("navier", (incompressibleflow) && (h1) && (galerkin || pa) && (gmres || pcg || amg));
   showMiniapp("block-solvers", darcy && (l2 || hdiv || hcurl) && mixed && (gmres || pcg || minres || amg));
   showMiniapp("overlapping", (incompressibleflow || diffusion || meshing) && (h1) && (galerkin) && (gmres || pcg));
   showMiniapp("parelag", (maxwell || graddiv) && (hdiv || hcurl) && (galerkin) && (ams || ads || pcg));

   // Misc miniapps
   showMiniapp("spde", (diffusion || nonlocal || stochastic) && h1 && galerkin && amg);
   showMiniapp("dpgminiapp", (diffusion || convectiondiffusion || maxwell || acoustics || wave) && (l2 || h1 || hdiv || hcurl || h12 || hminus12) && (dpg || amr) && (amg || ams || ads || pcg));
   showMiniapp("tribol", elasticity && h1 && galerkin && (superlu || minres || jacobi));
   showMiniapp("contact", elasticity && h1 && galerkin && (pcg || amg));
}

function update()
{
   evaluate();

   var query = getQuery();

   // keep the selection in the URL, e.g. http://.../examples/?elasticity&nurbs
   if (window.history && history.replaceState) {
      history.replaceState(null, "", location.pathname +
                           (query ? "?" + query : "") + location.hash);
   }

   // Show the counts below the filters and keep the link at the end of the list.
   var summary = "";
   var link = "";
   if (query) {
      var item = PAGE === "examples" ? "example" : "miniapp";
      summary = "<strong>" + numShown + " " + item +
                (numShown === 1 ? " match" : " matches") + " below</strong>";
   }
   if (query && numOther > 0) {
      var start = '<a href="../' + OTHER.page + '/?' + query + '">';
      summary += ' <span aria-hidden="true">&nbsp;&middot;&nbsp;</span> ' +
                 start + '<strong>' + numOther + ' more ' + OTHER.one +
                 (numOther === 1 ? ' match' : ' matches') + '&nbsp;&rarr;</strong></a>';
      link = start + '<strong>' + numOther + ' matching ' +
             (numOther == 1 ? OTHER.one : OTHER.many) + '</strong>' +
             ' on the ' + OTHER.title + ' page&nbsp;&rarr;</a>';
   }
   document.getElementById("filter-summary").innerHTML = summary;
   var other = document.getElementById("otherpage");
   other.innerHTML = link;
   other.style.display = link ? "block" : "none";

   // show/hide the message "No examples match your criteria"
   showElement("nomatch", numShown === 0);
}

// reset all combos to their first option ("All") and refresh the list
function resetFilters(refresh = true)
{
   GROUPS.forEach(function(g)
   {
      document.getElementById(g).selectedIndex = 0;
   });
   if (refresh) { update(); }
}

function initCombos()
{
   resetFilters(false);
   var query = location.search.substr(1);
   query.split("&").forEach(function(id)
   {
      if (!id) { return; }
      GROUPS.forEach(function(g)
      {
         var options = document.getElementById(g).options;
         for (var i = 0; i < options.length; i++) {
            if (options[i].value === id) { options[i].selected = true; }
         }
      });
   });
}

// true if the element of the given id exists but is hidden by the filters
function isFilteredOut(id)
{
   var el = document.getElementById(id);
   return el !== null && el.offsetParent === null;
}

// in-page links (e.g., to modified versions of examples) reset the filters
// when their target is hidden, so the browser can scroll to it
document.addEventListener("click", function(e)
{
   var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
   if (!a) { return; }
   var id = decodeURIComponent(a.getAttribute("href").substr(1));
   if (isFilteredOut(id)) { resetFilters(); }
});

// redirect links to items described on the other page, e.g. old links
// examples/#volta now go to miniapps/#volta. Anchors of the headings are
// not known in advance, so all unknown anchors on the examples page (where
// the miniapps were originally) are redirected to the miniapps page, while
// the miniapps page only redirects known example ids (avoiding loops).
function redirectHash()
{
   var id;
   try { id = decodeURIComponent(location.hash.substr(1)); }
   catch (e) { return; }
   // The former page title and the top of the page belong here.
   if (id === "example-codes-and-miniapps" || id.toLowerCase() === "top") { return; }
   if (!id || document.getElementById(id)) { return; }
   evaluate();
   if (PAGE === "examples" || otherIds[id]) {
      location.replace("../" + OTHER.page + "/" + location.search + location.hash);
   }
}

// insert the filter combo boxes
document.getElementById("filters").innerHTML = FILTERS_HTML +
   '<div id="filter-summary" role="status"></div>';
GROUPS.forEach(function(g)
{
   document.getElementById(g).onchange = update;
});

// force vertical scrollbar
document.getElementsByTagName("body")[0].style = "overflow-y: scroll"

// parse URL part after '?', e.g., http://.../index.html?elasticity&nurbs
initCombos();

redirectHash();
window.addEventListener("hashchange", redirectHash);
// Restore the URL selection when navigating between entries on the same page.
window.addEventListener("popstate", function()
{
   initCombos();
   update();
});

// make sure "no match" div is not visible after page is loaded; also reset
// the filters if the URL points (via #) to a filtered-out example
window.onload = function()
{
   update();
   var id = decodeURIComponent(location.hash.substr(1));
   if (id && isFilteredOut(id))
   {
      resetFilters();
      document.getElementById(id).scrollIntoView();
   }
};
update();
