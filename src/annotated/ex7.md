## <i class="fa fa-book"></i>&nbsp; Example 7: Surface Meshes

<span class="label label-default">30 minutes</span>
<span class="label label-default">basic</span>

---

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-check"></i>&nbsp; Lesson Objectives</h3>
</div>
<div class="panel-body" style="line-height: 1.8;">
<i class="fa fa-square-o"></i>&nbsp; Learn how to construct a high-order surface mesh of the unit sphere directly in code.<br>
<i class="fa fa-square-o"></i>&nbsp; Understand a simple isoparametric finite element discretization of the screened Poisson problem on a closed surface.<br>
<i class="fa fa-square-o"></i>&nbsp; Learn how to combine uniform and local refinement with projection of the mesh nodes onto the exact geometry.<br>
</div>
</div>

<div class="panel panel-info">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Note</h3>
</div>
<div class="panel-body">
Complete the <a href="../../tutorial/fem"></i>Example 1</a> tutorial before starting this lesson.
</div>
</div>

---

### <i class="fa fa-check-square-o"></i>&nbsp; The screened Poisson equation on a sphere

The [screened Poisson equation](https://en.wikipedia.org/wiki/Screened_Poisson_equation) extends the Poisson equation from <a href="../../tutorial/fem">Example 1</a> with a zeroth-order (reaction) term:

$$
-\Delta u + u = f,
$$

where $u$ is the unknown field and $f$ is the source. It appears, for example, in models of electrostatic screening and as the equation solved at each step of implicit time discretizations of the heat equation.

In Example 7, the domain $\Omega$ is the unit sphere $S^2 = \\{x \in \mathbb{R}^3 : |x| = 1\\}$, a two-dimensional surface in three-dimensional space. The operator $\Delta$ is then the surface (Laplace&ndash;Beltrami) Laplacian and $\nabla$ the surface gradient. As in Example 1, we multiply by a test function $v$ and integrate by parts over $\Omega$. A key feature of the sphere is that it is a closed surface without boundary, so the boundary integral is absent and no boundary conditions are needed. The weak formulation is: find $u \in H^1(\Omega)$ such that

$$
a(u, v) := \int_\Omega \nabla u \cdot \nabla v \, dx + \int_\Omega u\, v \, dx = \int_\Omega f\, v \, dx =: F(v)
\qquad \forall\, v \in H^1(\Omega).
$$

The reaction term makes $a(\cdot,\cdot)$ coercive on all of $H^1(\Omega)$; for the pure Laplacian on a closed surface, the solution would only be unique up to a constant.

Expanding the discrete solution in a finite element basis, $u_h = \sum_{j=1}^n c_j \varphi_j$, and testing with $v = \varphi_i$, we obtain a linear system $A x = b$ with

$$
A_{ij} = \int_\Omega \nabla \varphi_j \cdot \nabla \varphi_i \, dx + \int_\Omega \varphi_j\, \varphi_i \, dx, \qquad
b_i = \int_\Omega f\, \varphi_i \, dx, \qquad
x_j = c_j.
$$

As in Example 1, this $n \times n$ system can be solved directly or iteratively.

---

### <i class="fa fa-check-square-o"></i>&nbsp; Annotated Example 7

MFEM's Example 7, [examples/ex7.cpp](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp), solves the screened Poisson equation on a surface mesh of the unit sphere. It differs from the previous examples in two ways:

1. The domain is a closed surface, so there are no boundary conditions.
2. There is no input mesh file; instead, the mesh is constructed in the code itself.

Below we highlight selected portions of the code. You can follow along by opening `ex7.cpp` in your editor.

---

#### Command-line options

The options are defined in [lines 38-68](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L38-L68):

- `-e` selects the element type: `0` for triangles, `1` for quadrilaterals (default).
- `-o` sets the polynomial order of the finite element space (default 2). The same order is used for the geometry.
- `-r` sets the number of uniform mesh refinements (default 2).
- `-amr` enables additional local (non-conforming) refinement: `1` refines around the north pole, `2` refines randomly.
- `-snap`/`-no-snap` chooses whether the nodes are projected onto the sphere after every refinement or only after the last one (default).
- `-vis`/`-no-vis` enables or disables GLVis visualization.

For example, `-e 0` gives a triangular mesh (left below), while `-e 1` gives a quadrilateral mesh (right). Both figures use `-o 2 -r 4`.

<img src="../img/ex7_1.png" width="300">
<img src="../img/ex7_2.png" width="300">

To illustrate local refinement, the figure below shows `-e 0 -o 2 -r 1` (left), a coarse mesh with a single uniform refinement, and `-e 0 -o 2 -r 1 -amr 1` (right), with additional refinement around the north pole.

<img src="../img/ex7_3.png" width="300">
<img src="../img/ex7_4.png" width="300">

---

#### Setting up the surface mesh

The mesh is created in [lines 74-80](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L74-L80):

```c++
Mesh *mesh = new Mesh(2, Nvert, Nelem, 0, 3);
```

This creates an empty mesh of dimension 2 embedded in space dimension 3: the sphere is topologically 2D but lives in $\mathbb{R}^3$. `Nvert` and `Nelem` are the numbers of vertices and elements of the initial mesh, and the fourth argument, `0`, is the number of boundary elements, which is zero because the surface is closed.

The initial mesh is an inscribed octahedron for triangles and an inscribed cube for quadrilaterals ([lines 82-129](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L82-L129)). For triangles, `tri_v` holds the coordinates of the octahedron's vertices and `tri_e` the element-to-vertex connectivity:

```c++
const real_t tri_v[6][3] =
{
   { 1,  0,  0}, { 0,  1,  0}, {-1,  0,  0},
   { 0, -1,  0}, { 0,  0,  1}, { 0,  0, -1}
};
const int tri_e[8][3] =
{
   {0, 1, 4}, {1, 2, 4}, {2, 3, 4}, {3, 0, 4},
   {1, 0, 5}, {2, 1, 5}, {3, 2, 5}, {0, 3, 5}
};
```

The vertices and elements are then added to the mesh with `AddVertex` and `AddTriangle` (or `AddQuad`), and the mesh is finalized. For quadrilaterals:

```c++
for (int j = 0; j < Nvert; j++)
{
   mesh->AddVertex(quad_v[j]);
}
for (int j = 0; j < Nelem; j++)
{
   int attribute = j + 1;
   mesh->AddQuad(quad_e[j], attribute);
}
mesh->FinalizeQuadMesh(1, 1, true);
```

This gives a piecewise flat approximation of the sphere. To represent curved geometry, the mesh is made high-order by giving it a nodal finite element space ([lines 132-134](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L132-L134)). `H1_FECollection` defines continuous Lagrange basis functions of the given order, `nodal_fes` is a vector-valued space with `SpaceDimension()` = 3 components that stores the node coordinates, and `SetNodalFESpace` turns the mesh into a curved, high-order mesh.

```c++
H1_FECollection fec(order, mesh->Dimension());
FiniteElementSpace nodal_fes(mesh, &fec, mesh->SpaceDimension());
mesh->SetNodalFESpace(&nodal_fes);
```

---

#### Refining the mesh and snapping nodes to the sphere

The function `SnapNodes` ([lines 264-289](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L264-L289)) projects every mesh node $x$ onto the unit sphere, $x \mapsto x / |x|$:

```c++
void SnapNodes(Mesh &mesh)
{
   GridFunction &nodes = *mesh.GetNodes();
   Vector node(mesh.SpaceDimension());
   for (int i = 0; i < nodes.FESpace()->GetNDofs(); i++)
   {
      for (int d = 0; d < mesh.SpaceDimension(); d++)
      {
         node(d) = nodes(nodes.FESpace()->DofToVDof(i, d));
      }

      node /= node.Norml2();

      for (int d = 0; d < mesh.SpaceDimension(); d++)
      {
         nodes(nodes.FESpace()->DofToVDof(i, d)) = node(d);
      }
   }
   if (mesh.Nonconforming())
   {
      // Snap hanging nodes to the master side.
      Vector tnodes;
      nodes.GetTrueDofs(tnodes);
      nodes.SetFromTrueDofs(tnodes);
   }
}
```

The last block matters after non-conforming refinement: nodes on hanging faces must remain consistent with the coarse neighboring face, otherwise the mesh would have gaps.

The mesh is refined uniformly `ref_levels` times ([lines 137-149](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L137-L149)). Depending on `-snap`, the nodes are snapped after every refinement or only once at the end:

```c++
for (int l = 0; l <= ref_levels; l++)
{
   if (l > 0) // for l == 0 just perform snapping
   {
      mesh->UniformRefinement();
   }

   // Snap the nodes of the refined mesh back to sphere surface.
   if (always_snap || l == ref_levels)
   {
      SnapNodes(*mesh);
   }
}
```

When local refinement is requested, it is applied next, followed by another snap ([lines 151-167](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L151-L167)):

```c++
if (amr == 1)
{
   Vertex target(0.0, 0.0, 1.0);
   for (int l = 0; l < 5; l++)
   {
      mesh->RefineAtVertex(target);
   }
   SnapNodes(*mesh);
}
else if (amr == 2)
{
   for (int l = 0; l < 4; l++)
   {
      mesh->RandomRefinement(0.5); // 50% probability
   }
   SnapNodes(*mesh);
}
```

- `amr == 1`: five rounds of refinement of the elements touching the north pole, $(0, 0, 1)$. The target point can be changed to refine other regions of interest.
- `amr == 2`: four rounds of random refinement, where each element is refined with probability 50%.

---

#### Isoparametric finite element space

The finite element space for the solution is defined with the same collection `fec` as the mesh nodes ([line 171](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L171)). This is an *isoparametric* discretization: the geometry and the solution are approximated with the same polynomial space.

```c++
FiniteElementSpace *fespace = new FiniteElementSpace(mesh, &fec);
```

---

#### The linear form

The right-hand side $b$ is assembled in [lines 177-182](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L177-L182). `FunctionCoefficient` wraps the analytic source $f$ (and, for later use, the exact solution $u$), and `DomainLFIntegrator` computes $\int_\Omega f \varphi_i$ on each element:

```c++
LinearForm *b = new LinearForm(fespace);
ConstantCoefficient one(1.0);
FunctionCoefficient rhs_coef (analytic_rhs);
FunctionCoefficient sol_coef (analytic_solution);
b->AddDomainIntegrator(new DomainLFIntegrator(rhs_coef));
b->Assemble();
```

The exact solution and source are defined at the end of the file ([lines 252-262](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L252-L262)):

$$
u(x) = \frac{x_0 x_1}{|x|^2}, \qquad f(x) = \frac{7\, x_0 x_1}{|x|^2}.
$$

On the unit sphere, $u = x_0 x_1$ is a spherical harmonic of degree $\ell = 2$, so $-\Delta u = \ell(\ell+1)\, u = 6u$ and $-\Delta u + u = 7u = f$. The division by $|x|^2$ makes the formulas homogeneous of degree zero, so they also make sense at points of the discrete surface that do not lie exactly on the sphere.

---

#### The solution vector

As in Example 1, the approximate solution $u_h$ is a `GridFunction` on `fespace`, initialized to zero ([lines 186-187](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L186-L187)):

```c++
GridFunction x(fespace);
x = 0.0;
```

---

#### The bilinear form

The bilinear form $a(\cdot,\cdot)$ has two domain integrators ([lines 192-194](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L192-L194)): `DiffusionIntegrator` for the Laplacian term and `MassIntegrator` for the reaction term. On a surface mesh, these integrators automatically use the surface gradient and surface measure.

```c++
BilinearForm *a = new BilinearForm(fespace);
a->AddDomainIntegrator(new DiffusionIntegrator(one));
a->AddDomainIntegrator(new MassIntegrator(one));
```

---

#### Assembling and solving the linear system

The bilinear form is assembled and the linear system $AX = B$ is formed ([lines 197-201](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L197-L201)). The list of essential dofs, `empty_tdof_list`, is empty because the sphere has no boundary. `FormLinearSystem` still applies the conforming constraints needed after non-conforming (`-amr`) refinement.

```c++
a->Assemble();
SparseMatrix A;
Vector B, X;
Array<int> empty_tdof_list;
a->FormLinearSystem(empty_tdof_list, x, *b, A, X, B);
```

The solver depends on whether MFEM was built with SuiteSparse ([lines 203-214](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L203-L214)). Without it, PCG with a symmetric Gauss&ndash;Seidel preconditioner (`GSSmoother`) is used, with at most 200 iterations; the tolerance argument of the `PCG` function is squared, so `1e-12` corresponds to a relative residual tolerance of $10^{-6}$. With SuiteSparse, the sparse direct solver UMFPACK is used, with a METIS fill-reducing ordering.

```c++
#ifndef MFEM_USE_SUITESPARSE
   GSSmoother M(A);
   PCG(A, M, B, X, 1, 200, 1e-12, 0.0);
#else
   UMFPackSolver umf_solver;
   umf_solver.Control[UMFPACK_ORDERING] = UMFPACK_ORDERING_METIS;
   umf_solver.SetOperator(A);
   umf_solver.Mult(B, X);
#endif
```

`RecoverFEMSolution` maps the solution `X` of the linear system back to the finite element function `x`, accounting for any constraints ([line 217](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L217)):

```c++
a->RecoverFEMSolution(X, *b, x);
```

---

#### Computing the error

The accuracy of $u_h$ is measured by the $L^2$ error $\\|u_h - u\\|\_{L^2(\Omega)}$ with respect to the exact solution ([line 220](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L220)):

```c++
cout<<"\nL2 norm of error: " << x.ComputeL2Error(sol_coef) << endl;
```

As the mesh is refined (increasing `-r`), the error should decrease at a rate that depends on the order `-o`. Because the geometry is also approximated with order `-o`, both the solution and the geometry errors contribute to this rate.

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Try this!</h3>
</div>
<div class="panel-body">
Run <code>ex7 -e 1 -o 2 -r 2 -no-vis</code>, then increase <code>-r</code> to 3, 4 and 5 and record the $L^2$ error. Estimate the convergence rate from the ratios of consecutive errors, and repeat with <code>-o 1</code> and <code>-o 3</code>.
</div>
</div>

---

#### Saving and visualizing the solution

The refined mesh and the solution are saved to `sphere_refined.mesh` and `sol.gf` ([lines 224-231](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L224-L231)), which can be viewed later with

```
glvis -m sphere_refined.mesh -g sol.gf
```

If visualization is enabled, the mesh and solution are also sent to a running GLVis server on port 19916 ([lines 234-241](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L234-L241)):

```c++
if (visualization)
{
   char vishost[] = "localhost";
   int  visport   = 19916;
   socketstream sol_sock(vishost, visport);
   sol_sock.precision(8);
   sol_sock << "solution\n" << *mesh << x << flush;
}
```

Finally, the objects allocated with `new` are deleted ([lines 244-247](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp#L244-L247)). `fec` and `nodal_fes` live on the stack and are freed automatically.

---

### <i class="fa fa-check-square-o"></i>&nbsp; Parallel Example 7p

Example 7 has a parallel counterpart, [examples/ex7p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex7p.cpp). It accepts the same options as the serial version (plus `-d` for a device configuration string) and can run on any number of MPI ranks, e.g., with `mpirun -np 4`. Besides MPI, it depends on METIS for mesh partitioning and [hypre](https://computing.llnl.gov/projects/hypre-scalable-linear-solvers-multigrid-methods) for scalable linear solvers. The changes from the serial code are localized:

Initializing MPI and hypre:

```c++
Mpi::Init(argc, argv);
Hypre::Init();
```

Partitioning the serial mesh and refining it further in parallel, again with snapping ([lines 190-208](https://github.com/mfem/mfem/blob/master/examples/ex7p.cpp#L190-L208)):

```c++
ParMesh *pmesh = new ParMesh(MPI_COMM_WORLD, *mesh);
delete mesh;
{
   int par_ref_levels = 2;
   for (int l = 0; l < par_ref_levels; l++)
   {
      pmesh->UniformRefinement();
      if (always_snap)
      {
         SnapNodes(*pmesh);
      }
   }
   if (!always_snap || par_ref_levels < 1)
   {
      SnapNodes(*pmesh);
   }
}
```

The local refinement is split between serial and parallel phases: for `-amr 1`, three rounds are done on the serial mesh and two more on the parallel mesh; for `-amr 2`, two rounds each.

Using the `Par`-prefixed versions of the classes:

```c++
ParFiniteElementSpace *fespace = new ParFiniteElementSpace(pmesh, &fec);
ParLinearForm *b = new ParLinearForm(fespace);
ParGridFunction x(fespace);
ParBilinearForm *a = new ParBilinearForm(fespace);
```

Solving with hypre's PCG, preconditioned by the algebraic multigrid solver BoomerAMG ([lines 271-277](https://github.com/mfem/mfem/blob/master/examples/ex7p.cpp#L271-L277)). Note that `HyprePCG::SetTol` sets a relative tolerance on the residual norm, so `1e-12` here is a much stricter tolerance than in the serial code.

```c++
HypreSolver *amg = new HypreBoomerAMG(A);
HyprePCG *pcg = new HyprePCG(A);
pcg->SetTol(1e-12);
pcg->SetMaxIter(200);
pcg->SetPrintLevel(2);
pcg->SetPreconditioner(*amg);
pcg->Mult(B, X);
```

Saving one mesh and solution file per rank (`sphere_refined.000000`, `sol.000000`, ...), and printing only on rank 0.

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Try this!</h3>
</div>
<div class="panel-body">
Now try out some sample parallel runs:
<p>
<pre>
mpirun -np 4 ex7p -e 0 -o 2 -r 4
mpirun -np 4 ex7p -e 1 -o 2 -r 4 -snap
mpirun -np 4 ex7p -e 0 -amr 1
mpirun -np 4 ex7p -e 1 -amr 2 -o 2
</pre>
</div>
</div>

---

Back to the the <a href="../../getting-started"><i class="fa fa-play-circle"></i>&nbsp;Getting Started</a> page.

<script type="text/x-mathjax-config">MathJax.Hub.Config({TeX: {equationNumbers: {autoNumber: "all"}}, tex2jax: {inlineMath: [['$','$']]}});</script>
<script type="text/javascript" src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.2/MathJax.js?config=TeX-AMS_CHTML"></script>
<link href="https://cdn.jsdelivr.net/npm/@mdi/font@4.x/css/materialdesignicons.min.css" rel="stylesheet">
