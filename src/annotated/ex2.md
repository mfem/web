## <i class="fa fa-book"></i>&nbsp; Linear Elasticity

by Aashutosh Kulakarni Prachet and Jeetika Patangia, Brown University

<span class="label label-default">45 minutes</span>
<span class="label label-default">basic</span>

---

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-check"></i>&nbsp; Lesson Objectives</h3>
</div>
<div class="panel-body" style="line-height: 1.8;">
<i class="fa fa-square-o"></i>&nbsp; Understand the finite element discretization of a simple elastic deformation problem in MFEM.<br>
<i class="fa fa-square-o"></i>&nbsp; Learn how to handle vectorial solution variables in MFEM.<br>
<i class="fa fa-square-o"></i>&nbsp; Learn how to use Attributes to implement discontinuous material coefficients and multiple boundary conditions.<br>
</div>
</div>

<div class="panel panel-info">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Note</h3>
</div>
<div class="panel-body">
Complete the <a href="../../tutorial/fem">Example 1</a> tutorial before starting this lesson.
</div>
</div>

---

[_Linear elasticity_](https://en.wikipedia.org/wiki/Linear_elasticity) is a vectorial partial differential equation (PDE) that models how elastic bodies deform and develop stress under applied forces. It is widely used to analyze the stress-strain behavior of structural and mechanical systems.
Beginning from the [_Conservation of Linear Momentum_](https://en.wikipedia.org/wiki/Momentum#Conservation), we have

$$
\nabla \cdot {\sigma({u})} + f = \rho {\ddot{u}},
$$

where ${u} \in \mathbb{R}^n$ ($n = 2$ or $3$) is the vector-valued displacement field, ${\sigma}$ is the [_stress tensor_](https://en.wikipedia.org/wiki/Cauchy_stress_tensor), $f$ is the body force per unit volume and $\rho$ is the material density.
Next, employing [_Hooke's law_](https://en.wikipedia.org/wiki/Hooke%27s_law) for an isotropic material, the stress tensor ${\sigma}$ corresponding to the displacement field ${u}$ is given as

$$
{\sigma({u})} = \lambda (\nabla \cdot {u}) {I} + \mu (\nabla {u} + \nabla {u}^T),
$$

where $\lambda$ and $\mu$ are Lamé's constants which depend on material properties.

To solve this system of equations numerically, we convert it into a discrete problem with a finite number of unknowns. The [_Finite Element Method_](https://en.wikipedia.org/wiki/Finite_element_method) (FEM) proceeds by constructing a linear combination of _basis functions_ to represent the solution $u$ over the domain $\Omega\subset\mathbb{R}^n$.

In particular, instead of calculating the exact analytic solution, we approximate each component $u_i$ as

$$
u_i \approx u_{i,h} := \sum_{j=1}^{m} c_{ij} \varphi_{j},
$$

where $u_{i,h}$ is the $i$-th component of the vector-valued finite element approximation, $u_h$, with unknown coefficients $c_{ij}$, and $\varphi_{j}$ are scalar-valued _basis functions_.
The FEM basis functions, $\varphi_{j}$, which do not depend on $i$, are typically piecewise-polynomial functions that are only non-zero on small portions of the domain.

For this example problem, we compute a stationary, homogeneous solution to our PDE by setting the inertial term $\rho {\ddot{u}} = 0$ and neglecting the body force, $f = 0$.

To arrive at an equation for the unknown coefficients $c_{ij}$, we consider the <a href="../../fem_weak_form/">weak</a> (or variational) form of the PDE. This is obtained by substituting (3) into (1), followed by multiplying with a test function ${v}_h$ and integrating over the domain $\Omega$,

$$
\int_{\Omega} {v}_h \cdot \left( \nabla \cdot {\sigma}({u}_h) \right) \mathrm{d}{x} = 0.
$$

After integrating by parts using the [divergence theorem](https://en.wikipedia.org/wiki/Divergence_theorem), we find

$$
\int_{\Omega} \nabla v_h : {\sigma}(u_h)\, \mathrm{d}{x} = \int_{\partial \Omega} v_h \cdot ({\sigma}(u_h) \cdot {n})\, \mathrm{d}S.
$$

The boundary of the domain, $\partial\Omega$, is divided into two parts, the displacement (Dirichlet) boundary $\Gamma_D$ and the traction (Neumann) boundary $\Gamma_T$. The test functions $v_h$ vanish on $\Gamma_D$, so only $\Gamma_T$ contributes to the boundary integral. In this example problem, the left-hand side of the boundary has a homogeneous ($u = 0$) displacement boundary condition, whereas the rest of the boundary has a traction boundary condition, ${\sigma} \cdot {n} = t$. In this problem, the traction force $t$ is non-zero only on the right-hand side of the boundary. Now using our constitutive law (2), which gives the relation between ${\sigma}$ and the displacement field ${u}$, we obtain the weak formulation

$$
\int_{\Omega} \lambda (\nabla\cdot u_h)(\nabla\cdot v_h) + \mu (\nabla u_h + \nabla {u}^T_h) : \nabla v_h \, \mathrm{d}{x} = \int_{\Gamma_T} v_h \cdot t\, \mathrm{d}S
.
$$

Letting $\\{e_k\\}_{k=1}^n \subset \mathbb{R}^n$ denote the standard Cartesian unit vectors and setting $v_h = \varphi_j e_k$, for each index $j$ and $k$, we can leverage the basis expansion formula (3) to rewrite (6) as

$$
{A x} = {b},
$$

with the vector $x\in\mathbb{R}^{nm}$ holding the unknown coefficients $c_{ij}$.
This is a $mn \times mn$ linear system that can be solved directly or iteratively.
Note that we are free to choose the computational
mesh and the basis functions $\varphi_i$ as we see fit.

<div class="panel panel-info">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Note</h3>
</div>
<div class="panel-body">
The above is a basic introduction to finite elements in one of the simplest possible vectorial settings.
To learn more, you can visit MFEM's <a href="../../fem/">Finite Element Method</a> page.
</div>
</div>

---

### <i class="fa fa-check-square-o"></i>&nbsp; Annotated Example 2

The source file [examples/ex2.cpp](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp) implements the above FEM for a beam-shaped body consisting of two adjacent material subdomains.
In particular, it sets $t = (0, \ldots, 0, -0.01)$ (a downward pull) on the right-hand side of the boundary and enforces the Dirichlet and Neumann boundary conditions over the other corresponding subsets of the boundary.

Below we highlight selected portions of the example code and connect them with
the description in the previous section. You can follow along by opening
`ex2.cpp` in your editor.

MFEM uses `attributes` and `bdr_attributes` to distinguish between subdomains and subsets of the domain boundary, respectively.
The computational mesh is provided as input (option `-m`) that could be a 2D or 3D domain made up of triangular/quadrilateral/tetrahedral/hexahedral elements, etc. (It defaults to `beam-tri.mesh` in line
[50](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L50).) The code in
lines [73-84](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L73-L84)
loads the mesh from the given file, `mesh_file` and creates the corresponding MFEM
pointer `*mesh` of class `Mesh`. It then checks that the mesh has at least two materials (element attributes) and at least two boundary attributes.

```c++
Mesh *mesh = new Mesh(mesh_file, 1, 1);
int dim = mesh->Dimension();

if (mesh->attributes.Max() < 2 || mesh->bdr_attributes.Max() < 2)
{
    cerr << "\nInput mesh should have at least two materials and "
        << "two boundary attributes! (See schematic in ex2.cpp)\n"
        << endl;
    return 3;
}
```

The following code (lines
[93-104](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L93-L104))
refines the mesh uniformly to no more than 5,000 elements. You can easily modify the
refinement by changing the definition of `ref_levels`.


```c++
int ref_levels =
    (int)floor(log(5000./mesh->GetNE())/log(2.)/dim);
for (int l = 0; l < ref_levels; l++)
{
    mesh->UniformRefinement();
}
```

In the next block of code, lines [106-124](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L106-L124), we create the finite element space, i.e., specify the finite
element basis functions $\varphi_j$ on the mesh.  This involves the MFEM classes
`FiniteElementCollection`, which specifies the space (including its `order`,
provided as input via `-o`), and `FiniteElementSpace`, which connects the space
and the mesh. The vector dimension of the finite element space is specified by the last argument of the `FiniteElementSpace` constructor. For NURBS meshes, we instead use the NURBS space associated with the mesh nodes, whose order was raised to `order` by degree elevation in lines [86-91](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L86-L91).

```c++
FiniteElementCollection *fec;
FiniteElementSpace *fespace;
if (mesh->NURBSext)
{
   fec = NULL;
   fespace = mesh->GetNodes()->FESpace();
}
else
{
   fec = new H1_FECollection(order, dim);
   fespace = new FiniteElementSpace(mesh, fec, dim);
}
cout << "Number of finite element unknowns: " << fespace->GetTrueVSize()
     << endl << "Assembling: " << flush;
```

The printed number of finite element unknowns corresponds to the
size of the linear system $mn$ from the previous section.

The finite element degrees of freedom that are on the domain boundary are then
extracted in lines
[126-133](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L126-L133).
The Dirichlet boundary conditions are then imposed only on the boundary with the first boundary attribute, while the rest are given to Neumann boundary conditions.

```c++
Array<int> ess_tdof_list, ess_bdr(mesh->bdr_attributes.Max());
ess_bdr = 0;
ess_bdr[0] = 1;
fespace->GetEssentialTrueDofs(ess_bdr, ess_tdof_list);
```

The method `GetEssentialTrueDofs` takes a marker array of `Mesh` boundary
attributes and returns the `FiniteElementSpace` degrees of freedom that belong
to the marked attributes (the non-zero entries of `ess_bdr`).

The right-hand side $b$ is constructed in lines
[135-158](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L135-L158).
In MFEM terminology, integrals of the form in the right hand side of (6) are implemented using the `AddBoundaryIntegrator` function in the class `LinearForm`.
We now define the traction force over the entire boundary using a `VectorArrayCoefficient` object.
To this end, a `pull_force` vector is created, which specifies the vertical component of the pointwise traction force for each boundary attribute. Note that `pull_force` is non-zero only for boundary attribute 2 (index `1`), which corresponds to the right-hand beam boundary.
This vector is used to create a piecewise constant coefficient corresponding to the vertical component of the traction force density.

```c++
VectorArrayCoefficient f(dim);
for (int i = 0; i < dim-1; i++)
{
    f.Set(i, new ConstantCoefficient(0.0));
}
{
    Vector pull_force(mesh->bdr_attributes.Max());
    pull_force = 0.0;
    pull_force(1) = -1.0e-2;
    f.Set(dim-1, new PWConstCoefficient(pull_force));
}

LinearForm *b = new LinearForm(fespace);
b->AddBoundaryIntegrator(new VectorBoundaryLFIntegrator(f));
cout << "r.h.s. ... " << flush;
b->Assemble();
```

The finite element approximation $u_h$ resides in the MFEM `GridFunction` object `x` associated to the vector-valued `FiniteElementSpace` `fespace`. Note that a `GridFunction` object can be
viewed both as the function $u_h$ in (3) as well as the vector of degrees of
freedom $x$ in (7). See lines
[160-164](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L160-L164).

```c++
GridFunction x(fespace);
x = 0.0;
```

We need to initialize `x` with the boundary values we want to impose as Dirichlet
boundary conditions.
Since we wish to assign zero-displacement boundary conditions on the only Dirichlet part of the boundary, we simply set `x=0.0` in the whole domain.

We now move on to assembling the bilinear form.
We start by defining the Lamé parameters using the `PWConstCoefficient` class to specify different Lamé parameters in the two different
segments of the beam: material 1 is 50 times stiffer than material 2. The left-hand side of (6) is represented as a `BilinearForm` object, with
`ElasticityIntegrator` corresponding to the specific bilinear form. See lines
[166-187](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L166-L187).

```c++
Vector lambda(mesh->attributes.Max());
lambda = 1.0;
lambda(0) = lambda(1)*50;
PWConstCoefficient lambda_func(lambda);
Vector mu(mesh->attributes.Max());
mu = 1.0;
mu(0) = mu(1)*50;
PWConstCoefficient mu_func(mu);

BilinearForm *a = new BilinearForm(fespace);
a->AddDomainIntegrator(new ElasticityIntegrator(lambda_func,mu_func));
cout << "matrix ... " << flush;
if (static_cond) { a->EnableStaticCondensation(); }
a->Assemble();
```

MFEM supports different assembly levels for $A$ and many different [integrators](https://mfem.org/bilininteg/). If the `-sc` option is given, static condensation is enabled before assembly; it eliminates the element-interior degrees of freedom so that the linear system involves only the unknowns on element boundaries. By default, static condensation is off.

The linear system (7) is formed and solved in lines
[189-207](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L189-L207):

```c++
SparseMatrix A;
Vector B, X;
a->FormLinearSystem(ess_tdof_list, x, *b, A, X, B);
cout << "done." << endl;

cout << "Size of linear system: " << A.Height() << endl;

#ifndef MFEM_USE_SUITESPARSE
GSSmoother M(A);
PCG(A, M, B, X, 1, 500, 1e-8, 0.0);
#else
UMFPackSolver umf_solver;
umf_solver.Control[UMFPACK_ORDERING] = UMFPACK_ORDERING_METIS;
umf_solver.SetOperator(A);
umf_solver.Mult(B, X);
#endif
```
The method `FormLinearSystem` takes the `BilinearForm`, `LinearForm`,
`GridFunction`, and boundary conditions (i.e., `a`, `b`, `x`, and `ess_tdof_list`);
applies any necessary transformations such as eliminating boundary conditions
(specified by the boundary values of `x`, applying conforming constraints for
non-conforming AMR, static condensation, etc.); and produces the corresponding
matrix `A`, right-hand side vector `B`, and unknown vector `X`.

In the above example, we then solve `A X = B` with
[conjugate gradient](https://en.wikipedia.org/wiki/Conjugate_gradient_method) iterations,
using a simple symmetric [Gauss-Seidel](https://en.wikipedia.org/wiki/Gauss%E2%80%93Seidel_method)
preconditioner. We set the maximum number of iterations to `500` and a convergence
criterion of residual norm reduction by 4 orders of magnitude (`1e-8` is the square of
that relative tolerance). If MFEM was built with SuiteSparse, the system is instead
solved directly with UMFPACK.

Solving the linear system is one of the main computational bottlenecks
in the FEM. It can take many preconditioned conjugate gradient (PCG) iterations
depending on the problem size, the difficulty of the problem, and the choice of the
preconditioner.

Once the linear system is solved, we recover the solution as a finite element
grid function. For non-NURBS meshes, the mesh nodes are then moved into the same
vector finite element space as the displacement, so that the mesh can be displaced
by $u_h$ (and becomes curved for high-order displacements). The displaced mesh and
the negated displacement, which maps the displaced mesh back to the original one,
are saved to disk (files `displaced.mesh` and `sol.gf`) and sent to GLVis. See lines
[209-248](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp#L209-L248).

```c++
a->RecoverFEMSolution(X, *b, x);

if (!mesh->NURBSext)
{
   mesh->SetNodalFESpace(fespace);
}

GridFunction *nodes = mesh->GetNodes();
*nodes += x;
x *= -1;
ofstream mesh_ofs("displaced.mesh");
mesh->Print(mesh_ofs);
ofstream sol_ofs("sol.gf");
x.Save(sol_ofs);

socketstream sol_sock("localhost", 19916);
sol_sock << "solution\n" << *mesh << x << flush;
```

In GLVis, press <kbd>n</kbd> and <kbd>b</kbd> to visualize the displacements.

---

### <i class="fa fa-check-square-o"></i>&nbsp; Parallel Example 2p

Like most MFEM examples, Example 2 has also a parallel version in the source file
[examples/ex2p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex2p.cpp), which
illustrates the ease of transition between sequential and MPI-parallel code. The
parallel version supports all options of the serial example, and can be executed
on varying numbers of MPI ranks, e.g., with `mpirun -np`. It also adds the
options `-elast` and `-nodes` that control the AMG preconditioner (see below). Besides MPI, in parallel
we also depend on METIS for mesh partitioning and
[*hypre*](https://computing.llnl.gov/projects/hypre-scalable-linear-solvers-multigrid-methods)
for solvers.

The differences between the two versions are small, and you can compare them for
yourself by opening both files side by side.

The main additions in `ex2p.cpp` compared to `ex2.cpp` are:

*Initializing MPI and hypre*
```c++
Mpi::Init(argc, argv);
Hypre::Init();
```

*Splitting the serial mesh in parallel with additional parallel refinement (lines [147-158](https://github.com/mfem/mfem/blob/master/examples/ex2p.cpp#L147-L158)).
Note that the serial mesh is first refined to no more than 1,000 elements, instead of 5,000.*
```c++
ParMesh *pmesh = new ParMesh(MPI_COMM_WORLD, *mesh);
delete mesh;
int par_ref_levels = 1;
for (int l = 0; l < par_ref_levels; l++)
{
   pmesh->UniformRefinement();
}
```

*Using the `Par`-prefixed versions of the classes*
```c++
ParFiniteElementSpace *fespace;
ParLinearForm *b = new ParLinearForm(fespace);
ParGridFunction x(fespace);
ParBilinearForm *a = new ParBilinearForm(fespace);
```

*Parallel PCG with hypre's algebraic multigrid BoomerAMG preconditioner (lines [268-284](https://github.com/mfem/mfem/blob/master/examples/ex2p.cpp#L268-L284)).
By default, BoomerAMG is configured for systems of PDEs with `SetSystemsOptions`; with `-elast`,
the elasticity-specific AMG variant (`SetElasticityOptions`) is used instead, which requires
the `byVDIM` ordering of the vector space.*
```c++
HypreBoomerAMG *amg = new HypreBoomerAMG(A);
if (amg_elast && !a->StaticCondensationIsEnabled())
{
   amg->SetElasticityOptions(fespace);
}
else
{
   amg->SetSystemsOptions(dim, reorder_space);
}
HyprePCG *pcg = new HyprePCG(A);
pcg->SetTol(1e-8);
pcg->SetMaxIter(500);
pcg->SetPrintLevel(2);
pcg->SetPreconditioner(*amg);
pcg->Mult(B, X);
```

<div class="panel panel-info">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Note</h3>
</div>
<div class="panel-body">
Unlike in the serial version, we expect the number of PCG iterations to be
independent, or grow modestly, with respect to
the mesh size, coefficient jumps, and number of MPI ranks when using the <code>BoomerAMG</code> preconditioner. Note, however, that
algebraic multigrid has a non-trivial setup phase, which can be comparable in
terms of time with the PCG solve phase. For more details, see the
<a href="../../tutorial/solvers"><i class="fa fa-tasks"></i>&nbsp; Solvers and Scalability</a>
page.
</div> </div>

---

### <i class="fa fa-check-square-o"></i>&nbsp; Serial and parallel runs

After [building MFEM](../../building/) and its examples (e.g., `make ex2 ex2p` in
the `examples/` directory), you can see a number of sample runs at the beginning of
the corresponding source files. To get a feel for how these examples work, you can
copy and paste some of these runs into a terminal in the `examples/` directory.

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Try this!</h3>
</div>
<div class="panel-body">
Specify a couple of different meshes with <kbd>-m</kbd>
to see how the image rendered by GLVis changes. Run
<p>
<pre>
./ex2 -m ../data/beam-tet.mesh
</pre>
</div>
</div>

![_Beam Displacement_](img/ex2_1.png)
<div class="panel panel-info">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Note</h3>
</div>
<div class="panel-body">
Visualization requires a running <a href="https://glvis.org">GLVis</a> server
(e.g., <code>glvis</code> started in another terminal). Use <code>-no-vis</code>
to run without it.
</div>
</div>


<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Try this!</h3>
</div>
<div class="panel-body">
Now try out some sample parallel runs:
<p>
<pre>
mpirun -np 4 ./ex2p
mpirun -np 4 ./ex2p -m ../data/beam-tet.mesh
mpirun -np 4 ./ex2p -m ../data/beam-tet.mesh -elast
</pre>
</div>
</div>

---

Back to the <a href="../../getting-started"><i class="fa fa-play-circle"></i>&nbsp;Getting Started</a> page.

<script type="text/x-mathjax-config">MathJax.Hub.Config({TeX: {equationNumbers: {autoNumber: "all"}}, tex2jax: {inlineMath: [['$','$']]}});</script>
<script type="text/javascript" src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.2/MathJax.js?config=TeX-AMS_CHTML"></script>
<link href="https://cdn.jsdelivr.net/npm/@mdi/font@4.x/css/materialdesignicons.min.css" rel="stylesheet">
