## <i class="fa fa-book"></i>&nbsp; Poisson Problem with AMR

by Jiahao Liu and Prathik Narayanan, Brown University

<span class="label label-default">30 minutes</span>
<span class="label label-default">intermediate</span>

---

<div class="panel panel-success">
  <div class="panel-heading">
    <h3 class="panel-title"><i class="fa fa-check"></i>&nbsp; Lesson Objectives</h3>
  </div>
  <div class="panel-body" style="line-height: 1.8;">
    <i class="fa fa-square-o"></i>&nbsp; Understand how to set up and solve the Poisson equation with adaptive mesh refinement (AMR) in MFEM.<br>
    <i class="fa fa-square-o"></i>&nbsp; Learn to use the ZZ error estimator to drive local mesh refinement in 2D and 3D.<br>
    <i class="fa fa-square-o"></i>&nbsp; Explore both conforming and non-conforming refinements (triangles, quads, tetrahedra, hexes).<br>
    <i class="fa fa-square-o"></i>&nbsp; Practice interpolation of solution fields between coarse and refined meshes.<br>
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

### <i class="fa fa-check-square-o"></i>&nbsp; Poisson's equation

The [_Poisson Equation_](https://en.wikipedia.org/wiki/Poisson's_equation) is a
partial differential equation (PDE) that can be used to model steady-state heat
conduction, electric potentials, and gravitational fields. In mathematical terms, we write

$$
-\Delta u = f,
$$

where _u_ is the potential field and _f_ is the source function. This PDE is a
generalization of the [_Laplace Equation_](https://en.wikipedia.org/wiki/Laplace%27s_equation).

To approximately solve the above continuous equation on computers, we need to
[discretize](https://en.wikipedia.org/wiki/Discretization) it by introducing a
finite (discrete) number of unknowns to compute. In the
[_Finite Element Method_](https://en.wikipedia.org/wiki/Finite_element_method) (FEM),
this is done using the concept of _basis functions_.

Instead of calculating the exact analytic solution _u_, we approximate it

$$
u \approx u_h := \sum_{j=1}^n c_j \varphi_j
$$

where $u_h$ is the finite element approximation with degrees of freedom (unknown
coefficients) $c_j$, and $\varphi_j$ are known _basis functions_. The FEM basis
functions are typically piecewise-polynomial functions on a given computational mesh,
which are only non-zero on small portions of the mesh.


To solve for the unknown coefficients in (2), we consider the <a href="../../fem_weak_form/">weak</a> (or variational) form of the Poisson equation. This is obtained by first multiplying with another (test) basis function $\varphi_i$:

$$-\sum_{j=1}^n c_j \int_\Omega \Delta \varphi_j \varphi_i = \int_\Omega f \varphi_i$$

and then integrating by parts using the [divergence theorem](https://en.wikipedia.org/wiki/Divergence_theorem):

$$\sum_{j=1}^n c_j \int_\Omega \nabla \varphi_j \cdot \nabla \varphi_i = \int_\Omega f \varphi_i$$

Here we are assuming that the boundary term vanishes because the test functions
vanish on the boundary, as is the case with homogeneous
Dirichlet boundary conditions corresponding, for example, to zero temperature on
the whole boundary.

Since the basis functions are known, we can rewrite (4) as

$$
A x = b
$$

where

$$
A_{ij} = \int_\Omega \nabla \varphi_j \cdot \nabla \varphi_i
$$

$$
b_i = \int_\Omega f \varphi_i
$$

$$
x_j = c_j
$$

This is a $n \times n$ linear system that can be solved directly or iteratively
for the unknown coefficients. Note that we are free to choose the computational
mesh and the basis functions $\varphi_i$, and therefore the finite element space, as we
see fit.

<div class="panel panel-info">
<div class="panel-heading">
<h3 class="panel-title"><i class="fa fa-info-circle"></i>&nbsp; Note</h3>
</div>
<div class="panel-body">
The above is a basic introduction to finite elements in the simplest possible settings.
To learn more, you can visit MFEM's <a href="../../fem/">Finite Element Method</a> page.
</div>
</div>

---
### <i class="fa fa-check-square-o"></i>&nbsp; Adaptive Mesh Refinement (AMR)

Adaptive mesh refinement (AMR) has been widely used in scientific computing to get better accuracy with minimal degrees of freedom. Instead of uniformly refining the mesh, AMR only refines the mesh in regions where the solution requires higher resolution.

The main ideas behind AMR are:

- **Localized refinement**

   Refine the mesh where the solution needs more resolution (higher error regions).

- **Equidistribution of error**

   After sufficient refinement, the discretization error should be approximately uniform across all elements, optimizing resource usage.

- **Efficiency**

   Compared to uniform refinement, AMR achieves a desired accuracy with significantly fewer degrees of freedom (DoFs), leading to major computational savings.


**Motivation for AMR in Poisson's equation**

- Singularities at reentrant corners

- Sudden changes inside the domain caused by strong force terms

- Boundary layers near domain boundaries

**AMR Algorithm:**

1. **Solve:**
Find $u_h \in V_h$ such that

$$
a(u_h, v_h) = (f, v_h)
$$

for all $v_h \in V_h.$

2. **Estimate:**
   For each element K, compute the local error indicator $\eta_K$ (explained in detail in next section).

3. **Mark:**
   Select elements K where $\eta_K$ is relatively large. For instance, marking only the elements $K \in T_h$ satisfying
$$
\eta_K > \theta \max_{K' \in T_h} \eta_{K'},
$$
   where $\theta \in (0,1)$ is the fraction of the maximum element error used as the marking threshold. This ensures that only the elements with relatively large errors are refined.

4. **Refine:**
   Refine the selected elements to create a new mesh $T_h'$. A conforming refinement is used for triangles/tetrahedra, and a non-conforming refinement is used for quadrilaterals/hexahedra.

5. **Transfer:**
   Interpolate or project $u_h$ onto the new finite element space $V_h'$.

6. **Repeat:**
    Solve $\rightarrow$ Estimate $\rightarrow$ Mark $\rightarrow$ Refine $\rightarrow$ Transfer
   until convergence is achieved or a target number of degrees of freedom (DoFs) is reached.

**References** (historical; these introduced AMR for structured-grid hyperbolic solvers)

- Berger, M.J. and Oliger, J., 1984. Adaptive mesh refinement for hyperbolic partial differential equations. Journal of computational Physics, 53(3), pp.484-512.
- Berger, M.J. and Colella, P., 1989. Local adaptive mesh refinement for shock hydrodynamics. Journal of computational Physics, 82(1), pp.64-84.

---

### <i class="fa fa-check-square-o"></i>&nbsp; Zienkiewicz–Zhu (ZZ) Error Estimator
The [_Zienkiewicz–Zhu (ZZ) error estimator_](https://docs.mfem.org/html/classmfem_1_1ZienkiewiczZhuEstimator.html) is a popular recovery-based a posteriori error indicator for finite element solutions. It works by comparing the raw finite-element gradient (or stress) field to a “smoothed” (recovered) field and using their difference as an estimate of the local discretization error.

#### Key Ideas
- **Finite Element Gradient**
   From the computed solution $u_h$, you can evaluate the element-wise gradient (or stress)

$$
\nabla u_h \quad (\text{or } \sigma_h) .
$$

- **Recovery**
   Build a higher-quality, continuous gradient field $\nabla u^\ast$ (or $\sigma^\ast$) by fitting a patch-wise polynomial through neighboring element values or applying a weighted averaging of nodal slopes. In MFEM's `ZienkiewiczZhuEstimator`, the recovered flux is obtained by averaging the element fluxes in a continuous (H1)$^{\mathrm{sdim}}$ finite element space.

- **Local Error Indicator**
   On each element $K$, define
$$
\eta_K = \\|\nabla u^\ast - \nabla u_h\\|_{L^2(K)}
\quad\bigl( \text{or } \\|\sigma^\ast - \sigma_h\\| \bigr).
$$

- **Global Estimate**
   Sum or square–sum over all elements to get a global error estimate:

$$
\eta = \Bigl(\sum_{K} \eta_K^2\Bigr)^{1/2}.
$$

#### Advantages

- **Simplicity**: Only requires post-processing of existing solution gradients.
- **Accuracy**: Often yields reliable error localization even on unstructured meshes.
- **Efficiency**: Computational cost is low compared to residual-based estimators.

#### Typical Workflow

- Solve the PDE with your chosen finite element discretization.
- Compute element-wise gradients $\nabla u_h$ or stresses $\sigma_h$.
- Recover a smoothed gradient $\nabla u^*$ or stress $\sigma^\ast$.
- Estimate $\eta_K$ on each element and mark for refinement.
- Refine mesh elements with largest $\eta_K$ and repeat.

**References**

1. Zienkiewicz, O.C. and Zhu, J.Z., The superconvergent patch recovery and a posteriori error estimates. Part 1: The recovery technique. Int. J. Num. Meth. Engng. 33, 1331-1364 (1992).
2. Zienkiewicz, O.C. and Zhu, J.Z., The superconvergent patch recovery and a posteriori error estimates. Part 2: Error estimates and adaptivity. Int. J. Num. Meth. Engng. 33, 1365-1382 (1992).

---

### <i class="fa fa-check-square-o"></i>&nbsp; Annotated Example 6

Below is the classification of each mesh file used in the sample runs (in `data/`), indicating the dimension and element type. Meshes of triangles and tetrahedra are refined conformingly, all others non-conformingly:

| Mesh File                   | Dimension   | Element Type                  |
|-----------------------------|-------------|-------------------------------|
| `square-disc.mesh`          | 2D          | triangles                     |
| `square-disc-nurbs.mesh`    | 2D          | NURBS quadrilaterals          |
| `star.mesh`                 | 2D          | quadrilaterals                |
| `escher.mesh`               | 3D          | tetrahedra                    |
| `fichera.mesh`              | 3D          | hexahedra                     |
| `disc-nurbs.mesh`           | 2D          | NURBS quadrilaterals          |
| `ball-nurbs.mesh`           | 3D          | NURBS hexahedra               |
| `pipe-nurbs.mesh`           | 3D          | NURBS hexahedra               |
| `star-surf.mesh`            | 2D surface  | quadrilaterals                |
| `square-disc-surf.mesh`     | 2D surface  | triangles                     |
| `amr-quad.mesh`             | 2D          | quadrilaterals (non-conforming) |
| `inline-segment.mesh`       | 1D          | segments                      |

MFEM's Example 6 implements the Poisson equation $-\Delta u = 1$ with homogeneous Dirichlet boundary conditions, enriched by a simple adaptive mesh refinement (AMR) loop. The refinements can be conforming (triangles, tetrahedra) or non-conforming (quadrilaterals, hexahedra) based on a Zienkiewicz–Zhu (ZZ) error estimator. Example 6 demonstrates MFEM’s support for 2D/3D, linear/curved and surface meshes, as well as function interpolation between coarse and refined meshes and persistent GLVis visualization. The source file is [examples/ex6.cpp](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp).

Below we highlight selected portions of the example code and connect them with the description above. You can follow along by opening `ex6.cpp` in your editor.

---

#### The Mesh

The computational mesh is provided as input (option `-m`); any of the meshes in the table can be used. It defaults to `star.mesh` in [line 53](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L53). For instance, it could be set to `pipe-nurbs.mesh`. We can use GLVis to generate a visualization of this mesh by running `glvis -m
../data/pipe-nurbs.mesh` from the `examples/` directory.

<img src="../img/ex6_1.png" width="300">

The code in [lines 94-96](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L94-L96)
loads the mesh from the given file, `mesh_file` and creates the corresponding
MFEM object `mesh` of class `Mesh`.
```c++
Mesh mesh(mesh_file, 1, 1);
int dim  = mesh.Dimension();
int sdim = mesh.SpaceDimension();
```
Since a NURBS mesh can currently only be refined uniformly, a NURBS mesh is uniformly refined twice and then converted to a quadratic curved (piecewise-polynomial) mesh ([lines 101-108](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L101-L108)):
```c++
if (mesh.NURBSext)
{
   for (int i = 0; i < 2; i++)
   {
      mesh.UniformRefinement();
   }
   mesh.SetCurvature(2);
}
```

---

#### Defining Variables and Spaces
In the next block of code, we create the finite element space, i.e., specify the finite element basis functions on the mesh. This involves the MFEM class, `FiniteElementSpace`, which connects the space and the mesh. The code in [lines 112-113](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L112-L113) is:
```c++
H1_FECollection fec(order, dim);
FiniteElementSpace fespace(&mesh, &fec);
```

The bilinear and linear forms for the Poisson problem are set up as in Example 1 ([lines 118-131](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L118-L131)), but they are not assembled yet; this happens inside the AMR loop. The solution `x` is initialized to zero and kept over the AMR iterations, and all boundary attributes are marked as essential (Dirichlet) in `ess_bdr`. Note that the `DiffusionIntegrator` pointer `integ` is kept, because the error estimator uses it to compute the element fluxes $\nabla u_h$.

---

#### Set up the error estimator
We declare the ZZ error estimator, mentioned earlier, in [lines 158-174](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L158-L174).

***ErrorEstimator***

  - `ZienkiewiczZhuEstimator` (default): uses the `ComputeElementFlux` method of the `DiffusionIntegrator` to compute the element fluxes $\nabla u_h$, recovers a smoothed flux in the vector-valued space `flux_fes`, and uses the difference as the element error indicator. `SetAnisotropic()` additionally lets the estimator flag elements for anisotropic refinement, which is used for quadrilateral and hexahedral meshes.
  - `LSZienkiewiczZhuEstimator`: a least-squares variant, activated with `-ls`, which recovers the flux by local least-squares fits on element patches and does not need a separate flux space.
  - In 3D on non-hexahedral meshes, the least-squares variant uses [Tikhonov regularization](https://en.wikipedia.org/wiki/Ridge_regression#Tikhonov_regularization_for_linear_equations) to improve the conditioning of the local fits.

```c++
ErrorEstimator *estimator{nullptr};

if (LSZZ)
   {
      estimator = new LSZienkiewiczZhuEstimator(*integ, x);
      if (dim == 3 && mesh.GetElementType(0) != Element::HEXAHEDRON)
      {
         dynamic_cast<LSZienkiewiczZhuEstimator *>
         (estimator)->SetTichonovRegularization();
      }
   }
   else
   {
      auto flux_fes = new FiniteElementSpace(&mesh, &fec, sdim);
      estimator = new ZienkiewiczZhuEstimator(*integ, x, flux_fes);
      dynamic_cast<ZienkiewiczZhuEstimator *>(estimator)->SetAnisotropic();
   }
```
We create a threshold refiner that marks and refines elements based on the estimated errors ([lines 180-181](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L180-L181)).

***ThresholdRefiner***

  - `SetTotalErrorFraction(0.7)`: with the default (maximum) norm for the total error, this marks every element whose error indicator exceeds 70% of the largest one. This corresponds to setting $\theta=0.7$ in (10).
  - Supports both conforming and non-conforming refinements. By default, triangles and tetrahedra are refined conformingly and quadrilaterals and hexahedra non-conformingly; non-conforming refinement of simplices can be requested in the code with `refiner.PreferNonconformingRefinement()`.
```c++
ThresholdRefiner refiner(*estimator);
refiner.SetTotalErrorFraction(0.7);
```

---

#### Adaptive Mesh Refinement loop

[Lines 185-275](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L185-L275) comprise the main AMR loop. The process can be summarized as a sequence of several steps.

**Iteration start & logging**

This begins a new AMR iteration, retrieving the current number of true DoFs (cdofs) and printing the iteration index and DoF count.
```c++
for (int it = 0; ; it++)
{
   int cdofs = fespace.GetTrueVSize();
   cout << "\nAMR iteration " << it << endl;
   cout << "Number of unknowns: " << cdofs << endl;
```

**Assembly and interpolation**

Assemble the right-hand side and stiffness matrix and interpolate the Dirichlet boundary conditions onto the `GridFunction` `x`.
```c++
b.Assemble();
// 14. Set Dirichlet boundary values in the GridFunction x.
//     Determine the list of Dirichlet true DOFs in the linear system.
Array<int> ess_tdof_list;
x.ProjectBdrCoefficient(zero, ess_bdr);
fespace.GetEssentialTrueDofs(ess_bdr, ess_tdof_list);

// 15. Assemble the stiffness matrix.
a.Assemble();
```
**Forming the linear system**

The linear system is formed ([lines 206-210](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L206-L210)), solved ([lines 212-231](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L212-L231)), and the solution is recovered ([line 236](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L236)) through the following steps.

The method `FormLinearSystem` takes the bilinear form `a`, linear form `b`, current solution `x`, and a list of essential boundary degrees of freedom `ess_tdof_list`. It eliminates boundary conditions, handles any constraints, and sets up the system for the true degrees of freedom only. The flag `copy_interior = 1` copies the non-essential entries of `x` into `X`, so that the solution interpolated from the previous mesh is used as the initial guess for the iterative solver.

```c++
OperatorPtr A;
Vector B, X;
const int copy_interior = 1;
a.FormLinearSystem(ess_tdof_list, x, b, A, X, B, copy_interior);
```

This process produces `A` (an `OperatorPtr` for the assembled system matrix), `B` (the right-hand side vector), `X` (the unknowns vector to solve for).

**Solving the linear system**

There are two solving strategies depending on whether partial assembly (`pa`) is enabled:

***Full Assembly Mode (`pa == false`)***

- If MFEM is not compiled with `SuiteSparse`, a symmetric **Gauss-Seidel smoother (`GSSmoother`)** is used as a preconditioner for a preconditioned conjugate gradient (`PCG`) solver.

- If MFEM is compiled with `SuiteSparse`, the system is solved directly using the **`UMFPackSolver`** (a direct sparse solver with METIS ordering for efficiency).

***Partial Assembly Mode (`pa == true`)***

- A simple diagonal (Jacobi) preconditioner (**`OperatorJacobiSmoother`**) is used.

- `PCG` is used with more iterations allowed (up to 2000 instead of 200), since the Jacobi preconditioner is weaker than Gauss-Seidel.

In both PCG calls, the print level `3` prints only the first and last iterations, and `1e-12` is the square of the relative tolerance.

```c++
if (!pa)
{
    // Full assembly mode
#ifndef MFEM_USE_SUITESPARSE
    GSSmoother M((SparseMatrix&)(*A));
    PCG(*A, M, B, X, 3, 200, 1e-12, 0.0);
#else
    UMFPackSolver umf_solver;
    umf_solver.Control[UMFPACK_ORDERING] = UMFPACK_ORDERING_METIS;
    umf_solver.SetOperator(*A);
    umf_solver.Mult(B, X);
#endif
}
else
{
    // Partial assembly mode
    OperatorJacobiSmoother M(a, ess_tdof_list);
    PCG(*A, M, B, X, 3, 2000, 1e-12, 0.0);
}
```

**Recovering the finite element solution**

After solving the system for the true DOFs `X`, the full finite element solution `x` is reconstructed. Constrained DOFs (like boundary conditions or hanging nodes) are interpolated appropriately. As a result, `x.Size()` may be larger than `X.Size()`.

```c++
a.RecoverFEMSolution(X, b, x);
```

**Visualization**

The socket to GLVis is opened once, before the loop ([lines 144-151](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L144-L151)), and the solution on the current mesh is sent at every iteration ([lines 238-243](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L238-L243)). This gives a persistent visualization in which you can watch the mesh being refined.

```c++
if (visualization && sol_sock.good())
{
   sol_sock.precision(8);
   sol_sock << "solution\n" << mesh << x << flush;
}
```

**Termination condition**

The loop terminates if the number of degrees of freedom exceeds the limit `max_dofs` (50,000 by default; set with `-md`), ensuring that the refinement or solution process doesn't consume too much memory or computation time.

```c++
if (cdofs > max_dofs)
{
    cout << "Reached the maximum number of dofs. Stop." << endl;
    break;
}
```


**Adaptive refinement loop**

After solving the linear system, the mesh is refined adaptively ([lines 255-260](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L255-L260)) using the marking strategy (10), and the finite element space and solution are updated ([lines 268-269](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L268-L269)) accordingly.

The method `refiner.Apply(mesh)` first computes local error indicators using the error estimator, then selects elements for refinement based on a marking strategy. It refines the selected elements to be subdivided in order to improve solution accuracy ($h$-refinement). After refinement, `refiner.Stop()` checks if a stopping criterion was met (e.g., the total error is below a target, the maximum number of elements is reached, or no elements were marked), and the loop exits if so.

```c++
refiner.Apply(mesh);
if (refiner.Stop())
{
    cout << "Stopping criterion satisfied. Stop." << endl;
    break;
}
```

**Update the finite element space and solution**

After mesh refinement, `fespace.Update()` updates the finite element space to match the new mesh and computes an interpolation matrix. Then, `x.Update()` uses this matrix to transfer the old solution onto the new space, providing a good initial guess that helps reduce solver iterations in the next step.

```c++
fespace.Update();
x.Update();
```

**Update bilinear and linear forms**

The methods `a.Update()` and `b.Update()` rebuild the internal data structures associated with the new mesh and finite element space.

```c++
a.Update();
b.Update();
```

Finally, after the refinement loop is completed, the error estimator object is deleted to free memory ([line 277](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp#L277)).

<img src="../img/ex6_2.png" width="1000">

The figure above shows a sequence of adaptively refined meshes produced by running `ex6.cpp` with the initial mesh `pipe-nurbs.mesh`.

---

Back to the <a href="../../getting-started"><i class="fa fa-play-circle"></i>&nbsp;Getting Started</a> page.

<script type="text/x-mathjax-config">MathJax.Hub.Config({TeX: {equationNumbers: {autoNumber: "all"}}, tex2jax: {inlineMath: [['$','$']]}});</script>
<script type="text/javascript" src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.2/MathJax.js?config=TeX-AMS_CHTML"></script>
<link href="https://cdn.jsdelivr.net/npm/@mdi/font@4.x/css/materialdesignicons.min.css" rel="stylesheet">
