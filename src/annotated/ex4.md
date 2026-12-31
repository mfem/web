## <i class="fa fa-book"></i>&nbsp; Example 4: Grad-div Problem

<span class="label label-default">45 minutes</span>
<span class="label label-default">intermediate</span>

---

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-check"></i>&nbsp; Lesson Objectives</h3>
</div>
<div class="panel-body" style="line-height: 1.8;">
<i class="fa fa-square-o"></i>&nbsp; Use Raviart&ndash;Thomas elements to discretize an $H(\mathrm{div})$ problem.<br>
<i class="fa fa-square-o"></i>&nbsp; Assemble the grad-div and vector mass bilinear forms.<br>
<i class="fa fa-square-o"></i>&nbsp; Impose essential boundary conditions on the normal component $F \cdot n$.<br>
<i class="fa fa-square-o"></i>&nbsp; Compute the $L^2$ error against a known manufactured solution.<br>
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

### <i class="fa fa-check-square-o"></i>&nbsp; The grad-div problem

This example solves a 2D/3D grad-div problem on a domain $\Omega \subset \mathbb{R}^d$ ($d = 2$ or $3$), corresponding to the second-order definite equation

$$
-\mathrm{grad}(\alpha \,\mathrm{div}\, F) + \beta F = f \quad \text{in } \Omega,
$$

with the boundary condition $F \cdot n = g$ on $\partial\Omega$, where $n$ is the outward unit normal and $\alpha, \beta > 0$ are given coefficients.

In this implementation, we use a manufactured solution $F$ and compute the corresponding right-hand side $f$ and boundary data $g = F \cdot n$, so that the discretization error can be evaluated.

First, we test the equation against $G \in H(\mathrm{div};\Omega)$ with $G \cdot n = 0$ on $\partial\Omega$ and integrate over $\Omega$:

$$
\int_\Omega \big(-\mathrm{grad}(\alpha \,\mathrm{div}\, F) + \beta F\big) \cdot G \, dx
= \int_\Omega f \cdot G \, dx.
$$

For the grad-div term, the [divergence theorem](https://en.wikipedia.org/wiki/Divergence_theorem) gives

$$
-\int_\Omega \mathrm{grad}(\alpha \,\mathrm{div}\, F) \cdot G \, dx
= \int_\Omega \alpha \,\mathrm{div}\, F \,\mathrm{div}\, G \, dx
  - \int_{\partial\Omega} \alpha \,\mathrm{div}\, F \,(G \cdot n) \, ds.
$$

Since $G \cdot n = 0$ on $\partial\Omega$, the boundary integral vanishes. The <a href="../../fem_weak_form/">weak formulation</a> therefore reads: find $F \in H(\mathrm{div};\Omega)$ with $F \cdot n = g$ on $\partial\Omega$ such that

$$
a(F, G) := (\alpha \,\mathrm{div}\, F, \mathrm{div}\, G) + (\beta\, F, G) = (f, G) =: b(G)
$$

for all $G \in H(\mathrm{div};\Omega)$ with $G \cdot n = 0$ on $\partial\Omega$.

We discretize with a [Raviart&ndash;Thomas](https://defelement.org/elements/raviart-thomas.html) space $V_h \subset H(\mathrm{div};\Omega)$, whose basis functions $\\{\varphi_i\\}\_{i=1}^N$ have continuous normal components across element faces. The discrete problem is: find $F_h \in V_h$ with $F_h \cdot n = g_h$ on $\partial\Omega$ such that

$$
a(F_h, G_h) = b(G_h) \quad \forall\, G_h \in V_h^0,
$$

where $g_h$ is an interpolant of $g$ in the normal trace of $V_h$ and $V_h^0 := \\{G_h \in V_h : G_h \cdot n = 0 \text{ on } \partial\Omega\\}$. Writing $F_h = \sum_{j=1}^N c_j\, \varphi_j$, this is equivalent to the linear system

$$
A c = b, \qquad A_{ij} = a(\varphi_j, \varphi_i), \qquad b_i = b(\varphi_i),
$$

where $c \in \mathbb{R}^N$ is the vector of unknown coefficients.

The manufactured solution used in the code is

$$
F(x, y) = \big(\cos(\kappa x)\sin(\kappa y),\; \cos(\kappa y)\sin(\kappa x)\big)
$$

(with third component $0$ in 3D), where $\kappa = \pi \cdot \mathrm{freq}$ is set by the command-line frequency parameter (default $\mathrm{freq} = 1$). With $\alpha = \beta = 1$, one computes $\mathrm{div}\, F = -2\kappa \sin(\kappa x)\sin(\kappa y)$ and hence $f = (1 + 2\kappa^2) F$.

---

### <i class="fa fa-check-square-o"></i>&nbsp; Annotated Example 4

The source file [examples/ex4.cpp](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp) reads a 2D or 3D mesh, refines it, builds the Raviart&ndash;Thomas finite element space, and assembles and solves the linear system $Ac = b$ from the formulation above. The discrete solution $F_h$ is then recovered and its $L^2$ error against the exact solution is reported.

Below we highlight selected portions of the example code and connect them with the description above. You can follow along by opening `ex4.cpp` in your editor.

A few useful command-line options control the discretization and the manufactured solution:

- `-m <file>`: mesh file (default `../data/star.mesh`; below we use `../data/square-disc.mesh`).
- `-o <int>`: finite element order (default 1). Note that `-o 1` corresponds to the lowest-order space $RT_0$; see below.
- `-f <real>`: frequency $\mathrm{freq}$ in the manufactured solution (default 1.0).
- `-bc`/`-no-bc`: impose (default) or skip the essential boundary condition on $F \cdot n$.
- `-sc`, `-hb`, `-pa`, `-ea`: static condensation, hybridization, partial assembly and element assembly.

---

#### The Mesh

First, we read the mesh from the given file ([lines 109-111](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L109-L111)). The same code handles triangular, quadrilateral, tetrahedral, hexahedral, surface and volume, as well as periodic meshes.

```c++
Mesh *mesh = new Mesh(mesh_file, 1, 1);
int dim = mesh->Dimension();
int sdim = mesh->SpaceDimension();
```

For this tutorial we use `square-disc.mesh`, a square domain with a circular hole, initially discretized with 154 triangles.

<img src="../img/ex4_1.png" width="300">

Next, we refine the mesh uniformly `ref_levels` times, where `ref_levels` is the largest number giving a final mesh with no more than 25,000 elements ([lines 117-124](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L117-L124)). Each uniform refinement multiplies the number of elements by $2^d$.

```c++
{
   int ref_levels =
      (int)floor(log(25000./mesh->GetNE())/log(2.)/dim);
   for (int l = 0; l < ref_levels; l++)
   {
      mesh->UniformRefinement();
   }
}
```

---

#### Defining the Finite Element Space

We define the Raviart&ndash;Thomas space $V_h \subset H(\mathrm{div};\Omega)$ ([lines 128-131](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L128-L131)):

```c++
FiniteElementCollection *fec = new RT_FECollection(order-1, dim);
FiniteElementSpace *fespace = new FiniteElementSpace(mesh, fec);
cout << "Number of finite element unknowns: "
     << fespace->GetTrueVSize() << endl;
```

Note the argument `order-1`: `RT_FECollection(p, dim)` is the space $RT_p$, whose normal components on faces are polynomials of degree $p$. With the default `-o 1`, Example 4 therefore uses the lowest-order space $RT_0$, with one degree of freedom (a normal flux) per face.

---

#### Boundary Conditions

Next, we determine the list of true (i.e., conforming) essential boundary dofs ([lines 137-143](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L137-L143)). All boundary attributes are marked as essential, and the marked attributes are converted to a list of true dofs:

```c++
Array<int> ess_tdof_list;
if (mesh->bdr_attributes.Size())
{
   Array<int> ess_bdr(mesh->bdr_attributes.Max());
   ess_bdr = set_bc ? 1 : 0;
   fespace->GetEssentialTrueDofs(ess_bdr, ess_tdof_list);
}
```

For RT elements, the boundary dofs are normal fluxes, so this imposes $F \cdot n$ on $\partial\Omega$. The values of $g$ themselves are imposed below, by projecting the exact solution onto the grid function `x`.

---

#### Setting up the Linear System

The exact solution `F_exact` and the right-hand side `f_exact` are defined as functions at the end of the file ([lines 270-303](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L270-L303)).

To assemble $b_i = (f, \varphi_i)$, we wrap `f_exact` in a `VectorFunctionCoefficient` with `sdim` components and add a `VectorFEDomainLFIntegrator` to a `LinearForm` ([lines 149-152](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L149-L152)). The integrator computes the element contributions to $b$ by quadrature (the RT basis functions are mapped from the reference element with the contravariant Piola transformation), and `Assemble()` loops over the elements and adds them into the global vector.

```c++
VectorFunctionCoefficient f(sdim, f_exact);
LinearForm *b = new LinearForm(fespace);
b->AddDomainIntegrator(new VectorFEDomainLFIntegrator(f));
b->Assemble();
```

The solution `x` is a `GridFunction` on `fespace` ([lines 159-161](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L159-L161)). We initialize it with the interpolant of the exact solution `F` using `ProjectCoefficient`. As a result, the essential (boundary) dofs take the prescribed values $g_h$ and are held fixed, while the remaining dofs are determined by the solve.

```c++
GridFunction x(fespace);
VectorFunctionCoefficient F(sdim, F_exact);
x.ProjectCoefficient(F);
```

It remains to define and assemble the matrix $A$ ([lines 166-197](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L166-L197)). Here $\alpha = \beta = 1$; replacing the `ConstantCoefficient`s with, e.g., a `FunctionCoefficient` would give spatially varying coefficients. `DivDivIntegrator(*alpha)` assembles $(\alpha \,\mathrm{div}\, F, \mathrm{div}\, G)$ and `VectorFEMassIntegrator(*beta)` assembles $(\beta F, G)$.

```c++
Coefficient *alpha = new ConstantCoefficient(1.0);
Coefficient *beta  = new ConstantCoefficient(1.0);
BilinearForm *a = new BilinearForm(fespace);
if (pa) { a->SetAssemblyLevel(AssemblyLevel::PARTIAL); }
if (ea) { a->SetAssemblyLevel(AssemblyLevel::ELEMENT); }
a->AddDomainIntegrator(new DivDivIntegrator(*alpha));
a->AddDomainIntegrator(new VectorFEMassIntegrator(*beta));

FiniteElementCollection *hfec = NULL;
FiniteElementSpace *hfes = NULL;
if (static_cond)
{
   a->EnableStaticCondensation();
}
else if (hybridization)
{
   hfec = new DG_Interface_FECollection(order-1, dim);
   hfes = new FiniteElementSpace(mesh, hfec);
   a->EnableHybridization(hfes, new NormalTraceJumpIntegrator(),
                          ess_tdof_list);
}
a->Assemble();

OperatorPtr A;
Vector B, X;
a->FormLinearSystem(ess_tdof_list, x, *b, A, X, B);

cout << "Size of linear system: " << A->Height() << endl;
```

The flags `pa` and `ea` select partial and element assembly, which do not form a global sparse matrix. By default, `Assemble()` builds a global sparse matrix. Static condensation (`-sc`) and hybridization (`-hb`) are optional techniques that reduce the size of the linear system before solving.

`FormLinearSystem` eliminates the essential dofs, applies conforming constraints for non-conforming meshes, and handles static condensation or hybridization if enabled. It produces `A`, an `OperatorPtr` holding either a sparse matrix or a matrix-free operator depending on the assembly level, along with the right-hand side `B` and the unknown vector `X` of the reduced system $AX = B$.

---

#### Solving the Linear System

The solver depends on the assembly options ([lines 200-225](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L200-L225)). If an assembled sparse matrix is available, i.e., `pa` is off and either `ea` is off or hybridization is on (hybridization always produces an explicit, smaller sparse matrix), the system is solved with UMFPACK when MFEM is built with SuiteSparse, and otherwise with PCG preconditioned by a symmetric Gauss&ndash;Seidel smoother. Otherwise, a Jacobi-preconditioned PCG is used when the space has a tensor-product basis (quadrilaterals and hexahedra), and unpreconditioned CG otherwise. Unpreconditioned CG can converge slowly for this problem on fine meshes.

```c++
if (!pa && (!ea || hybridization))
{
#ifndef MFEM_USE_SUITESPARSE
   GSSmoother M((SparseMatrix&)(*A));
   PCG(*A, M, B, X, 1, 10000, 1e-20, 0.0);
#else
   UMFPackSolver umf_solver;
   umf_solver.Control[UMFPACK_ORDERING] = UMFPACK_ORDERING_METIS;
   umf_solver.SetOperator(*A);
   umf_solver.Mult(B, X);
#endif
}
else
{
   if (UsesTensorBasis(*fespace))
   {
      OperatorJacobiSmoother M(*a, ess_tdof_list);
      PCG(*A, M, B, X, 1, 10000, 1e-20, 0.0);
   }
   else
   {
      CG(*A, B, X, 1, 10000, 1e-20, 0.0);
   }
}
```

The iterative solvers use at most 10,000 iterations. Note that the tolerance arguments of the `PCG` and `CG` convenience functions are *squared*: `1e-20` corresponds to a relative residual tolerance of $10^{-10}$.

---

#### Postprocessing

Once the system is solved, `RecoverFEMSolution` maps the solution `X` of the reduced system back to the full finite element vector `x` ([line 228](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L228)):

```c++
a->RecoverFEMSolution(X, *b, x);
```

To evaluate the accuracy of $F_h$, we compute $\\|F_h - F\\|\_{L^2(\Omega)}$ with the `GridFunction` member `ComputeL2Error` ([line 231](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L231)):

```c++
cout << "\n|| F_h - F ||_{L^2} = " << x.ComputeL2Error(F) << '\n' << endl;
```

Finally, the refined mesh and solution are saved to `refined.mesh` and `sol.gf` and, if enabled, sent to GLVis ([lines 235-253](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp#L235-L253)). The saved output can be viewed with `glvis -m refined.mesh -g sol.gf`.

<img src="../img/ex4_2.png" width="800">

The figure above shows the magnitude $|F_h|$ of the lowest-order ($RT_0$) solution on `square-disc.mesh`.

---

### <i class="fa fa-check-square-o"></i>&nbsp; Parallel Example 4p

Like most MFEM examples, Example 4 has a parallel version in [examples/ex4p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex4p.cpp), which illustrates the ease of transition between sequential and MPI-parallel code. The parallel version supports all options of the serial example and can be executed on varying numbers of MPI ranks, e.g., with `mpirun -np 4`. Besides MPI, the parallel version depends on METIS for mesh partitioning and [hypre](https://computing.llnl.gov/projects/hypre-scalable-linear-solvers-multigrid-methods) for solvers. The mathematical formulation is identical to the serial version: each MPI rank assembles the contributions of its part of the mesh, and these are combined into the global system.

The main additions in `ex4p.cpp` compared to `ex4.cpp` are:

Initializing MPI and hypre:

```c++
Mpi::Init(argc, argv);
Hypre::Init();
```

Splitting the serial mesh in parallel, with additional parallel refinement ([lines 136-144](https://github.com/mfem/mfem/blob/master/examples/ex4p.cpp#L136-L144)):

```c++
ParMesh *pmesh = new ParMesh(MPI_COMM_WORLD, *mesh);
delete mesh;
{
   int par_ref_levels = 2;
   for (int l = 0; l < par_ref_levels; l++)
   {
      pmesh->UniformRefinement();
   }
}
```

Using the `Par`-prefixed versions of the classes:

```c++
ParFiniteElementSpace *fespace = new ParFiniteElementSpace(pmesh, fec);
ParLinearForm *b = new ParLinearForm(fespace);
ParGridFunction x(fespace);
ParBilinearForm *a = new ParBilinearForm(fespace);
```

The parallel system $AX = B$ is solved with MFEM's parallel `CGSolver`, and the choice of preconditioner depends on the assembly options ([lines 231-247](https://github.com/mfem/mfem/blob/master/examples/ex4p.cpp#L231-L247)). With hybridization (`-hb`), the hybridized system is a general sparse SPD matrix, so hypre's algebraic multigrid [`HypreBoomerAMG`](https://hypre.readthedocs.io/en/latest/solvers-boomeramg.html) is used. With partial or element assembly (`-pa` or `-ea`), no assembled matrix is available, so a Jacobi smoother is used. In the default full-assembly case, hypre's [`HypreADS`](https://hypre.readthedocs.io/en/latest/solvers-ads.html) (3D) or [`HypreAMS`](https://hypre.readthedocs.io/en/latest/solvers-ams.html) (2D) is used. These auxiliary-space preconditioners exploit the de Rham complex $H^1 \xrightarrow{\nabla} H(\mathrm{curl}) \xrightarrow{\nabla\times} H(\mathrm{div})$ by building auxiliary operators on nodal and Nédélec spaces. (In 2D, $H(\mathrm{div})$ is a rotated copy of $H(\mathrm{curl})$, which is why AMS applies.) For these preconditioners, the number of PCG iterations remains nearly constant under mesh refinement.

```c++
Solver *prec = NULL;
CGSolver *pcg = new CGSolver(MPI_COMM_WORLD);
pcg->SetOperator(*A);
pcg->SetRelTol(1e-12);
pcg->SetMaxIter(2000);
pcg->SetPrintLevel(1);
if (hybridization) { prec = new HypreBoomerAMG(*A.As<HypreParMatrix>()); }
else if (pa || ea) { prec = new OperatorJacobiSmoother(*a, ess_tdof_list); }
else
{
   ParFiniteElementSpace *prec_fespace =
      (a->StaticCondensationIsEnabled() ? a->SCParFESpace() : fespace);
   if (dim == 2)   { prec = new HypreAMS(*A.As<HypreParMatrix>(), prec_fespace); }
   else            { prec = new HypreADS(*A.As<HypreParMatrix>(), prec_fespace); }
}
pcg->SetPreconditioner(*prec);
pcg->Mult(B, X);
```

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Try this!</h3>
</div>
<div class="panel-body">
Now try out some sample parallel runs and compare the PCG iteration counts for the different solver options:
<p>
<pre>
mpirun -np 4 ex4p -m ../data/square-disc.mesh
mpirun -np 4 ex4p -m ../data/beam-hex.mesh -o 2 -pa
mpirun -np 4 ex4p -m ../data/escher.mesh -o 2 -sc
mpirun -np 4 ex4p -m ../data/fichera.mesh -o 2 -hb
</pre>
</div>
</div>

---

Back to the the <a href="../../getting-started"><i class="fa fa-play-circle"></i>&nbsp;Getting Started</a> page.

<script type="text/x-mathjax-config">MathJax.Hub.Config({TeX: {equationNumbers: {autoNumber: "all"}}, tex2jax: {inlineMath: [['$','$']]}});</script>
<script type="text/javascript" src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.2/MathJax.js?config=TeX-AMS_CHTML"></script>
<link href="https://cdn.jsdelivr.net/npm/@mdi/font@4.x/css/materialdesignicons.min.css" rel="stylesheet">
