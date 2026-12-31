## <i class="fa fa-book"></i>&nbsp; Example 5: Mixed Darcy Problem

<span class="label label-default">45 minutes</span>
<span class="label label-default">intermediate</span>

---

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-check"></i>&nbsp; Lesson Objectives</h3>
</div>
<div class="panel-body" style="line-height: 1.8;">
<i class="fa fa-square-o"></i>&nbsp; Understand the mixed finite element discretization of the Darcy problem with Raviart&ndash;Thomas and discontinuous elements.<br>
<i class="fa fa-square-o"></i>&nbsp; Learn how to impose a natural (pressure) boundary condition in a mixed formulation.<br>
<i class="fa fa-square-o"></i>&nbsp; Learn how to assemble a block saddle-point system with <code>BlockOperator</code>.<br>
<i class="fa fa-square-o"></i>&nbsp; Learn how to solve it with MINRES and a block-diagonal preconditioner.<br>
<i class="fa fa-square-o"></i>&nbsp; Learn how to measure the error against a known exact solution and save results for VisIt, ParaView and GLVis.<br>
</div>
</div>

<div class="panel panel-info">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Note</h3>
</div>
<div class="panel-body">
Complete the <a href="../../tutorial/fem"></i>Example 1</a> tutorial before starting this lesson. Example 4 is also useful background on Raviart&ndash;Thomas spaces.
</div>
</div>

---

### <i class="fa fa-check-square-o"></i>&nbsp; The Darcy problem

[Darcy's law](https://en.wikipedia.org/wiki/Darcy%27s_law) models flow through a porous medium. Example 5 solves the Darcy problem in 2D or 3D in its *mixed* form, i.e., as a first-order system for the velocity $u$ and pressure $p$:

$$
\begin{aligned}
k\, u + \nabla p &= f && \text{in } \Omega, \\\\
-\nabla\cdot u &= g && \text{in } \Omega,
\end{aligned}
$$

where $u$ is the velocity of the fluid, $p$ is the pressure, and $k$ is the inverse permeability (in this example $k = 1$). On the boundary we prescribe the pressure through the natural boundary condition $-p = \bar{p}$ on $\partial\Omega$.

#### Weak form

We multiply the first equation by a test function $v \in H(\mathrm{div};\Omega)$ and the second by $q \in L^2(\Omega)$, and integrate over $\Omega$:

$$
\begin{aligned}
\int_\Omega k\, u \cdot v \, dx + \int_\Omega \nabla p \cdot v \, dx &= \int_\Omega f \cdot v \, dx, \\\\
-\int_\Omega q\, \nabla\cdot u \, dx &= \int_\Omega g\, q \, dx.
\end{aligned}
$$

Integrating the pressure term by parts with the [divergence theorem](https://en.wikipedia.org/wiki/Divergence_theorem),

$$
\int_\Omega \nabla p \cdot v \, dx = \int_{\partial\Omega} p\, v \cdot n \, ds - \int_\Omega p\, \nabla\cdot v \, dx,
$$

and substituting the boundary condition $p = -\bar{p}$ gives

$$
\begin{aligned}
\int_\Omega k\, u \cdot v \, dx - \int_\Omega p\, \nabla\cdot v \, dx &= \int_\Omega f \cdot v \, dx + \int_{\partial\Omega} \bar{p}\, v \cdot n \, ds, \\\\
-\int_\Omega q\, \nabla\cdot u \, dx &= \int_\Omega g\, q \, dx.
\end{aligned}
$$

Note that the pressure boundary condition enters only through the right-hand side: it is *natural* in the mixed formulation, so no boundary dofs need to be eliminated. Defining

$$
a(u, v) = \int_\Omega k\, u \cdot v \, dx, \qquad
b(v, q) = -\int_\Omega q\, \nabla\cdot v \, dx,
$$

$$
F(v) = \int_\Omega f \cdot v \, dx + \int_{\partial\Omega} \bar{p}\, v \cdot n \, ds, \qquad
G(q) = \int_\Omega g\, q \, dx,
$$

the weak formulation reads: find $(u, p) \in H(\mathrm{div};\Omega) \times L^2(\Omega)$ such that

$$
\begin{aligned}
a(u, v) + b(v, p) &= F(v) && \forall\, v \in H(\mathrm{div};\Omega), \\\\
b(u, q) &= G(q) && \forall\, q \in L^2(\Omega).
\end{aligned}
$$

#### Mixed finite element discretization

Let $\mathcal{T}\_h$ be a mesh of $\Omega$. For the velocity we use the Raviart&ndash;Thomas space of order $\ell$, defined on each element $K \in \mathcal{T}\_h$ (here for simplices) by

$$
RT_\ell(K) = P_\ell(K)^d + x\, \tilde{P}\_\ell(K),
$$

where $P_\ell(K)$ denotes polynomials of degree at most $\ell$ and $\tilde{P}\_\ell(K)$ homogeneous polynomials of degree exactly $\ell$. Globally, $R_h = RT_\ell(\mathcal{T}\_h)$ is obtained by requiring the normal component $u_h \cdot n$ to be continuous across interior faces, so that $R_h \subset H(\mathrm{div};\Omega)$. Its degrees of freedom are normal-flux moments on faces and, for $\ell \geq 1$, interior moments. For the pressure we use discontinuous piecewise polynomials of degree at most $\ell$,

$$
W_h = \\{ q \in L^2(\Omega) : q|\_K \in P_\ell(K) \ \ \forall K \in \mathcal{T}\_h \\}.
$$

The pair $(R_h, W_h)$ satisfies the discrete [inf-sup (LBB) condition](https://en.wikipedia.org/wiki/Ladyzhenskaya%E2%80%93Babu%C5%A1ka%E2%80%93Brezzi_condition) uniformly in $h$, which guarantees a unique, stable discrete solution. For smooth solutions, both $\\|u - u_h\\|\_{L^2}$ and $\\|p - p_h\\|\_{L^2}$ converge at the rate $O(h^{\ell+1})$.

Writing

$$
u_h = \sum_{j=1}^{N_u} U_j\, \varphi_j, \qquad p_h = \sum_{j=1}^{N_p} P_j\, \psi_j,
$$

with $\\{\varphi_j\\}$ a basis of $R_h$ and $\\{\psi_j\\}$ a basis of $W_h$, and testing with $v = \varphi_i$ and $q = \psi_i$, we obtain the block linear system

$$
\begin{bmatrix} M & B^T \\\\ B & 0 \end{bmatrix}
\begin{bmatrix} U \\\\ P \end{bmatrix}
=
\begin{bmatrix} f_h \\\\ g_h \end{bmatrix},
$$

where

$$
M_{ij} = \int_\Omega k\, \varphi_j \cdot \varphi_i \, dx, \qquad
B_{ij} = -\int_\Omega \psi_i\, \nabla\cdot \varphi_j \, dx,
$$

$$
(f_h)\_i = \int_\Omega f \cdot \varphi_i \, dx + \int_{\partial\Omega} \bar{p}\, \varphi_i \cdot n \, ds, \qquad
(g_h)\_i = \int_\Omega g\, \psi_i \, dx.
$$

We denote the block matrix by $\mathcal{D}$, the *Darcy operator*. It is symmetric but indefinite, which is why MINRES (rather than CG) is used below.

---

### <i class="fa fa-check-square-o"></i>&nbsp; Annotated Example 5

Below we highlight sections of the serial code [examples/ex5.cpp](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp) and connect them with the description above. There is also a parallel version, [examples/ex5p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex5p.cpp), discussed at the end, and a PETSc variant, [examples/petsc/ex5p.cpp](https://github.com/mfem/mfem/blob/master/examples/petsc/ex5p.cpp).

The example computes $u_h$ and $p_h$ and compares them with the exact solution

$$
k = 1, \qquad
u = \begin{pmatrix} -e^x \sin y \cos z \\\\ -e^x \cos y \cos z \\\\ e^x \sin y \sin z \end{pmatrix}, \qquad
p = e^x \sin y \cos z.
$$

Since $u = -\nabla p$, we have $k u + \nabla p = 0$, so $f = 0$. Moreover, $-\nabla\cdot u = \Delta p = (1 - 1 - 1)\, p = -p$, so $g = -e^x \sin y \cos z$. On 2D meshes the code sets $z = 0$, giving $u = (-e^x \sin y, -e^x \cos y)$ and $p = e^x \sin y$, which is harmonic, so $f = 0$ and $g = 0$. In both cases the boundary data is $\bar{p} = -p$.

#### Command-line options

The options and their defaults are set in [lines 58-82](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L58-L82):

- `-m`, `--mesh`: the mesh file (default `../data/star.mesh`). MFEM can read triangular, quadrilateral, tetrahedral, hexahedral, surface and volume meshes.
- `-o`, `--order`: the order $\ell$ of the finite element spaces (default 1).
- `-pa`, `--partial-assembly`: use partial assembly, i.e., apply the finite element operators matrix-free instead of assembling global sparse matrices.
- `-d`, `--device`: a device configuration string (default `"cpu"`), used to run on GPUs or with programming models such as CUDA, HIP, RAJA, OCCA and OpenMP ([line 86](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L86)).
- `-vis`, `--visualization`: enable or disable GLVis visualization.

```c++
const char *mesh_file = "../data/star.mesh";
int order = 1;
bool pa = false;
const char *device_config = "cpu";
bool visualization = 1;
```

#### The mesh

The mesh is read from file ([lines 92-93](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L92-L93)) and refined uniformly ([lines 99-106](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L99-L106)):

```c++
Mesh *mesh = new Mesh(mesh_file, 1, 1);
int dim = mesh->Dimension();
```

```c++
{
   int ref_levels =
      (int)floor(log(10000./mesh->GetNE())/log(2.)/dim);
   for (int l = 0; l < ref_levels; l++)
   {
      mesh->UniformRefinement();
   }
}
```

Each uniform refinement multiplies the number of elements by $2^d$, so

$$
n_{\mathrm{ref}} = \left\lfloor \frac{\log_2\\!\big(10000 / N_{\mathrm{elements}}\big)}{d} \right\rfloor
$$

(the variable `ref_levels` in the code) is the largest number of refinements that keeps the final mesh at no more than 10,000 elements.

#### Finite element spaces

The spaces $R_h$ and $W_h$ are defined in [lines 110-114](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L110-L114):

```c++
FiniteElementCollection *hdiv_coll(new RT_FECollection(order, dim));
FiniteElementCollection *l2_coll(new L2_FECollection(order, dim));

FiniteElementSpace *R_space = new FiniteElementSpace(mesh, hdiv_coll);
FiniteElementSpace *W_space = new FiniteElementSpace(mesh, l2_coll);
```

Note that `RT_FECollection(order, dim)` and `L2_FECollection(order, dim)` give $RT_\ell$ and discontinuous $P_\ell$ with the same $\ell$, which is the stable pairing described above.

#### Block structure

The block structure of $\mathcal{D}$ is described by an array of offsets ([lines 119-123](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L119-L123)). After `PartialSum()`, `block_offsets` holds $[0,\ N_u,\ N_u + N_p]$, i.e., the starting index of each block and the total size:

```c++
Array<int> block_offsets(3); // number of variables + 1
block_offsets[0] = 0;
block_offsets[1] = R_space->GetVSize();
block_offsets[2] = W_space->GetVSize();
block_offsets.PartialSum();
```

The code then prints $\dim(R_h)$, $\dim(W_h)$ and $\dim(R_h) + \dim(W_h)$.

#### Coefficients for the exact solution

The coefficients are defined in [lines 132-139](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L132-L139):

```c++
ConstantCoefficient k(1.0);

VectorFunctionCoefficient fcoeff(dim, fFun);
FunctionCoefficient fnatcoeff(f_natural);
FunctionCoefficient gcoeff(gFun);

VectorFunctionCoefficient ucoeff(dim, uFun_ex);
FunctionCoefficient pcoeff(pFun_ex);
```

The functions themselves are defined at the end of the file ([lines 392-446](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L392-L446)). `uFun_ex` and `pFun_ex` implement the exact $u$ and $p$ above, setting $z = 0$ on 2D meshes:

```c++
real_t pFun_ex(const Vector & x)
{
   real_t xi(x(0));
   real_t yi(x(1));
   real_t zi(0.0);

   if (x.Size() == 3)
   {
      zi = x(2);
   }

   return exp(xi)*sin(yi)*cos(zi);
}
```

`fFun` returns $f = 0$, `gFun` returns $g = -p$ in 3D and $0$ in 2D, and `f_natural` returns the boundary data $\bar{p} = -p$:

```c++
real_t f_natural(const Vector & x)
{
   return (-pFun_ex(x));
}
```

#### Right-hand side

The vectors `x` and `rhs` are `BlockVector`s with the block structure above ([lines 146-160](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L146-L160)), allocated in the memory type of the selected device. They hold $[U; P]$ and $[f_h; g_h]$, respectively.

```c++
MemoryType mt = device.GetMemoryType();
BlockVector x(block_offsets, mt), rhs(block_offsets, mt);
```

The linear form `fform` for $f_h$ writes directly into the first block of `rhs`. It has a domain integrator for $\int_\Omega f \cdot v$ (present for generality even though $f = 0$ here) and a boundary integrator for the natural boundary term $\int_{\partial\Omega} \bar{p}\, v \cdot n$:

```c++
LinearForm *fform(new LinearForm);
fform->Update(R_space, rhs.GetBlock(0), 0);
fform->AddDomainIntegrator(new VectorFEDomainLFIntegrator(fcoeff));
fform->AddBoundaryIntegrator(new VectorFEBoundaryFluxLFIntegrator(fnatcoeff));
fform->Assemble();
fform->SyncAliasMemory(rhs);
```

`SyncAliasMemory` makes sure the data of the block view and of the parent vector `rhs` are consistent, which matters when running on a GPU. The form `gform` for $g_h$ is set up in the same way on the second block, with a `DomainLFIntegrator`:

```c++
LinearForm *gform(new LinearForm);
gform->Update(W_space, rhs.GetBlock(1), 0);
gform->AddDomainIntegrator(new DomainLFIntegrator(gcoeff));
gform->Assemble();
gform->SyncAliasMemory(rhs);
```

#### Assembling the Darcy operator

$M$ is a `BilinearForm` on $R_h$, and $B$ is a `MixedBilinearForm` from the trial space $R_h$ to the test space $W_h$ ([lines 170-205](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L170-L205)):

```c++
BilinearForm *mVarf(new BilinearForm(R_space));
MixedBilinearForm *bVarf(new MixedBilinearForm(R_space, W_space));

if (pa) { mVarf->SetAssemblyLevel(AssemblyLevel::PARTIAL); }
mVarf->AddDomainIntegrator(new VectorFEMassIntegrator(k));
mVarf->Assemble();
if (!pa) { mVarf->Finalize(); }

if (pa) { bVarf->SetAssemblyLevel(AssemblyLevel::PARTIAL); }
bVarf->AddDomainIntegrator(new VectorFEDivergenceIntegrator);
bVarf->Assemble();
if (!pa) { bVarf->Finalize(); }
```

`VectorFEDivergenceIntegrator` assembles $+\int_\Omega \psi_i\, \nabla\cdot \varphi_j$, while our $B$ carries a minus sign, so the sign is flipped when the `BlockOperator` is built. With partial assembly, the forms themselves are used as operators, $B^T$ is applied through a `TransposeOperator` without forming a matrix, and the sign is applied as a block scaling factor. With full assembly, the sparse matrix $B$ is multiplied by $-1$ directly:

```c++
BlockOperator darcyOp(block_offsets);

TransposeOperator *Bt = NULL;

if (pa)
{
   Bt = new TransposeOperator(bVarf);

   darcyOp.SetBlock(0,0, mVarf);
   darcyOp.SetBlock(0,1, Bt, -1.0);
   darcyOp.SetBlock(1,0, bVarf, -1.0);
}
else
{
   SparseMatrix &M(mVarf->SpMat());
   SparseMatrix &B(bVarf->SpMat());
   B *= -1.;
   Bt = new TransposeOperator(&B);

   darcyOp.SetBlock(0,0, &M);
   darcyOp.SetBlock(0,1, Bt);
   darcyOp.SetBlock(1,0, &B);
}
```

#### Block-diagonal preconditioner

The system is solved with MINRES, a Krylov method for symmetric indefinite systems. MINRES requires a symmetric positive definite preconditioner. Here we use the block-diagonal preconditioner

$$
P = \begin{bmatrix} \mathrm{diag}(M) & 0 \\\\ 0 & S \end{bmatrix}, \qquad S = B\, \mathrm{diag}(M)^{-1} B^T,
$$

where $S$ approximates the pressure Schur complement $B M^{-1} B^T$ ([lines 214-268](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L214-L268)). With full assembly, $S$ is formed explicitly; the action of $\mathrm{diag}(M)^{-1}$ is a Jacobi smoother (`DSmoother`), and $S^{-1}$ is approximated by a symmetric Gauss&ndash;Seidel smoother (or applied exactly with UMFPACK if MFEM is built with SuiteSparse). With partial assembly, only the diagonals of $M$ and $S$ are computed and both blocks use Jacobi smoothers.

```c++
SparseMatrix *MinvBt = NULL;
Vector Md(mVarf->Height());

BlockDiagonalPreconditioner darcyPrec(block_offsets);
Solver *invM, *invS;
SparseMatrix *S = NULL;

if (pa)
{
   mVarf->AssembleDiagonal(Md);
   auto Md_host = Md.HostRead();
   Vector invMd(mVarf->Height());
   for (int i=0; i<mVarf->Height(); ++i)
   {
      invMd(i) = 1.0 / Md_host[i];
   }

   Vector BMBt_diag(bVarf->Height());
   bVarf->AssembleDiagonal_ADAt(invMd, BMBt_diag);

   Array<int> ess_tdof_list;  // empty

   invM = new OperatorJacobiSmoother(Md, ess_tdof_list);
   invS = new OperatorJacobiSmoother(BMBt_diag, ess_tdof_list);
}
else
{
   SparseMatrix &M(mVarf->SpMat());
   M.GetDiag(Md);
   Md.HostReadWrite();

   SparseMatrix &B(bVarf->SpMat());
   MinvBt = Transpose(B);

   for (int i = 0; i < Md.Size(); i++)
   {
      MinvBt->ScaleRow(i, 1./Md(i));
   }

   S = Mult(B, *MinvBt);

   invM = new DSmoother(M);

#ifndef MFEM_USE_SUITESPARSE
   invS = new GSSmoother(*S);
#else
   invS = new UMFPackSolver(*S);
#endif
}

invM->iterative_mode = false;
invS->iterative_mode = false;

darcyPrec.SetDiagonalBlock(0, invM);
darcyPrec.SetDiagonalBlock(1, invS);
```

#### Solving with MINRES

The system $\mathcal{D} x = \text{rhs}$ is solved in [lines 272-302](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L272-L302) with at most 1000 iterations, a relative tolerance of $10^{-6}$ and an absolute tolerance of $10^{-10}$. MINRES stops when the (preconditioned) residual norm satisfies $\\|r_k\\| \leq \max(\texttt{rtol}\,\\|r_0\\|,\ \texttt{atol})$. The solver reports the number of iterations, the final residual norm, and the solve time.

```c++
int maxIter(1000);
real_t rtol(1.e-6);
real_t atol(1.e-10);

chrono.Clear();
chrono.Start();
MINRESSolver solver;
solver.SetAbsTol(atol);
solver.SetRelTol(rtol);
solver.SetMaxIter(maxIter);
solver.SetOperator(darcyOp);
solver.SetPreconditioner(darcyPrec);
solver.SetPrintLevel(1);
x = 0.0;
solver.Mult(rhs, x);
if (device.IsEnabled()) { x.HostRead(); }
chrono.Stop();
```

#### Computing the error

The blocks of `x` are wrapped in `GridFunction`s with `MakeRef`, which associates each block with its finite element space without copying data ([lines 305-322](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L305-L322)). The code then computes the relative errors

$$
\frac{\\|u_h - u\\|\_{L^2(\Omega)}}{\\|u\\|\_{L^2(\Omega)}}
\qquad\text{and}\qquad
\frac{\\|p_h - p\\|\_{L^2(\Omega)}}{\\|p\\|\_{L^2(\Omega)}}
$$

using quadrature rules of order $\max(2, 2\ell + 1)$:

```c++
GridFunction u, p;
u.MakeRef(R_space, x.GetBlock(0), 0);
p.MakeRef(W_space, x.GetBlock(1), 0);

int order_quad = max(2, 2*order+1);
const IntegrationRule *irs[Geometry::NumGeom];
for (int i=0; i < Geometry::NumGeom; ++i)
{
   irs[i] = &(IntRules.Get(i, order_quad));
}

real_t err_u  = u.ComputeL2Error(ucoeff, irs);
real_t norm_u = ComputeLpNorm(2., ucoeff, *mesh, irs);
real_t err_p  = p.ComputeL2Error(pcoeff, irs);
real_t norm_p = ComputeLpNorm(2., pcoeff, *mesh, irs);
```

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Try this!</h3>
</div>
<div class="panel-body">
Run with <code>-o 0</code>, <code>-o 1</code> and <code>-o 2</code> on the same mesh and compare the errors and MINRES iteration counts. To observe the $O(h^{\ell+1})$ convergence rate, change the target of 10,000 elements in the refinement step and rerun.
</div>
</div>

#### Saving and visualizing the solution

Finally, the mesh and solution are saved in several formats ([lines 327-370](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp#L327-L370)):

- GLVis format: `ex5.mesh`, `sol_u.gf` and `sol_p.gf`, viewable with, e.g., `glvis -m ex5.mesh -g sol_p.gf`.
- A [VisIt](https://visit-dav.github.io/visit-website/) data collection, `VisItDataCollection`, with the fields registered by name (`"velocity"` and `"pressure"`).
- A [ParaView](https://www.paraview.org/) data collection, `ParaViewDataCollection`. Here `SetHighOrderOutput(true)` writes high-order VTK cells, `SetLevelsOfDetail(order)` controls their subdivision, and `SetDataFormat(VTKFormat::BINARY)` writes compact binary files.

```c++
ParaViewDataCollection paraview_dc("Example5", mesh);
paraview_dc.SetPrefixPath("ParaView");
paraview_dc.SetLevelsOfDetail(order);
paraview_dc.SetCycle(0);
paraview_dc.SetDataFormat(VTKFormat::BINARY);
paraview_dc.SetHighOrderOutput(true);
paraview_dc.SetTime(0.0); // set the time
paraview_dc.RegisterField("velocity",&u);
paraview_dc.RegisterField("pressure",&p);
paraview_dc.Save();
```

If visualization is enabled, the velocity and pressure are also sent to two GLVis windows.

---

### <i class="fa fa-check-square-o"></i>&nbsp; Parallel Example 5p

The parallel version [examples/ex5p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex5p.cpp) follows the serial code closely. The main differences are:

Initializing MPI and hypre ([lines 59-62](https://github.com/mfem/mfem/blob/master/examples/ex5p.cpp#L59-L62)):

```c++
Mpi::Init(argc, argv);
int num_procs = Mpi::WorldSize();
int myid = Mpi::WorldRank();
Hypre::Init();
```

Additional command-line options ([lines 66-94](https://github.com/mfem/mfem/blob/master/examples/ex5p.cpp#L66-L94)): `-r` sets the number of serial refinements (by default, `-1` selects the automatic choice used in the serial code), `-pf`/`-sf` selects the parallel or serial format for the VisIt output, and `-adios2` enables output with [ADIOS2](https://adios2.readthedocs.io/).

Partitioning the serial mesh and refining it further in parallel ([lines 139-147](https://github.com/mfem/mfem/blob/master/examples/ex5p.cpp#L139-L147)):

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

Using `ParFiniteElementSpace`, `ParLinearForm`, `ParBilinearForm` and `ParMixedBilinearForm`. The linear forms are assembled locally and then summed into true-dof vectors with `ParallelAssemble`, and the matrices $M$ and $B$ become `HypreParMatrix` objects:

```c++
M = mVarf->ParallelAssemble();
B = bVarf->ParallelAssemble();
```

In the preconditioner, the Schur complement approximation is formed with `ParMult`, the $M$ block uses `HypreDiagScale`, and the $S$ block is approximated by one V-cycle of hypre's algebraic multigrid `HypreBoomerAMG`.

Optionally writing the solution in ADIOS2 binary-pack format, which can be visualized with the ParaView VTX reader ([lines 429-445](https://github.com/mfem/mfem/blob/master/examples/ex5p.cpp#L429-L445)).

The PETSc variant [examples/petsc/ex5p.cpp](https://github.com/mfem/mfem/blob/master/examples/petsc/ex5p.cpp) solves the same problem using PETSc solvers and preconditioners, such as BDDC or field-split preconditioners, configured through a PETSc options file.

<div class="panel panel-success">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Try this!</h3>
</div>
<div class="panel-body">
Now try out some sample parallel runs:
<p>
<pre>
mpirun -np 4 ex5p -m ../data/square-disc.mesh
mpirun -np 4 ex5p -m ../data/star.mesh -r 2 -pa
mpirun -np 4 ex5p -m ../data/beam-hex.mesh
mpirun -np 4 ex5p -m ../data/fichera.mesh
</pre>
</div>
</div>

---

Back to the the <a href="../../getting-started"><i class="fa fa-play-circle"></i>&nbsp;Getting Started</a> page.

<script type="text/x-mathjax-config">MathJax.Hub.Config({TeX: {equationNumbers: {autoNumber: "all"}}, tex2jax: {inlineMath: [['$','$']]}});</script>
<script type="text/javascript" src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.2/MathJax.js?config=TeX-AMS_CHTML"></script>
<link href="https://cdn.jsdelivr.net/npm/@mdi/font@4.x/css/materialdesignicons.min.css" rel="stylesheet">
