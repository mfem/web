<script type="text/x-mathjax-config">
  MathJax.Hub.Config({tex2jax: {inlineMath: [['$','$']]}});
</script>
<script type="text/javascript"
  src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.2/MathJax.js?config=TeX-AMS_CHTML">
</script>

# Miniapps

This page provides a brief overview of MFEM's miniapps. For
detailed documentation of the MFEM sources, including the miniapps, see the
[online Doxygen documentation](https://docs.mfem.org),
or the `doc` directory in the distribution.

Compared to the [example codes](examples.md), the miniapps are more complex, and
are intended to be more representative of the advanced usage of the library in
physics/application codes. We recommend that new users start with the example
codes before moving to the miniapps.

Select from the categories below to display miniapps that contain the
respective feature. Matching example codes are linked below the filters and at
the end of the page.
The numerical results can be visualized using the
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

<div id="volta" markdown="1">
##Volta Miniapp: Electrostatics
<img class="floatright" src="../img/examples/volta.png">

This miniapp demonstrates the use of MFEM to solve realistic problems
in the field of linear electrostatics.  Its features include:

- dielectric materials
- charge densities
- surface charge densities
- prescribed voltages
- applied polarizations
- high order meshes
- high order basis functions
- adaptive mesh refinement
- advanced visualization

For more details, please see the [documentation](electromagnetics.md) in the
`miniapps/electromagnetics` directory.

_The miniapp has only a parallel
([volta.cpp](https://github.com/mfem/mfem/blob/master/miniapps/electromagnetics/volta.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="tesla" markdown="1">
##Tesla Miniapp: Magnetostatics
<img class="floatright" src="../img/examples/tesla.png">

This miniapp showcases many of MFEM's features while solving a variety
of realistic magnetostatics problems.  Its features include:

- diamagnetic and/or paramagnetic materials
- ferromagnetic materials
- volumetric current densities
- surface current densities
- external fields
- high order meshes
- high order basis functions
- adaptive mesh refinement
- advanced visualization

For more details, please see the [documentation](electromagnetics.md) in the
`miniapps/electromagnetics` directory.

_The miniapp has only a parallel
([tesla.cpp](https://github.com/mfem/mfem/blob/master/miniapps/electromagnetics/tesla.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="maxwell" markdown="1">
##Maxwell Miniapp: Transient Full-Wave Electromagnetics
<img class="floatright" src="../img/examples/maxwell.png">

This miniapp solves the equations of transient full-wave electromagnetics.

Its features include:

- mixed formulation of the coupled first-order Maxwell equations
- $H(\\mathrm{curl})$ discretization of the electric field
- $H(\\mathrm{div})$ discretization of the magnetic flux
- energy conserving, variable order, implicit time integration
- dielectric materials
- diamagnetic and/or paramagnetic materials
- conductive materials
- volumetric current densities
- Sommerfeld absorbing boundary conditions
- high order meshes
- high order basis functions
- advanced visualization

For more details, please see the [documentation](electromagnetics.md) in the
`miniapps/electromagnetics` directory.

_The miniapp has only a parallel
([maxwell.cpp](https://github.com/mfem/mfem/blob/master/miniapps/electromagnetics/maxwell.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="joule" markdown="1">
##Joule Miniapp: Transient Magnetics and Joule Heating
<img class="floatright" src="../img/examples/joule.png" >

This miniapp solves the equations of transient low-frequency (a.k.a. eddy current)
electromagnetics, and simultaneously computes transient heat transfer with the heat source given
by the electromagnetic Joule heating.

Its features include:

- $H^1$ discretization of the electrostatic potential
- $H(\\mathrm{curl})$ discretization of the electric field
- $H(\\mathrm{div})$ discretization of the magnetic field
- $H(\\mathrm{div})$ discretization of the heat flux
- $L^2$ discretization of the temperature
- implicit transient time integration
- high order meshes
- high order basis functions
- adaptive mesh refinement
- advanced visualization

For more details, please see the [documentation](electromagnetics.md) in the
`miniapps/electromagnetics` directory.

_The miniapp has only a parallel
([joule.cpp](https://github.com/mfem/mfem/blob/master/miniapps/electromagnetics/joule.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="lorentz" markdown="1">
##Lorentz Miniapp: Particle Trajectory Calculation
<img class="floatright" width="280pt" src="../img/examples/lorentz-full.png">

This miniapp reads VisIt data collection objects produced by applications such
as Volta and Tesla (described above) and computes particle trajectories subject
to the electric and magnetic fields described therein.

This code uses the Boris algorithm to approximate the Lorentz force,

$$\frac{d\vec{p}}{dt} = q \left(\vec{E} + \vec{v}\times\vec{B}\right),$$

exerted on a test particle with a given mass, charge, initial position and
momentum.

The Lorentz miniapp must be run on the same number of processors as the
applications which produced the VisIt data collection objects. However, the
electric and magnetic fields do not need to be defined on the same mesh. The
Lorentz miniapp relies on the `FindPoints` functionality available through
MFEM's parallel mesh classes to query the field values even when those field
values are located on different processors.

For more details, please see the [documentation](electromagnetics.md) in the
`miniapps/electromagnetics` directory.

_The miniapp has only a parallel
([lorentz.cpp](https://github.com/mfem/mfem/blob/master/miniapps/electromagnetics/lorentz.cpp)) version.
**We recommend that new users become familiar with the
[Volta](#volta-miniapp-electrostatics) and/or
[Tesla](#tesla-miniapp-magnetostatics) miniapps before moving to this miniapp.**_
<div style="clear:both;"/></div>
<br></div>


<div id="pic" markdown="1">
##Particle-In-Cell (PIC) Miniapp
<img class="floatright" width="300" src="../img/examples/electrostatic-pic.png">

The [electrostatic PIC miniapp](https://github.com/mfem/mfem/blob/master/miniapps/plasma/pic/electrostatic-pic.cpp)
couples explicit particle pushing to a finite element Poisson solve for the
self-consistent electric field on a periodic two- or three-dimensional domain.
It is intended for plasma physics applications such as linear Landau damping
and demonstrates how to combine MFEM's particle support with parallel finite
element field solvers.

At each time step, particle charge is deposited on the grid using Dirac delta
shape functions. The miniapp then solves

$$-\epsilon_0 \Delta \phi(q) =
e \sum_{j=1}^{N_p} \psi_j \delta(q-Q_j) - e n_0,$$

where $\epsilon_0=1$, $Q_j$ and $\psi_j$ are the position and weight of
particle $j$, and the constant background ion density $n_0$ enforces global
charge neutrality. The periodic Poisson system is solved with `OrthoSolver` to
enforce a zero-mean potential. The electric field
$\mathbf{E}=-\nabla\phi$ is then interpolated to the particle positions before
their momenta and positions are advanced with a leap-frog scheme.

Compatible finite element spaces following the discrete de Rham complex,
together with leap-frog time integration, preserve the symplectic structure of
the discretization. The miniapp also supports charge-conserving deposition,
parallel particle redistribution across MPI ranks, optional GLVis
visualization of $\phi$ and $\mathbf{E}$, and CSV output of kinetic, field, and
total energy. The figure shows the field-energy history for a linear Landau
damping test (this 2D2V benchmark follows the setup of
[Ricketson and Hu (2025)](https://www.osti.gov/servlets/purl/2587773), with a
weak cosine density perturbation, $L_x = L_y = 22$, $\alpha=0.05$ and $k=2\pi/22$, on a
periodic square domain).

_This miniapp has only a parallel ([electrostatic-pic.cpp](https://github.com/mfem/mfem/blob/master/miniapps/plasma/pic/electrostatic-pic.cpp)) implementation._
<div style="clear:both;"/></div>
<br></div>


<div id="mobius-strip" markdown="1">
##Mobius Strip Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/mobius-strip.saved" target="_blank">
<img class="floatright" src="../img/examples/mobius-strip.png">
</a>

This miniapp generates various Mobius strip-like surface meshes. It is a good
way to generate complex surface meshes.

Manipulating the mesh topology and performing mesh transformation are demonstrated.

The `mobius-strip` mesh in the `data` directory was generated with this miniapp.

For more details, please see the [documentation](meshing-miniapps.md) in the
`miniapps/meshing` directory.

_The miniapp has only a serial
([mobius-strip.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/mobius-strip.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="klein-bottle" markdown="1">
##Klein Bottle Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/klein-bottle.saved" target="_blank">
<img class="floatright" src="../img/examples/klein-bottle.png">
</a>

This miniapp generates three types of Klein bottle surfaces. It is similar to
the mobius-strip miniapp.

Manipulating the mesh topology and performing mesh transformation are demonstrated.

The `klein-bottle` and `klein-donut` meshes in the `data` directory were generated with this miniapp.

For more details, please see the [documentation](meshing-miniapps.md) in the
`miniapps/meshing` directory.

_The miniapp has only a serial
([klein-bottle.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/klein-bottle.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="toroid" markdown="1">
##Toroid Miniapp
<img class="floatright" src="../img/examples/toroid-wedge.png">

This miniapp generates two types of toroidal volume meshes; one with
triangular cross sections and one with square cross sections.  It
works by defining a stack of individual elements and bending them so
that the bottom and top of the stack can be joined to form a torus. It
supports various options including:

- The element type: 0 - Wedge, 1 - Hexahedron
- The geometric order of the elements
- The major and minor radii
- The number of elements in the azimuthal direction
- The number of nodes to offset by before rejoining the stack
- The initial angle of the cross sectional shape
- The number of uniform refinement steps to apply

Along with producing some visually interesting meshes, this miniapp
demonstrates how simple 3D meshes can be constructed and transformed
in MFEM.  It also produces a family of meshes with simple but
non-trivial topology for testing various features in MFEM.

_This miniapp has only a serial
([toroid.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/toroid.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="twist" markdown="1">
##Twist Miniapp
<img class="floatright" src="../img/examples/twist-wedge.png">

This miniapp generates simple periodic meshes to demonstrate MFEM's handling
of periodic domains. MFEM's strategy is to use a discontinuous vector field
to define the mesh coordinates on a topologically periodic mesh. It works by
defining a stack of individual elements and stitching together the top and
bottom of the mesh. The stack can also be twisted so that the vertices of the
bottom and top can be joined with any integer offset (for tetrahedral and
wedge meshes only even offsets are supported).

The Twist miniapp supports various options including:

- The element type: 4 - Tetrahedron, 6 - Wedge, 8 - Hexahedron
- The geometric order of the elements
- The dimensions of the initial brick-shaped stack of elements
- The number of elements in the z direction
- The number of nodes to offset by before rejoining the stack
- The number of uniform refinement steps to apply

Along with producing some visually interesting meshes, this miniapp
demonstrates how simple 3D meshes can be constructed and transformed
in MFEM.  It also produces a family of meshes with simple but
non-trivial topology for testing various features in MFEM.

_This miniapp has only a serial
([twist.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/twist.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="extruder" markdown="1">
##Extruder Miniapp
<img class="floatright" src="../img/examples/extruded-star.png">

This miniapp creates higher dimensional meshes from lower dimensional meshes
by extrusion.  Simple coordinate transformations can also be applied if desired.

- The initial mesh can be 1D or 2D
- 1D meshes can be extruded in both the y and z directions
- 2D meshes can be triangular, quadrilateral, or contain both element types
- Meshes with high order geometry are supported
- User can specify the number of elements and the distance to extrude
- Geometric order of the transformed mesh can be user selected or automatic

This miniapp provides another demonstration of how simple meshes can be
constructed and transformed in MFEM.

_This miniapp has only a serial
([extruder.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/extruder.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="trimmer" markdown="1">
##Trimmer Miniapp
<img class="floatright" src="../img/examples/trimmer-small.png">

This miniapp creates a new mesh file from an existing mesh by trimming away
elements with selected attributes. Newly exposed boundary elements will be
assigned new or user specified boundary attributes.

 - The initial mesh can be 2D or 3D
 - Meshes with high order geometry are supported
 - Periodic meshes are supported
 - NURBS meshes are _not_ supported

This miniapp provides another demonstration of how simple meshes can be
constructed in MFEM.

_This miniapp has only a serial
([trimmer.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/trimmer.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="polar-nc" markdown="1">
##Polar-NC Miniapp
<img class="floatright" src="../img/examples/polar-nc.png">

This miniapp generates a circular sector mesh that consist of quadrilaterals
and triangles of similar sizes. The 3D version of the mesh is made of prisms
and tetrahedra.

The mesh is non-conforming by design, and can optionally be made curvilinear.
The elements are ordered along a space-filling curve by default, which makes
the mesh ready for parallel non-conforming AMR in MFEM.

The implementation also demonstrates how to initialize a non-conforming mesh
on the fly by marking hanging nodes with `Mesh::AddVertexParents`.

For more details, please see the [documentation](meshing-miniapps.md) in the
`miniapps/meshing` directory.

_The miniapp has only a serial
([polar-nc.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/polar-nc.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="shaper" markdown="1">
##Shaper Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/shaper.saved" target="_blank">
<img class="floatright" src="../img/examples/shaper.png">
</a>

This miniapp performs multiple levels of adaptive mesh refinement to resolve the
interfaces between different "materials" in the mesh, as specified by a given
material function.

It can be used as a simple initial mesh generator, for example in the case when
the interface is too complex to describe without local refinement. Both
conforming and non-conforming refinements are supported.

For more details, please see the [documentation](meshing-miniapps.md) in the
`miniapps/meshing` directory.

_The miniapp has only a serial
([shaper.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/shaper.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="mesh-explorer" markdown="1">
##Mesh Explorer Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/mesh-explorer.saved" target="_blank">
<img class="floatright" src="../img/examples/mesh-explorer.png">
</a>

This miniapp is a handy tool to examine, visualize and manipulate a given
mesh. Some of its features are:

- visualizing of mesh materials and individual mesh elements
- mesh scaling, randomization, and general transformation
- manipulation of the mesh curvature
- the ability to simulate parallel partitioning
- quantitative and visual reports of mesh quality

For more details, please see the [documentation](meshing-miniapps.md) in the
`miniapps/meshing` directory.

_The miniapp has only a serial
([mesh-explorer.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/mesh-explorer.cpp)) version.
**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="mesh-optimizer" markdown="1">
##Mesh Optimizer Miniapp
<img class="floatright" src="../img/examples/mesh-optimizer.png">

This miniapp performs mesh optimization using the Target-Matrix Optimization
Paradigm (TMOP) by  [P. Knupp](https://link.springer.com/article/10.1007/s00366-011-0230-1),
and a global variational minimization approach
([Dobrev et al.](https://epubs.siam.org/doi/abs/10.1137/18M1167206)).
It minimizes the quantity

$$\sum_T \int_T \mu(J(x)),$$

where $T$ are the target (ideal) elements, $J$ is the Jacobian of the
transformation from the target to the physical element, and $\mu$ is the mesh
quality metric.

This metric can measure shape, size or alignment of the region around each
quadrature point. The combination of targets and quality metrics is used to
optimize the physical node positions, i.e., they must be as close as possible to
the shape / size / alignment of their targets.

This code also demonstrates a possible use of nonlinear operators, as well as
their coupling to Newton methods for solving minimization problems. Note that
the utilized Newton methods are oriented towards avoiding invalid meshes with
negative Jacobian determinants. Each Newton step requires the inversion of a
Jacobian matrix, which is done through an inner linear solver.

_The miniapp has a serial
([mesh-optimizer.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/mesh-optimizer.cpp)) and a
parallel ([pmesh-optimizer.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/pmesh-optimizer.cpp))
version.
**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="mesh-fitting" markdown="1">
##Mesh Fitting Miniapp
<a href="https://mfem.org/img/gallery/workshop23/MBBBeam2D.mp4" target="_blank">
<img class="floatright" width="350" src="../img/gallery/workshop23/MBBBeam2D.png">
</a>

This miniapp builds upon the mesh optimizer miniapp to enable mesh
alignment with the zero isosurface of a discrete level-set. The approach
is based on [Dobrev et al.](https://www.internationalmeshingroundtable.com/assets/papers/2021/11-Knupp.pdf)
and [Mittal et al.](https://www.sciencedirect.com/science/article/abs/pii/S0010448523000313),
where we minimize the quantity

$$\sum_T \int_T \mu(J(x)) + \sum_{s \in S} w \,\, \sigma^2(x_s).$$

Here, the first term controls mesh quality and the second term enforces
weak alignment of a selected subset of mesh-nodes ($s \in S$) with the zero
isosurface of the discrete level-set function ($\sigma$).

Click on the image on the right to see a demonstration of this method for
generating body-fitted meshes for topology optimization in LiDO to maximize beam
stiffness under a downward force on the right wall.

_The miniapp has a parallel ([pmesh-fitting.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/pmesh-fitting.cpp))
version.
**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="minimal-surface" markdown="1">
##Minimal Surface Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/minimal-surface.saved" target="_blank">
<img class="floatright" width="350" src="../img/examples/min-surf-costa-amr-small.png">
</a>

This miniapp solves Plateau's problem: the Dirichlet problem for the minimal surface equation.

Options to solve the minimal surface equations of both parametric surfaces as well as
surfaces restricted to be graphs of the form $z=f(x,y)$ are supported, including a
number of examples such as the Catenoid, Helicoid, Costa and Scherk surfaces.

For more details, please see the [documentation](meshing-miniapps.md) in the `miniapps/meshing` directory.

_The miniapp has a serial
([minimal-surface.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/minimal-surface.cpp)) and a
parallel ([pminimal-surface.cpp](https://github.com/mfem/mfem/blob/master/miniapps/meshing/pminimal-surface.cpp))
version.
**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="lor-transfer" markdown="1">
##Low-Order Refined Transfer Miniapp
<img class="floatright"  width="450" src="../img/examples/lor-transfer.png">

The `lor-transfer` miniapp, found under `miniapps/tools` demonstrates the
capability to generate a *low-order refined* mesh from a high-order mesh, and to
transfer solutions between these meshes.

Grid functions can be transferred between the coarse, high-order mesh and the
low-order refined mesh using either $L^2$ projection or pointwise evaluation.
These transfer operators can be designed to discretely conserve mass and to
recover the original high-order solution when transferring a low-order grid
function that was obtained by restricting a high-order grid function to the
low-order refined space. The $L^2$ projection can also be weighted by a
coefficient, in which case the transfer conserves the weighted mass — for
example, transferring velocity while conserving density-weighted momentum.

_The miniapp has a serial
([lor-transfer.cpp](https://github.com/mfem/mfem/blob/master/miniapps/tools/lor-transfer.cpp))
and a parallel
([plor-transfer.cpp](https://github.com/mfem/mfem/blob/master/miniapps/tools/plor-transfer.cpp)) version._
_**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="gslib-interpolation" markdown="1">
##Interpolation Miniapps
<img class="floatright"  width="450" src="../img/examples/gslib.png">

The interpolation miniapp, found under `miniapps/gslib`, demonstrate the
capability to interpolate high-order finite element functions at given set of
points in physical space.
These miniapps utilize the [`gslib`](https://github.com/gslib/gslib) library's
high-order  interpolation utility for quad and hex meshes:

- _Find Points_ miniapp has a serial
([findpts.cpp](https://github.com/mfem/mfem/blob/master/miniapps/gslib/findpts.cpp))
and a parallel
([pfindpts.cpp](https://github.com/mfem/mfem/blob/master/miniapps/gslib/pfindpts.cpp))
version that demonstrate the basic procedures for point search and evaluation
of grid functions.
- _Field Interp_ miniapp
([field-interp.cpp](https://github.com/mfem/mfem/blob/master/miniapps/gslib/field-interp.cpp))
demonstrates how grid functions can be transferred between meshes.
- _Field Diff_ miniapp
([field-diff.cpp](https://github.com/mfem/mfem/blob/master/miniapps/gslib/field-diff.cpp))
demonstrates how grid functions on two different meshes can be compared with
each other.

_**These miniapps require installation of the [`gslib`](https://github.com/gslib/gslib) library. We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="extrapolate" markdown="1">
##Extrapolation Miniapp
<img class="floatright"  width="450" src="../img/examples/extrapolate.png">

The `extrapolate` miniapp, found in the `miniapps/shifted` directory,
extrapolates a finite element function from a set of elements (known values) to
the rest of the domain. The set of elements that contains the known values is
specified by the positive values of a level set Coefficient. The known values
are not modified. The miniapp supports two PDE-based approaches
([Aslam](https://www.sciencedirect.com/science/article/pii/S0021999103004170?via%3Dihub), [Bochkov & Gibou](https://epubs.siam.org/doi/10.1137/19M1307883)),
both of which rely on solving a sequence of advection problems in the
direction of the unknown parts of the domain. The extrapolation can be constant
(1st order), linear (2nd order), or quadratic (3rd order). These formal orders
hold for a limited band around the zero level set, see the above references for
further information.

_The miniapp has only a parallel
([extrapolate.cpp](https://github.com/mfem/mfem/blob/master/miniapps/shifted/extrapolate.cpp)) version._
_**We recommend that new users start with the example codes before moving to the miniapps.**_

<div style="clear:both;"><br></div>
</div>

<div id="distance" markdown="1">
##Distance Solver Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/distance.saved" target="_blank">
<img class="floatright" width="250" src="../img/examples/distance.png">
</a>

The `distance` miniapp, found in the `miniapps/shifted` directory demonstrates the
capability to compute the "distance" to a given point source or to the zero
level set of a given function.
Here "distance" refers to the length of the shortest path through the mesh.
The input can be a `DeltaCoefficient` (representing a point source),
or any `Coefficient` (for the case of a level set).
The output is a `ParGridFunction` that can be scalar (representing the scalar
distance), or a vector (its magnitude is the distance, and its direction is
the starting direction of the shortest path).

_The miniapp has only a parallel
([distance.cpp](https://github.com/mfem/mfem/blob/master/miniapps/shifted/distance.cpp)) version._
_**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="shifted" markdown="1">
##Shifted Diffusion Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/shifted.saved" target="_blank">
<img class="floatright"  width="500" src="../img/examples/shifted.png">
</a>

The `diffusion` miniapp, found in the `miniapps/shifted` directory, demonstrates
the capability to formulate a boundary value problem using a surrogate
computational domain. The method uses a distance function to the true boundary
to enforce Dirichlet boundary conditions on the (non-aligned) mesh faces,
therefore "shifting" the location where boundary conditions are imposed. The
implementation in the miniapp is a high-order extension of the
second-generation
[shifted boundary method](https://www.sciencedirect.com/science/article/pii/S0045782520305260).

_The miniapp has only a parallel
([diffusion.cpp](https://github.com/mfem/mfem/blob/master/miniapps/shifted/diffusion.cpp)) version._
_**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="laghos" markdown="1">
##Laghos Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/laghos.saved" target="_blank">
<img class="floatright" src="../img/examples/laghos.png">
</a>

**Laghos** (LAGrangian High-Order Solver) is a miniapp that solves the
time-dependent Euler equations of compressible gas dynamics in a moving
Lagrangian frame using unstructured high-order finite element spatial
discretization and explicit high-order time-stepping.

The computational motives captured in Laghos include:

- Support for unstructured meshes, in 2D and 3D, with quadrilateral and
  hexahedral elements (triangular and tetrahedral elements can also be used, but
  with the less efficient full assembly option). Serial and parallel mesh
  refinement options can be set via a command-line flag.
- Explicit time-stepping loop with a variety of time integrator options. Laghos
  supports Runge-Kutta ODE solvers of orders 1, 2, 3, 4 and 6.
- Continuous and discontinuous high-order finite element discretization spaces
  of runtime-specified order.
- Moving (high-order) meshes.
- Separation between the assembly and the quadrature point-based computations.
- Point-wise definition of mesh size, time-step estimate and artificial
  viscosity coefficient.
- Constant-in-time velocity mass operator that is inverted iteratively on
  each time step. This is an example of an operator that is prepared once (fully
  or partially assembled), but is applied many times. The application cost is
  dominant for this operator.
- Time-dependent force matrix that is prepared every time step (fully or
  partially assembled) and is applied just twice per "assembly". Both the
  preparation and the application costs are important for this operator.
- Domain-decomposed MPI parallelism.
- Optional in-situ visualization with [GLVis](https://glvis.org) and data output
  for visualization / data analysis with [VisIt](https://visit.llnl.gov).

The Laghos miniapp is part of the [CEED software suite](https://ceed.exascaleproject.org/software),
a collection of software benchmarks, miniapps, libraries and APIs for
efficient exascale discretizations based on high-order finite element
and spectral element methods. See https://github.com/ceed for more
information and source code availability.

_This is an external miniapp, available at [https://github.com/CEED/Laghos](https://github.com/CEED/Laghos)._
<div style="clear:both;"/></div>
<br></div>

<div id="remhos" markdown="1">
##Remhos Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/remhos.saved" target="_blank">
<img class="floatright" width="450" src="../img/examples/remhos.png">
</a>

**Remhos** (REMap High-Order Solver) is a miniapp that solves the pure advection
equations that are used to perform monotonic and conservative discontinuous
field interpolation (remap) as part of the Eulerian phase in Arbitrary
Lagrangian Eulerian (ALE) simulations.

The computational motives captured in Remhos include:

- Support for unstructured meshes, in 2D and 3D, with quadrilateral and
  hexahedral elements. Serial and parallel mesh refinement options can be
  set via a command-line flag.
- Explicit time-stepping loop with a variety of time integrator options. Remhos
  supports Runge-Kutta ODE solvers of orders 1, 2, 3, 4 and 6.
- Discontinuous high-order finite element discretization spaces
  of runtime-specified order.
- Moving (high-order) meshes.
- Mass operator that is local per each zone. It is inverted by iterative or exact
  methods at each time step. This operator is constant in time (transport mode)
  or changing in time (remap mode). Options for full or partial assembly.
- Advection operator that couples neighboring zones. It is applied once at each
  time step. This operator is constant in time (transport mode) or
  changing in time (remap mode). Options for full or partial assembly.
- Domain-decomposed MPI parallelism.
- Optional in-situ visualization with [GLVis](https://glvis.org) and data output
  for visualization and data analysis with [VisIt](https://visit.llnl.gov).

The Remhos miniapp is part of the [CEED software suite](https://ceed.exascaleproject.org/software),
a collection of software benchmarks, miniapps, libraries and APIs for
efficient exascale discretizations based on high-order finite element
and spectral element methods. See https://github.com/ceed for more
information and source code availability.

_This is an external miniapp, available at [https://github.com/CEED/Remhos](https://github.com/CEED/Remhos)._
<div style="clear:both;"/></div>
<br></div>


<div id="navier" markdown="1">
##Navier Miniapp
<a href="https://glvis.org/live/?stream=../data/streams/navier.saved" target="_blank">
<img class="floatright" width="300" style="border:1px solid black" src="../img/examples/navier_shear4.png">
</a>

Navier is a miniapp that solves the time-dependent Navier-Stokes equations of
incompressible fluid dynamics
\begin{align}
\frac{\partial u}{\partial t} + (u \cdot \nabla) u - \frac{1}{Re} \nabla^2 u - \nabla p &= f \\\\
\nabla \cdot u &= 0
\end{align}
using a spatially high-order finite element discretization.

The time-dependent problem is solved using a (up to) third order
implicit-explicit method which leverages an extrapolation scheme for the
convective parts and a backward-difference formulation for the viscous parts of
the equation.

The miniapp supports:

- Arbitrary order H1 elements
- High order mesh elements
- IMEX (EXTk-BDFk) time-stepping up to third order
- Convenient interface for new users
- A variety of test cases and benchmarks

_This miniapp has only a parallel
([navier_solver.cpp](https://github.com/mfem/mfem/blob/master/miniapps/fluids/navier/navier_solver.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="block-solvers" markdown="1">
##Block Solvers Miniapp
<img class="floatright" width="400" src="../img/examples/block-solvers.png">

The Block Solvers miniapp, found under `miniapps/solvers`, compares various linear solvers for the saddle
point system obtained from mixed finite element discretization of the Darcy's flow problem
\begin{array}{rcl}
      k{\bf u}        & + \nabla p & = f \\\\
-\nabla \cdot {\bf u} &            & = g
\end{array}

The solvers being compared include:

- The divergence-free solver (couple and decoupled modes), which is based on a multilevel decomposition of
the Raviart-Thomas finite element space and its divergence-free subspace.
- MINRES preconditioned by the block diagonal preconditioner in
[ex5p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex5p.cpp).

For more details, please see the
[documentation](https://github.com/mfem/mfem/blob/master/miniapps/solvers/README) in the `miniapps/solvers`
directory.

The miniapp supports:

- Arbitrary order mixed finite element pair (Raviart-Thomas elements + piecewise discontinuous polynomials)
- Various combination of essential and natural boundary conditions
- Homogeneous or heterogeneous scalar coefficient k

_This miniapp has only a parallel
([block-solvers.cpp](https://github.com/mfem/mfem/blob/master/miniapps/solvers/block-solvers.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="overlapping" markdown="1">
##Overlapping Grids Miniapps
<img class="floatright"  width="450" src="../img/examples/overlapping.png">

Overlapping grids-based frameworks can often make problems tractable that are
otherwise inaccessible with a single conforming grid. The following
`gslib`-based miniapps in MFEM demonstrate how to set up and use overlapping grids:

- The _Schwarz Example 1_ miniapp in `miniapps/gslib` has a serial
([schwarz_ex1.cpp](https://github.com/mfem/mfem/blob/master/miniapps/gslib/schwarz_ex1.cpp))
a parallel
([schwarz_ex1p.cpp](https://github.com/mfem/mfem/blob/master/miniapps/gslib/schwarz_ex1p.cpp))
version that solves the
Poisson problem on overlapping grids. The serial version is restricted to use
two overlapping grids, while the parallel version supports arbitrary number of
overlapping grids.

- The _Navier Conjugate Heat Transfer_ miniapp in `miniapps/fluids/navier`
([navier_cht.cpp](https://github.com/mfem/mfem/blob/master/miniapps/fluids/navier/navier_cht.cpp))
demonstrates how a conjugate heat transfer problem can be solved with the fluid
dynamics (incompressible Navier-Stokes equations) and heat transfer
(advection-diffusion equation) PDEs modeled on different meshes.

_These miniapps require installation of the [`gslib`](https://github.com/gslib/gslib) library.
**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="parelag" markdown="1">
##ParELAG AMGe for H(curl) and H(div) Miniapp
<img class="floatright" width="250" style="border:1px solid black" src="../img/examples/amge-2d-aes.png">

This is a miniapp that exhibits the **ParELAG** library and part of its
capabilities. The miniapp employs MFEM and ParELAG to solve $H(\\mathrm{curl})$-
and $H(\\mathrm{div})$-elliptic forms by an element based algebraic multigrid
(AMGe).

[ParELAG](https://github.com/LLNL/parelag) is a library mostly developed at the
Center for Applied Scientific Computing of Lawrence Livermore National
Laboratory, California, USA.

The miniapp uses:

- A multilevel hierarchy of de Rham complexes of finite element spaces, built by
ParELAG;

- Hiptmair-type (hybrid) smoothers, implemented in ParELAG;

- AMS (Auxiliary-space Maxwell Solver) or ADS (Auxiliary-space Divergence
Solver), from HYPRE, for preconditioning or solving on the coarsest levels.

Alternatively, it is possible to precondition or solve the $H(\\mathrm{div})$
form on the coarsest level via a [hybridization](https://docs.mfem.org/html/classmfem_1_1Hybridization.html)
approach. However, this is not yet implemented in ParELAG for the coarse levels.
Only the hybridization solver that is directly applicable to an
$H(\\mathrm{div})$-$L^2$ mixed (saddle-point) system is currently available in
ParELAG.

We recommend viewing [ex3p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex3p.cpp)
and [ex4p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex4p.cpp)
before viewing this miniapp.

For more details, please see the
[documentation](https://github.com/mfem/mfem/blob/master/miniapps/parelag/README) in the `miniapps/parelag`
directory.

_This miniapp has only a parallel
([MultilevelHcurlHdivSolver.cpp](https://github.com/mfem/mfem/blob/master/miniapps/parelag/MultilevelHcurlHdivSolver.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="spde" markdown="1">
##Generating Gaussian Random Fields via the SPDE Method
<img class="floatright" width="300" src="../img/examples/spde.png">

This miniapp generates Gaussian random fields on meshed domains $\Omega \subset \mathbb{R}^n$ via the SPDE
method. The method exploits a stochastic, fractional PDE whose full-space solutions yield Gaussian
random fields with a Matérn covariance. The method was introduced and popularized
by [Lindgren et. al](https://doi.org/10.1111/j.1467-9868.2011.00777.x) in 2010.
In this miniapp, we use a slightly modified representation following
[Khristenko et. al](https://doi.org/10.1137/19M1259286).
More specifically, we solve the equation
\begin{equation}
  \left(
  -\frac{1}{2\nu} \nabla \cdot
  \left( \Theta \nabla \right)
  + \mathbf{1}
  \right)^{\frac{2\nu+n}{4}}
  u(x,w) = \eta W(x,w)
  \ \ \ \text{in} \ \ \Omega,
\end{equation}
with various boundary conditions.
Solving this equation on $\Omega = \mathbb{R}^n$ delivers a homogeneous Gaussian random field with zero mean and Matérn covariance,
\begin{align}\label{eq:MaternCovariance}
  C(x,y) &= \sigma^2M_\nu \left(\sqrt{2\nu}\, \\| x-y \\|\_{\Theta} \right)
  ,
\end{align}
where
$M_\nu(z) =
  \frac{2^{1-\nu}}{\Gamma(\nu)}
  z ^{\nu}
  K_\nu \left( z \right)$
  and $\\| x-y \\|\_{\Theta}^2 = (x-y)^\top\Theta (x-y)$.
The Matérn model provides the regularity parameter $\nu > 0$ and the
anisotropic diffusion tensor
$\Theta \in \mathbb{R}^{n\times n}$, which determines the spatial structure (correlation
lengths).
However, applying boundary conditions to the SPDE above provides the ability to model a significantly larger class of inhomogeneous random fields on complex domains.
For further details, see the miniapp
[README](https://github.com/mfem/mfem/blob/master/miniapps/spde/README.md).

We recommend viewing [ex33p.cpp](https://github.com/mfem/mfem/blob/master/examples/ex33p.cpp)
before viewing this miniapp.

_This miniapp ([generate_random_field.cpp](https://github.com/mfem/mfem/blob/master/miniapps/spde/generate_random_field.cpp)) has only a parallel implementation. It further requires MFEM to be
built with LAPACK, otherwise you may only use predefined values for $\nu$.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<div id="multidomain" markdown="1">
##Multidomain and SubMesh demonstration Miniapp
<img class="floatright" width="300" style="border:0px solid black" src="../img/examples/multidomain.png">

This
[miniapp](https://github.com/mfem/mfem/blob/master/miniapps/multidomain/multidomain.cpp)
aims to demonstrate how to solve two PDEs, that represent different physics, on
the same domain. MFEM's SubMesh interface is used to compute on and transfer
between the spaces of predefined parts of the domain. For the sake of
simplicity, the spaces on each domain are using the same order H1 finite
elements. This does not mean that the approach is limited to this configuration.

A 3D domain comprised of an outer box with a cylinder shaped inside is used.

A heat equation is described on the outer box domain

\begin{align}
   \frac{\partial T}{\partial t} &= \kappa \Delta T &&\mbox{in outer box}\\\\
   T &= T_{wall} &&\mbox{on outside wall}\\\\
   \nabla T \cdot \hat{n} &= 0 &&\mbox{on inside (cylinder) wall}
\end{align}

with temperature $T$ and coefficient $\kappa$ (non-physical in this example).
A convection-diffusion equation is described inside the cylinder domain

\begin{align}
   \frac{\partial T}{\partial t} &= \kappa \Delta T - \alpha \nabla \cdot (\vec{b} T) & &\mbox{in inner cylinder}\\\\
   T &= T_{wall} & &\mbox{on cylinder wall}\\\\
   \nabla T \cdot \hat{n} &= 0 & &\mbox{else}
\end{align}

with temperature $T$, coefficients $\kappa$, $\alpha$ and prescribed velocity profile $\vec{b}$, and
$T_{wall}$ obtained from the heat equation.

To couple the solutions of both equations, a segregated solve with one way
coupling approach is used. The heat equation of the outer box is solved from the
timestep $T_{box}(t)$ to $T_{box}(t+dt)$. Then for the convection-diffusion
equation $T_{wall}$ is set to $T_{box}(t+dt)$ and the equation is solved for
$T(t+dt)$ which results in a first-order one way coupling.

_This miniapp has only a parallel ([multidomain.cpp](https://github.com/mfem/mfem/blob/master/miniapps/multidomain/multidomain.cpp)) implementation.
**We recommend that new users start with the example codes before moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="dpgminiapp" markdown="1">
##DPG miniapp

This [miniapp](https://github.com/mfem/mfem/blob/master/miniapps/dpg) demonstrates how to discretize and solve various PDEs using the Discontinuous Petrov-Galerkin (DPG) method.
It utilizes a new user-friendly interface to assemble the block DPG systems arising from the discretization of any DPG formulation (such as Ultraweak or Primal). In addition, the miniapp supports complex-valued systems, static condensation for block systems, and AMR using the built-in DPG residual-based error indicator. This capability is showcased in the following DPG examples in [miniapps/dpg](https://github.com/mfem/mfem/blob/master/miniapps/dpg).

- **Ultraweak DPG formulation for diffusion**.
<img class="floatright small-thumbnail" width="122" src="../img/examples/dpg-diffusion.png">
This example solves the simple Poisson equation $$-Δ u = f$$ and computes rates of convergence under successive uniform h-refinements for a smooth manufactured solution. The parallel version  also includes an AMR implementation for the L-shape benchmark problem. This example has a serial ([diffusion.cpp](https://github.com/mfem/mfem/blob/master/miniapps/dpg/diffusion.cpp)) and a parallel
([pdiffusion.cpp](https://github.com/mfem/mfem/blob/master/miniapps/dpg/pdiffusion.cpp)) version.

- **Ultraweak DPG formulation for convection-diffusion**.
<img class="floatright small-thumbnail" width="122" src="../img/examples/dpg-convection-diffusion.png">
This example solves the
 convection-diffusion problem:
\begin{align}
   -\epsilon \Delta u + \nabla \cdot (\beta u) &= f\\\\
\end{align}
using AMR. The example demonstrates the use of _mesh-dependent test norms_ which are suitable for problems with solutions that exhibit large gradients present in _internal_ or _boundary layers_. The example has a serial ([convection-diffusion.cpp](https://github.com/mfem/mfem/blob/master/miniapps/dpg/convection-diffusion.cpp)) and a parallel ([pconvection-diffusion.cpp](https://github.com/mfem/mfem/blob/master/miniapps/dpg/pconvection-diffusion.cpp)) version.

- **Ultraweak DPG formulation for time-harmonic linear acoustics**.
<img class="floatright small-thumbnail" width="122" src="../img/examples/dpg-acoustics.gif">
This example solves the indefinite Helmholtz equation
\begin{align}
   -\Delta u - \omega^2 u &= f\\\\
\end{align}
The example includes formulations with manufactured plane-wave solutions as well as high-frequency scattering problems and the use of Perfectly Match Layers (PML). It also demonstrates how to set up complex-valued systems and preconditioners for their solutions.
The example has a serial
([acoustics.cpp](https://github.com/mfem/mfem/blob/master/miniapps/dpg/acoustics.cpp)) and parallel
([pacoustics.cpp](https://github.com/mfem/mfem/blob/master/miniapps/dpg/pacoustics.cpp)) version.

- **Ultraweak DPG formulation for time-harmonic Maxwell**.
<img class="floatright small-thumbnail" width="122" src="../img/examples/dpg-maxwell.png">
  This example solves
the indefinite Maxwell problem
\begin{align}
   \nabla × (\mu^{-1} \nabla \times E) - \omega^2 \epsilon E&= J\\\\
\end{align}
The example includes formulations with smooth manufactured solutions, AMR formulations for high-frequency scattering problems as well as a problem with a singular solution. The example has a serial
([maxwell.cpp](https://github.com/mfem/mfem/blob/master/miniapps/dpg/maxwell.cpp)) and a parallel
([pmaxwell.cpp](https://github.com/mfem/mfem/blob/master/miniapps/dpg/pmaxwell.cpp)) version.

<div style="clear:both;"><br></div>
</div>

<div id="tribol" markdown="1">
##Tribol miniapp
<img class="floatright"  width="250" src="../img/examples/tribol.png">

This [miniapp](https://github.com/mfem/mfem/blob/master/miniapps/tribol/contact-patch-test.cpp) demonstrates how to use [Tribol's](https://github.com/LLNL/Tribol) mortar method to solve a contact patch test. A contact patch test places two aligned, linear elastic
cubes in contact, then verifies that the exact elasticity solution for this problem
is recovered. The exact solution requires transmission of a uniform pressure
field across a (not necessarily conforming) interface (i.e. the contact
surface). Mortar methods (including the one implemented in Tribol) are generally
able to pass the contact patch test. The test assumes small deformations and no
accelerations, so the relationship between forces/contact pressures and
deformations/contact gaps is linear and, therefore, the problem can be solved
exactly with a single linear solve. The mortar implementation is based on [Puso
and Laursen (2004)](https://doi.org/10.1016/j.cma.2003.10.010). A description of
the Tribol implementation is available in [Serac
documentation](https://serac.readthedocs.io/en/latest/sphinx/theory_reference/solid.html#contact-mechanics).
Lagrange multipliers are used to solve for the pressure required to prevent
violation of the contact constraints.

_This miniapp has only a parallel ([contact-patch-test.cpp](https://github.com/mfem/mfem/blob/master/miniapps/tribol/contact-patch-test.cpp)) implementation. For more details, please see the documentation in [miniapps/tribol/README.md](https://github.com/mfem/mfem/blob/master/miniapps/tribol/README.md).
**We recommend that new users start with the example codes before moving to the miniapps.**_

<div style="clear:both;"><br></div>
</div>

<div id="contact" markdown="1">
##Contact miniapp

<a href="../img/gallery/workshop25/contact.mp4" target="_blank">
<img class="floatright" width="250" src="../img/gallery/workshop25/contact.png">
</a>

This [miniapp](https://github.com/mfem/mfem/blob/master/miniapps/contact/contact.cpp) demonstrates how to use MFEM in combination with [Tribol](https://github.com/LLNL/Tribol)
 to simulate frictionless contact between deformable solids. The contact gap function and its Jacobian are evaluated using Tribol’s mortar segment-to-segment method (see [Puso and Laursen, 2004](https://doi.org/10.1016/j.cma.2003.10.010)).  An **Interior-Point (IP)** optimization solver is used to solve an inequality-constrained minimization problem enforcing a non-penetration condition. Linear systems arising in the IP iterations are solved using **Conjugate Gradient (CG)** preconditioned with the [AMG with Filtering (AMGF)](https://arxiv.org/abs/2505.18576) solver.

Several benchmark problems are provided, including the two-block compression, ironing and beam-sphere tests. These examples illustrate how MFEM and Tribol can be combined to build large-scale scalable simulations of contact mechanics problems.

_This miniapp has only a parallel ([contact.cpp](https://github.com/mfem/mfem/blob/master/miniapps/contact/contact.cpp)) implementation. For more details, please see the documentation in [miniapps/contact/README.md](https://github.com/mfem/mfem/blob/master/miniapps/contact/README.md).
**We recommend viewing Example 2 and the Tribol miniapp before viewing this miniapp.**_

<div style="clear:both;"><br></div>
</div>


<div id="hdg_anisodiff" markdown="1">
##HDG Anisotropic Diffusion Miniapp
<img class="floatright" width="240pt" src="../img/examples/hdg_anisodiff.png">

This miniapp solves an asymptotic heat diffusion problem with anisotropic
conductivity in the mixed formulation corresponding to the system
$$\begin{array}{rcl}
\kappa^{-1}\cdot {\bf q} + \nabla T &=& {\bf g} \\\\
\nabla\cdot {\bf q} + a T &=& -f
\end{array}$$
with essential (RT) / natural (DG) Neumann boundary condition
${\bf q}\cdot{\bf n} = 0$, where ${\bf n}$ is the outward pointing normal, or
Dirichlet b.c. for $T$. The tensor $\kappa$ represents the heat conductivity,
where its symmetric and antisymmetric parts can be adjusted. The scalar $a$ is
the heat capacity, which can be zero, changing the problem to steady-state,
indefinite, saddle-point. Multiple steady and asymptotic problems are offered.
               
We discretize with (broken) Raviart-Thomas finite elements (heat flux ${\bf q}$)
and piecewise discontinuous polynomials (temperature $T$). Alternatively, the
piecewise discontinuous polynomials are used for both quantities with
stabilization, yielding the Local Discontinuous Galerkin method. Optionally,
the mixed system is algebraically reduced or hybridized with DG interface
elements or H1 trace elements.

The miniapp demonstrates the use of the MixedSystemForm class and the wrapping
system operator MixedSystemOperator in an AMR loop with the HDG error estimator.

_The miniapp has a serial ([anisodiff.cpp](https://github.com/mfem/mfem/blob/master/miniapps/hdg/anisodiff.cpp))
and a parallel ([panisodiff.cpp](https://github.com/mfem/mfem/blob/master/miniapps/hdg/panisodiff.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="hdg_convdiff" markdown="1">
##HDG Convection-Diffusion Miniapp
<img class="floatright" width="360pt" src="../img/examples/hdg_convdiff.png">

This miniapp solves a convection-diffusion problem in the mixed formulation
corresponding to the system
$$\begin{array}{rcl}
\kappa^{-1} {\bf q} + \nabla T &=& {\bf g} \\\\
\nabla\cdot {\bf q} + \nabla\cdot(T {\bf c}) + \frac{dT}{dt} &=& -f
\end{array}$$
with natural Dirichlet boundary condition for $T$ and/or Neumann boundary
condition for the total flux $({\bf q} + T{\bf c})\cdot {\bf n}$, where
${\bf n}$ is the outward pointing normal. The scalar $\kappa$ is the heat
conductivity and ${\bf c}$ the given velocity field. Multiple problems are
offered based on the paper: _N.C. Nguyen et al., Journal of Computational
Physics 228 (2009) 3232–3254_.

We discretize with (broken) Raviart-Thomas finite elements (heat flux ${\bf q}$)
and piecewise discontinuous polynomials (temperature $T$). Alternatively, the
piecewise discontinuous polynomials are used for both quantities with
stabilization, yielding the Local Discontinuous Galerkin method. Optionally,
the mixed system is algebraically reduced or hybridized with DG interface
elements or H1 trace elements. The schemes can be also upwinded along the
velocity field in both, diffusion and convection parts, or centered (default).

The miniapp demonstrates the use of the MixedSystemForm class and time evolution
of the system operator provided by MixedSystemOperator with different boundary
conditions and discretizations.

_The miniapp has a serial ([convdiff.cpp](https://github.com/mfem/mfem/blob/master/miniapps/hdg/convdiff.cpp))
and a parallel ([pconvdiff.cpp](https://github.com/mfem/mfem/blob/master/miniapps/hdg/pconvdiff.cpp)) version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>


<div id="hdg_mfem-logo" markdown="1">
##HDG MFEM Logo Miniapp
<img class="floatright" width="240pt" src="../img/examples/hdg_mfem-logo.png">

This miniapp solves a convection-diffusion problem in the mixed
formulation corresponding to the system
$$\begin{array}{rcl}
\kappa^{-1}\cdot {\bf q} + \nabla T &=& 0 \\\\
\nabla\cdot {\bf q} + \nabla\cdot(T {\bf c}) + aT &=& -f
\end{array}$$
with natural Dirichlet boundary condition $T = 0$. The tensor $\kappa$
represents the heat conductivity, where its symmetric and antisymmetric parts
can be adjusted. The scalar $a$ is then the heat capacity, which can be zero,
changing the problem to steady-state, indefinite, saddle-point. The initial
condition is MFEM text forming a raster mask. The conductivity has profile of
random Gaussian blobs while velocity has a similar profile of magnitude with
circular orientation.

We discretize with (broken) Raviart-Thomas finite elements (heat flux ${\bf q}$)
and piecewise discontinuous polynomials (temperature $T$). Alternatively, the
piecewise discontinuous polynomials are used for both quantities with
stabilization, yielding the Local Discontinuous Galerkin method. Optionally,
the mixed system is algebraically reduced or hybridized with DG interface
elements or H1 trace elements. The schemes can be also upwinded along the
velocity field in both, diffusion and convection parts, or centered (default).

The miniapp demonstrates the use of the MixedSystemForm class and steady
solution with system operator provided by MixedSystemOperator and different
discretizations.

_The miniapp has only a serial ([mfem-logo.cpp](https://github.com/mfem/mfem/blob/master/miniapps/hdg/mfem-logo.cpp))
version.
**We recommend that new users start with the example codes before
moving to the miniapps.**_
<div style="clear:both;"/></div>
<br></div>

<!-- ------------------------------------------------------------------------- -->

<div id="nomatch">
<br/><br/><br/>
<center>
No miniapps match your criteria.
</center>
<br/><br/><br/>
<hr>
</div>

<div id="otherpage" style="display:none; font-size:1.25em; text-align:center; text-wrap:balance; margin:1em 0 2em;"></div>

<div style="clear:both;"/></div>
<script type="text/javascript">var PAGE = "miniapps";</script>
<script type="text/javascript" src="../js/example-filters.js"></script>
