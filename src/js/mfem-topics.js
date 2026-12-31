// Related spellings and practical starting points for common MFEM searches.
// Only a complete, unquoted query is expanded. Boolean expressions stay literal.
function example(number, name) {
  const file = "ex" + number + ".cpp";
  return [
    ["Example " + number + " · " + name, "examples/#ex" + number],
    [file, "https://github.com/mfem/mfem/blob/master/examples/" + file]
  ];
}

const assembly = [
  ["Assembly levels and SetAssemblyLevel", "howto/assembly_levels/"],
  ["Performance and partial assembly", "performance/"]
];
const multigrid = [
  ...example(26, "Multigrid preconditioner"),
  ["Chebyshev smoothing", "performance/#preconditioning-with-partial-assembly"],
  ["Multigrid tutorial", "tutorial/solvers/#mfems-native-multigrid-solver"]
];

const topics = [
  {names: ["PA", "partial assembly"], links: assembly},
  {names: ["SetAssemblyLevel"], links: assembly},
  {names: ["AMG", "algebraic multigrid"], links: [
    ["Poisson and AMG tutorial", "tutorial/solvers/#example-1-poisson-problem-and-amg"],
    ["Example 1 · Parallel source", "https://github.com/mfem/mfem/blob/master/examples/ex1p.cpp"]
  ]},
  {names: ["DG", "discontinuous Galerkin"], links: [
    ...example(9, "DG advection"), ["Example 14 · DG diffusion", "examples/#ex14"],
    ["Partial assembly for DG", "performance/#partial-assembly-for-discontinuous-galerkin-methods"]
  ]},
  {names: ["AMR", "adaptive mesh refinement"], links: [
    ...example(6, "Adaptive refinement"), ["Nonconforming meshes", "howto/ncmesh/"]
  ]},
  {names: ["TMOP", "mesh optimization", "target-matrix optimization paradigm"], links: [
    ["Mesh optimizer miniapp", "miniapps/#mesh-optimizer"],
    ["Remapping with GSLIB", "howto/findpts/"]
  ]},
  {names: ["SBM", "shifted boundary method"], links: [
    ["Shifted diffusion", "miniapps/#shifted"], ["Distance functions", "miniapps/#distance"]
  ]},
  {names: ["FEEC", "finite element exterior calculus"], links: example(24, "Mixed finite element spaces")},
  {names: ["LOR", "low-order refined"], links: [
    ["Low-order refined transfer", "miniapps/#lor-transfer"],
    ["Preconditioning", "performance/#preconditioning-with-partial-assembly"]
  ]},
  {names: ["dfem", "∂FEM"], links: [
    ["∂FEM documentation", "dfem/"], ["Using ∂FEM", "howto/dfem/"]
  ]},
  {names: ["Hcurl", "H(curl)", "Nédélec", "Nedelec"], links: example(3, "Maxwell")},
  {names: ["Hdiv", "H(div)", "Raviart-Thomas"], links: example(4, "Grad-div")},
  {names: ["Chebyshev smoother", "OperatorChebyshevSmoother"], links: multigrid},
  {names: ["Chebyshev"], links: multigrid},
  {names: ["multigrid"], links: multigrid},
  {names: ["GPU"], links: [["GPU support", "gpu-support/"], ...assembly]}
];

export function topicFor(input) {
  const key = input.toLowerCase().trim().replace(/\s+/g, " ");
  const literal = key.replace(/^"([^"]+)"$/, "$1");
  const topic = topics.find(t => t.names.some(name => name.toLowerCase() === literal));
  if (!topic) return null;
  const aliases = topic.names.filter(name => name.toLowerCase() !== literal);
  return {links: topic.links, aliases: key === literal ? aliases : []};
}
