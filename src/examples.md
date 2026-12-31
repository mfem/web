<script type="text/x-mathjax-config">
  MathJax.Hub.Config({tex2jax: {inlineMath: [['$','$']]}});
</script>
<script type="text/javascript"
  src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.2/MathJax.js?config=TeX-AMS_CHTML">
</script>

# Example Codes

This page provides a brief overview of MFEM's example codes. For
detailed documentation of the MFEM sources, including the examples, see the
[online Doxygen documentation](https://docs.mfem.org),
or the `doc` directory in the distribution.

The goal of the example codes is to provide a step-by-step introduction to MFEM
in simple model settings. The [miniapps](miniapps.md) are more complex, and are
intended to be more representative of the advanced usage of the library in
physics/application codes. We recommend that new users start with the example
codes before moving to the miniapps.

Select from the categories below to display examples that contain the
respective feature. Matching example codes are linked below the filters and at
the end of the page.
_All examples support (arbitrarily) high-order meshes and
finite element spaces_.
The numerical results from the example codes can be visualized using the
GLVis visualization tool (based on MFEM). See the
[GLVis website](https://glvis.org) for more details.

Users are encouraged to submit any example codes and miniapps that they have
created and would like to share. <br>
_Contact a member of the MFEM team to report
[bugs](https://github.com/mfem/mfem/issues/new?labels=bug)
or post [questions](https://github.com/mfem/mfem/issues/new?labels=question) or [comments](https://github.com/mfem/mfem/issues/new?labels=comment)_.

<div id="filters"></div>
<br>
<hr>

<!-- ------------------------------------------------------------------------- -->

<div id="ex0" markdown="1">
##Example 0: Simplest Poisson Problem
<img class="floatright" src="../img/examples/ex0.png">

This is the simplest MFEM example and a good starting point for new users.
The example demonstrates the use of MFEM to define and solve an $H^1$ finite
element discretization of the Poisson equation
$$-\Delta u = 1 \quad\text{in } \Omega$$
with homogeneous Dirichlet boundary conditions
$$ u = 0 \quad\text{on } \partial\Omega$$

The example illustrates the use of the basic MFEM classes for defining the mesh,
finite element space, as well as linear and bilinear forms corresponding to the
left-hand side and right-hand side of the discrete linear system.

_The example has serial ([ex0.cpp](https://github.com/mfem/mfem/blob/master/examples/ex0.cpp))
and parallel ([ex0p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex0p.cpp))
versions._
<div style="clear:both;"></div>
<br></div>

<div id="ex1" markdown="1">
##Example 1: Poisson Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex1.saved" target="_blank">
<img class="floatright" src="../img/examples/ex1.png">
</a>

This example code demonstrates the use of MFEM to define a simple isoparametric
finite element discretization of the Poisson equation $$-\Delta u = 1$$ with
homogeneous Dirichlet boundary conditions. Specifically, we discretize with the
finite element space coming from the mesh (linear by default, quadratic for
quadratic curvilinear mesh, NURBS for NURBS mesh, etc.) The problem solved in
this example is the same as [ex0](#ex0), but with more sophisticated options and
features.

The example highlights the use of mesh refinement, finite element grid
functions, as well as linear and bilinear forms corresponding to the left-hand
side and right-hand side of the discrete linear system. We also cover the
explicit elimination of essential boundary conditions, static condensation, and
the optional connection to the [GLVis](https://glvis.org) tool for visualization.

_The example has a serial ([ex1.cpp](https://github.com/mfem/mfem/blob/master/examples/ex1.cpp)),
a parallel ([ex1p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex1p.cpp)),
and HPC versions: [performance/ex1.cpp](https://github.com/mfem/mfem/blob/master/miniapps/performance/ex1.cpp),
[performance/ex1p.cpp](https://github.com/mfem/mfem/blob/master/miniapps/performance/ex1p.cpp).
It also has a PETSc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc)
, a PUMI modification in [examples/pumi](https://github.com/mfem/mfem/blob/master/examples/pumi) and a Ginkgo modification
in [examples/ginkgo](https://github.com/mfem/mfem/tree/master/examples/ginkgo).
Partial assembly and [GPU devices](gpu-support.md) are supported._
<div style="clear:both;"></div>
<br></div>


<div id="ex2" markdown="1">
##Example 2: Linear Elasticity
<a href="https://glvis.org/live/?stream=../data/streams/ex2.saved" target="_blank">
<img class="floatright" src="../img/examples/ex2.png">
</a>

This example code solves a simple linear elasticity problem
describing a multi-material cantilever beam.
Specifically, we approximate the weak form of
$$-{\rm div}({\sigma}({\bf u})) = 0$$
where
$${\sigma}({\bf u}) = \lambda\, {\rm div}({\bf u})\,I + \mu\,(\nabla{\bf u} + \nabla{\bf u}^T)$$
is the stress tensor corresponding to displacement field ${\bf u}$, and $\lambda$ and $\mu$
are the material Lame constants. The boundary conditions are
${\bf u}=0$ on the fixed part of the boundary with attribute 1, and
${\sigma}({\bf u})\cdot n = f$ on the remainder with $f$ being
a constant pull down vector on boundary elements with attribute 2, and zero
otherwise. The geometry of the domain is assumed to be as follows:

![](img/examples/ex2-domain.png)

The example demonstrates the use of high-order and NURBS vector
finite element spaces with the linear elasticity bilinear form,
meshes with curved elements, and the definition of piece-wise
constant and vector coefficient objects. Static condensation is
also illustrated.

_The example has a serial ([ex2.cpp](https://github.com/mfem/mfem/blob/master/examples/ex2.cpp))
and a parallel ([ex2p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex2p.cpp)) version.
It also has a PETSc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc)
and a PUMI modification in [examples/pumi](https://github.com/mfem/mfem/blob/master/examples/pumi).
We recommend viewing Example 1 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex3" markdown="1">
##Example 3: Definite Maxwell Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex3.saved" target="_blank">
<img class="floatright" src="../img/examples/ex3.png">
</a>

This example code solves a simple 3D electromagnetic diffusion
problem corresponding to the second order definite Maxwell
equation $$\nabla\times\nabla\times\, E + E = f$$
with boundary condition $ E \times n $ = "given tangential field".
Here, we use a given exact solution $E$ and compute the corresponding r.h.s.
$f$. We discretize with Nedelec finite elements in 2D or 3D.

The example demonstrates the use of $H(curl)$ finite element
spaces with the curl-curl and the (vector finite element) mass
bilinear form, as well as the computation of discretization
error when the exact solution is known. Static condensation is
also illustrated.

_The example has a serial ([ex3.cpp](https://github.com/mfem/mfem/blob/master/examples/ex3.cpp))
and a parallel ([ex3p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex3p.cpp)) version.
It also has a PETSc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc).
Partial assembly and [GPU devices](gpu-support.md) are supported.
We recommend viewing examples 1-2 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex4" markdown="1">
##Example 4: Grad-div Problem
<img class="floatright" src="../img/examples/ex4.png">

This example code solves a simple 2D/3D $H(div)$
diffusion problem corresponding to the second order definite equation
$$-{\rm grad}(\alpha\,{\rm div}(F)) + \beta F = f$$
with boundary condition $F \cdot n$ = "given normal field".
Here we use a given exact solution $F$ and compute the corresponding
right hand side $f$.  We discretize with the Raviart-Thomas finite elements.

The example demonstrates the use of $H(div)$
finite element spaces with the grad-div and $H(div)$
vector finite element mass bilinear form, as well as the computation of discretization
error when the exact solution is known.
Bilinear form hybridization and static condensation are also illustrated.

_The example has a serial ([ex4.cpp](https://github.com/mfem/mfem/blob/master/examples/ex4.cpp))
and a parallel ([ex4p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex4p.cpp)) version.
It also has a PETSc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc).
Partial assembly and [GPU devices](gpu-support.md) are supported.
We recommend viewing examples 1-3 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex5" markdown="1">
##Example 5: Darcy Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex5.saved" target="_blank">
<img class="floatright" src="../img/examples/ex5.png">
</a>

This example code solves a simple 2D/3D mixed Darcy problem
corresponding to the saddle point system
$$ \begin{array}{rcl}
   k\,{\bf u} + {\rm grad}\,p &=& f \\\\
   -{\rm div}\,{\bf u} &=& g
\end{array} $$
with natural boundary condition $-p = $ "given pressure".
Here we use a given exact solution $({\bf u},p)$ and compute the
corresponding right hand side $(f, g)$. We discretize with Raviart-Thomas
finite elements (velocity $\bf u$) and piecewise discontinuous
polynomials (pressure $p$).

The example demonstrates the use of the MixedSystemForm class, as well as
hybridization of mixed systems and the collective saving of several grid
functions in [VisIt](https://visit.llnl.gov) and [ParaView](https://www.paraview.org)
formats.

_The example has a serial ([ex5.cpp](https://github.com/mfem/mfem/blob/master/examples/ex5.cpp))
and a parallel ([ex5p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex5p.cpp)) version.
It also has a PETSc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc)
and an [L/HDG modification](#hdg_ex5).
Partial assembly is supported.
We recommend viewing examples 1-4 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex6" markdown="1">
##Example 6: Poisson Problem with AMR
<img class="floatright" src="../img/examples/ex6.png">

This is a version of Example 1 with a simple adaptive mesh
refinement loop. The problem being solved is again the Poisson
equation $$-\Delta u = 1$$ with homogeneous Dirichlet boundary
conditions. The problem is solved on a sequence of meshes which
are locally refined in a conforming (triangles, tetrahedrons)
or non-conforming (quadrilaterals, hexahedra) manner according
to a simple ZZ error estimator.

The example demonstrates MFEM's capability to work with both
conforming and nonconforming refinements, in 2D and 3D, on
linear, curved and surface meshes. Interpolation of functions
from coarse to fine meshes, as well as persistent [GLVis](https://glvis.org)
visualization are also illustrated.

_The example has a serial ([ex6.cpp](https://github.com/mfem/mfem/blob/master/examples/ex6.cpp))
and a parallel ([ex6p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex6p.cpp)) version.
It also has a PETSc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc),
a PUMI modification in [examples/pumi](https://github.com/mfem/mfem/blob/master/examples/pumi)
and an [HDG version](#hdg_ex6).
Partial assembly and [GPU devices](gpu-support.md) are supported.
We recommend viewing Example 1 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex7" markdown="1">
##Example 7: Surface Meshes
<img class="floatright" src="../img/examples/ex7.png">

This example code demonstrates the use of MFEM to define a
triangulation of a unit sphere and a simple isoparametric
finite element discretization of the screened Poisson equation,
$$-\Delta u + u = f.$$

The example highlights mesh generation, the use of mesh
refinement, high-order meshes and finite elements, as well as
surface-based linear and bilinear forms corresponding to the
left-hand side and right-hand side of the discrete linear
system. Simple local mesh refinement is also demonstrated.

_The example has a serial ([ex7.cpp](https://github.com/mfem/mfem/blob/master/examples/ex7.cpp))
and a parallel ([ex7p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex7p.cpp)) version.
We recommend viewing Example 1 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex8" markdown="1">
##Example 8: DPG for the Poisson Problem
<img class="floatright" src="../img/examples/ex8.png">

This example code demonstrates the use of the Discontinuous
Petrov-Galerkin (DPG) method in its primal 2x2 block form as a
simple finite element discretization of the Poisson problem
$$-\Delta u = f$$ with homogeneous Dirichlet boundary conditions. We
use high-order continuous trial space, a high-order interfacial
(trace) space, and a high-order discontinuous test space
defining a local dual ($H^{-1}$) norm.
We use the primal form of DPG, see
["A primal DPG method without a first-order reformulation"](https://dx.doi.org/10.1016/j.camwa.2013.06.029),
Demkowicz and Gopalakrishnan, CAM 2013.

The example highlights the use of interfacial (trace) finite
elements and spaces, trace face integrators and the definition
of block operators and preconditioners.

_The example has a serial ([ex8.cpp](https://github.com/mfem/mfem/blob/master/examples/ex8.cpp))
and a parallel ([ex8p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex8p.cpp)) version.
We recommend viewing examples 1-5 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex9" markdown="1">
##Example 9: DG Advection
<a href="https://glvis.org/live/?stream=../data/streams/ex9.saved" target="_blank">
<img class="floatright" src="../img/examples/ex9.png">
</a>

This example code solves the time-dependent advection equation
$$\frac{\partial u}{\partial t} + v \cdot \nabla u = 0,$$ where $v$ is a given fluid
velocity, and $u_0(x)=u(0,x)$ is a given initial condition.

The example demonstrates the use of Discontinuous Galerkin (DG) bilinear forms
in MFEM (face integrators), the use of explicit and implicit (with block ILU
preconditioning) ODE time integrators, the definition of periodic boundary
conditions through periodic meshes, as well as the use of
[GLVis](https://glvis.org) for persistent visualization of a time-evolving
solution. The saving of time-dependent data files for external visualization
with [VisIt](https://visit.llnl.gov) and [ParaView](https://www.paraview.org) is also illustrated.

_The example has a serial ([ex9.cpp](https://github.com/mfem/mfem/blob/master/examples/ex9.cpp))
and a parallel ([ex9p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex9p.cpp)) version.
It also has a SUNDIALS modification in [examples/sundials](https://github.com/mfem/mfem/blob/master/examples/sundials)
, a PETSc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc),
and a HiOp modification in [examples/hiop](https://github.com/mfem/mfem/blob/master/examples/hiop)._
<div style="clear:both;"/></div>
<br></div>


<div id="ex10" markdown="1">
##Example 10: Nonlinear Elasticity
<img class="floatright" src="../img/examples/ex10.png">

This example solves a time dependent nonlinear elasticity problem of the form
$$ \frac{dv}{dt} = H(x) + S v\,,\qquad \frac{dx}{dt} = v\,, $$
where $H$ is a hyperelastic model and $S$ is a viscosity operator of
Laplacian type. The geometry of the domain is assumed to be as follows:

![](img/examples/ex10-domain.png)

The example demonstrates the use of nonlinear operators, as well as their
implicit time integration using a Newton method for solving an associated
reduced backward-Euler type nonlinear equation. Each Newton step requires the
inversion of a Jacobian matrix, which is done through a (preconditioned) inner
solver.

_The example has a serial ([ex10.cpp](https://github.com/mfem/mfem/blob/master/examples/ex10.cpp))
and a parallel ([ex10p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex10p.cpp)) version.
It also has a SUNDIALS modification in [examples/sundials](https://github.com/mfem/mfem/blob/master/examples/sundials)
and a PETSc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc).
We recommend viewing examples 2 and 9 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex11" markdown="1">
##Example 11: Laplacian Eigenproblem
<img class="floatright" src="../img/examples/ex11.png">

This example code demonstrates the use of MFEM to solve the eigenvalue problem
$$-\Delta u = \lambda u$$ with homogeneous Dirichlet boundary conditions.

We compute a number of the lowest eigenmodes by discretizing the Laplacian and
Mass operators using a finite element space of the specified order, or an
isoparametric/isogeometric space if order < 1 (quadratic for quadratic
curvilinear mesh, NURBS for NURBS mesh, etc.)

The example highlights the use of the LOBPCG eigenvalue solver together with the
BoomerAMG preconditioner in HYPRE, as well as optionally the SuperLU or
STRUMPACK parallel direct solvers. Reusing a single [GLVis](https://glvis.org)
visualization window for multiple eigenfunctions is also illustrated.

_The example has only a parallel
([ex11p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex11p.cpp)) version.
It also has a SLEPc modification in [examples/petsc](https://github.com/mfem/mfem/blob/master/examples/petsc).
We recommend viewing Example 1 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex12" markdown="1">
##Example 12: Linear Elasticity Eigenproblem
<img class="floatright" src="../img/examples/ex12.png">

This example code solves the linear elasticity eigenvalue
problem for a multi-material cantilever beam.
Specifically, we compute a number of the lowest eigenmodes by approximating the weak form of
$$-{\rm div}({\sigma}({\bf u})) = \lambda {\bf u} \,,$$
where
$${\sigma}({\bf u}) = \lambda\, {\rm div}({\bf u})\,I + \mu\,(\nabla{\bf u} + \nabla{\bf u}^T)$$
is the stress tensor corresponding to displacement field $\bf u$, and $\lambda$ and $\mu$
are the material Lame constants. The boundary conditions are
${\bf u}=0$ on the fixed part of the boundary with attribute 1, and
${\sigma}({\bf u})\cdot n = f$ on the remainder.
The geometry of the domain is assumed to be as follows:

![](img/examples/ex12-domain.png)

The example highlights the use of the LOBPCG eigenvalue solver together with the
BoomerAMG preconditioner in HYPRE.
Reusing a single [GLVis](https://glvis.org) visualization window for multiple
eigenfunctions is also illustrated.

_The example has only a parallel
([ex12p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex12p.cpp)) version.
We recommend viewing examples 2 and 11 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex13" markdown="1">
##Example 13: Maxwell Eigenproblem
<img class="floatright" src="../img/examples/ex13.png">

This example code solves the Maxwell (electromagnetic)
eigenvalue problem
$$\nabla\times\nabla\times\, E = \lambda\, E $$
with  homogeneous Dirichlet boundary conditions $E \times n = 0$.

We compute a number of the lowest nonzero eigenmodes by
discretizing the curl curl operator using a Nedelec finite element space of
the specified order in 2D or 3D.

The example highlights the use of the AME subspace eigenvalue
solver from HYPRE, which uses LOBPCG and AMS internally.
Reusing a single [GLVis](https://glvis.org) visualization window for multiple
eigenfunctions is also illustrated.

_The example has only a parallel
([ex13p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex13p.cpp)) version.
We recommend viewing examples 3 and 11 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex14" markdown="1">
##Example 14: DG Diffusion
<img class="floatright" src="../img/examples/ex14.png">

This example code demonstrates the use of MFEM to define a
discontinuous Galerkin (DG) finite element discretization of
the Poisson equation $$-\Delta u = 1$$ with homogeneous Dirichlet
boundary conditions. Finite element spaces of any order,
including zero on regular grids, are supported. The example highlights the use
of discontinuous spaces and DG-specific face integrators.

_The example has a serial ([ex14.cpp](https://github.com/mfem/mfem/blob/master/examples/ex14.cpp))
and a parallel ([ex14p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex14p.cpp)) version.
It also has an [L/HDG modification](#hdg_ex14).
We recommend viewing examples 1 and 9 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex15" markdown="1">
##Example 15: Dynamic AMR
<img class="floatright" src="../img/examples/ex15.png">

Building on [Example 6](#ex6), this example demonstrates dynamic adaptive mesh refinement.
The mesh is adapted to a time-dependent solution by refinement
as well as by derefinement. For simplicity, the solution is
prescribed and no time integration is done. However, the error
estimation and refinement/derefinement decisions are realistic.

At each outer iteration the right hand side function is changed
to mimic a time dependent problem.  Within each inner iteration
the problem is solved on a sequence of meshes which are locally
refined according to a simple ZZ error estimator.  At the end
of the inner iteration the error estimates are also used to
identify any elements which may be over-refined and a single
derefinement step is performed.  After each refinement or
derefinement step a rebalance operation is performed to keep
the mesh evenly distributed among the available processors.

The example demonstrates MFEM's capability to refine, derefine
and load balance nonconforming meshes, in 2D and 3D, and on
linear, curved and surface meshes. Interpolation of functions
between coarse and fine meshes, persistent [GLVis](https://glvis.org) visualization,
and saving of time-dependent fields for external visualization
with [VisIt](https://visit.llnl.gov) are also illustrated.

_The example has a serial ([ex15.cpp](https://github.com/mfem/mfem/blob/master/examples/ex15.cpp))
and a parallel ([ex15p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex15p.cpp)) version.
We recommend viewing examples 1, 6 and 9 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex16" markdown="1">
##Example 16: Time Dependent Heat Conduction
<img class="floatright" src="../img/examples/ex16.png">

This example code solves a simple 2D/3D time dependent nonlinear heat conduction problem
$$\frac{du}{dt} = \nabla \cdot \left( \kappa + \alpha u \right) \nabla u$$
with a natural insulating boundary condition $\frac{du}{dn} = 0$.
We linearize the problem by using the temperature field $u$ from the previous time
step to compute the conductivity coefficient.

This example demonstrates both implicit and explicit time integration as well as a single
Picard step method for linearization. The saving of time dependent data files for external
visualization with [VisIt](https://visit.llnl.gov) is also illustrated.

_The example has a serial ([ex16.cpp](https://github.com/mfem/mfem/blob/master/examples/ex16.cpp))
and a parallel ([ex16p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex16p.cpp)) version.
We recommend viewing examples 2, 9, and 10 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex17" markdown="1">
##Example 17: DG Linear Elasticity
<img class="floatright" src="../img/examples/ex17.png">

This example code solves a simple linear elasticity problem
describing a multi-material cantilever beam using symmetric or
non-symmetric discontinuous Galerkin (DG) formulation.

Specifically, we approximate the weak form of
$$-{\rm div}({\sigma}({\bf u})) = 0$$
where
$${\sigma}({\bf u}) = \lambda\, {\rm div}({\bf u})\,I + \mu\,(\nabla{\bf u} + \nabla{\bf u}^T)$$
is the stress tensor corresponding to displacement field ${\bf u}$, and $\lambda$ and $\mu$
are the material Lame constants. The boundary conditions are
Dirichlet, $\bf{u}=\bf{u_D}$, on the fixed part of the boundary, namely
boundary attributes 1 and 2; on the rest of the boundary we use
${\sigma}({\bf u})\cdot n = {\bf 0}$. The geometry of the domain is assumed to be
as follows:

![](img/examples/ex17-domain.png)

The example demonstrates the use of high-order DG vector finite
element spaces with the linear DG elasticity bilinear form,
meshes with curved elements, and the definition of piece-wise
constant and function vector-coefficient objects. The use of
non-homogeneous Dirichlet b.c. imposed weakly, is also
illustrated.

_The example has a serial ([ex17.cpp](https://github.com/mfem/mfem/blob/master/examples/ex17.cpp))
and a parallel ([ex17p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex17p.cpp)) version.
It also has an [L/HDG modification](#hdg_ex17).
We recommend viewing examples 2 and 14 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex18" markdown="1">
##Example 18: DG Euler Equations
<img class="floatright" src="../img/examples/ex18.png">

This example code solves the compressible Euler system of equations, a model
nonlinear hyperbolic PDE, with a discontinuous Galerkin (DG) formulation. The
primary purpose is to show how a transient system of nonlinear equations can be
formulated in MFEM. The equations are solved in conservative form

$$\frac{\partial u}{\partial t} + \nabla \cdot {\bf F}(u) = 0$$

with a state vector $u = [ \rho, \rho v_0, \rho v_1, \rho E ]$, where $\rho$ is
the density, $v_i$ is the velocity in the $i^{\rm th}$ direction, $E$ is the
total specific energy, and $H = E + p / \rho$ is the total specific enthalpy.
The pressure, $p$ is computed through a simple equation of state (EOS) call.
The conservative hydrodynamic flux ${\bf F}$ in each direction $i$ is

$${\bf F_{\it i}} = \[ \rho v_i, \rho v_0 v_i + p \delta_{i,0}, \rho v_1 v_i + p \delta_{i,1}, \rho v_i H \]$$

Specifically, the example solves for an exact solution of the equations whereby
a vortex is transported by a uniform flow. Since all boundaries are periodic
here, the method's accuracy can be assessed by measuring the difference between
the solution and the initial condition at a later time when the vortex returns
to its initial location.

Note that as the order of the spatial discretization increases, the timestep
must become smaller. This example currently uses a simple estimate derived by
[Cockburn and Shu](https://link.springer.com/article/10.1023/A:1012873910884)
for the 1D RKDG method. An additional factor can be tuned by passing the `--cfl`
(or `-c` shorter) flag.

The example demonstrates user-defined nonlinear form with hyperbolic form
integrator for systems of equations that are defined with block vectors,
and how these are used with an operator for explicit time integrators.
In this case the system also involves an external approximate Riemann
solver for the DG interface flux. It also demonstrates how to use GLVis
for in-situ visualization of vector grid functions.

_The example has a serial ([ex18.cpp](https://github.com/mfem/mfem/blob/master/examples/ex18.cpp))
and a parallel ([ex18p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex18p.cpp)) version.
We recommend viewing examples 9, 14 and 17 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex19" markdown="1">
##Example 19: Incompressible Nonlinear Elasticity
<img class="floatright" src="../img/examples/ex19.png">

This example code solves the quasi-static incompressible nonlinear
hyperelasticity equations. Specifically, it solves the nonlinear equation
$$
\nabla \cdot \sigma(F) = 0
$$
subject to the constraint
$$
\text{det } F = 1
$$
where $\sigma$ is the Cauchy stress and $F_{ij} = \delta_{ij} + u_{i,j}$ is the deformation
gradient. To handle the incompressibility constraint, pressure is included as
an independent unknown $p$ and the stress response is modeled as an [incompressible
neo-Hookean hyperelastic solid](http://solidmechanics.org/text/Chapter3_5/Chapter3_5.htm).
The geometry of the domain is assumed to be as follows:

![](img/examples/ex19-domain.png)

This formulation requires solving the saddle point system
$$ \left[ \begin{array}{cc}
   K &B^T \\\\
   B & 0
\end{array} \right]
\left[\begin{array}{c} \Delta u \\\\ \Delta p \end{array} \right] =
\left[\begin{array}{c} R_u \\\\ R_p \end{array} \right]
$$
at each Newton step. To solve this linear system, we implement a specialized block
preconditioner of the form
$$
P^{-1} =
\left[\begin{array}{cc} I & -\tilde{K}^{-1}B^T \\\\ 0 & I \end{array} \right]
\left[\begin{array}{cc} \tilde{K}^{-1} & 0 \\\\ 0 & -\gamma \tilde{S}^{-1} \end{array} \right]
$$
where $\tilde{K}^{-1}$ is an approximation of the inverse of the stiffness matrix $K$ and
$\tilde{S}^{-1}$ is an approximation of the inverse of the Schur complement $S = BK^{-1}B^T$.
To approximate the Schur complement, we use the mass matrix for the pressure variable $p$.

The example demonstrates how to solve nonlinear systems of equations that are defined with
block vectors as well as how to implement specialized block preconditioners for use in
iterative solvers.

_The example has a serial ([ex19.cpp](https://github.com/mfem/mfem/blob/master/examples/ex19.cpp))
and a parallel ([ex19p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex19p.cpp)) version.
We recommend viewing examples 2, 5 and 10 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex20" markdown="1">
##Example 20: Symplectic Integration of Hamiltonian Systems
<img class="floatright" src="../img/examples/ex20.png">

This example demonstrates the use of the variable order, symplectic time
integration algorithm. Symplectic integration algorithms are designed to
conserve energy when integrating systems of ODEs which are derived from
Hamiltonian systems.

Hamiltonian systems define the energy of a system as a function of
time (t), a set of generalized coordinates (q), and their corresponding
generalized momenta (p).
$$
H(q,p,t) = T(p) + V(q,t)
$$
Hamilton's equations then specify how q and p evolve in time:
$$
\frac{dq}{dt} =  \frac{dH}{dp}\,,\qquad
\frac{dp}{dt} = -\frac{dH}{dq}
$$

To use the symplectic integration classes we need to define an `mfem::Operator`
${\bf P}$ which evaluates the action of dH/dp, and an
`mfem::TimeDependentOperator` ${\bf F}$ which computes -dH/dq.

This example visualizes its results as an evolution in phase space by defining
the axes to be $q$, $p$, and $t$ rather than $x$, $y$, and $z$.  In this space
we build a ribbon-like mesh with nodes at $(0,0,t)$ and $(q,p,t)$. Finally we
plot the energy as a function of time as a scalar field on this ribbon-like
mesh.  This scheme highlights any variations in the energy of the system.

This example offers five simple 1D Hamiltonians:

- Simple Harmonic Oscillator (mass on a spring)
  $$H = \frac{1}{2}\left( \frac{p^2}{m} + \frac{q^2}{k} \right)$$
- Pendulum
  $$H = \frac{1}{2}\left[ \frac{p^2}{m} - k \left( 1 - cos(q) \right) \right]$$
- Gaussian Potential Well
  $$H = \frac{p^2}{2m} - k e^{-q^2 / 2}$$
- Quartic Potential
  $$H = \frac{1}{2}\left[ \frac{p^2}{m} + k \left( 1 + q^2 \right) q^2 \right]$$
- Negative Quartic Potential
  $$H = \frac{1}{2}\left[ \frac{p^2}{m} + k \left( 1 - \frac{q^2}{8} \right) q^2 \right]$$

In all cases these Hamiltonians are shifted by constant values so that the
energy will remain positive. The mean and standard deviation of the computed
energies at each time step are displayed upon completion.

When run in parallel, each processor integrates the same Hamiltonian
system but starting from different initial conditions.

_The example has a serial ([ex20.cpp](https://github.com/mfem/mfem/blob/master/examples/ex20.cpp))
and a parallel ([ex20p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex20p.cpp)) version.
See the [Maxwell](miniapps.md#maxwell-miniapp-transient-full-wave-electromagnetics) miniapp for another
application of symplectic integration._
<div style="clear:both;"/></div>
<br></div>


<div id="ex21" markdown="1">
##Example 21: Adaptive mesh refinement for linear elasticity
<img class="floatright" src="../img/examples/ex21.png">

This is a version of Example 2 with a simple adaptive mesh
refinement loop. The problem being solved is again linear
elasticity describing a multi-material cantilever beam.
The problem is solved on a sequence of meshes which
are locally refined in a conforming (triangles, tetrahedrons)
or non-conforming (quadrilaterals, hexahedra) manner according
to a simple ZZ error estimator.

The example demonstrates MFEM's capability to work with both
conforming and nonconforming refinements, in 2D and 3D, on
linear and curved meshes. Interpolation of functions from
coarse to fine meshes, as well as persistent GLVis
visualization are also illustrated.

_The example has a serial ([ex21.cpp](https://github.com/mfem/mfem/blob/master/examples/ex21.cpp))
and a parallel ([ex21p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex21p.cpp)) version.
It also has an [HDG version](#hdg_ex21).
We recommend viewing Examples 2 and 6 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex22" markdown="1">
##Example 22: Complex Linear Systems
<img class="floatright" src="../img/examples/ex22.gif">

This example code demonstrates the use of MFEM to define and
solve a complex-valued linear system. It implements three variants
of a damped harmonic oscillator:

- A scalar $H^1$ field:
  $$-\nabla\cdot\left(a \nabla u\right) - \omega^2 b\,u + i\,\omega\,c\,u = 0$$

- A vector $H(curl)$ field:
  $$\nabla\times\left(a\nabla\times\vec{u}\right) - \omega^2 b\,\vec{u} + i\,\omega\,c\,\vec{u} = 0$$

- A vector $H(div)$ field:
  $$-\nabla\left(a \nabla\cdot\vec{u}\right) - \omega^2 b\,\vec{u} + i\,\omega\,c\,\vec{u} = 0$$

In each case the field is driven by a forced oscillation, with
angular frequency $\omega$, imposed at the boundary or a portion
of the boundary.

The example also demonstrates how to display a time-varying solution as
a sequence of fields sent to a single GLVis socket.

_The example has a serial ([ex22.cpp](https://github.com/mfem/mfem/blob/master/examples/ex22.cpp))
and a parallel ([ex22p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex22p.cpp)) version.
We recommend viewing examples 1, 3, and 4 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex23" markdown="1">
##Example 23: Wave Problem
<img class="floatright" src="../img/examples/ex23.png">

This example code solves a simple 2D/3D  wave
equation with a second order time derivative:
$$\frac{\partial^2 u}{\partial t^2} - c^2\Delta u = 0$$
The boundary conditions are either Dirichlet or Neumann.

The example demonstrates the use of time dependent operators,
implicit solvers and second order time integration.

_The example has only a serial ([ex23.cpp](https://github.com/mfem/mfem/blob/master/examples/ex23.cpp)) version.
We recommend viewing examples 9 and 10 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex24" markdown="1">
##Example 24: Mixed finite element spaces
<img class="floatright" src="../img/examples/ex24.png">

This example code illustrates usage of mixed finite element
spaces, with three variants:

- $H^1 \times H(curl)$
- $H(curl) \times H(div)$
- $H(div) \times L_2$

Using different approaches for demonstration purposes, we project or interpolate a gradient, curl, or
divergence in the appropriate spaces, comparing the errors in each case.

Partial assembly and [GPU devices](gpu-support.md) are supported.

_The example has a serial ([ex24.cpp](https://github.com/mfem/mfem/blob/master/examples/ex24.cpp))
and a parallel ([ex24p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex24p.cpp)) version.
We recommend viewing examples 1 and 3 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex25" markdown="1">
##Example 25: Perfectly Matched Layers
<img class="floatright" src="../img/examples/ex25.gif">

The example illustrates the use of a Perfectly Matched Layer (PML) for the
simulation of time-harmonic electromagnetic waves propagating in unbounded
domains.

PML was originally introduced by Berenger in ["A Perfectly Matched Layer for the
Absorption of Electromagnetic Waves"](https://doi.org/10.1006/jcph.1994.1159).
It is a technique used to solve wave propagation problems posed in infinite
domains. The implementation involves the introduction of an artificial absorbing
layer that minimizes undesired reflections. Inside this layer a complex
coordinate stretching map is used which forces the wave modes to decay
exponentially.

The example solves the indefinite Maxwell equations
$$\nabla \times (a \nabla \times E) - \omega^2 b E = f.$$
where $a = \mu^{-1} |J|^{-1} J^T J$, $b= \epsilon |J| J^{-1} J^{-T}$ and $J$ is
the Jacobian matrix of the coordinate transformation.

The example demonstrates discretization with Nedelec finite elements in 2D or
3D, as well as the use of complex-valued bilinear and linear forms. Several
test problems are included, with known exact solutions.

_The example has a serial ([ex25.cpp](https://github.com/mfem/mfem/blob/master/examples/ex25.cpp))
and a parallel ([ex25p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex25p.cpp)) version.
We recommend viewing Example 22 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex26" markdown="1">
##Example 26: Multigrid Preconditioner
<img class="floatright" src="../img/examples/ex26.png">

This example code demonstrates the use of MFEM to define a
simple isoparametric finite element discretization of the
Poisson equation $$-\Delta u = 1$$ with homogeneous Dirichlet
boundary conditions and how to solve it efficiently using a
matrix-free multigrid preconditioner.

The example highlights on the creation of a hierarchy of
discretization spaces and diffusion bilinear forms using
partial assembly. The levels in the hierarchy of finite
element spaces maybe constructed through geometric or
order refinements. Moreover, the construction of a multigrid
preconditioner for the PCG solver is shown. The multigrid
uses a PCG solver on the coarsest level and second order
Chebyshev accelerated smoothers on the other levels.

_The example has a serial ([ex26.cpp](https://github.com/mfem/mfem/blob/master/examples/ex26.cpp))
and a parallel ([ex26p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex26p.cpp)) version.
We recommend viewing Example 1 before viewing this example._
<div style="clear:both;"/></div>
<br></div>


<div id="ex27" markdown="1">
##Example 27: Boundary Conditions for the Laplace Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex27.saved" target="_blank">
<img class="floatright" src="../img/examples/ex27.png">
</a>

This example code demonstrates the use of MFEM to define a
simple finite element discretization of Laplace's equation:
$$
-\Delta u = 0
$$
with a variety of boundary conditions.

Specifically, we discretize
using a FE space of the specified order using a continuous or
discontinuous space.  We then apply Dirichlet, Neumann (both
homogeneous and inhomogeneous), Robin, and Periodic boundary
conditions on different portions of a predefined mesh.

| Boundary conditions:               |                      |
| ---------------------------------- | -------------------- |
| $u = u_\{dbc}$                     | on $\Gamma_\{dbc}$   |
| $\hat\{n}\cdot\nabla u = g_\{nbc}$ | on $\Gamma_\{nbc}$   |
| $\hat\{n}\cdot\nabla u = 0$        | on $\Gamma_\{nbc_0}$ |
| $\hat\{n}\cdot\nabla u + a u = b$  | on $\Gamma_\{rbc}$   |

as well as periodic boundary conditions which are enforced topologically.

_The example has a serial ([ex27.cpp](https://github.com/mfem/mfem/blob/master/examples/ex27.cpp))
and a parallel ([ex27p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex27p.cpp)) version.
We recommend viewing examples 1 and 14 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex28" markdown="1">
##Example 28: Constraints and Sliding Boundary Conditions
<img class="floatright" src="../img/examples/ex28.png">

This example code illustrates the use of constraints in linear solvers by
solving an elasticity problem where the normal component of the displacement
is constrained to zero on two boundaries but tangential displacement is
allowed.

The constraints can be enforced in several different ways, including
eliminating them from the linear system or solving a saddle-point
system that explicitly includes constraint conditions.

_The example has a serial ([ex28.cpp](https://github.com/mfem/mfem/blob/master/examples/ex28.cpp))
and a parallel ([ex28p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex28p.cpp)) version.
We recommend viewing example 2 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex29" markdown="1">
##Example 29: Solving PDEs on embedded surfaces
<img class="floatright" src="../img/examples/ex29.png">

This example demonstrates setting up and solving an anisotropic Poisson problem
$$-\nabla\cdot(\sigma\nabla u) = 1 \quad\text{in } \Omega$$
with homogeneous Dirichlet boundary conditions
$$ u = 0 \quad\text{on } \partial\Omega$$
where $\Omega$ is a two dimensional curved surface embedded in three
dimensions and $\sigma$ is an anisotropic diffusion tensor.

The example demonstrates and validates our `DiffusionIntegrator`'s ability to
properly integrate three dimensional fluxes on a two dimensional domain. Not
all of our integrators currently support such cases but the
`DiffusionIntegrator` can be used as a simple example of how extend other
integrators when necessary.

_The example has a serial ([ex29.cpp](https://github.com/mfem/mfem/blob/master/examples/ex29.cpp))
and a parallel ([ex29p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex29p.cpp)) version.
We recommend viewing examples 1 and 7 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex30" markdown="1">
##Example 30: Resolving rough and fine-scale problem data
<img class="floatright" src="../img/examples/ex30.png">

Unresolved problem data will affect the accuracy of a discretized PDE solution as
well as a posteriori estimates of the solution error.
This example uses a `CoefficientRefiner` object to preprocess an input mesh until
the resolution of the prescribed problem data $f \\in L^2$ is below a prescribed
tolerance. In this example, the resolution is identified with a data oscillation
function on the mesh $\\mathcal{T}$, defined
$$ \\mathrm{osc}(f) = \\Big( \\sum\_{T\\in\\mathcal{T}} \\| h \\cdot (I - \Pi)\\, f \\|^2\_{L^2(T)} \\Big)^{1/2}, $$
where $h$ is the local element size function and $\\Pi$ is a finite element projection
operator, and the sum is taken over all elements $T$ in the mesh.

In this example, the coarse initial mesh is adaptively refined until $\\mathrm{osc}(f)$ is below a
prescribed tolerance for various candidate functions $f \\in L^2$. When using rough problem data,
it is recommended to perform this type of preprocessing before a posteriori error estimation.

_The example has a serial ([ex30.cpp](https://github.com/mfem/mfem/blob/master/examples/ex30.cpp))
and a parallel ([ex30p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex30p.cpp)) version.
We recommend viewing examples 1 and 6 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex31" markdown="1">
##Example 31: Anisotropic Definite Maxwell Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex31.saved" target="_blank">
<img class="floatright" src="../img/examples/ex31.png">
</a>

This example code solves a simple electromagnetic diffusion
problem corresponding to the second order definite Maxwell
equation $$\nabla\times\nabla\times\, E + \sigma E = f$$
with boundary condition $ E \times n $ = "given tangential field".
In this example $\sigma$ is an anisotropic 3x3 tensor. Here, we use a
given exact solution $E$ and compute the corresponding r.h.s.
$f$. We discretize with Nedelec finite elements in 1D, 2D, or 3D.

The example demonstrates the use of restricted $H(curl)$ finite element
spaces with the curl-curl and the (vector finite element) mass
bilinear form, as well as the computation of discretization
error when the exact solution is known. These restricted spaces allow
the solution of 1D or 2D electromagnetic problems which involve 3D
field vectors. Such problems arise in plasma physics and crystallography.

_The example has a serial ([ex31.cpp](https://github.com/mfem/mfem/blob/master/examples/ex31.cpp))
and a parallel ([ex31p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex31p.cpp)) version.
We recommend viewing example 3 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex32" markdown="1">
##Example 32: Anisotropic Maxwell Eigenproblem
<img class="floatright" src="../img/examples/ex32.png">

This example code solves the Maxwell (electromagnetic)
eigenvalue problem with anisotropic permittivity, $\epsilon$
$$\nabla\times\nabla\times\, E = \lambda\, \epsilon E $$
with  homogeneous Dirichlet boundary conditions $E \times n = 0$.

We compute a number of the lowest nonzero eigenmodes by
discretizing the curl curl operator using a Nedelec finite element space of
the specified order in 1D, 2D, or 3D.

The example demonstrates the use of restricted $H(curl)$ finite element
spaces in an eigenmode context. These restricted spaces allow
the solution of 1D or 2D electromagnetic problems which involve 3D
field vectors. Such problems arise in plasma physics and crystallography.
The example highlights the use of the AME subspace eigenvalue
solver from HYPRE, which uses LOBPCG and AMS internally.
Reusing multiple [GLVis](https://glvis.org) visualization windows for multiple
eigenfunctions is also illustrated.

_The example has only a parallel
([ex32p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex32p.cpp)) version.
We recommend viewing examples 13 and 31 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex33" markdown="1">
##Example 33: Spectral fractional Laplacian
<img class="floatright" width="280pt" src="../img/examples/ex33.png">

This example code demonstrates the use of MFEM to solve the fractional Laplacian problem
$$ (-\Delta)^\alpha u = 1, \quad \alpha > 0, $$
with homogeneous Dirichlet boundary conditions. The problem solved in this example is similar to
[ex1](#ex1), but involves a fractional-order diffusion operator whose inverse can be approximated
by a series of inverses of integer-order diffusion operators. Solving each of these independent
integer-order PDEs with MFEM and summing their solutions results in a discrete solution to the
fractional Laplacian problem above.

_The example has a serial ([ex33.cpp](https://github.com/mfem/mfem/blob/master/examples/ex33.cpp))
and a parallel ([ex33p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex33p.cpp)) version.
We recommend viewing Example 1 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex34" markdown="1">
##Example 34: Source Function using a SubMesh Transfer
<img class="floatright" width="500pt" src="../img/examples/ex34.png">

This example demonstrates the use of a SubMesh object to transfer solution
data from a sub-domain and use this as a source function on the full domain.
In this case we compute a volumetric current density $\vec{J}$ as the gradient
of a scalar potential $\varphi$ on a portion of the domain.

$$\nabla\cdot(\sigma\nabla\varphi)=0$$
$$\vec{J} = -\sigma\nabla\varphi$$

Where a voltage difference is applied on surfaces of the sub-domain (shown on
the left) to generate the current density restricted to this sub-domain. The
current density is then transferred to the full domain (shown on the right)
using a SubMesh object.

We then use this current density on the full domain as a source term in a
magnetostatic solve for a vector potential $\vec{A}$.

$$\nabla\times(\mu^{-1}\nabla\times\vec{A})=\vec{J}$$
$$\vec{B} = \nabla\times\vec{A}$$

This example verifies the recreation of boundary attributes on a sub-domain
mesh as well as transfer of Raviart-Thomas vector fields between the SubMesh
and the full Mesh. Note that the data transfer in this particular example
involves arbitrary order Raviart-Thomas degrees of freedom on a mixture of
tetrahedral and triangular prism elements.

_The example has a serial ([ex34.cpp](https://github.com/mfem/mfem/blob/master/examples/ex34.cpp))
and a parallel ([ex34p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex34p.cpp)) version.
We recommend viewing Examples 1 and 3 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex35" markdown="1">
##Example 35: Port Boundary Conditions using SubMesh Transfers
<img class="floatright" width="500pt" src="../img/examples/ex35p1.gif">

This example demonstrates the use of a SubMesh object to transfer a `port
boundary condition` from a portion of the boundary to the corresponding portion
of the full domain.

Just as in Example 22 this example implements three variants of a damped
harmonic oscillator:

- A scalar $H^1$ field:
  $$-\nabla\cdot\left(a \nabla u\right) - \omega^2 b\,u + i\,\omega\,c\,u = 0\mbox{ with }u|_\Gamma=v$$

- A vector $H(curl)$ field:
  $$\nabla\times\left(a\nabla\times\vec{u}\right) - \omega^2 b\,\vec{u} + i\,\omega\,c\,\vec{u} = 0\mbox{ with }\hat{n}\times(\vec{u}\times\hat{n})|_\Gamma=\vec{v}$$

- A vector $H(div)$ field:
  $$-\nabla\left(a \nabla\cdot\vec{u}\right) - \omega^2 b\,\vec{u} + i\,\omega\,c\,\vec{u} = 0\mbox{ with }\hat{n}\cdot\vec{u}|_\Gamma=v$$

Where $\Gamma$ is a portion of the boundary called the `port`. In each case the
field is driven by a forced oscillation, with angular frequency $\omega$,
imposed at the boundary or a portion of the boundary.
<img class="floatright" width="500pt" src="../img/examples/ex35p2.gif">
In Example 22 this boundary condition was simply a constant in space. In this
example the boundary condition is an eigenmode of a lower dimensional
eigenvalue problem defined on a portion of the boundary as follows:

- For the scalar $H^1$ field:
  $$-\nabla\cdot\left(\nabla v\right) = \lambda\,v\mbox{ with }v|_{\partial\Gamma}=0$$

- For the vector $H(curl)$ field:
  $$\nabla\times\left(\nabla\times\vec{v}\right) = \lambda\,\vec{v}\mbox{ with }\hat{n}\_{\partial\Gamma}\times\vec{v}|_{\partial\Gamma}=0$$

- For the vector $H(div)$ field:
  $$-\nabla\cdot\left(\nabla v\right) = \lambda\,v\mbox{ with }\hat{n}\_{\partial\Gamma}\cdot\nabla v|_{\partial\Gamma}=0$$

The different cases implemented in this example can be used to verify the
transfer of an $H^1$ scalar field, the tangential components of an $H(curl)$
vector field, and the normal component of an $H(div)$ vector field (as a scalar
$L^2$ field in this case) between a SubMesh and its parent mesh.

_The example has only a parallel ([ex35p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex35p.cpp))
version because the eigenmode solver used to compute the field on the port is
only implemented in parallel. We recommend viewing Examples 11, 13, and 22
before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex36" markdown="1">
##Example 36: Obstacle Problem
<img class="floatright" width="280pt" src="../img/examples/ex36.png">

This example code solves the pointwise bound-constrained energy minimization problem
$$ \text{minimize } \frac{1}{2}\\|\nabla u\\|^2 \text{ in } H^1_0(\Omega)\, \text{ subject to } u \ge \varphi\,.$$
This is known as the obstacle problem, and it is a classical motivating example in the
study of variational inequalities and free boundary problems. In this example, the obstacle $\varphi$
is the graph of a half-sphere centered at the origin of a circular domain $\Omega$. After solving to
a specified tolerance, the numerical solution is compared to a closed-form exact solution to assess
its accuracy.

The problem is solved using the Proximal Galerkin finite element method, which is a nonlinear,
structure-preserving mixed method for pointwise bound constraints proposed by
[Keith and Surowiec](https://arxiv.org/abs/2307.12444). In turn, this example highlights
MFEM's ability to deliver high-order solutions to variational inequalities and showcases how to
set up and solve nonlinear mixed methods.

_The example has a serial ([ex36.cpp](https://github.com/mfem/mfem/blob/master/examples/ex36.cpp))
and a parallel ([ex36p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex36p.cpp)) version.
We recommend viewing Example 1 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex37" markdown="1">
##Example 37: Topology Optimization
<div class="parent floatright">
  <center> Density field $\rho$ <center>
  <img class="img" width="280pt" src="../img/examples/ex37a.gif">
  <center> Problem set-up and domain $\Omega$ <center>
  <img class="img" width="300pt" src="../img/examples/ex37b.png">
</div>

This example code solves a classical cantilever beam topology optimization problem.
The aim is to find an optimal material density field $\rho$ in $L^1(\Omega)$ to minimize the elastic compliance; i.e.,
$$\begin{align}
  &\text{minimize} \int_\Omega \mathbf{f} \cdot \mathbf{u}(\rho)\, \mathrm{d}x\,
  \text{ over }\, \rho \in L^1(\Omega)
  \\\
  &\text{subject to }\, 0 \leq \rho \leq 1\, \text{ and } \int_\Omega \rho\, \mathrm{d}x = \theta\, \mathrm{vol}(\Omega) \,.
\end{align}$$
In this problem, $\mathbf{f}$ is a localized force and the linearly elastic displacement field $\mathbf{u} = \mathbf{u}(\rho)$ is determined by a material density field $\rho$ with total volume fraction $0<\theta<1$.

The problem is solved using a mirror descent algorithm proposed by [Keith and Surowiec](https://arxiv.org/abs/2307.12444).
For further details, see the more elaborate description of this PDE-constrained optimization problem given in the example code and the aforementioned paper.

_The example has a serial ([ex37.cpp](https://github.com/mfem/mfem/blob/master/examples/ex37.cpp))
and a parallel ([ex37p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex37p.cpp)) version.
We recommend viewing Example 2 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex38" markdown="1">
##Example 38: Cut-Volume and Cut-Surface Integration
<img class="floatright" width="285pt" src="../img/examples/ex38.png">

This example code demonstrates construction of cut-surface and cut-volume IntegrationRules.
The cut is specified by the zero level set of a given Coefficient $\phi$.
The resulting IntegrationRules are combined with standard LinearFormIntegrators to demonstrate
integration of a function $u$ over an implicit interface, and a subdomain bounded by an implicit interface:
$$ S = \int_{\phi = 0} u(x) ~ ds, \quad V = \int_{\phi > 0} u(x) ~ dx. $$

The IntegrationRules are constructed by the moment-fitting algorithm introduced by
[Müller, Kummer and Oberlack](https://doi.org/10.1002/nme.4569). Through a set of basis functions,
for each element the method defines and solves a local under-determined system for the vector of quadrature weights.
All surface and volume integrals, which are required to form the system, are reduced to 1D integration over intersected segments.

_The example has only a serial ([ex38.cpp](https://github.com/mfem/mfem/blob/master/examples/ex38.cpp))
version, because the  construction of the integration rules is an element-local procedure.
It requires MFEM to be built with LAPACK, which is used to find the optimal solution of an under-determined system of equations._
<div style="clear:both;"/></div>
<br></div>

<div id="ex39" markdown="1">
##Example 39: Named Attribute Sets
<img class="floatright" width="285pt" src="../img/examples/ex39.png">
<img class="floatright" width="240pt" src="../img/compass.png">

This example uses the Poisson equation to demonstrate the use of named attribute sets in MFEM to specify material regions, boundary regions, or source regions by name rather than attribute numbers.
It also demonstrates how new named attribute sets may be created from arbitrary groupings of attribute numbers and used as a convenient shorthand to refer to those groupings in other portions of the application or through the command line.

Named attribute sets also required changes to MFEM's mesh file formats.
This example makes use of a custom input mesh file ([compass.msh](https://github.com/mfem/mfem/blob/master/data/compass.msh)) produced using Gmsh which includes named regions and boundaries.
A related mesh file ([compass.mesh](https://github.com/mfem/mfem/blob/master/data/compass.mesh)) illustrates MFEM's representation of the new named attribute sets.
See [file formats](mesh-format-v1.0.md) for details of the augmented mesh file format.

_The example has a serial ([ex39.cpp](https://github.com/mfem/mfem/blob/master/examples/ex39.cpp))
and a parallel ([ex39p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex39p.cpp)) version.
We recommend viewing Example 1 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex40" markdown="1">
##Example 40: Eikonal Equation
<img class="floatright" width="280pt" src="../img/examples/ex40.png">

This example highlights MFEM's ability to solve a fully-nonlinear, first-order PDE with high-order finite elements.
In particular this example uses the [proximal Galerkin](https://arxiv.org/abs/2307.12444) method to solve the eikonal equation,
$$ |\nabla u| = 1 \text{ in } \Omega,  \quad u = 0 \text{ on } \partial \Omega. $$
At each point $x$ in the domain $\Omega$, the solution of this PDE provides the Euclidean distance to the domain boundary, $u(x) = \min \\{ | x - y| : y \in \partial \Omega\\}$.
The problem is solved by recasting $u$ as the solution of the nonlinear program
$$ \text{maximize } \\int_\\Omega u\, \mathrm{d} x\, \text{ in } W^{1,\infty}_0(\Omega)\, \text{ subject to } |\nabla u | \leq 1 \text{ a.e. in } \Omega.$$
A solution is then obtained by discretizing and solving a sequence of nonlinear saddle-point problems.
See the example code for a more detailed description of the method.

_The example has a serial ([ex40.cpp](https://github.com/mfem/mfem/blob/master/examples/ex40.cpp))
and a parallel ([ex40p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex40p.cpp)) version.
We recommend viewing Example 5 and Example 36 before viewing this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex41" markdown="1">
##Example 41: DG/CG Advection-Diffusion
<img class="floatright" width="240pt" src="../img/examples/ex41.png">

This example solves a time-dependent advection–diffusion equation
$$\frac{\partial u}{\partial t} + v \cdot \nabla u -\nabla\cdot\kappa\nabla u = 0,$$ where $v$ is a given fluid
velocity, and $u_0(x)=u(0,x)$ is a given initial condition, using high-order finite elements in space
and implicit–explicit (IMEX) Runge–Kutta methods in time. The spatial discretization is based on discontinuous
Galerkin (DG) or continuous Galerkin (CG) finite elements on periodic meshes in 2D or 3D, with several choices
of velocity fields and initial data. The advective part of the operator is treated explicitly, while the
diffusive part is handled implicitly using a symmetric interior-penalty formulation. The IMEX splitting is
realized through MFEM’s additive TimeDependentOperator interface, and the implicit solve is preconditioned
using a low-order refined (LOR) discretization of the diffusion operator (in parallel, via Hypre-based solvers).
The example illustrates how to combine operator splitting, DG/CG spatial discretizations, and IMEX time
integrators within MFEM.

_The example has a serial ([ex41.cpp](https://github.com/mfem/mfem/blob/master/examples/ex41.cpp))
and a parallel ([ex41p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex41p.cpp)) version.
It also has a [L/HDG modification](#hdg_ex41).
We recommend reviewing examples 9, 14, 16, and 18 before this example._
<div style="clear:both;"/></div>
<br></div>

<div id="ex43" markdown="1">
##Example 43: Weakly-imposed Sliding Boundary Conditions in Linear Elasticity
<img class="floatright" width="240pt" src="../img/examples/ex43.png">

This example code solves a linear elasticity problem using Nitsche's method to
enforce sliding boundary conditions. In particular, we consider a linear
elastic body that is displaced in the normal direction on the entire boundary,
but is free to slide in the tangential direction. This is achieved by imposing
homogeneous Dirichlet boundary conditions on the normal component of the
displacement, while applying homogeneous Neumann boundary conditions on the
tangential components of the displacement. By enforcing a uniform, constant
normal displacement on the boundary, we can simulate the effect of compressing
or expanding the elastic body uniformly. These boundary conditions are applied
weakly using Nitsche's method, allowing for more flexibility in handling
complex geometries in either 2D or 3D.

This example can be viewed as an alternative to Example 28. Whereas Example 28
imposes sliding boundary conditions using the general-purpose constrained
system solvers found in mfem/linalg/constraints.hpp, this example employs
Nitsche's method to weakly enforce the same condition by modifying the
underlying variational formulation. Unlike Example 28, the approach here is
specialized to isotropic linear elasticity, but it has the advantage of
producing a well-conditioned SPD stiffness matrix that can be readily
preconditioned with standard AMG.

_The example has a serial ([ex43.cpp](https://github.com/mfem/mfem/blob/ex43/examples/ex43.cpp))
and a parallel ([ex43p.cpp](https://github.com/mfem/mfem/blob/ex43/examples/ex43p.cpp)) version.
We recommend reviewing examples 2 and 28 before this example._
<div style="clear:both;"/></div>
<br></div>


<div id="nurbs_ex1" markdown="1">
##NURBS Example 1: Poisson Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex1.saved" target="_blank">
<img class="floatright" src="../img/examples/ex1.png">
</a>

This example code demonstrates the use of MFEM to define a simple isogeometric NURBS discretization of
the Poisson equation $$-\Delta u = 1$$ with
homogeneous Dirichlet boundary conditions. The problem solved in
this example is the same as [Example 1](#ex1).

_The example has a serial ([nurbs_ex1.cpp](https://github.com/mfem/mfem/blob/master/miniapps/nurbs/nurbs_ex1.cpp))
and a parallel ([nurbs_ex1p.cpp](https://github.com/mfem/mfem/blob/master/miniapps/nurbs/nurbs_ex1p.cpp)) version.
There is also a version that demonstrates efficient patchwise quadrature
([nurbs_ex1 patch.cpp](https://github.com/mfem/mfem/blob/master/miniapps/nurbs/nurbs_patch_ex1.cpp))._
<div style="clear:both;"></div>
<br></div>


<div id="nurbs_ex3" markdown="1">
##NURBS Example 3: Definite Maxwell Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex3.saved" target="_blank">
<img class="floatright" src="../img/examples/ex3.png">
</a>

This example code solves a simple electromagnetic diffusion
problem corresponding to the second order definite Maxwell
equation $$\nabla\times\nabla\times\, E + E = f$$
with boundary condition $ E \times n $ = "given tangential field".
Here, we use a given exact solution $E$ and compute the corresponding r.h.s.
$f$. We discretize with NURBS-based $H(curl)$elements in 2D or 3D.
The problem solved in this example is the same as [Example 3](#ex3).

_The example has only a serial ([nurbs_ex1.cpp](https://github.com/mfem/mfem/blob/master/miniapps/nurbs/nurbs_ex3.cpp)) version._
<div style="clear:both;"></div>
<br></div>


<div id="nurbs_ex5" markdown="1">
##NURBS Example 5: Darcy Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex5.saved" target="_blank">
<img class="floatright" src="../img/examples/ex5.png">
</a>

This example code solves a simple 2D/3D mixed Darcy problem
corresponding to the saddle point system
$$ \begin{array}{rcl}
   k\,{\bf u} + {\rm grad}\,p &=& f \\\\
   -{\rm div}\,{\bf u} &=& g
\end{array} $$
with natural boundary condition $-p = $ "given pressure".
Here we use a given exact solution $({\bf u},p)$ and compute the
corresponding right hand side $(f, g)$. We discretize  the velocity ($\bf u$) with NURBS-based $H(div)$ elements and
 the pressure ($p$) with a compatible NURBS-based $H_1$ elements.
The problem solved in this example is the same as [Example 5](#ex5).

_The example only has a serial ([nurbs_ex5.cpp](https://github.com/mfem/mfem/blob/master/miniapps/nurbs/nurbs_ex5.cpp)) version._
<div style="clear:both;"/></div>
<br></div>

<div id="nurbs_ex11" markdown="1">
##NURBS Example 11: Laplacian Eigenproblem
<img class="floatright" src="../img/examples/ex11.png">

This example code demonstrates the use of MFEM to solve the eigenvalue problem
$$-\Delta u = \lambda u$$ with homogeneous Dirichlet boundary conditions.

We compute a number of the lowest eigenmodes by discretizing the Laplacian and
Mass operators using a finite element space of the specified order, or an
isoparametric/isogeometric space if order < 1 (quadratic for quadratic
curvilinear mesh, NURBS for NURBS mesh, etc.)

The example highlights the use of the LOBPCG eigenvalue solver together with the
BoomerAMG preconditioner in HYPRE, as well as optionally the SuperLU or
STRUMPACK parallel direct solvers. Reusing a single [GLVis](https://glvis.org)
visualization window for multiple eigenfunctions is also illustrated.

The problem solved in this example is the same as [Example 11](#ex11).

_The example has only a parallel
([nurbs_ex11p.cpp](https://github.com/mfem/mfem/blob/master/miniapps/nurbs/nurbs_ex11p.cpp)) version._
<div style="clear:both;"/></div>
<br></div>

<div id="nurbs_ex24" markdown="1">
##NURBS Example 24: Mixed finite element spaces
<img class="floatright" src="../img/examples/ex24.png">

The problem solved in this example is the same as [Example 24](#ex24), but NURBS-based elements are also supported.

This example code illustrates usage of mixed finite element
spaces, with three variants:

- $H^1 \times H(curl)$
- $H(curl) \times H(div)$
- $H(div) \times L_2$

Using different approaches for demonstration purposes, we project or interpolate a gradient, curl, or
divergence in the appropriate spaces, comparing the errors in each case.

_The example only has a serial ([nurbs_ex24.cpp](https://github.com/mfem/mfem/blob/master/miniapps/nurbs/nurbs_ex24.cpp)) version._
<div style="clear:both;"/></div>
<br></div>


<div id="hdg_ex5" markdown="1">
##HDG Example 5: Darcy Problem
<a href="https://glvis.org/live/?stream=../data/streams/ex5.saved" target="_blank">
<img class="floatright" src="../img/examples/ex5.png">
</a>

This example code solves a simple 2D/3D mixed Darcy problem
corresponding to the saddle point system
$$ \begin{array}{rcl}
   k\,{\bf u} + {\rm grad}\,p &=& f \\\\
   -{\rm div}\,{\bf u} &=& g
\end{array} $$
with natural boundary condition $-p = $ "given pressure".
Here we use a given exact solution $({\bf u},p)$ and compute the
corresponding right hand side $(f, g)$. We discretize with Raviart-Thomas
finite elements (velocity $\bf u$) and piecewise discontinuous
polynomials (pressure $p$). Alternatively, the piecewise discontinuous
polynomials are used for both quantities.

The example demonstrates the use of the MixedSystemForm class, as well as
algebraic reduction and hybridization of mixed systems and the collective saving
of several grid functions in [VisIt](https://visit.llnl.gov) and
[ParaView](https://www.paraview.org) formats.

_The example has a serial ([ex5.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex5.cpp))
and a parallel ([ex5p.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex5p.cpp)) version.
Partial assembly is supported in mixed formulation.
We recommend viewing the [standard version](#ex5) of this example to understand
the extension for the Local / Hybridizable Discontinuous Galerkin methods. The
benefits of lower iterations count, number of DOFs, and essential pressure trace
boundary condition can be assessed._
<div style="clear:both;"/></div>
<br></div>


<div id="hdg_ex6" markdown="1">
##HDG Example 6: Poisson Problem with AMR
<img class="floatright" src="../img/examples/ex6.png">

This is a version of Example 1 with a simple adaptive mesh
refinement loop. The problem being solved is again the Poisson
equation $$-\Delta u = 1$$ with homogeneous Dirichlet boundary
conditions. The problem is solved on a sequence of meshes which
are locally refined in a conforming (triangles, tetrahedrons)
or non-conforming (quadrilaterals, hexahedra) manner according
to HDG error estimator.

The example demonstrates MFEM's capability to work with both
conforming and nonconforming refinements, in 2D and 3D, on
linear and curved meshes. Interpolation of functions
from coarse to fine meshes, as well as persistent [GLVis](https://glvis.org)
visualization are also illustrated.

_The example has a serial ([ex6.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex6.cpp))
and a parallel ([ex6p.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex6p.cpp)) version.
We recommend viewing the [standard version](#ex6) of this example to understand
the construction with the Hybridizable Discontinuous Galerkin method. The
benefits of the native error estimate, lower number of DOFs, and faster
execution can be assessed._
<div style="clear:both;"/></div>
<br></div>


<div id="hdg_ex14" markdown="1">
##HDG Example 14: L/HDG Diffusion
<img class="floatright" src="../img/examples/ex14.png">

This example code demonstrates the use of MFEM to define a
mixed / local / hybridizable discontinuous Galerkin (DG) finite
element discretization of the Poisson equation $$-\Delta u = 1$$ with
homogeneous Dirichlet boundary conditions. Finite element
spaces of any order, including zero on regular grids, are
supported. The example highlights the use of discontinuous
spaces and L/HDG-specific face integrators.

_The example has a serial ([ex14.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex14.cpp))
and a parallel ([ex14p.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex14p.cpp)) version.
We recommend viewing the [standard version](#ex14) of this example to understand
the extension for the Local / Hybridizable Discontinuous Galerkin methods. The
benefits of using a fully iterative solution with lower iterations count and
number of DOFs can be assessed._
<div style="clear:both;"/></div>
<br></div>


<div id="hdg_ex17" markdown="1">
##HDG Example 17: L/HDG Linear Elasticity
<img class="floatright" src="../img/examples/ex17.png">

This example code solves a simple linear elasticity problem
describing a multi-material cantilever beam using mixed / local
/ hybridizable discontinuous Galerkin (DG) formulation.

Specifically, we approximate the weak form of
$$-{\rm div}({\sigma}({\bf u})) = 0$$
where
$${\sigma}({\bf u}) = \lambda\, {\rm div}({\bf u})\,I + \mu\,(\nabla{\bf u} + \nabla{\bf u}^T)$$
is the stress tensor corresponding to displacement field ${\bf u}$, and $\lambda$ and $\mu$
are the material Lame constants. The boundary conditions are
Dirichlet, $\bf{u}=\bf{u_D}$, on the fixed part of the boundary, namely
boundary attributes 1 and 2; on the rest of the boundary we use
${\sigma}({\bf u})\cdot n = {\bf 0}$. The geometry of the domain is assumed to be
as follows:

![](img/examples/ex17-domain.png)

The example demonstrates the use of high-order DG vector finite
element spaces with the linear DG elasticity bilinear form,
meshes with curved elements, and the definition of piece-wise
constant and function vector-coefficient objects. The use of
non-homogeneous Dirichlet b.c. imposed weakly or strongly on
the trace variable, is also illustrated.

_The example has a serial ([ex17.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex17.cpp))
and a parallel ([ex17p.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex17p.cpp)) version.
We recommend viewing the [standard version](#ex17) of this example to understand
the extension for the Local / Hybridizable Discontinuous Galerkin methods. The
benefits of lower iterations count, number of DOFs, and essential displacement
trace boundary condition can be assessed._
<div style="clear:both;"/></div>
<br></div>


<div id="hdg_ex21" markdown="1">
##HDG Example 21: Adaptive mesh refinement for linear elasticity
<img class="floatright" src="../img/examples/ex21.png">

This is a version of Example 2 with a simple adaptive mesh
refinement loop. The problem being solved is again linear
elasticity describing a multi-material cantilever beam.
The problem is solved on a sequence of meshes which
are locally refined in a conforming (triangles, tetrahedrons)
or non-conforming (quadrilaterals, hexahedra) manner according
to HDG error estimator.

The example demonstrates MFEM's capability to work with both
conforming and nonconforming refinements, in 2D and 3D, on
linear and curved meshes. Interpolation of functions from
coarse to fine meshes, as well as persistent GLVis
visualization are also illustrated.

_The example has a serial ([ex21.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex21.cpp))
and a parallel ([ex21p.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex21p.cpp)) version.
We recommend viewing the [standard version](#ex21) of this example to understand
the construction with the Hybridizable Discontinuous Galerkin method. The
benefits of the native error estimate, lower number of DOFs, and faster
execution can be assessed._
<div style="clear:both;"/></div>
<br></div>


<div id="hdg_ex41" markdown="1">
##HDG Example 41: L/HDG Advection-Diffusion
<img class="floatright" width="240pt" src="../img/examples/ex41.png">

This example solves a time-dependent advection–diffusion equation
$$\frac{\partial u}{\partial t} + v \cdot \nabla u -\nabla\cdot\kappa\nabla u = 0,$$
where $v$ is a given fluid velocity, and $u_0(x)=u(0,x)$ is a given initial
condition, using high-order finite elements in space and implicit–explicit
(IMEX) Runge–Kutta methods in time. The spatial discretization is based on local
or hybridizable discontinuous Galerkin (DG) finite elements on periodic meshes
in 2D or 3D, with several choices of velocity fields and initial data. The
advective part of the operator is treated explicitly, while the diffusive part
is handled implicitly using algebraic reduction or total flux hybridization. The
IMEX splitting is realized through MFEM’s additive TimeDependentOperator
interface, and the implicit solve is preconditioned using BlockILU or
HypreBoomerAMG in parallel. The example illustrates Local / Hybridizable
Discontinuous Galerkin (L/HDG) discretizations in MFEM, and the use of IMEX ODE
time integrators.

_The example has a serial ([ex41.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex41.cpp))
and a parallel ([ex41p.cpp](https://github.com/mfem/mfem/blob/master/examples/hdg/ex41p.cpp)) version.
We recommend viewing the [standard version](#ex41) of this example to understand
the construction with the Local / Hybridizable Discontinuous Galerkin methods.
The benefits of lower iterations count and number of DOFs can be assessed._
<div style="clear:both;"/></div>
<br></div>


<!-- ------------------------------------------------------------------------- -->

<div id="nomatch">
<br/><br/><br/>
<center>
No examples match your criteria.
</center>
<br/><br/><br/>
<hr>
</div>

<div id="otherpage" style="display:none; font-size:1.25em; text-align:center; text-wrap:balance; margin:1em 0 2em;"></div>

<div style="clear:both;"/></div>
<script type="text/javascript">var PAGE = "examples";</script>
<script type="text/javascript" src="../js/example-filters.js"></script>
