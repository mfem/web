<div class="col-md-12"  markdown="1">

# MFEM Videos

A collection of MFEM-related videos, including recorded talks from the MFEM workshops, conferences, and other presentations.

## MFEM Workshop 2026

---

</div><div class="col-md-6"  markdown="1">

#### Qi Tang (Georgia Tech)
#### *Welcome and Overview*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)

<a class="youtube" href="https://youtu.be/-y19oid1N1U"><img src="https://img.youtube.com/vi/-y19oid1N1U/maxresdefault.jpg"></img></a>

Welcome to attendees with an overview of the workshop agenda, participant demographics, and community resources.

---

#### Tzanio Kolev (LLNL)
#### *The State of MFEM*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/x5tgSjyvL28"><img src="https://img.youtube.com/vi/x5tgSjyvL28/maxresdefault.jpg"></img></a>

Summary of the project’s past, present, and future with an emphasis on key capabilities and examples.

---

#### Veselin Dobrev (LLNL)
#### *Recent Developments*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/XF9ThTKei-w"><img src="https://img.youtube.com/vi/XF9ThTKei-w/maxresdefault.jpg"></img></a>

Review of MFEM features developed during 2026.

---

#### Shani Martinez-Weissberg (Tel-Aviv University)
#### *FEA of Very Large Bone Models Based on Micro-CT Scans*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/SeNiglEmCSY"><img src="https://img.youtube.com/vi/SeNiglEmCSY/maxresdefault.jpg"></img></a>

High-resolution micro-computed tomography (µCT)-based micro-finite element (µFE) models provide a powerful framework for investigating bone mechanics but remain computationally challenging at anatomically relevant scales. This work presents a scalable µFE framework for large-scale biomechanical analysis of an intact New Zealand White rabbit femur using predominantly open-source tools. Bone geometries were segmented from µCT images and converted into voxel-based finite element meshes containing more than 8×10^8 degrees of freedom. Simulations were performed using the MFEM library, employing both full assembly and matrix-free element-by-element formulations for large-scale linear elasticity problems. Numerical results were verified against a commercial finite element solver and experimentally validated using compression testing and digital image correlation measurements. In addition, the influence of image resolution on displacement and principal strain predictions was investigated. The study demonstrates the feasibility of performing anatomically realistic µFE analyses at unprecedented scales using moderate high-performance computing resources and highlights the potential of MFEM for image-based biomechanical applications.

---

#### Ryan Black (Children’s Hospital of Philadelphia)
#### *Immersed FSI Modeling Using FEBio and MFEM*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/iBR5jpUu6DY"><img src="https://img.youtube.com/vi/iBR5jpUu6DY/maxresdefault.jpg"></img></a>

Heart valve disease and dysfunction present significant challenges in pediatric populations, where heterogeneous anatomy often requires highly individualized treatment strategies. Computational fluid–structure interaction (FSI) modeling offers a promising tool for the evaluation and optimization of patient-specific repairs by predicting both valve mechanics and the resulting hemodynamics. In this talk, we present an open-source computational framework for immersed FSI modeling using FEBio and MFEM (FEBioMFEMiFSI). FSI coupling is achieved using a fictitious domain/distributed Lagrange multiplier methodology with variational multiscale stabilization to enhance accuracy on under-resolved grids characteristic of unfitted FSI methods. A fully implicit, monolithic scheme provides robust coupling for the strongly coupled fluid–solid interactions characteristic of cardiovascular applications. The method is implemented by coupling MFEM, a GPU-ready and scalable finite element library with state-of-the-art parallel performance, with FEBio, which provides advanced solid modeling capabilities and an extensive material library for biomechanics. We demonstrate the capabilities of the framework using several test problems, including a three-dimensional semilunar heart valve simulation. We will also discuss ongoing GPU acceleration efforts for the framework leveraging matrix-free finite element methods.

---

#### Andrew Ho (LLNL)
#### *Upcoming changes to the MFEM memory manager*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/QH0c2e8RFnM"><img src="https://img.youtube.com/vi/QH0c2e8RFnM/maxresdefault.jpg"></img></a>

This talk presents recent and upcoming developments for GPU programming in MFEM. These include improved wrapper abstractions for writing code that maps efficiently to CPU and GPU execution, as well as enhancements to the memory manager alias tracking. Practical guidance and tips will be given on using these capabilities effectively, including important edge cases to be aware of.

---

#### Arturo Vargas (LLNL)
#### *Accelerating MFEM MAGMA solvers for packed symmetric matrices*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/WpGwCAsAsdo"><img src="https://img.youtube.com/vi/WpGwCAsAsdo/maxresdefault.jpg"></img></a>

High-order L2 discontinuous FEM discretizations in scientific computing often require repeated solution of many small dense linear systems, for example in mass matrix operations. This work presents new MAGMA kernels for batched symmetric positive definite systems in packed storage, reducing memory traffic and improving throughput on GPU and APU platforms. By storing only one triangular half of each matrix, the packed format substantially lowers memory footprint while maintaining performance. We present integration results from MFEM and an LLNL high-order ALE hydrodynamics code, showing reduced memory use and strong performance for representative high-order assembly and mass matrix workflows. These results demonstrate the value of packed storage and fused solves for end-to-end application performance.

---

#### 2026 Student Lightning Talks
#### *Session 1*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/4DY6cLtHp-U"><img src="https://img.youtube.com/vi/4DY6cLtHp-U/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2026 workshop page](workshop.md) for abstracts.

- Maxwell Paik (NYU): “AMGF-Schwarz: improving the scalability of algebraic multigrid with filtering”
- Kevin Sweet (Portland State University): “High-order ALE hydrodynamics with tangential movement on curved boundaries”
- Ashvin Oli (Vanderbilt University): “Scalable phase-field fracture simulations on Frontier using MFEM”
- David Winters (Georgia Tech): “Lagrangian information geometric regularization”

---

#### Leonardo Molinari (LLNL)
#### *Differentiable finite elements in MFEM*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/iT4EG2rKnYs"><img src="https://img.youtube.com/vi/iT4EG2rKnYs/maxresdefault.jpg"></img></a>

We will take a detailed look into the recent developments of Automatic Differentiation in MFEM which leverages modern compiler framework techniques of the LLVM project. The presentation is concluded with exciting new experiments as well as news about recent developments.

---

#### Siyuan Brant Qian (UIUC)
#### *Hardware-adaptive numerics for MFEM through compiler-based rewriting*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/qVcUrb1jTko"><img src="https://img.youtube.com/vi/qVcUrb1jTko/maxresdefault.jpg"></img></a>

The finite element method is foundational to science and engineering, and is now used at scales that demand GPU accelerators. Portability solutions enable one code base to execute across devices, but performance portability does not necessarily follow: FP64 throughput ranges from 1/2 to 1/64 of FP32, while much of modern GPU throughput is concentrated in reduced-precision tensor cores. Moreover, directly implementing a mathematical formulation in floating point can sacrifice either accuracy or performance. MFEM-Poseidon applies the Poseidon profile-guided compiler to MFEM. Users write operators and custom physics and specify an accuracy target; the compiler then rewrites kernels, choosing precisions, algebraic transformations, and specialized hardware units for the target device. Rewritten programs run 9.14× faster for elasticity operator evaluation, 5.05× faster for its conjugate-gradient solve, and 1.57× faster for a diffusion kernel while preserving near-FP64 accuracy on an RTX 5090. On a GH200, the same operator is instead mapped onto FP64 tensor cores, achieving a 2.48× end-to-end speedup. Rewrite strategies also transfer from surrogate profiles to production problem sizes. In this talk, I will present the MFEM-Poseidon workflow, show how it integrates with MFEM operators and user-defined physics, and discuss how the compiler adapts the same application to GPUs with very different arithmetic capabilities. I will also describe our experience using profile-guided numerical rewriting in MFEM and optimization opportunities for compiler-assisted performance portability in future MFEM applications.

---

#### Rui Peng Li (LLNL)
#### *Learning AMG operators with graph neural networks: AMGLearn with PyMFEM*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/zTgWVN_Eqmo"><img src="https://img.youtube.com/vi/zTgWVN_Eqmo/maxresdefault.jpg"></img></a>

We develop ML and data-driven strategies to accelerate algebraic multigrid (AMG) by learning the key operators. Using graph neural networks (GNNs) and reinforcement learning (RL), we model sparse matrices as graphs and optimize AMG coarsening directly from data. Our results demonstrate that neural operators can reproduce and potentially improve AMG components using LLNL’s expertise in scalable PDE solvers and scientific machine learning.

---

#### Vladimir Fedorov (Raiden Numerics LLC)
#### *Design of a GPU-accelerated DGTD Maxwell solver*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/TZq3PSEW31E"><img src="https://img.youtube.com/vi/TZq3PSEW31E/maxresdefault.jpg"></img></a>

We present mufem, a Python-native finite element framework developed at Raiden Numerics for scalable multiphysics simulations, with a primary focus on electromagnetics, plasma, and coupled thermal problems. mufem is built directly on top of MFEM and exposes its high-order finite elements, adaptive mesh refinement, and CPU/GPU performance portability through a high-level Python API targeted at industrial users and automated design workflows. The main part of the talk centers on mufem's discontinuous Galerkin time-domain (DGTD) solver for the full Maxwell system. We discuss how MFEM's existing infrastructure — DG spaces, face integrators, parallel mesh handling, and the partial-assembly machinery — provided the majority of the building blocks needed for a parallel DGTD implementation. We then describe the components we had to introduce ourselves: custom bilinear-form integrators for the upwind numerical flux and material couplings, together with a manual partial-assembly implementation of these integrators to enable efficient execution on GPUs. To bring everything together, we plan to walk through a few real-world applications from electromagnetic and photonic device design. These examples will let us show mufem in action — how it scales on multi-GPU systems, where we still hit walls today, and where we plan to take the framework next.

---

#### Gregory Legrain (Ecole Centrale de Nantes)
#### *A comparative study of finite‑element techniques for analyzing complex geometries*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/1bsKUwoF77E"><img src="https://img.youtube.com/vi/1bsKUwoF77E/maxresdefault.jpg"></img></a>

The integration of complex geometries into numerical simulations remains a significant challenge in computational mechanics, particularly in applications such as additive manufacturing, biomedical imaging, and materials science. To provide practical guidelines for selecting the most suitable method based on problem complexity and desired accuracy, advancing the seamless integration of image-based computations and complex geometric modeling in engineering simulations, we compare different numerical methods. Only methods involving minimal geometrical pre-treatment are considered here: voxel-based FEM, conformal decomposition FEM (CDFEM) and fictitious domain methods. The geometry is represented thanks to level-set functions which can be obtained from a segmentation or recalculated from a meshed surface. To validate and compare these methods, convergence analyses are conducted for 2D and 3D scalar and vector problems of increased complexity.

---

#### Boyan Lazarov (LLNL)
#### *Scalable design and optimization for frequency-domain wave and vibration problems*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/zK-NDk3_0S4"><img src="https://img.youtube.com/vi/zK-NDk3_0S4/maxresdefault.jpg"></img></a>

Topology optimization offers an effective approach for controlling wave propagation and structural vibration. However, high-resolution frequency-domain design is computationally intensive, as each optimization step requires repeated state and adjoint solutions for large systems. The conditioning of these systems deteriorates with mesh refinement, significant material contrast, and proximity to resonance. This work presents a scalable density-based framework for time-harmonic acoustic and elastic design. Its core contribution is reformulating the complex finite-element equations as coupled real block systems, enabling parallel iterative solvers and multilevel preconditioning within the optimization process. Frequency-response formulations address forced-response and resonance-oriented design. Adjoint sensitivities are integrated with gradient-based updates, while filtering and projection techniques provide regularization, length-scale control, and robustness to both uniform and non-uniform geometric variations. The implementation leverages the MFEM finite-element library and distributes state, adjoint, sensitivity, and optimization computations across distributed-memory resources. Representative acoustic and three-dimensional structural examples examine mesh scalability, material contrast, and excitation-frequency selection.

---

#### Dohyun Kim (Brown University)
#### *Multi-material topology optimization with general convex polytopal constraints*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/5gfqzK5kb-o"><img src="https://img.youtube.com/vi/5gfqzK5kb-o/maxresdefault.jpg"></img></a>

We introduce an efficient and scalable method for density-based multi-material topology optimization, integrating classical mirror descent techniques with point-wise polytopal design constraints. Such constraints arise naturally in this class of problems, wherein the vertices of convex polytopes correspond to distinct design states, only one of which should be occupied at each point in space. The framework generates a descending sequence of iterates by penalizing the design space around the previous iterate with a generalized distance function tailored to the convex geometry of the n-dimensional polytope. This distance function, called a Bregman divergence, smooths the optimization landscape, ensuring that each iterate strictly satisfies the point-wise constraints. Subsequently, global constraints (e.g., bounds on the structural mass) can be enforced easily by solving a small, finite-dimensional dual problem. The resulting method is simple to implement and demonstrates robustness and efficiency when combined with an Armijo-type line search algorithm. We validate the method in structural design problems involving the optimal arrangement of both isotropic and anisotropic materials, as well as magnetic flux optimization in electric motors.

</div><div class="col-md-6"  markdown="1">

#### Alexander Blair (UKAEA)
#### *MFEM in MOOSE: a framework for coupled multiphysics*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/r7dTUhQ6SeU"><img src="https://img.youtube.com/vi/r7dTUhQ6SeU/maxresdefault.jpg"></img></a>

Last year, initial support for setting up and solving MFEM-based FE problems was added to MOOSE; a large-scale open-source parallel FE multiphysics framework originating from Idaho National Laboratory (INL). Since then, MOOSE's MFEM capabilities have developed at pace. This year, support for solving nonlinear problems, eigenproblems, and DG problems using MFEM have been added, alongside capabilities to enable interpolative transfers between MFEM-based and libMesh-based variables to facilitate coupling with existing problems in the MOOSE framework. In this presentation, we shall present the range of new MFEM capabilities added to MOOSE this year, and outline how users can get started with using MOOSE with MFEM.

---

#### Henrique Bergallo Rocha (UKAEA)
#### *Composing problems in MFEM-MOOSE*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/q8VEBgx-PhU"><img src="https://img.youtube.com/vi/q8VEBgx-PhU/maxresdefault.jpg"></img></a>

MFEM-MOOSE's recently-merged ProblemComposer feature allows users to wire external MFEM problem operators and equation systems to be used within the MOOSE framework and interface with MOOSE submodules. In this presentation, we demonstrate how the ProblemComposer works and how a custom ProblemOperator can be written for MFEM-MOOSE. We use as an example a transient nonlinear 2D plasma model initially written in native MFEM and subsequently ported to MFEM-MOOSE through the new ProblemComposer.

---

#### 2026 Student Lightning Talks
#### *Session 2*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/CwMGCw9vo_Q"><img src="https://img.youtube.com/vi/CwMGCw9vo_Q/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2026 workshop page](workshop.md) for abstracts.

- Jielin Yang (University of Notre Dame): "An h-adaptive entropy-stable oscillation-eliminating discontinuous Galerkin method for the Euler equations on curvilinear meshes"
- Anthony Kolshorn (Portland State University): "Implicit-explicit Runge Kutta methods in design optimization with applications to heat transfer"
- Pablo Cortes Castillo (Portland State University): "Transient PDE-constrained optimization for hyperbolic phenomena"
- Amit Rotem (Virginia Tech): "WaveHoltz: a general-purpose GPU Helmholtz solver in MFEM"

---

#### 2026 Student Lightning Talks
#### *Session 3*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/iHJtJdN4pOw"><img src="https://img.youtube.com/vi/iHJtJdN4pOw/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2026 workshop page](workshop.md) for abstracts.

- Radovan Dabetić (ETH Zurich): "Multigrid for FEEC using mass-lumping and transforming smoothers: algorithms and results"
- Christine Tseng (Brown University): "Explicit-implicit-null time stepping from stiff, nonlinear anisotropic diffusion to linear solves"

---

#### Shipeng Mao (Chinese Academy of Sciences)
#### Structure-preserving, high-order, efficient MHD simulation with MFEM*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/Nqd5iToBdo4"><img src="https://img.youtube.com/vi/Nqd5iToBdo4/maxresdefault.jpg"></img></a>

Magnetohydrodynamics (MHD) governs the behavior of electrically conducting fluids such as plasmas, liquid metals, and the solar corona, with important applications in astrophysics, geophysics, and magnetic confinement fusion. The MHD model has important physical properties, such as the divergence-free constraints on the velocity and magnetic fields, helicity conservation, the topology of magnetic field lines, the energy law, and positivity of density, which must be preserved in numerical simulations to ensure reliable long-time results. In this talk, we present a family of structure-preserving, high-order finite element methods implemented in MFEM that exactly maintain these properties. Built on finite element exterior calculus (FEEC), these methods include Eulerian, arbitrary Lagrangian–Eulerian (ALE), and fully Lagrangian formulations for compressible and incompressible MHD, and are high-order accurate and efficient enough for large-scale GPU simulations. Numerical benchmarks demonstrate their accuracy, efficiency, and robustness in extreme regimes, including high Reynolds numbers and magnetic Reynolds numbers.

---

#### Jan Nikl (LLNL)
#### *Updates in the framework for mixed systems of MFEM*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/F9WvtxppwVA"><img src="https://img.youtube.com/vi/F9WvtxppwVA/maxresdefault.jpg"></img></a>

The talk summarizes the overall design of the framework for mixed systems in MFEM and its recent updates. This framework offers a user-friendly way of setting up mixed systems for problems of hydrodynamics, thermodynamics, electromagnetics, elasticity and others. On top of that, it enables a single-line algebraic reduction of the system by eliminating discontinuous potentials or fluxes, like in the Local Discontinuous Galerkin (LDG) method. However, even more appealing feature is the single-line hybridization of the total flux (e.g. Hybridizable Discontinuous Galerkin (HDG) or Broken Raviart-Thomas (HBRT)). The discrete system is formed only for the trace unknowns on the skeleton of the mesh, while overall stability is improved. Moreover, such discrete systems can be efficiently preconditioned by algebraic multigrid methods, for example. The new additions to the framework include more choices of the trace space, which enables setups with the Embedded Discontinuous Galerkin method, which even further reduces size of the hybridized system. Secondly, LDG and HDG methods have been extended for problems of linear elasticity with demonstration in modified MFEM examples, including AMR based on the native HDG error estimator. Finally, hybridized methods have been introduced to the world of mesh optimization, where the native HDG error estimator can be used as a metric in the Target Matrix Optimization Paradigm for PDE-driven mesh optimization. This kind of adaptivity becomes very useful in problems of strongly anisotropic diffusion, where it naturally aligns the high-order mesh with the direction of anisotropy and reduces the number of refinement levels needed.

---

#### Zhang Chunyu (Sun Yat-Sen University)
#### *A two-scale higher-order damage elasticity theory and solution procedure for quasi-brittle fracture*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/IB4zY_ENY6c"><img src="https://img.youtube.com/vi/IB4zY_ENY6c/maxresdefault.jpg"></img></a>

To rigorously capture the tight coupling between elastic deformation and damage initiation/propagation in quasi-brittle fracture processes, a two-scale damaged elasticity theory is proposed that accounts for the meso-scale inhomogeneity of both the strain and the damage fields. It formulates a degraded strain energy density to capture size effects and localized damage initiation and propagation through a homogenization operation. This approach takes a simplified and unified physics and offers a consistent treatment of higher-order deformation and damage, enabling natural incorporation of size effects on fracture strength. No additional regularization is needed to maintain damage localization. Structural deformation is solved using the principle of minimum potential energy, where the Augmented Lagrangian Method (ALM) reduces the order of gradient operators. All boundary conditions are free of high-order terms and can be applied in the conventional manner. Numerical investigations demonstrate the theory's capability to predict non-singular deformation at crack tips, accurately model size-dependent fracture in perforated brittle plates, and achieve mesh-independent failure predictions in benchmark problems.

---

#### Jacopo Rodeschini (University of Bergamo)
#### *A scalable state-space Python package for spatio-temporal geostatistics*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/0L9H5g4X-qk"><img src="https://img.youtube.com/vi/0L9H5g4X-qk/maxresdefault.jpg"></img></a>

This work presents a novel low-rank approximation of the multivariate State-Space Model (SSM) for high-dimensional spatio-temporal data, where the temporal dynamics follow a first-order autoregressive process. The approach is based on the Stochastic Partial Differential Equation (SPDE) representation of the Matérn Gaussian spatial covariance function, applied component-wise to the spatial processes that are independent over time. This formulation yields a sparse representation of the latent process on a finite element mesh, enabling scalable inference. Model parameters are estimated using an Expectation-Maximization (EM) algorithm. Simulation studies and a real-world environmental application demonstrate the model's effectiveness in capturing complex spatio-temporal dependencies while maintaining computational efficiency in high-dimensional settings.

---

#### Guosheng Fu (Notre Dame)
#### *Entropy-stable and physical-constraint-preserving DGSEM for general-relativistic hydrodynamics*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/IDYVQWugUUQ"><img src="https://img.youtube.com/vi/IDYVQWugUUQ/maxresdefault.jpg"></img></a>

High-order methods for relativistic hydrodynamics must preserve both nonlinear stability and physical constraints, including positive density and pressure and subluminal velocity. This talk presents an entropy-stable discontinuous Galerkin spectral element framework combined with physical-constraint-preserving limiting. Building on the W-form formulation introduced by Kailiang Wu, we develop entropy-stable discretizations for general relativistic hydrodynamics on stationary spacetimes and for symmetry-reduced two-dimensional models with compatible entropy laws. A unified DGSEM combines entropy-conservative fluxes, compatible geometric source discretizations, and discrete geometric conservation laws on curvilinear meshes. Numerical results demonstrate high-order accuracy and robustness for special relativistic flows and black-hole accretion problems.

---

#### Hennes Hajduk (TU Dortmund University)
#### *Property-preserving numerical methods for the shallow-water equations with source terms*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/_3DCuMsQcMo"><img src="https://img.youtube.com/vi/_3DCuMsQcMo/maxresdefault.jpg"></img></a>

The shallow water equations are a fundamental mathematical model used to describe the motion of water in rivers, coastal regions, oceans, and other large-scale geophysical settings. Despite their relatively simple form, these equations capture a wide range of important phenomena, including tsunami propagation, storm surges, and flooding caused by dam failures. Reliable simulations of such events play an important role in risk assessment, disaster management, and environmental planning. Designing numerical methods that simultaneously satisfy all of these requirements is a longstanding challenge. Existing approaches often preserve only some of these properties or achieve them at the expense of excessive numerical diffusion, which can reduce accuracy in practical simulations. In this presentation, I will present a recently developed framework for constructing numerical methods that preserve positivity, entropy stability, and well-balancedness simultaneously. My talk will conclude with numerical examples demonstrating the performance of the method on standard benchmark problems, followed by a discussion of future research directions.

---

#### 2026 Student Lightning Talks
#### *Session 4*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/C4lnVcDxS6U"><img src="https://img.youtube.com/vi/C4lnVcDxS6U/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2026 workshop page](workshop.md) for abstracts.

- Yiming Yu (Brown University): “Topology optimization for inspectability”
- Brook Eyob (Georgia Tech): “Information geometric regularization for Euler equations in discontinuous Galerkin methods”
- Rushan Zhang (Georgia Tech): “Particle-in-cell in MFEM”
- Mitchell Scott (Emory University): “Accelerating multigrid prolongation via bipartite graph attention networks”

---

#### Noe Reyes Rivas (Brown University)
#### *Proximal Galerkin for contact mechanics*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/IZnTAm0M3pQ"><img src="https://img.youtube.com/vi/IZnTAm0M3pQ/maxresdefault.jpg"></img></a>

The proximal Galerkin method is a numerical method for solving variational problems with inequality constraints. We apply the method to Signorini’s problem, the classical model of a three-dimensional linearly elastic body resting on a rigid, frictionless surface, and multi-body contact problems. We also introduce a regularized primal form of proximal Galerkin and provide implementations using the finite element software MFEM.

---

#### Patrick Saber (Penn State)
#### *Implementation details for the 4D MFEM branch*
##### **September 22-25, 2026** | [MFEM Workshop 2026](workshop.md)
<a class="youtube" href="https://youtu.be/Ke5jDfoof-I"><img src="https://img.youtube.com/vi/Ke5jDfoof-I/maxresdefault.jpg"></img></a>

In this talk, we will provide an explicit description of our implementation of simplicial finite elements for the complete de Rham complex in 4D. We choose to develop finite elements in 4D because of their usefulness in spacetime applications. Specifically, we are interested in simplex elements for the potential of mesh adaptivity. Our work modifies and updates a previously generated MFEM branch developed by Andreas Schafelner and Martin Neumueller. Our work consists of the following stages: defining degrees of freedom on a reference element, constructing a Vandermonde matrix to transfer modal functions to nodal functions, methods for computing both the value of conforming basis functions and their derivatives, and finally orientation matching for neighboring elements. We then demonstrate the capabilities of our functions with an order of accuracy study on appropriate canonical PDEs.

</div><div class="col-md-12"  markdown="1">

## FEM@LLNL Seminars

---

</div><div class="col-md-6"  markdown="1">

#### Eric Cyr (Sandia National Laboratories)
#### *Applying Scientific Computing Perspectives to Neural Network Training*
##### **December 8, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/97DIlOiETXY"><img src="https://img.youtube.com/vi/97DIlOiETXY/maxresdefault.jpg"></img></a>

Machine learning techniques and their AI decedents are increasingly important part of modern science and engineering. They have proven to be powerful in areas such as surrogate model development, hypothesis generation, and data analysis. Often, these approaches rely on a parameterized function approximation known as the neural network. These approximators are renowned for their flexibility and relative ease of use (if not accuracy). With that ease of use comes a large computational expense. For instance, recent work has demonstrated that pre-training a LLM on the Frontier supercomputer would require two years with ideal parallelization. This talk seeks to examine the neural network with a scientific computing lens to enhance our ability to understand details of the approximation and improve training. Underpinning these ideas is an aspirational hypothesis that insights will lead to multilevel (or hierarchical) methodologies to accelerate training using dramatically fewer resources. This talk proceeds in two parts. In the first part, we discuss an adaptive basis perspective that has proved fruitful in Scientific Machine Learning (SciML). The central idea is that the output of the penultimate layer can be seen as providing a basis for the approximation space. With this perspective we develop efficient “operator-split” training algorithms, and new initialization strategies motivated by stability concerns. The second part extends the adaptive basis perspective by considering all layers of the neural network to be basis functions in a learned approximation space. We discuss the challenges associated with the typical neural network architectures that use globally supported basis functions. We then describe Kolmogorov-Arnold networks (KANs) as an alternate architecture built on locally supported splines basis functions. A one-to-one relationship between KANs and a multi-channel ReLU network is shown and used to argue a relaxation property reminiscent of properties of matrix-split iterative linear solvers. Finally, using a natural refinement algorithm combined with the relaxation property, we develop a multilevel training algorithm for KANs demonstrating it on problems in SciML.

---

#### Will Pazner (Portland State University)
#### *Matrix-Free Preconditioners for High-Order Finite Elements on Triangles via the Duffy de Rham Complex*
##### **November 9, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/emofftLpNmc"><img src="https://img.youtube.com/vi/emofftLpNmc/maxresdefault.jpg"></img></a>

The efficient solution of high-order finite element problems necessitates the use of matrix-free solvers. On meshes consisting of tensor-product elements, this technology is well-established. Sum factorization and partial assembly techniques allow for the efficient operator evaluation, and solvers such as p-multigrid or low-order-refined (LOR) result in uniformly well-conditioned systems. On simplicial meshes, matrix-free solver techniques are much less established. In this talk, we develop low-order-refined preconditioners for high-order finite elements on triangles. We construct new finite element spaces that are defined by means of a triangular lattice on each element. These spaces form a discrete de Rham complex we call the Duffy de Rham complex. The resulting high-order elements give rise to systems that are spectrally equivalent, independent of polynomial degree, to their lowest-order counterparts on the refined mesh defined by the same lattice. The new spaces are supersets of the standard Lagrange, Nédélec, and L2 spaces, and LOR solvers for the Duffy spaces can be used to precondition the standard systems using a fictitious space approach. This talk will describe the construction of the spaces, the theory of spectral equivalence, practical AMG algorithms for the low-order system, and demonstrate numerical results on a variety of high-order test cases.

---

#### Dylan Copeland (LLNL)
#### *Conforming NURBS Meshes with Non-Conforming Patch Topology*
##### **October 20, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/qH8zq03TnbI"><img src="https://img.youtube.com/vi/qH8zq03TnbI/maxresdefault.jpg"></img></a>

We present a new type of NURBS finite element mesh with the powerful flexibility of allowing nonconforming patches, while still producing conforming elements and finite element spaces. Allowing patches to intersect in nonconforming ways has practical advantages in resolving physical regions and enables specification of spacing formulas for graded refinement, associated with patch edges. A further feature enabled by this type of mesh is refinement by local factors in each direction of each patch, which enables generation of minimal coarse meshes. Within a simulation workflow, minimal coarse meshes can be refined in various ways for efficient variation of mesh parameters. We outline a general algorithm for generating these meshes, with complex, realistic examples including isogeometric analysis computations. The advantages of this new mesh type can be exploited even for applications without NURBS or curved geometry, by converting to a high-order finite element mesh in a post-processing step.

---

#### Ben Southworth (Los Alamos National Laboratory)
#### *BRoken-Space Additive Schwarz (BRAS) for Mass Matrix Preconditioning*
##### **September 15, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/f8FAua-ZQh0"><img src="https://img.youtube.com/vi/f8FAua-ZQh0/maxresdefault.jpg"></img></a>

Finite-element mass matrix solves and approximate inverses arise often in explicit time integration as well as Schur-complement-based block preconditioning, and are often treated as one of the easy parts of a finite-element calculation. A diagonal approximation of the mass matrix is cheap and widely used, but can be surprisingly ineffective, particularly for high-order elements and certain basis functions. This talk presents the BRoken-space Additive Schwarz (BRAS) inverse approximation, a sparse mass-matrix preconditioner that applies exact element-local mass inverses in the broken finite-element space and then averages back to the conforming space. BRAS uses the same element-level ingredients and assembly operators already present in finite-element codes, applies naturally across H1, H(curl), and H(div) spaces, and substantially reduces condition numbers, Krylov iterations, and time to solution compared with diagonal preconditioning in our experiments. In certain highly ill-conditioned regimes such as high-order Bernstein basis functions, BRAS-preconditioned CG requires more than 100x fewer iterations than diagonal preconditioned CG. I will describe a sequence of results that develops the basic algorithm, explains its performance through a sharp spectral theory on tensor-product de Rham complexes, including strong eigenvalue clustering and favorable high-order behavior for common MFEM bases, and extends the construction to strongly nonuniform and nonconforming adaptively refined meshes. I will also discuss an essentially matrix-free MFEM implementation, and demonstrate efficacy on both standalone mass solves and Schur-complement-based block preconditioning, yielding meaningful speedups in all cases.

---

#### Xevi Roca (Barcelona Supercomputing Center)
#### *Enabling High-Fidelity Aeronautic Simulations with High-Order Methods: Geometry, Numerics, and Physics*
##### **June 9, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/8lcEPPuSMXE"><img src="../img/videos/8lcEPPuSMXE-1280x720.png"></img></a>

Future aviation designs will exploit physical interactions that will challenge current simulation technologies. They use low-order geometric and numerical discretizations that can neglect the key physical interactions. Fortunately, new high-order methods feature high geometric and numerical accuracy and preserve physical structures. This talk overviews our work on geometric, numerical, and physical challenges of high-order methods. First, straight-edged meshes lack the geometric accuracy required by high-order methods. They fail to match the curvature of design boundaries (e.g., wings) or the solution field within the volume (e.g., shocks). This unnecessarily increases the element count, thereby hampering simulation performance. Addressing these issues, we will present our optimization-based methods for mesh curving and curved adaptivity. Our meshes provide the geometric accuracy required for high-fidelity analysis. They also reduce the number of field solver iterations and enable the qualitative reproduction of the experimental oil-flow observations. Second, standard numerical solvers do not address the stiffer and denser coupling of high-order methods. As a result, solver iterations and memory consumption can become unaffordable. Regarding these issues, we will present specific-purpose solvers for mesh curving and curved adaptivity. We will also present preliminary results on low-order preconditioning for high-order discontinuous Galerkin (dG) simplicial discretizations. By handling stiffness and memory consumption, we reduce the number of iterations and the energy use, making high-order methods more affordable. Finally, high-order methods feature low dissipation and dispersion but may fail to preserve relevant physics. Specifically, for time-domain Maxwell equations, standard dG methods do not preserve the underlying Poisson structure. Consequently, in long-time simulations, they lead to significant drifts in conserved quantities, such as energy. In this regard, we will present observability results and preliminary efforts to preserve the Poisson structure. We expect to enhance the physical fidelity of high-order methods in our applications. In perspective, by combining solutions to geometric, numerical, and physical challenges of high-order methods, we aim to enable high-fidelity analysis for the next generation of aviation designs.

---

#### Brendan Keith (Brown University)
#### *Proximal Galerkin: A Unified Framework for Variational Problems with Inequality Constraints*
##### **May 5, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/o2prkGMiw6s"><img src="../img/videos/o2prkGMiw6s-1280x720.png"></img></a>

This talk presents the Proximal Galerkin (PG) method, a high-order numerical method for solving variational problems with inequality constraints. PG combines two foundational ideas from applied mathematics: Galerkin discretizations of partial differential equations (PDEs) and proximal point algorithms for constrained optimization. Conceptually, PG is a discretized Riemannian gradient flow within a finite-dimensional function space, such as a finite element space. Each iteration of the method involves solving a regularized subproblem equivalent to a nonlinear PDE formulated as a nonlinear saddle-point system. This unified framework systematically handles a broad class of variational inequalities, yielding constraint-preserving solution approximations without relying on specialized or low-order basis functions. The talk will outline the theoretical foundations of PG, highlight its connections to differential geometry and convex analysis, and showcase recent applications in contact mechanics, fracture, and multi-phase flows, among others.

---

#### Jed Brown (CU Boulder)
#### *Performance-portable multiscale mechanics with libCEED*
##### **April 21, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/w4csXSjV3Yo"><img src="https://img.youtube.com/vi/w4csXSjV3Yo/maxresdefault.jpg"></img></a>

libCEED is a library offering fast algebra for finite-element discretizations, with optimized support for GPUs from NVIDIA, AMD, and Intel. In this talk, we will examine two applications built on libCEED, Ratel for solid mechanics and HONEE for fluids. Ratel offers a range of inelastic (finite-strain poro-visco-elasto-plasticity with phase-field fracture) models, including support for implicit material-point methods (iMPM) for large-deformation problems such as post-failure analysis of bonded granular media. The iMPM and contact mechanics capability has been implemented using recently-developed "at-points" capability, which provides a flexible algorithmic framework for approximation methods that do not cleanly map to standard quadrature. HONEE provides implicit solvers for compressible scale-resolving turbulence, including data-driven subgrid stress models and RANS. We will assess versatility and performance implications of this approach to multiscale mechanics.

---

#### David Moxey and Edward Erasmie-Jones (King's College London)
#### *NektarIR: A Domain-Specific Compiler for High-Order Finite Element Operations on Heterogeneous Hardware*
##### **February 10, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/rVx4LQtqEOg"><img src="https://img.youtube.com/vi/rVx4LQtqEOg/maxresdefault.jpg"></img></a>

The transition to heterogeneous or GPU-dominated hardware in high-performance computing (HPC) infrastructure has highlighted the need for hardware-extensible implementations of HPC applications in scientific computing and AI. Ensuring that these implementations are optimised for the specific hardware target poses a significant challenge, as the optimisation process requires specific hardware-level knowledge that is not only outside the scientific domain but also varies across different hardware types and vendors. In this talk, we present some of the approaches being used to enable this transition within the Nektar++ framework, which aims to present an interface for the development of solvers based on the spectral/hp element method. We first focus on our present redevelopment efforts to enable Nektar++ to transition from solely CPU to GPU architectures. Here, we have a particular interest in the performance of matrix-free operators for unstructured three-dimensional meshes of different element types (e.g. tetrahedra, prisms). These are a critical component in the simulation of problems that involve complex geometries, which is a key focus of our framework. In the second half of the talk, we present a second approach that is designed to provide longer-term flexibility for Nektar++, and potentially other software frameworks based on the high-order finite element method. This project, NektarIR, is a domain-specific compiler for high-order finite element operations on CPU and GPU hardwares. Using the MLIR project, we have created an intermediate representation of a high-level abstraction of the operations that is rewritten and lowered through a series of passes to optimised and hardware-specific kernels. These kernels are then just-in-time (JIT) compiled for the specific hardware and architecture using LLVM and can be used in the construction of spectral/hp element solvers for computational fluid dynamics. We present benchmarks for the overhead introduced by our compiler pipeline and a run-time performance comparison of our kernels against the Nektar++ spectral/hp element framework.

---

#### Andrea Beck (University of Stuttgart)
#### *Efficient solution strategies for multiscale flow problems: combining adaptive high order discretizations, models and data*
##### **February 2, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/vMODQyiF4Xs"><img src="https://img.youtube.com/vi/vMODQyiF4Xs/maxresdefault.jpg"></img></a>

Multiscale and multiphysics problems are typically governed by a wide range of interacting temporal and spatial scales, with different physical processes often dominating the opposing ends of the scale range. The simulation of these phenomena requires highly accurate and efficient numerical schemes that should allow for adaptive and flexible discretization strategies to tailor the approximation scheme to the locally dominating physical effect. Still, for practical applications, the occurring scale range in relevant engineering applications typically remains too immense even for well-parallelized simulations on nascent exascale architectures. Here, scale-bridging models must supplement upscaled governing equations to enable simulations of for example turbulent flows, flows with phase interfaces and so on. In this talk, I will present contributions and recent advances to both fields: First, I will discuss highly accurate and locally adaptive numerical schemes based on DGSEM for solving the compressible Navier-Stokes equations on pre-exascale systems and beyond with a focus on applications in the aerospace engineering sector. In the second part of my talk, I will discuss how and where (and where not) machine learning methods can help devise the necessary scale bridging models that are numerically and mathematically consistent and provide examples of successful CFD/ML hybrid applications.

---

#### Jay Gopalakrishnan (Portland State University)
#### *Matrix-valued finite elements*
##### **January 20, 2026** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/aK_Q72evHQE"><img src="https://img.youtube.com/vi/aK_Q72evHQE/maxresdefault.jpg"></img></a>

Matrix-valued finite elements arise naturally in continuum models, with stress elements in structural mechanics as typical examples. This talk begins by describing a recent element for viscous stresses in fluid mechanics. Its development is motivated by recent H(div)-conforming approximations of fluid velocity, in which the divergence-free constraint of viscous incompressible flows can be enforced exactly. We identify a natural companion space for viscous stresses and develop simple elements with nt-continuity (where n and t denote normal and tangential components on element interfaces, respectively), corresponding to shear continuity of traceless viscous stresses. The associated Sobolev space is a low-regularity, nonstandard space H(curl div) of matrix-valued functions. The resulting method, termed the Mass-Conserving Stress-yielding (MCS) method, is exactly mass conserving, pressure robust, yields optimal-order approximations for velocity, pressure, stress, and vorticity, and relies only on facet-based coupling, making it amenable to hybridization. The talk then places these developments in the broader context of other matrix-valued finite elements, including nn-continuous Hellan–Herrmann–Johnson elements and tt-continuous Regge elements. We present a recent avenue for connecting these apparently disparate developments in nn-, nt-, and tt-continuous matrix-valued finite elements, and conclude with challenges in seeking unifying principles for tensor-valued discretizations beyond the de Rham complex.

---

#### Robert Falgout (LLNL)
#### *New Advances in hypre 3.0 for Mixed Precision and Semi-Structured Problems*
##### **November 18, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/DK8yVzOo9Og"><img src="https://img.youtube.com/vi/DK8yVzOo9Og/maxresdefault.jpg"></img></a>

The version 3.0 release of hypre in September brought two major changes to the library: a rewrite of the semi-structured code with a new semi-structured algebraic multigrid solver (SSAMG), and a new mixed precision functionality with support for lower precision preconditioning of Krylov solvers. The overhaul of the semi-structured code was done to extend functionality from square matrices to rectangular matrices with full support for matrix-vector and matrix-matrix operations. This enabled the implementation of the SSAMG solver that takes advantage of structure and builds on the existing PFMG and BoomerAMG solvers. The mixed precision support allows users to switch precisions at runtime (with little change to user code) and enables the implementation of mixed-precision solvers. In this talk we will discuss the new features of the library and provide performance results for the new solvers and implementations.

---

#### Bill Henshaw (RPI)
#### *An O(N) Helmholtz Solver by time-filtering the Wave Equation*
##### **November 4, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/ZiRymGF3YuY"><img src="https://img.youtube.com/vi/ZiRymGF3YuY/maxresdefault.jpg"></img></a>

An efficient and high-order accurate solver for Helmholtz problems is described. The approach is based on the WaveHoltz algorithm which computes time-harmonic solutions by time-filtering solutions of the wave equation. The wave equation is solved efficiently with implicit time-stepping using as few as five time-steps per period, independent of the mesh size. When multigrid is used to solve the implicit time-stepping equations, the cost of the resulting WaveHoltz scheme scales linearly with the number of grid points N (at fixed frequency) and is thus optimal in CPU-time and memory usage as the mesh is refined. Krylov space solvers such as GMRES are used to accelerate the basic fixed-point iteration. Eigenvector deflation can be used to further improve the convergence. We have implemented the scheme for complex geometry using overset grids with a solver using the Overture framework. Numerical results are given for problems in two and three space dimensions, to second and fourth-order accuracy, and they show the potential of the approach to solve a wide range of large-scale Helmholtz problems.

---

#### Florian Schäfer (Courant Institute, NYU)
#### *Toward Information Geometric Mechanics*
##### **September 30, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/tQnLkI8sE-Y"><img src="https://img.youtube.com/vi/tQnLkI8sE-Y/maxresdefault.jpg"></img></a>

Shock waves in high-speed gas dynamics cause severe numerical difficulties for classical solvers and scientific machine learning. This talk begins with the observation that shock formation arises from the flow map reaching the boundary of the manifold of diffeomorphisms. We modify its geometry such that geodesics approach but never reach the boundary. The resulting information geometric regularization (IGR) has smooth solutions while avoiding the excessive dissipation of viscous regularizations, accelerating and simplifying the simulation of flows with shocks. We prove the existence of global strong IGR solutions in the unidimensional pressureless case and illustrate its practical utility on multidimensional examples with complex shock interactions. With S. Bryngelson and other collaborators, we use IGR to conduct the first compressible flow simulation exceeding a quadrillion degrees of freedom.
The modified geometry of the diffeomorphism manifold is the information geometry of the mass density. The last part of the talk explains how this observation motivates information geometric mechanics that views the solutions of continuum mechanical PDEs as parameters of probability distributions originating from statistical physics. Replacing the Euclidean geometry of individual particles with the information geometry of statistical families promises performant numerical methods that preserve the positivity of densities and energies and readily integrate with scientific machine learning.

---

#### John Evans (CU Boulder)
#### *Interpolation-Based Immersed Finite Element and Isogeometric Analysis*
##### **June 12, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/c3jJwj-St1Y"><img src="https://img.youtube.com/vi/c3jJwj-St1Y/maxresdefault.jpg"></img></a>

Immersed finite element methods enable the simulation of physical systems out of reach by classical finite element analysis, and they also streamline the development of powerful shape and topology optimization technologies. However, the development of an immersed finite element analysis code is a daunting and burdensome task even for domain experts. This talk introduces a novel approach to immersed finite element analysis that dramatically reduces implementation complexity. Our method begins by interpolating finite element basis functions defined on a non-body-fitted background mesh onto a Lagrange basis defined over a body-fitted integration mesh. These interpolated basis functions are then used to perform immersed finite element analysis. Crucially, they can be represented locally using Lagrange shape functions via Lagrange extraction operators. This structure allows a classical finite element code to be converted into an immersed finite element code with minimal modifications. Specifically, the only additional ingredients required are: the Lagrange extraction operators, a connectivity array mapping local to global degrees of freedom, and the ability to evaluate the background basis function approximations and their derivatives via the extraction operators. The same framework also extends naturally to immersed isogeometric analysis. The presentation will begin with an overview of the method, followed by a theoretical discussion on stability and convergence for a model problem. We will then demonstrate the method’s effectiveness on a range of examples from structural mechanics and fluid dynamics. Next, we will introduce our open-source software that generates the necessary data structures, enabling immersed finite element and isogeometric analysis within the popular FEniCS platform. Finally, we will show how interpolation onto a body-fitted integration mesh can also be used to convert classical finite element analysis codes into meshless analysis codes based on the Reproducing Kernel Particle Method. This work is in collaboration with Jennifer Fromm, Ru Xiang, Han Zhao, and J.S. Chen (University of California San Diego), Nils Wunsch and Kurt Maute (University of Colorado Boulder), and David Kamensky (formerly University of California San Diego).

---

#### David Williams (Penn State)
#### *Finite Element Exterior Calculus in Four-Dimensional Space*
##### **May 6, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/dfIccjnOZKU"><img src="https://img.youtube.com/vi/dfIccjnOZKU/maxresdefault.jpg"></img></a>

The purpose of this talk is to explain the key differences between standard finite element methods for 3D applications, and space-time finite element methods for 4D applications. These differences are elucidated through the lens of finite element exterior calculus (FEEC). Through FEEC, we can leverage the language of differential geometry and algebraic topology to construct finite element spaces in any number of dimensions. In this work, we use techniques from FEEC to construct derivative operators in 3D and 4D space. We explain the differences between these operators, and the associated Sobolev spaces. Thereafter, we construct conforming, high-order, finite element spaces on the tesseract, pentatope, and tetrahedral prism in 4D. These shapes are fundamental geometric quantities in 4D, as they correspond to the four-dimensional analogs of the cube, tetrahedron, and triangular prism, respectively.

---

#### Freddie Witherden (Texas A&M University)
#### *High Performance Asynchronous I/O for Exascale Spectral Element Methods*
##### **April 22, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/Wg5QsStcy2c"><img src="https://img.youtube.com/vi/Wg5QsStcy2c/maxresdefault.jpg"></img></a>

Despite recent developments in solid-state storage technology, disk I/O in leadership-class machines has not kept pace with memory bandwidth or arithmetic capabilities. As a consequence, simulations are spending proportionally more time writing out checkpoint files than ever before. This problem is compounded by the fact that most I/O middleware libraries offer only limited support for non-blocking I/O, and where this capability is present, it is almost always mutually exclusive with parallel I/O. In this talk, we will provide an overview of the new massively parallel asynchronous file format, which will debut with PyFR v3. The format, specifically developed for discontinuous spectral element methods, offers a host of desirable features. These include: a space-efficient node-based mesh description with support for mixed elements and curvature; compact connectivity arrays that enable fast parallel interface construction through neighbourhood collectives; self-describing nodal solution representations with embedded metadata; support for partial (subset) solutions; provisions for multiple pre-computed partitionings; and output files that are independent of the chosen partitioning. All of this is combined with disk I/O patterns that are entirely contiguous. The format itself is based on the archival-grade HDF5 format but includes custom I/O routines to enable more efficient parallel I/O and asynchronous capabilities. After describing the format and its implementation in PyFR, we will conclude the talk by discussing the benefits the new format provides in terms of ease of deployment, particularly in how it enables users to bypass potentially outdated vendor-provided builds of HDF5.

---

#### Łukasz Kaczmarczyk (University of Glasgow)
#### *HMixed Finite Element Formulation for Solid Mechanics Problems*
##### **April 8, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/fdv_pi4NYlw"><img src="https://img.youtube.com/vi/fdv_pi4NYlw/maxresdefault.jpg"></img></a>

During the talk, I will focus on the implementation of the mixed finite element method for small-strain elasticity and its extension to large-strain nearly incompressible problems. The finite element formulation includes four independently approximated fields: stresses, logarithmic stretches, rotation vectors, and displacements. The first two are associated with conserving linear and angular momentum, respectively. The other two fields are associated with the constitutive equation and the consistency between displacements and deformation. An exponential map establishes the relationship between the rotation vectors and the rotation tensor. The stresses are approximated in the H-div space, while the remaining three fields are in the L2 space. This formulation results in a very sparse system of equations that can be efficiently solved in parallel using hybridisation with a block solver, thereby enabling highly scalable and robust solvers. The system hybridisation involves 'breaking' the H-div space, such that continuity of normal fluxes, i.e., tractions, is no longer enforced a priori, and introducing a hybridised field on mesh skeleton faces and contact surfaces. Such a field acts as a kinematic Lagrange multiplier enforcing continuity of normal tractions. Moreover, the hybridised Lagrange multiplier field is conveniently used to enforce contact conditions. Since hybridised Lagrange multipliers are approximated on skeleton faces and are interpreted as displacements, this leads to a dual mixed formulation of contact. Moreover, since continuity of the displacement field is enforced in a weak sense by continuity of fluxes, this enables a natural methodology to simulate cracks, such that the mesh topology does not change while the crack is propagating. Furthermore, since the H-div space provides traces of fluxes on faces, the mixed element enables efficient calculation of face crack release energy. Since this methodology enables crack propagation on fixed mesh technology, and if it is based on an energy-based crack propagation criterion, it inherits the robustness of the phase field while being as efficient as methods which resolves crack discreetly. In an algebraic sense, since all fields in the interior become fields in the L2 space, and fields on skeleton faces are in H1/2, the system of equations is extremely sparse and can be solved using a Schur complement, eliminating interior fields. The resulting Schur matrix is extremely sparse and consists of five blocks in each row in 3D and four blocks in 2D. This structure resembles the matrix structure emerging from the finite volume method on hexahedral or quadrilateral elements, making it suitable for multigrid solvers and exploitable in parallel implementations on GPUs.

---

#### Stefan Turek (Technical University Dortmund)
#### *Hardware-oriented Numerics for Massively Parallel & Low Precision Accelerator Hardware and Application to "large scale" CFD Problems*
##### **March 11, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/8nmblHRXsos"><img src="https://img.youtube.com/vi/8nmblHRXsos/maxresdefault.jpg"></img></a>

The aim of this talk is to present and to discuss how modern High Performance Computing (HPC) facilities including massively parallel hardware with millions of cores together with very fast, but lower precision accelerator hardware can be exploited via techniques from hardware-oriented Numerics for PDEs so that a very high computational and numerical efficiency can be obtained. Here, as prototypical large scale PDE-based applications, we concentrate on nonstationary flow simulations with hundreds of millions or even billions of spatial unknowns in long-time computations with many thousands up to millions of time steps. For the expected huge computational resources in the coming exascale era, such spatially discretized problems which typically are treated sequentially in time, that means one time step after the other, are still too small to exploit adequately the huge number of compute nodes, resp., cores so that further parallelism, for instance w.r.t. time, might get necessary. In this context, we discuss how "parallel-in-space global-in-time" Newton-Krylov Multigrid approaches can be designed which allow a much higher degree of parallelism. Moreover, to exploit current accelerator hardware in lower precision (for instance, GPUs), that means mainly working in single or even half precision, we discuss the concept of "prehandling" (in contrast to "preconditioning") of the corresponding ill-conditioned systems of equations, for instance arising from Poisson-like problems in incompressible flow simulations. Here, we assume a transformation into an equivalent linear system with similar sparsity but with much lower condition numbers so that the use of lower precision hardware might get feasible. In our talk, we provide for both aspects numerical results as "proof-of-concept" and discuss the challenges, particularly for large scale flow problems.

---

#### Patrick Zulian (Università della Svizzera italiana / UniDistance Suisse)
#### *Immersed Domain Approach for Fluid-Structure-Contact Interaction Problems*
##### **February 18, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/8YOEUaD8jdg"><img src="https://img.youtube.com/vi/8YOEUaD8jdg/maxresdefault.jpg"></img></a>

The study of fluid-structure interaction (FSI) has gained significant traction in recent decades, with applications spanning various disciplines, including geophysics and biomedicine. In FSI, computational techniques are defined by the choice of discrete domain representation, falling into two main categories: "boundary-fitted" or "non-boundary-fitted" meshes. Boundary-fitted methods explicitly represent the fluid-solid interface and deform the fluid mesh in tandem with the solid mesh, typically within an arbitrary Eulerian-Lagrangian (ALE) framework. While these methods offer high accuracy, substantial solid deformations can severely distort the fluid mesh, leading to numerical problems and the need for remeshing. Non-boundary-fitted methods, on the other hand, maintain separate and non-matching fluid and structure meshes. The structure is described within a Lagrangian framework, while the fluid is typically described in a fully Eulerian framework. This flexibility demands higher mesh resolution to maintain comparable accuracy, necessitating the consideration of parallel computing. We present an immersed domain approach for the numerical solution of fluid-structure-contact-interaction (FSCI) problems. Within the overlapping volume, the fluid and structure are coupled, while mortar-based techniques are employed to couple different structures in contact on their surfaces. Specifically, we utilize dual Lagrange multipliers, which, within the nonlinear solution procedure, enable discrete field transfer using standard matrix-vector multiplication or storage of the linearized system of equations in a single matrix, thus facilitating algebraic multigrid strategies. We illustrate our general algorithmic framework and our primary parallel computing tools and discuss two studies conducted using variations of our approach. The first study simulates the complete dynamics of a bio-prosthetic heart valve. We model the interactions between blood and the valve, blood and the aortic wall, and leaflets during valve closure. This solution strategy is specifically designed to address the contact problem using non-smooth methods, with solid and structure sub-problems solved in a segregated and iterative manner. The second study simulates a diaphragm pump and the contact interaction between an elastic valve displaced by the fluid and the valve seats. This approach is monolithic, and penalty methods are employed to impose contact conditions.

---

#### Svetlana Tokareva (Los Alamos National Laboratory)
#### *A High-Order Matrix-Free Finite Element Method for Hyperbolic Problems*
##### **January 14, 2025** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/xy_c_NYDXb8"><img src="https://img.youtube.com/vi/xy_c_NYDXb8/maxresdefault.jpg"></img></a>

Many multiphysics applications require high-order, physically consistent and computationally efficient discretizations of hyperbolic PDEs. In this talk, we will present a mass-matrix-free finite element (MF-FE) scheme, which provides an explicit and arbitrary high order approximation of the smooth solutions of the hyperbolic PDEs both in space and time. The design of the scheme allows for an efficient diagonalization of the mass matrix without any loss of accuracy. This is achieved by coupling the FEM formulation [[1]](https://doi.org/10.1016/j.camwa.2018.05.009) with a Deferred Correction (DeC) type method [[2]](https://global-sci.org/intro/article_detail/jcm/8648.html) for the discretization in time. The advantage of such a matrix-free approach consists in preserving a compact approximation stencil even at high orders, which reduces the computational cost compared to classical finite element techniques and provides potential benefit for exascale computing on future computer architectures. In this talk we focus on the staggered grid MF-FEM (SG MF-FEM) scheme for the Lagrangian hydrodynamics. We will present the simulation results for several challenging benchmark problems. Finally, will discuss how structure-preserving properties (such as positivity and preservation of local
bounds) of the proposed MF-FE method can be enforced using convex limiting for blending the high-order and low-order element residuals [[3]](https://doi.org/10.1016/j.cma.2018.11.036).

---

#### Martin Kronbichler (Ruhr University Bochum)
#### *Efficient Simulation of Fluid Flows using High-Order Finite Elements with the deal.II Library*
##### **December 17, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/46xUzWbU2GI"><img src="https://img.youtube.com/vi/46xUzWbU2GI/maxresdefault.jpg"></img></a>

This talk will present research on high-order discontinuous Galerkin methods for incompressible fluid flow. Starting from a formulation that enforces the inter-element continuity of the normal velocities and point-wise divergence-free velocities, akin to H(div) finite element spaces, we look into the efficient execution of the resulting discrete formulations. For high-order methods, matrix-free operator evaluation based on sum factorization is highly attractive. It is aligned with the properties of modern multi-core processors and GPUs: By replacing memory-intensive sparse matrices of traditional solvers by redundant computations of integrals, considerably higher performance can be reached because of a better balance between arithmetic work and memory transfer. The talk will look into the use of these techniques for iterative solvers arising from time integration with splitting methods, including both the pressure Poisson equation solved with multigrid preconditioners, Helmholtz-like equations with diagonal or block-diagonal preconditioners, and the H(div)-enforcing penalty step with block-wise inverses based on the fast diagonalization method combined with the Sherman-Morrison-Woodbury formula. The application efficiency will be analyzed and the general-purpose implementation of the algorithms within the deal.II finite element library.

---

#### Pablo Brubeck (University of Oxford)
#### *FIAT: From Basis Functions to Efficient Finite Element Solvers*
##### **November 12, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/QJW-fduOKBI"><img src="https://img.youtube.com/vi/QJW-fduOKBI/maxresdefault.jpg"></img></a>

The FInite element Automatic Tabulator (FIAT) is a powerful Python library for tabulating basis functions. In this talk, we present two major recent developments in FIAT. First, we have extended the FIAT abstraction to natively support macroelements. Macroelements offer conforming discretizations with highly desirable properties, such as divergence-free vector fields, and divergence-conforming symmetric tensors with low-order polynomial degrees. Elements implemented include the Hsieh-Clough-Tocher macroelement for biharmonic problems, the divergence-free, H1-conforming, inf-sup stable Guzmán-Neilan macroelement for Stokes, and the Johnson-Mercier macroelement for strongly-symmetric, H(div)-conforming stresses in solid mechanics. We also improved the performance of tabulation and quadrature for simplicial high-order elements, and introduced novel basis functions, leading to solvers with better complexity in polynomial degree. Inspired by the fast diagonalization method, we define new degrees of freedom on simplices as moments against a numerically-computed orthogonal polynomial basis to decouple element interiors in the stiffness matrix. We exploit this decoupling in a domain decomposition method with vertex or edge subdomains on the interface degrees of freedom, and Jacobi relaxation for the interior degrees of freedom. This enables fast solvers for high-order discretizations of the Riesz maps of the spaces of the de Rham complex (Lagrange, Nédélec, Raviart-Thomas, and Brezzi-Douglas-Marini). For each case, we illustrate the performance gains with numerical examples in Firedrake.

---

#### Denis Ridzal (Sandia National Laboratories)
#### *R-Adaptive Mesh Optimization to Enhance Finite Element Basis Compression*
##### **October 15, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=4t7QOuPK-8g"><img src="https://img.youtube.com/vi/4t7QOuPK-8g/maxresdefault.jpg"></img></a>

Modern computing systems are capable of exascale calculations. While these systems continue to grow in processing power, the available system memory has not increased commensurately. A predominant approach to limit the memory usage in large-scale applications is to exploit the abundant processing power and continually recompute many low-level simulation quantities, rather than storing them. However, this approach can adversely impact the throughput of the simulation and diminish the benefits of modern computing architectures. We present two novel contributions to reduce the memory burden while maintaining performance in simulations based on finite element discretizations. The first contribution develops dictionary-based data compression schemes that detect and exploit the structure of the discretization, due to redundancies across the finite element mesh. These schemes are shown to reduce the memory requirements of key computational kernels by more than 99% on meshes with large numbers of nearly identical mesh cells. For applications where this structure does not exist, our second contribution leverages a recently developed augmented Lagrangian sequential quadratic programming algorithm to enable r-adaptive mesh optimization, with the goal of enhancing redundancies in the mesh. Numerical results demonstrate the effectiveness of the proposed methods to detect, exploit and enhance mesh structure on examples inspired by large-scale applications.

---

#### Daniele Panozzo (Courant Institute, NYU)
#### *Geometric Predicates for Unconditionally Robust Elastodynamics Simulation*
##### **October 1, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)
<a class="youtube" href="https://youtu.be/LfuheDyppXU"><img src="https://img.youtube.com/vi/LfuheDyppXU/maxresdefault.jpg"></img></a>

The numerical solution of partial differential equations (PDE) is ubiquitously used for physical simulation in scientific computing and engineering. Ideally, a PDE solver should be opaque: the user provides as input the domain boundary, boundary conditions, and the governing equations, and the code returns an evaluator that can compute the value of the solution at any point of the input domain. This is surprisingly far from being the case for all existing open-source or commercial software, despite the research efforts in this direction and the large academic and industrial interest. To a large extent, this is due to lack of robustness in geometric algorithms used to create the discretization, detect collisions, and evaluate element validity. I will present the incremental potential contact simulation paradigm, which provides strong robustness guarantees in simulation codes, ensuring, for the first time, validity of the trajectories accounting for floating point rounding errors over an entire elastodynamic simulation with contact. A core part of this approach is the use of a conservative line-search to check for collisions between geometric primitives and for ensuring validity of the deforming elements over linear trajectories. I will discuss both problems in depth, showing that SOTA approaches favor numerical efficiency but are unfortunately not robust to floating point rounding, leading to major failures in simulation. I will then present an alternative approach based on judiciously using rational and interval types to ensure provable correctness, while keeping a running time comparable with non-conservative methods. To conclude, I will discuss a set of applications enabled by this approach in microscopy and biomechanics, including traction force estimation on a live zebrafish and efficient modeling and simulation of fibrous materials.

---

#### Rubén Sevilla (Swansea University)
#### *Mesh Generation and Adaptation using Green AI*
##### **September 17, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=2_bLfUg_Ok0"><img src="https://img.youtube.com/vi/2_bLfUg_Ok0/maxresdefault.jpg"></img></a>

Most methods used to solve partial differential equations require creating a mesh that represents the model's geometry. Today, unstructured mesh technology is widely used, allowing three-dimensional meshes with hundreds of millions of elements to be generated in just a few minutes. However, when optimising a design, many simulations are needed for different operating conditions and geometric configurations. Creating the best mesh for each setup becomes time-consuming due to the requirement of excessive human intervention and expertise. This talk will cover our recent work on using artificial intelligence to predict near-optimal meshes suitable for simulations. The main idea is to take advantage of the large amount of data that already exists in the industry to improve the selection of a suitable spacing function, including anisotropic spacing. The proposed approach aims to use knowledge from previous simulations to guide the mesh generation process. I will assess the proposed method based on the accuracy of the predictions, efficiency, and environmental impact. This includes considering the carbon footprint and energy consumption of the computations required for a parametric CFD analysis under different flow conditions and angles of attack. For transient problems, the use of high order methods provides several advantages due to the low dissipation and dispersion errors associated to these schemes. An attractive approach to simulate these problems is to incorporate degree adaptive schemes to enhance the approximation only where needed. In this talk I will also present our recent work on using artificial intelligence to aid a degree adaptive process.

---

#### Esteban Ferrer and David Huergo (Universidad Politécnica de Madrid)
#### *New Avenues in High Order Fluid Dynamics*
##### **September 3, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=VM7wMq7luJU"><img src="https://img.youtube.com/vi/VM7wMq7luJU/maxresdefault.jpg"></img></a>

We present the latest developments of our High-Order Spectral Element Solver (HORSES3D), an open source high-order discontinuous Galerkin framework capable of solving a variety of flow applications, including compressible flows (with or without shocks), incompressible flows, various RANS and LES turbulence models, particle dynamics, multiphase flows, and aeroacoustics [[1](https://arxiv.org/abs/2206.09733)]. Recent developments allow us to simulate challenging multiphysics including turbulent flows, multiphase and moving bodies, using local h and p-adaption. In addition, we present recent work that couples Machine Learning and reinforcement learning techniques with high order simulations.

---

#### Patrick Farrell (University of Oxford)
#### *Designing conservative and accurately dissipative numerical integrators in time*
##### **July 30, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=Cp8bhpSIia4"><img src="https://img.youtube.com/vi/Cp8bhpSIia4/maxresdefault.jpg"></img></a>

Numerical methods for the simulation of transient systems with structure-preserving properties are known to exhibit greater accuracy and physical reliability, in particular over long durations. These schemes are often built on powerful geometric ideas for broad classes of problems, such as Hamiltonian or reversible systems. However, there remain difficulties in devising higher-order- in-time structure-preserving discretizations for nonlinear problems, and in conserving non-polynomial  invariants. In this work we propose a new, general framework for the construction of structure-preserving timesteppers via finite elements in time and the systematic introduction of auxiliary variables. The framework reduces to Gauss methods where those are structure-preserving, but extends to generate arbitrary-order structure-preserving schemes for nonlinear problems, and allows for the construction of schemes that conserve multiple higher-order invariants. We demonstrate the ideas by devising novel schemes that exactly conserve all known invariants of the Kepler and Kovalevskaya problems, arbitrary-order schemes for the compressible Navier–Stokes equations that conserve mass, momentum, and energy, and provably dissipate entropy, and multi-conservative schemes for the Benjamin-Bona-Mahony equation.

</div><div class="col-md-6"  markdown="1">

#### Gonzalo de Diego (Courant Institute)
#### *Numerical Solvers for Viscous Contact Problems in Glaciology*
##### **May 6, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=qrvOCgSORqY"><img src="../img/videos/qrvOCgSORqY-1280x720.png"></img></a>

Viscous contact problems are time-dependent viscous flow problems where the fluid is in contact with a solid surface from which it can detach and reattach. Over sufficiently long timescales, ice is assumed to flow like a viscous fluid with a nonlinear rheology. Therefore, certain phenomena in glaciology, like the formation of subglacial cavities in the base of an ice sheet or the dynamics of marine ice sheets (continental ice sheets that slide into the ocean and go afloat at a grounding line, detaching from the bedrock), can be modelled as viscous contact problems. In particular, these problems can be described by coupling the Stokes equations with contact boundary conditions to free boundary equations that evolve the ice domain in time. In this talk, I will describe the difficulties that arise when attempting to solve this system numerically and I will introduce a method that is capable of overcoming them.

---

#### Nat Trask (University of Pennsylvania)
#### *A Data Driven Finite Element Exterior Calculus*
##### **April 2, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="http://youtube.com/watch?v=7B8GotJP_Y0"><img src="http://i3.ytimg.com/vi/7B8GotJP_Y0/maxresdefault.jpg"></img></a>

Despite the recent flurry of work employing machine learning to develop surrogate models to accelerate scientific computation, the "black-box" underpinnings of current techniques fail to provide the verification and validation guarantees provided by modern finite element methods. In this talk we present a data-driven finite element exterior calculus for developing reduced-order models of multiphysics systems when the governing equations are either unknown or require closure. The framework employs deep learning architectures typically used for logistic classification to construct a trainable partition of unity which provides notions of control volumes with associated boundary operators. This alternative to a traditional finite element mesh is fully differentiable and allows construction of a discrete de Rham complex with a corresponding Hodge theory. We demonstrate how models may be obtained with the same robustness guarantees as traditional mixed finite element discretization, with deep connections to contemporary techniques in graph neural networks. For applications developing digital twins where surrogates are intended to support real time data assimilation and optimal control, we further develop the framework to support Bayesian optimization of unknown physics on the underlying adjacency matrices of the chain complex. By framing the learning of fluxes via an optimal recovery problem with a computationally tractable posterior distribution, we are able to develop models with intrinsic representations of epistemic uncertainty.

---

#### William Moses (University of Illinois Urbana-Champaign)
#### *Supercharging Programming Through Compiler Technology*
##### **March 14, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=EZrICuXp8FE"><img src="../img/videos/EZrICuXp8FE-1280x720.png"></img></a>

The decline of Moore's law and an increasing reliance on computation has led to an explosion of specialized software packages and hardware architectures. While this diversity enables unprecedented flexibility, it also requires domain-experts to learn how to customize programs to efficiently leverage the latest platform-specific API's and data structures, instead of working on their intended problem. Rather than forcing each user to bear this burden, I propose building high-level abstractions within general-purpose compilers that enable fast, portable, and composable programs to be automatically generated. This talk will demonstrate this approach through compilers that I built for two domains: automatic differentiation and parallelism. These domains are critical to both scientific computing and machine learning, forming the basis of neural network training, uncertainty quantification, and high-performance computing. For example, a researcher hoping to incorporate their climate simulation into a machine learning model must also provide a corresponding derivative simulation. My compiler, Enzyme, automatically generates these derivatives from existing computer programs, without modifying the original application. Moreover, operating within the compiler enables Enzyme to combine differentiation with program optimization, resulting in asymptotically and empirically faster code. Looking forward, this talk will also touch on how this domain-agnostic compiler approach can be applied to new directions, including probabilistic programming.

---

#### Sungho Lee (University of Memphis)
#### *LAGHOST: Development of Lagrangian High-Order Solver for Tectonics*
##### **March 5, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=7APgvXM7xH0"><img src="https://img.youtube.com/vi/7APgvXM7xH0/maxresdefault.jpg"></img></a>

Long-term geological and tectonic processes associated with large deformation highlight the importance of using a moving Lagrangian frame. However, modern advancements in the finite element method, such as MPI parallelization, GPU acceleration, high-order elements, and adaptive grid refinement for tectonics based on this frame, have not been updated. Moreover, the existing solvers available in open access suffer from limited tutorials, a poor user manual, and several dependencies that make model building complex. These limitations can discourage both new users and developers from utilizing and improving these models. As a result, we are motivated to develop a user-friendly, Lagrangian thermo-mechanical numerical model that incorporates visco-elastoplastic rheology to simulate long-term tectonic processes like mountain building, mantle convection and so on. We introduce an ongoing project called LAGHOST (Lagrangian High-Order Solver for Tectonics), which is an MFEM-based tectonic solver. LAGHOST expands the capabilities of MFEM's LAGHOS mini-app. Currently, our solver incorporates constitutive equation, body force, mass scaling, dynamic relaxation, Mohr-Coulomb plasticity, plastic softening, Winkler foundation, remeshing, and remapping. To evaluate LAGHOST, we conducted four benchmark tests. The first test involved compressing an elastic box at a constant velocity, while the second test focused on the compaction of a self-weighted elastic column. To enable larger time-step sizes and achieve quasi-static solutions in the benchmarks, we introduced a fictitious density and implemented dynamic relaxation. This involved scaling the density factor and introducing a portion of force component opposing the previous velocity direction at nodal points. Our results exhibited good agreement with analytical solutions. Subsequently, we incorporated Mohr-Coulomb plasticity, a reliable model for predicting rock failure, into LAGHOST. We revisited the elastic box benchmark and considered plastic materials. By considering stress correction arising from plastic yielding, we confirmed that the updated solution from elastic guess aligned with the analytical solution. Furthermore, we applied LAGHOST to simulate the evolution of a normal fault, a significant tectonic phenomenon. To model normal fault evolution, we introduced strain softening on cohesion as the dominant factor based on geological evidence. Our simulations successfully captured the normal fault's evolution, with plastic strain localizing at shallow depths before propagating deeper. The fault angle reached approximately 60 degrees, in line with the Mohr-Coulomb failure theory.

---

#### Kevin Chung (LLNL)
#### *Data-Driven DG FEM Via Reduced Order Modeling and Domain Decomposition*
##### **February 6, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=CfRSzUOM0Ug"><img src="https://img.youtube.com/vi/CfRSzUOM0Ug/maxresdefault.jpg"></img></a>

Numerous cutting-edge scientific technologies originate at the laboratory scale, but transitioning them to practical industry applications can be a formidable challenge. Traditional pilot projects at intermediate scales are costly and time-consuming. Alternatives such as E-pilots can rely on high-fidelity numerical simulations, but even these simulations can be computationally prohibitive at larger scales. To overcome these limitations, we propose a scalable, component reduced order model (CROM) method. We employ Discontinuous Galerkin Domain Decomposition (DG-DD) to decompose the physics governing equation for a large-scale system into repeated small-scale unit components. Critical physics modes are identified via proper orthogonal decomposition (POD) from small-scale unit component samples. The computationally expensive, high-fidelity discretization of the physics governing equation is then projected onto these modes to create a reduced order model (ROM) that retains essential physics details. The combination of DG-DD and POD enables ROMs to be used as building blocks comprised of unit components and interfaces, which can then be used to construct a global large-scale ROM without data at such large scales. This method is demonstrated on the Poisson and Stokes flow equations, showing that it can solve equations about 15−40 times faster with only ∼ 1% relative error, even at scales 1000 times larger than the unit components. This research is ongoing, with efforts to apply these methods to more complex physics such as Navier-Stokes equation, highlighting their potential for transitioning laboratory-scale technologies to practical industrial use.

---

#### Brian Young
#### *A Full-Wave Electromagnetic Simulator for Frequency-Domain S-Parameter Calculations*
##### **January 9, 2024** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=uknQqYw-d0o"><img src="https://img.youtube.com/vi/uknQqYw-d0o/maxresdefault.jpg"></img></a>

Presented is an open-source and free full-wave electromagnetic simulator that addresses the engineering community’s need for the calculation of frequency-domain S-parameters. Two-dimensional port simulations are used to excite the 3D space and to extract S-parameters using modal projections. Matrix solutions are performed using complex computations. Features enabled by the MFEM library include adaptive mesh refinement, arbitrary order finite elements, and parallel processing using MPI. Implementation details are presented along with sample results and accuracy demonstrations.

---

#### Jesse Chan (Rice University)
#### *High order positivity-preserving entropy stable discontinuous Galerkin discretizations*
##### **December 5, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=x33D171lXjc"><img src="https://img.youtube.com/vi/x33D171lXjc/maxresdefault.jpg"></img></a>

High order discontinuous Galerkin (DG) methods provide high order accuracy and geometric flexibility, but are known to be unstable when applied to nonlinear conservation laws whose solutions exhibit shocks and under-resolved solution features. Entropy stable schemes improve robustness by ensuring that physically relevant solutions satisfy a semi-discrete cell entropy inequality independently of numerical resolution and solution regularization while retaining formal high order accuracy. In this talk, we will review the construction of entropy stable high order discontinuous Galerkin methods and describe approaches for enforcing that solutions are "physically relevant" (i.e., the thermodynamic variables remain positive).

---

#### Youngsoo Choi (LLNL)
#### *Physics-guided interpretable data-driven simulations*
##### **November 14, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=nWOC_BR3x-8"><img src="../img/videos/nWOC_BR3x-8-1280x720.png"></img></a>

Computationally demanding physical simulations often present a significant impediment to scientific and technological progress. Fortunately, recent advancements in machine learning (ML) and artificial intelligence have given rise to data-driven methods that can expedite these simulations. For instance, a well-trained 2D convolutional deep neural network can provide a 100,000-fold acceleration in solving complex problems like Richtmyer-Meshkov instability [[1](https://arxiv.org/abs/2208.11477)]. However, conventional black-box ML models lack the integration of fundamental physics principles, such as the conservation of mass, momentum, and energy. Consequently, they often run afoul of critical physical laws, raising concerns among physicists. These models attempt to compensate for the absence of physics information by relying on vast amounts of data. Additionally, they suffer from various drawbacks, including a lack of structure-preservation, computationally intensive training phases, reduced interpretability, and susceptibility to extrapolation issues. To address these shortcomings, we propose an approach that incorporates physics into the data-driven framework. This integration occurs at different stages of the modeling process, including the sampling and model-building phases. A physics-informed greedy sampling procedure minimizes the necessary training data while maintaining target accuracy [[2](https://arxiv.org/abs/2204.12005)]. A physics-guided data-driven model not only preserves the underlying physical structure more effectively but also demonstrates greater robustness in extrapolation compared to traditional black-box ML models. We will showcase numerical results in areas such as hydrodynamics [[3](https://arxiv.org/abs/2104.11404),[4](https://arxiv.org/abs/2009.11990)], particle transport [[5](https://doi.org/10.1016/j.jcp.2020.109845)], plasma physics, pore-collapse, and 3D printing to highlight the efficacy of these data-driven approaches. The advantages of these methods will also become apparent in multi-query decision-making applications, such as design optimization [[6](https://doi.org/10.1016/j.cma.2021.113813),[7](https://doi.org/10.1016/j.jcp.2020.109787)].

---

#### Ben Southworth (Los Alamos National Laboratory)
#### *Superior discretizations and AMG solvers for extremely anisotropic diffusion via hyperbolic operators*
##### **October 17, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=MZ9qPFbWw68"><img src="https://img.youtube.com/vi/MZ9qPFbWw68/maxresdefault.jpg"></img></a>

Heat conduction in magnetic confinement fusion can reach anisotropy ratios of 10^9-10^10, and in complex problems the direction of anisotropy may not be aligned with (or is impossible to align with) the spatial mesh. Such problems pose major challenges for both discretization accuracy and efficient implicit linear solvers. Although the underlying problem is elliptic or parabolic in nature, we argue that the problem is better approached from the perspective of hyperbolic operators. The problem is posed in a directional gradient first order formulation, introducing a directional heat flux along magnetic field lines as an auxiliary variable. We then develop novel continuous and discontinuous discretizations of the mixed system, using stabilization techniques developed for hyperbolic problems. The resulting block matrix system is then reordered so that the advective operators are on the diagonal, and the system is solved using AMG based on approximate ideal restriction (AIR), which is particularly efficient for upwind discretizations of advection. Compared with traditional discretizations and AMG solvers, we achieve orders of magnitude reduction in error and AMG iterations in the extremely anisotropic regime.

---

#### Natasha Sharma (University of Texas at El Paso)
#### *A Continuous Interior Penalty Method Framework for Sixth Order Cahn-Hilliard-type Equations with applications to microstructure evolution and microemulsions*
##### **July 18, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=5O4Uv9agXHU"><img src="https://img.youtube.com/vi/5O4Uv9agXHU/maxresdefault.jpg"></img></a>

The focus of this talk is on presenting unconditionally stable, uniquely solvable, and convergent numerical methods to solve two classes of the sixth-order Cahn-Hilliard-type equations. The first class arises as the so-called phase field crystal atomistic model of crystal growth, which has been employed to simulate a number of physical phenomena such as crystal growth in a supercooled liquid, crack propagation in ductile material, dendritic and eutectic solidification. The second class, henceforth referred to as Microemulsion systems (ME systems) appears as a model capturing the dynamics of phase transitions in ternary oil-water-surfactant systems in which three phases namely a microemulsion, almost pure oil, and almost pure water can coexist in equilibrium. ME systems have several applications ranging from enhanced oil recovery to the development of environmentally friendly solvents and drug delivery systems. Despite the widespread applications of these models, the major challenge impeding their use has been and continues to be a lack of understanding of the complex systems which they model. Thus, building computational models for these systems is crucial to the understanding of these systems. The presence of the higher order derivative in combination with a time-dependent process poses many challenges to the creation of stable, convergent, and efficient numerical methods approximating solutions to these equations. In this talk, we present a continuous interior penalty Galerkin framework for solving these equations and theoretically establish the desirable properties of stability, unique solvability, and first-order convergence. We close the talk by presenting the numerical results of some benchmark problems to verify the practical performance of the proposed approach and discuss some exciting current and future applications.

---

#### Freddie Witherden (Texas A&M University)
#### *FSSpMDM — Accelerating Small Sparse Matrix Multiplications by Run-Time Code Generation*
##### **June 20, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=dBiAImFDNUk"><img src="../img/videos/dBiAImFDNUk-1280x720.png"></img></a>

Small matrix multiplications are a key building block of modern
high-order finite element method solvers. Such multiplications describe the act
of applying a specific finite element operator onto a set of state vectors. The
small and irregular size of these multiplications makes them poor candidates for
generic matrix multiplication routines. Moreover, for elements with a tensor
product construction, the operators themselves can exhibit a significant degree
of sparsity. In this talk, I will describe the code generation strategies
employed by our Fixed Size Sparse Matrix-Dense Matrix (FSSpMDM) routine in
libxsmm and show how these result in performant operator kernels for prismatic
and hexahedral elements. Strategies will be described for both x86-64
(AVX2/AVX-512) and AARCH64 (NEON/SVE) instruction sets. Results will be
presented on recent Intel and Apple CPUs and compared against the well-known
GiMMiK C code generation library.

---

#### Frank Giraldo (Naval Postgraduate School)
#### *Using High-Order Element-Based Galerkin Methods to Capture Hurricane Intensification*
##### **May 16, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=yesKLcqYWZU"><img src="https://img.youtube.com/vi/yesKLcqYWZU/maxresdefault.jpg"></img></a>

Properly capture hurricane rapid intensification (where the winds
increase by 30 knots in the first 24 hours) remains challenging for atmospheric
models. The reason is that we need LES-type scales 𝒪(100m) which is still
elusive due to computational cost. In this talk, I describe the work that we are
doing in this area and how element-based Galerkin Methods are being used to
approximate spatial derivatives. I will also discuss the time-integration
strategy that we are exploring for this class of problems. In particular, we are
exploring process Multirate methods whereby each process in a system of
nonlinear partial different equations (PDEs) uses a time-integrator and
time-step commensurate with the wave-speed of that process. We have constructed
Multirate methods of any order using extrapolation methods. Along this same
idea, we have also developed a multi-modeling framework (MMF) designed to
replace the physical parameterizations used in weather/climate models. Our
approach is to view the coarse-scale and fine-scale models through the lens of
Variational Multi-Scale (VMS) methods in order to give MMF a more rigorous
mathematical foundation. Our end goal is to use MMF in order to better resolve
the inner core of hurricanes. In addition, I will show some results using flux
differencing discontinuous Galerkin Methods for constructing both Kinetic Energy
Preserving and Entropy Stable methods and discuss why we need scalable models in
order to achieve our goals.Our model, NUMA, is a 3D nonhydrostatic atmospheric
model that runs on large CPU clusters and on GPUs.

---

#### Leszek F. Demkowicz (University of Texas at Austin)
#### *Full Envelope DPG Approximation for Electromagnetic Waveguides. Stability and Convergence Analysis*
##### **April 25, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=HboMmtGvCW4"><img src="https://img.youtube.com/vi/HboMmtGvCW4/maxresdefault.jpg"></img></a>

The presented work started with a convergence and stability analysis for
the so-called full envelope approximation used in analyzing optical amplifiers
(lasers). The specific problem of interest was the simulation of Transverse
Mode Instabilities (TMI). The problem translates into the solution of a system
of two nonlinear time-harmonic Maxwell equations coupled with a transient
heat equation. Simulation of a 1 m long fiber involves the resolution of 10 M
wavelengths. A superefficient MPI/openMP hp FE code run on a supercomputer gets you
to the range of ten thousand wavelengths. The resolution of the additional
thousand wavelengths is done using an exponential ansatz e^{ikz} in the
z-coordinate. This results in a non-standard Maxwell problem.
The stability and convergence analysis for the problem has been restricted to
the linear case only. It turns out that the modified Maxwell problem is stable
if and only if the original waveguide problem is stable and the boundedness
below stability constants are identical. We have converged to the task of
determining the boundedness below constant.
The stability analysis started with an easier, acoustic waveguide problem.
Separation of variables leads to an eigenproblem for a self-adjoint
operator in the transverse plane (in x,y). Expansion of the solution
in terms of the corresponding eigenvectors leads then to a decoupled
system of ODEs, and a stability analysis for a two-point BVP for an ODE
parametrized with the corresponding eigenvalues. The L^2-orthogonality
of the eigenmodes and the stability result for a single mode, lead then
to the final result: the inverse boundedness below constant depends inversely
linearly upon the length L of the waveguide.
The corresponding stability for the Maxwell waveguide turned out to be
unexpectedly difficult. The equation is vector-valued so a direct separation
of variables is out to begin with. An exponential ansatz in z leads to
a non-standard eigenproblem involving an operator that is non-self
adjoint even for the easiest, homogeneous case. The answer to the problem
came from a tricky analysis of the eigenproblem combined with the perturbation
technique for perturbed self-adjoint operators. The use of perturbation
theory requires an assumption on the smallness of perturbation of
the dielectric constant (around a constant value) but with no additional
assumptions on its differentiability (discontinuities are allowed).
In the end, the final result is similar to that for the acoustic waveguide -
the boundedness below constant depends inversely linearly on L.

---

#### Joachim Schöberl (Vienna University of Technology)
#### *The Netgen/NGSolve Finite Element Software*
##### **March 28, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=3aYoeoNBq94"><img src="https://img.youtube.com/vi/3aYoeoNBq94/maxresdefault.jpg"></img></a>

In this talk we give an overview of the open source finite element software Netgen/NGSolve,
available from [www.ngsolve.org](https://www.ngsolve.org). We show how to setup various physical models using
FEniCS-like Python scripting. We discuss how we use NGSolve for teaching finite element methods, and how
recent research projects have contributed to the further development of the NGSolve software. Some recent
highlights are matrix-valued finite elements with applications in elasticity, fluid dynamics, and numerical
relativity. We show how the recently extended framework of linear operators allows the utilization of GPUs
for linear solvers, as well as time-dependent problems.

---

#### Vikram Gavini (University of Michigan)
#### *Fast, Accurate and Large-scale Ab-initio Calculations for Materials Modeling*
##### **March 7, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=K8Hl7udBvlg"><img src="https://img.youtube.com/vi/K8Hl7udBvlg/maxresdefault.jpg"></img></a>

Electronic structure calculations, especially those using density functional theory (DFT), have been very useful in understanding and predicting a wide range of materials properties. The importance of DFT calculations to engineering and physical sciences is evident from the fact that ~20% of computational resources on some of the world's largest public supercomputers are devoted to DFT calculations. Despite the wide adoption of DFT, the state-of-the-art implementations of DFT suffer from cell-size and geometry limitations, with the widely used codes in solid state physics being limited to periodic geometries and typical simulation domains containing a few hundred atoms.
This talk will present our recent advances towards the development of computational methods and numerical algorithms for conducting fast and accurate large-scale DFT calculations using adaptive finite-element discretization, which form the basis for the recently released [DFT-FE open-source code](https://github.com/dftfeDevelopers/dftfe). Details of the implementation, including mixed precision algorithms and asynchronous computing, will be presented. The computational efficiency, scalability and performance of DFT-FE will be presented, which demonstrates a significant outperformance of widely used plane-wave DFT codes.

---

#### Som Dutta (Utah State University)
#### *Quantifying the Potential of Covid-19 Transmission Across Scales: Using SEM based Navier-Stokes solver and the CEAT*
##### **February 7, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=qBTe46xu42Q"><img src="https://img.youtube.com/vi/qBTe46xu42Q/maxresdefault.jpg"></img></a>

The ongoing Covid-19 pandemic has redefined our understanding of respiratory infectious disease transmission. The primary modes of transmission of the SARS-CoV-2 virus has been identified to be airborne, with human generated respiratory aerosols being the main carrier of the virus. Understanding the dispersion of these aerosols/droplets generated during speaking and coughing, has helped quantify potential for transmission and design effective mitigation strategies.
Through my talk I will present how models at two ends of the spatio-temporal resolution spectrum helped quantify the physics and aid NASA Ames administrators design mitigation strategies. For the higher spatio-temporal resolution I will illustrate how the high-order SEM based Navier-Stokes solver Nek5000/NekRS was utilized to develop the models, including algorithms developed through CEED. I will present the two main modes of respiratory aerosol/droplet dispersal indoors, first at a shorter time-scale through expiratory events like coughing, and second at a longer time-scale through the room ventilation system induced flow and turbulence. At the other end of the spatio-temporal resolution, I will talk briefly about Covid-19 Exposure Assessment Tool (CEAT), a novel tool developed to account for multiple factors that affect transmission. I will end my talk by briefly discussing how we can bridge the scales and heterogeneities in the problem with the aid of cutting edge computing and data-driven methods, so that we are fully prepared for the next pandemic.
The work presented here has been facilitated by funding through DOE's National Virtual Biotechnology Laboratory (NVBL).

---

#### Stefan Henneking (University of Texas at Austin)
#### *Bayesian Inversion of an Acoustic-Gravity Model for Predictive Tsunami Simulation*
##### **January 10, 2023** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=wMZqz3AoL3E"><img src="https://img.youtube.com/vi/wMZqz3AoL3E/maxresdefault.jpg"></img></a>

To improve tsunami preparedness, early-alert systems and real-time monitoring are essential. We use a novel approach for predictive tsunami modeling within the Bayesian inversion framework. This effort focuses on informing the immediate response to an occurring tsunami event using near-field data observation. Our forward model is based on a coupled acoustic-gravity model (e.g., Lotto and Dunham, Comput Geosci (2015) 19:327—340). Similar to other tsunami models, our forward model relies on transient boundary data describing the location and magnitude of the seafloor deformation. In a real-time scenario, these parameter fields must be inferred from a variety of measurements, including observations from pressure gauges mounted on the seafloor. One particular difficulty of this inference problem lies in the accurate inversion from sparse pressure data recorded in the near-field where strong hydroacoustic waves propagate in the compressible ocean; these acoustic waves complicate the task of estimating the hydrostatic pressure changes related to the forming surface gravity wave. Our space-time model is discretized with finite elements in space and finite differences in time. The forward model incurs a high computational complexity, since the pressure waves must be resolved in the 3D compressible ocean over a sufficiently long time span. Due to the infeasibility of rapidly solving the corresponding inverse problem for the fully discretized space-time operator, we discuss approaches for using compact representations of the parameter-to-observable map.

---

#### Lin Mu (University of Georgia)
#### *An Efficient and Effective FEM Solver for Diffusion Equation with Strong Anisotropy*
##### **December 13, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=2b9XKH4lcHE"><img src="https://img.youtube.com/vi/2b9XKH4lcHE/maxresdefault.jpg"></img></a>

The Diffusion equation with strong anisotropy has broad applications. In this project, we discuss numerical solution of diffusion equations with strong anisotropy on meshes not aligned with the anisotropic vector field, focusing on application to magnetic confinement fusion. In order to resolve the numerical pollution for simulations on a non-anisotropy-aligned mesh and reduce the associated high computational cost, we developed a high-order discontinuous Galerkin scheme with an efficient preconditioner. The auxiliary space preconditioning framework is designed by employing a continuous finite element space as the auxiliary space for the discontinuous finite element space. An effective line smoother that can mitigate the high-frequency error perpendicular to the magnetic field has been designed by a graph-based approach to pick the line smoother that is approximately perpendicular to the vector fields when the mesh does not align with anisotropy. Numerical experiments for several benchmark problems are presented to validate the effectiveness and robustness.

---

#### Garth Wells (University of Cambridge)
#### *FEniCSx: design of the next generation FEniCS libraries for finite element methods*
##### **November 8, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=D-YcVd4-_2E"><img src="https://img.youtube.com/vi/D-YcVd4-_2E/maxresdefault.jpg"></img></a>

The [FEniCS Project](https://fenicsproject.org/) provides libraries for solving partial differential equations using the finite element method. An aim of the FEniCS Project has been to provide high-performance solver environments that closely mirror mathematical syntax, with the hypothesis that high-level representations means that solvers are faster to write, easier to debug, and can deliver faster runtime performance than is reasonably possible by hand. Using domain-specific languages and code generation techniques, arguably the FEniCS libraries delivered on these goals for a set of problems. However, over time limitations, including performance and extensibility, become clear and maintainability/sustainability became an issue. Building on experiences from the FEniCS libraries, I will present and discuss the design on the next generation of tools, FEniCSx. The new design retains strengths of the past approach, and addresses limitations using new designs and new tools. Solvers can be written in C++ or Python, and a number of design changes allow the creation of flexible, fast solvers in Python. In the second part of my presentation, I will discuss high-performance finite element kernels (limited to CPUs on this occasion), motivated by the Center for Efficient Exascale Discretizations 'bake-off' problems, and which would not have been possible in the original FEniCS libraries. Double, single and half-precision kernels are considered, and results include (i) the observation that kernels with vector intrinsics can be slower than auto-vectorised kernels for common cases, and (ii) a cache-aware performance model which is remarkably accurate in predicting performance across architectures.

---

#### Dennis Ogiermann (University of Bochum)
#### *Computing Meets Cardiology: Making Heart Simulations Fast and Accurate*
##### **September 13, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=h0tviC32kE8"><img src="https://img.youtube.com/vi/h0tviC32kE8/maxresdefault.jpg"></img></a>

Heart diseases are an ubiquitous societal burden responsible for a majority of deaths world wide. A central problem in developing effective treatments for heart diseases is the inherent complexity of the heart as an organ. From a modeling perspective, the heart can be interpreted as a biological pump involving multiple physical fields, namely fluid and solid mechanics, as well as chemistry and electricity, all interacting on different time scales. This multiphysics and multiscale aspect makes simulations inherently expensive, especially when approached with naive numerical techniques. However, computational models can be extraordinarily useful in helping us understanding how the healthy heart functions and especially how malfunctions influence different diseases. In this context, also information about possible weaknesses of therapies can be obtained to ultimately improve clinical treatment and decision support. In this talk, we will focus primarily on two important model classes in computational cardiology and their respective efficient numerical treatment without compromising significant accuracy. The first class is the problem of computing electrocardiograms (ECG) from electrical heart simulations. Since ECG measurements can give a wide range of insights about a wide range of heart diseases they offer suitable data to validate our electrophysiological models and verify our numerical schemes on organ-scale. Known numerical issues, arising in the context of electrophysiological models, will be reviewed. The second class addresses bidirectionally coupled electromechanical models and their efficient numerical treatment. Focus will be on a unified space-time adaptive operator splitting framework developed on top of MFEM which proves highly efficient so far for the investigated model classes while still preserving high accuracy.

---

#### Ricardo Vinuesa (KTH)
#### *Modeling and Controlling Turbulent Flows through Deep Learning*
##### **August 23, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=0_y70sNTcrY"><img src="https://img.youtube.com/vi/0_y70sNTcrY/maxresdefault.jpg"></img></a>

The advent of new powerful deep neural networks (DNNs) has fostered their application in a wide range of research areas, including more recently in fluid mechanics. In this presentation, we will cover some of the fundamentals of deep learning applied to computational fluid dynamics (CFD). Furthermore, we explore the capabilities of DNNs to perform various predictions in turbulent flows: we will use convolutional neural networks (CNNs) for non-intrusive sensing, i.e. to predict the flow in a turbulent open channel based on quantities measured at the wall. We show that it is possible to obtain very good flow predictions, outperforming traditional linear models, and we showcase the potential of transfer learning between friction Reynolds numbers of 180 and 550. We also discuss other modelling methods based on autoencoders (AEs) and generative adversarial networks (GANs), and we present results of deep-reinforcement-learning-based flow control.

---

#### Jeffrey Banks (RPI)
#### *Efficient Techniques for Fluid Structure Interaction: Compatibility Coupling and Galerkin Differences*
##### **July 26, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=l_Ds7jfTBUU"><img src="https://img.youtube.com/vi/l_Ds7jfTBUU/maxresdefault.jpg"></img></a>

Predictive simulation increasingly involves the dynamics of complex systems with multiple interacting physical processes. In designing simulation tools for these problems, both the formulation of individual constituent solvers, as well as coupling of such solvers into a cohesive simulation tool must be addressed. In this talk, I discuss both of these aspects in the context of fluid-structure interaction, where we have recently developed a new class of stable and accurate partitioned solvers that overcome added-mass instability through the use of so-called compatibility boundary conditions. Here I will present partitioned coupling strategies for incompressible FSI. One interesting aspect of CBC-based coupling is the occurrence of nonstandard and/or high-derivative operators, which can make adoption of the techniques challenging, e.g. in the context of FEM methods. To address this, I will also discuss our newly developed Galerkin Difference approximations, which may provide a natural pathway for CBCs in an FEM context. Although GD is fundamentally a finite element approximation based on a Galerkin projection, the underlying GD space is nonstandard and is derived using profitable ideas from the finite difference literature. The resulting schemes possess remarkable properties including nodal superconvergence and the ability to use large CFL-one time steps. I will also present preliminary results for GD discretizations on unstructured grids using MFEM.

---

#### Paul Fischer (UIUC/ANL)
#### *Outlook for Exascale Fluid Dynamics Simulations*
##### **June 21, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=WqrwDarTdss"><img src="https://img.youtube.com/vi/WqrwDarTdss/maxresdefault.jpg"></img></a>

We consider design, development, and use of simulation software for exascale computing, with a particular emphasis on fluid dynamics simulation. Our perspective is through the lens of the high-order code Nek5000/RS, which has been developed under DOE's Center for Efficient Exascale Discretizations (CEED). Nek5000/RS is an open source thermal fluids simulation code with a long development history on leadership computing platforms—it was the first commercial software on distributed memory platforms and a Gordon Bell Prize winner on Intel's ASCII Red. There are a myriad of objectives that drive software design choices in HPC, such as scalability, low-memory, portability, and maintainability. Throughout, our design objective has been to address the needs of the user, including facilitating data analysis and ensuring flexibility with respect to platform and number of processors that can be used. When running on large-scale HPC platforms, three of the most common user questions are: How long will my job take? How many nodes will be required? Is there anything I can do to make my job run faster? Additionally, one might have concerns about storage, post-processing (Will I be able to analyze the results? Where?), and queue times. This talk will seek to answer several of these questions over a broad range of fluid-thermal problems from the perspective of a Nek5000/RS user. We specifically address performance with data for NekRS on several of the DOE's pre-exascale architectures, which feature AMD MI250X or NVIDIA V100 or A100 GPUs.

---

#### Mike Puso (LLNL)
#### *Topics in Immersed Boundary and Contact Methods: Current LLNL Projects and Research*
##### **May 24, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=RasTXV6IYC0"><img src="https://img.youtube.com/vi/RasTXV6IYC0/maxresdefault.jpg"></img></a>

Many of the most interesting phenomena in solid mechanics occurs at material interfaces. This can be in the form of fluid structure interaction, cracks, material discontinuities, impact etc. Solutions to these problems often require some form of immersed/embedded boundary method or contact or combination of both. This talk will provide a brief overview of different lab efforts in these areas and presents some of the current research aspects and results using from LLNL production codes. Technically speaking, the methods discussed here all require Lagrange multipliers to satisfy the constraints on the interface of overlapping or dissimilar meshes which complicates the solution. Stability and consistency of Lagrange multiplier approaches can be hard to achieve both in space and time. For example, the wrong choice of multiplier space will either be over-constrained and/or cause oscillations at the material interfaces for simple statics problems. For dynamics, many of the basic time integration schemes such as Newmark's method are known to be unstable due to gaps opening and closing. Here we introduce some (non-Nitsche) stabilized multiplier spaces for immersed boundary and contact problems and a structure preserving time integration scheme for long time dynamic contact problems. Finally, I will describe some on-going efforts extending this work.

---

#### Robert Chiodi (UIUC)
#### *CHyPS: An MFEM-Based Material Response Solver for Hypersonic Thermal Protection Systems*
##### **April 16, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=Z7jJZ1Z5gz0"><img src="https://img.youtube.com/vi/Z7jJZ1Z5gz0/maxresdefault.jpg"></img></a>

The University of Illinois at Urbana-Champaign’s Center for Hypersonics and Entry Systems Studies has developed a material response solver, named CHyPS, to predict the behavior of thermal protection systems for hypersonic flight. CHyPS uses MFEM to provide the underlying discontinuous Galerkin spatial discretization and linear solvers used to solve the equations. In this talk, we will briefly present the physics and corresponding equations governing material response in hypersonic environments. We will also include a discussion on the implementation of a direct Arbitrary Lagrangian-Eulerian approach to handle mesh movement resulting from the ablation of the material surface. Results for standard community test cases developed at a series of Ablation Workshop meetings over the past decade will be presented and compared to other material response solvers. We will also show the potential of high-order solutions for simulating thermal protection system material response.

---

#### Tamas Horvath (Oakland University)
#### *Space-Time Hybridizable Discontinuous Galerkin with MFEM*
##### **March 29, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=v8-EubYMT-A"><img src="../img/videos/v8-EubYMT-A-1280x720.png"></img></a>

Unsteady partial differential equations on deforming domains appear in many real-life scenarios, such as wind turbines, helicopter rotors, car wheels, free-surface flows, etc. We will focus on the space-time finite element method, which is an excellent approach to discretize problems on evolving domains. This method uses discontinuous Galerkin to discretize both in the spatial and temporal directions, allowing for an arbitrarily high-order approximation in space and time. Furthermore, this method automatically satisfies the geometric conservation law, which is essential for accurate solutions on time-dependent domains. The biggest criticism is that the application of space-time discretization increases the computational complexity significantly. To overcome this, we can use the high-order accurate Hybridizable or Embedded discontinuous Galerkin method. Numerical results will be presented to illustrate the applicability of the method for fluid flow around rigid bodies.

---

#### Tobin Isaac (Georgia Tech)
#### *Unifying the Analysis of Geometric Decomposition in FEEC*
##### **March 22, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=edK62yPUtIs"><img src="https://img.youtube.com/vi/edK62yPUtIs/maxresdefault.jpg"></img></a>

Two operations take function spaces and make them suitable for finite element computations. The first is the construction of trace-free subspaces (which creates "bubble" functions) and the second is the extension of functions from cell boundaries into cell interiors (which create edge functions with the correct continuity): together these operations define the _geometric decomposition_ of a function space. In finite element exterior calculus (FEEC), these two operations have been treated separately for the two main families of finite elements: full polynomial elements and trimmed polynomial elements. In this talk we will see how one constructor of trace-free functions and one extension operator can be used for both families, and indeed for all differential forms. We will also examine the practicality of these two operators as tools for implementing geometric decompositions in actual finite element codes.

---

#### Raphaël Zanella (UT Austin)
#### *Axisymmetric MFEM-Based Solvers for the Compressible Navier-Stokes Equations and Other Problems*
##### **March 1, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=qCW60wWmv4Y"><img src="https://img.youtube.com/vi/qCW60wWmv4Y/maxresdefault.jpg"></img></a>

An axisymmetric model leads, when suitable, to a substantial cut in the computational cost with respect to a 3D model. Although not as accurate, the axisymmetric model allows to quickly obtain a result which can be satisfying. Simple modifications to a 2D finite element solver allow to obtain an axisymmetric solver. We present MFEM-based parallel axisymmetric solvers for different problems. We first present simple axisymmetric solvers for the Laplacian problem and the heat equation. We then present an axisymmetric solver for the compressible Navier-Stokes equations. All solvers are based on H^1-conforming finite element spaces. The correctness of the implementation is verified with convergence tests on manufactured solutions. The Navier-Stokes solver is used to simulate axisymmetric flows with an analytical solution (Poiseuille and Taylor-Couette) and an air flow in a plasma torch geometry.

---

#### Robert Carson (LLNL)
#### *An Overview of ExaConstit and Its Use in the ExaAM Project*
##### **February 1, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=I0kTJdR8oZU"><img src="https://img.youtube.com/vi/I0kTJdR8oZU/maxresdefault.jpg"></img></a>

Additively manufactured (AM) parts are becoming increasingly more popular in industry, so a growing need exists to help expedite the certifying process of parts. The ExaAM project seeks to help this process by producing a workflow to model the AM process from the melt pool process all the way up to the part scale response by leveraging multiple physics codes run on upcoming exascale computing platforms. As part of this workflow, ExaConstit is a next-generation quasi-static, solid mechanics FEM code built upon MFEM used to connect local microstructures and local properties within the part scale response. Within this talk, we will first provide an overview of ExaConstit, how we have ported it over to the GPU, and some performance numbers on a number of different platforms. Next, we will discuss how we have leveraged MFEM and the FLUX workflow to run hundreds of high-fidelity simulations on Summit in-order to generate the local properties needed to drive the part scale simulation in the ExaAM workflow. Finally, we will show case a few other areas ExaConstit has been used in.

---

#### Guglielmo Scovazzi (Duke)
#### *The Shifted Boundary Method: An Immersed Approach for Computational Mechanics*
##### **January 20, 2022** | [FEM@LLNL Seminar Series](https://mfem.org/seminar)

<a class="youtube" href="https://www.youtube.com/watch?v=WJ5dAhOR6Gg"><img src="../img/videos/WJ5dAhOR6Gg-1280x720.png"></img></a>

Immersed/embedded/unfitted boundary methods obviate the need for continual re-meshing in many applications involving rapid prototyping and design. Unfortunately, many finite element embedded boundary methods are also difficult to implement due to the need to perform complex cell cutting operations at boundaries, and the consequences that these operations may have on the overall conditioning of the ensuing algebraic problems. We present a new, stable, and simple embedded boundary method, named “shifted boundary method” (SBM), which eliminates the need to perform cell cutting. Boundary conditions are imposed on a surrogate discrete boundary, lying on the interior of the true boundary interface. We then construct appropriate field extension operators, by way of Taylor expansions, with the purpose of preserving accuracy when imposing the boundary conditions. We demonstrate the SBM on large-scale solid and fracture mechanics problems; thermomechanics problems; porous media flow problems; incompressible flow problems governed by the Navier-Stokes equations (also including free surfaces); and problems governed by hyperbolic conservation laws.

</div><div class="col-md-12"  markdown="1">

## Conferences & Talks

---

</div><div class="col-md-6"  markdown="1">

#### Tzanio Kolev (LLNL)
#### *MFEM: Accelerating Efficient Solution of PDEs at Exascale*
##### **March 20, 2025** | [Banff International Research Station for Mathematical Innovation and Discovery](https://www.birs.ca/events/2025/5-day-workshops/25w5441)
<a class="youtube" href="https://www.birs.ca/events/2025/5-day-workshops/25w5441/videos/watch/202503201053-Kolev.html"><img src="../img/videos/birs-kolev-march2025-1280x720.png"></img></a>

Tzanio Kolev presented at the Banff International Research Station's (BIRS) workshop on [Geometric Mechanics Formulations for Continuum Mechanics](https://www.birs.ca/events/2025/5-day-workshops/25w5441). Modern GPU-based exascale architectures require rethinking of the numerical algorithms used in large-scale PDE-based applications. These architectures favor algorithms, such as high-order finite elements, that expose fine-grain parallelism and maximize the ratio of floating-point operations to energy intensive data movement. He presented an overview of MFEM, a scalable library for high-order finite element discretization of PDEs on general unstructured grids that employs partial assembly and matrix-free algorithms to power a wide variety of HPC applications. Our approach to efficient operator evaluation is based on a decomposed representation of the finite element operator, that factors a bilinear form into a series of sparse and dense components corresponding to the parallelism, mesh topology, basis, geometry, and pointwise physics in the problem. This exposes several layers of parallelism, enables the use of batched dgemms and tensor contractions, and only requires quadrature point values to be assembled for computing the action. The "partial assembly" formulation is a natural fit for modern HPC hardware because it results both in less (nearly optimal) computation and less (optimal) data movement compared to assembling a global sparse matrix, therefore increasing performance and reducing time to solution. In addition to discussing MFEM's capabilities and algorithms, the talk demonstrated their impact in several large-scale applications from the US Department of Energy.

---

#### Tzanio Kolev (LLNL)
#### *Advancing Computational Science with High-Order Finite Elements*
##### **February 12, 2025** | [SIAM Activity Group on Supercomputing](https://siag-sc.org)
<a class="youtube" href="https://youtu.be/Fa_KqW7np14"><img src="https://img.youtube.com/vi/Fa_KqW7np14/maxresdefault.jpg"></img></a>

The demand for modeling and simulation in large-scale computational science has consistently driven the development of new numerical algorithms that are tailored to new architectures. For example, exascale architectures favor algorithms, such as high-order finite elements, that expose fine-grain parallelism and maximize the ratio of floating-point operations to energy intensive data movement. In [this talk](https://siag-sc.org/advancing-computational-science-with-high-order-finite-elements.html) we review recent work on GPU-oriented algorithms and software for high-order meshing, discretizations and solvers, and demonstrate their impact in several large-scale applications from the US Department of Energy.

SIAM-SC's Supercomputing Spotlights is a new webinar series featuring short presentations that highlight the impact and successes of HPC.

---

#### Tzanio Kolev (LLNL)
#### *PDE Simulations on Unstructured Grids with Finite Element Discretizations*
##### **March 15, 2023** | [IPAM at UCLA](https://www.ipam.ucla.edu/programs/long-programs/new-mathematics-for-the-exascale-applications-to-materials-science/)

<a class="youtube" href="https://www.youtube.com/watch?v=lJl1_LkyU1g"><img src="https://img.youtube.com/vi/lJl1_LkyU1g/maxresdefault.jpg"></img></a>

LLNL computational mathematician Tzanio Kolev presented an overview of MFEM as part of the long program on *New Mathematics for the Exascale: Applications to Materials Science* at the Institute for Pure and Applied Mathematics.

---

#### Vladimir Tomov (LLNL)
#### *Finite Element Algorithms and Research Topics in ALE Hydrodynamics*
##### **November 17, 2022** | [Texas A&M University-Corpus Christi Department of Math & Statistics](https://www.tamucc.edu/science/departments/math-and-statistics/index.php)

<a class="youtube" href="https://www.youtube.com/watch?v=WrV_rB4pAnE"><img src="https://img.youtube.com/vi/WrV_rB4pAnE/maxresdefault.jpg"></img></a>

LLNL computational mathematician Vladimir Tomov discussed high-order finite element methods research, development, and application in the context of shock hydrodynamics simulations. The method is based on an Arbitrary Lagrangian-Eulerian (ALE) formulation consisting of separate Lagrangian, mesh optimization, and remap phases. The presentation addressed the following topics: Lagrangian shock hydrodynamics on curved meshes; multi-material closure models; coupling to multigroup radiation diffusion; optimization, r-adaptivity, and surface fitting of high-order meshes; advection-based remap with nonlinear sharpening of material interfaces; synchronization between the max/min bounds of primal and conservative fields during remap; computationally efficient finite element kernels based on partial assembly and sum factorization. The talk also covered the existing methods followed by a discussion about the outstanding research challenges and ongoing work to address them.

</div><div class="col-md-6"  markdown="1">

#### Aaron Fisher (LLNL) and collaborators
#### *Unstructured Meshes with MFEM/PUMI*
##### **August 9, 2022** | [ATPESC 2022](https://extremecomputingtraining.anl.gov/agenda-2022/)
<a class="youtube" href="https://youtu.be/1TCi9CccNHo"><img src="https://img.youtube.com/vi/1TCi9CccNHo/maxresdefault.jpg"></img></a>

Presented at the Argonne Training Program on Extreme-Scale Computing 2022.

---

#### John Camier (LLNL)
#### *All-Out Kernel Fusion: Reaching Peak Performance Faster in High-Order Finite Element Simulations*
##### **March 21–24, 2022** | [NVIDIA GTC22](https://www.nvidia.com/gtc/)

<a class="youtube" href="https://www.youtube.com/watch?v=M2a1eW9XMJQ"><img src="https://img.youtube.com/vi/M2a1eW9XMJQ/maxresdefault.jpg"></img></a>

LLNL research scientist John Camier described recent improvements of high-order finite element CUDA kernels that can reduce the time-to-solution by a factor of 10. Augmenting traditional compiler representations with a general mathematical description enables a sustainable way to generate optimized kernels, matching the peak performance of hand-tuned CUDA code. Such intermediate graph-based representation provides significant potential for optimization, both in terms of minimizing the number of kernel launches and in reducing the memory bandwidth. Camier also presented results on single and multiple GPUs that demonstrate significant reduction in the local problem size required to reach peak performance, leading to faster time-to-solution in finite element applications.

---

#### Tzanio Kolev (LLNL)
#### *Efficient Finite Element Discretizations for Exascale Applications*
##### **February 25, 2021** | [ExCALIBUR SLE 3 workshop](https://excalibur-sle.github.io/)

<a class="youtube" href="https://www.youtube.com/watch?v=lsBSctsSMFY"><img src="../img/videos/lsBSctsSMFY-1280x720.png"></img></a>

ExCALIBUR SLE (Exascale Computing for System-Level Engineering) is a Design and Development Working Group that brings together working groups of experts from computer science, mathematics and engineering to address the challenge of how to simulate coupled physical process at a system level on future exascale systems.

---

#### Tzanio Kolev (LLNL), Mark Shephard (RPI), and Cameron Smith (RPI)
#### *Unstructured Meshing Technologies*
##### **August 6, 2018** | [ATPESC 2018](https://extremecomputingtraining.anl.gov/)

<a class="youtube" href="https://www.youtube.com/watch?v=Zh6pFjkmr0g"><img src="https://img.youtube.com/vi/Zh6pFjkmr0g/maxresdefault.jpg"></img></a>

Presented at the Argonne Training Program on Extreme-Scale Computing 2018.
Slides for this presentation are available [here](https://extremecomputingtraining.anl.gov/files/2018/08/ATPESC_2018_Track-4_5_8-6_11am_Kolev-Shephard-Smith-Unstructured_Meshing_Technologies.pdf).

---

#### Tzanio Kolev (LLNL) and Mark Shephard (RPI)
#### *Unstructured Meshing Technologies*
##### **August 7, 2017** | [ATPESC 2017](https://extremecomputingtraining.anl.gov/)

<a class="youtube" href="https://www.youtube.com/watch?v=eJ6hRN7TeEU"><img src="https://img.youtube.com/vi/eJ6hRN7TeEU/maxresdefault.jpg"></img></a>

Presented at the Argonne Training Program on Extreme-Scale Computing 2017.
Slides for this presentation are available [here](https://extremecomputingtraining.anl.gov/files/2017/08/ATPESC_2017_Track-4_07_8-7_1145am_Kolev-Shephard-Unstructured_Mesh_Technologies.pdf).

---

#### Tzanio Kolev (LLNL) and Mark Shephard (RPI)
#### *Conforming & Nonconforming Adaptivity for Unstructured Meshes*
##### **August 7, 2017** | [ATPESC 2017](https://extremecomputingtraining.anl.gov/)

<a class="youtube" href="https://www.youtube.com/watch?v=RLIZWXggXqU"><img src="https://img.youtube.com/vi/RLIZWXggXqU/maxresdefault.jpg"></img></a>

Presented at the Argonne Training Program on Extreme-Scale Computing 2017.
Slides for this presentation are available [here](https://extremecomputingtraining.anl.gov/files/2017/08/ATPESC_2017_Track-4_13_8-7_630pm_Kolev-Shephard-Adaptivity_for_Unstructured_Meshes.pdf).

</div><div class="col-md-12"  markdown="1">

## MFEM Workshop 2025

---

</div><div class="col-md-6"  markdown="1">

#### Will Pazner (Portland State)
#### *Welcome and Overview*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)

<a class="youtube" href="https://youtu.be/mLq6F0JwEfQ"><img src="https://img.youtube.com/vi/mLq6F0JwEfQ/maxresdefault.jpg"></img></a>

Will Pazner of Portland State University kicked off the event with an overview of the workshop agenda, participant demographics, and community resources.

---

#### Tzanio Kolev (LLNL)
#### *The State of MFEM*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)

<a class="youtube" href="https://youtu.be/MiBT-MHz3SE"><img src="https://img.youtube.com/vi/MiBT-MHz3SE/maxresdefault.jpg"></img></a>

MFEM project lead Tzanio Kolev described the project’s past, present, and future with an emphasis on its key capabilities, examples, and mini-apps. Kolev also highlighted the growth of the global community as well as features developed during 2025.

---

#### Veselin Dobrev (LLNL)
#### *Recent Developments*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/eoG9BACT8xk"><img src="https://img.youtube.com/vi/eoG9BACT8xk/maxresdefault.jpg"></img></a>

Veselin Dobrev of LLNL detailed the project’s recent developments including C++17 requirements, meshing and discretization improvements, enhanced GPU support, and updated solvers.

---

#### Stefan Henneking (UT Austin)
#### *Real-Time Bayesian Inference at Extreme Scale*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/cIHR7PnN9sw"><img src="https://img.youtube.com/vi/cIHR7PnN9sw/maxresdefault.jpg"></img></a>

Stefan Henneking of UT Austin presented a Bayesian inversion-based digital twin that employs acoustic pressure data from seafloor sensors, along with 3D coupled acoustic-gravity wave equations, to infer earthquake-induced spatiotemporal seafloor motion in real time and forecast tsunami propagation toward coastlines for early warning with quantified uncertainties. The target is the Cascadia subduction zone, with one billion parameters. Computing the posterior mean alone would require 50 years on a 512 GPU machine. Instead, exploiting the shift invariance of the parameter-to-observable map and devising novel parallel algorithms, we induce a fast offline-online decomposition. The offline component requires just one adjoint wave propagation per sensor; using MFEM, the team scaled this part of the computation to the full El Capitan system (43,520 GPUs) with 92% weak parallel efficiency. Moreover, given real-time data, the online component exactly solves the Bayesian inverse and forecasting problems in 0.2 seconds on a modest GPU system, a ten-billion-fold speedup.

---

#### Thomas Helfer and Clément Introïni (CEA)
#### *MFEM/MGIS and SLOTH*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/VzHeuxrie68"><img src="https://img.youtube.com/vi/VzHeuxrie68/maxresdefault.jpg"></img></a>

Thomas Helfer and Clément Introïni presented two applications developed at the French Atomic Commission in the Nuclear Fuel Department, MFEM-MGIS and SLOTH: MFEM/MGIS aims at providing a general-purpose quasistatic thermomechanical solver coupling MFEM and MFront, a code generation tool handling complex mechanical behaviours. Several examples of simulations were discussed, including crack propagation in brittle media using a micromorphic approach and computations at the microstructural scale performed in the context of the Opera-HPC European project. SLOTH is an open-source, multiphase-field, multicomponent framework dedicated to studying fuel behavior at different scales, from nominal operating conditions to severe accident conditions. It is based on the two main phase-field models, Cahn-Hilliard and Allen-Cahn, and offers a suite of features for performing multiphysics simulations, including phase-field, thermal diffusion, multicomponent diffusion, and CALPHAD thermodynamic calculations. This presentation provided a general overview of SLOTH, with a particular focus on the code architecture, the main physical systems modeled, recent and ongoing developments regarding code performance, and multiphysics couplings.

---

#### Matt Chandler (CFMS Services Ltd)
#### *Bounce: An HPC-Scale Elastodynamic Solver*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/pGfOqpm3HbQ"><img src="https://img.youtube.com/vi/pGfOqpm3HbQ/maxresdefault.jpg"></img></a>

Matt Chandler (CFMS Services Ltd) presented the Bounce solver. In ultrasonic non-destructive evaluation (NDE), components are inspected using high frequency elastic waves to determine fitness for service without causing damage or destruction in the process. This is a highly valuable tool for many industrial applications: in the aerospace and energy industries, bespoke components are produced for use in situations where safety is critical. Technicians must therefore have a high confidence that any flaws which are introduced in manufacturing or during service will be identified, which requires large quantities of high fidelity data to qualify inspection methods. Further, with the increasing use of data-intensive processing methods such as machine learning, this requirement is compounded. As real flaws are rare, it is difficult and often infeasible to produce large amounts of data from genuinely defective components. CFMS have therefore been developing an explicit elastodynamic solver using MFEM to simulate ultrasonic inspection. Relying on the integration of MFEM with MPI, this has allowed the deployment of this solver for HPC-scale simulations, evaluating large models on the scale of metres, up to 1 billion elements. Additionally, materials with anisotropic elastic properties have been modelled to simulate inspections of high-performance materials including composite and titanium. Complex forcing profiles have also been implemented to study the interaction of an ultrasonic wave with arbitrary embedded flaws. In this talk, an overview of these applications was discussed.

---

#### John Camier (LLNL)
#### *A Guided Tour of MFEM GPU Kernel Optimization Techniques*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/_sRXcYk66ko"><img src="https://img.youtube.com/vi/_sRXcYk66ko/maxresdefault.jpg"></img></a>

LLNL collaborator John Camier’s presentation explores a variety of kernel optimization strategies for MFEM, leveraging its GPU abstraction layer to achieve high performance on AMD and NVIDIA GPUs. Focusing on the Cascadia application code, he detailed the journey toward optimal implementations, highlighting techniques to navigate compiler possibilities and to unlock architectural opportunities. The discussion provides practical insights for enhancing finite element computations in high-performance computing environments. Joint work with Veselin Dobrev (LLNL), Stefan Henneking (UT Austin), Tzanio Kolev (LLNL), and Jiqun Tu (NVIDIA).

---

#### 2025 Student Lightning Talks
#### *Session 1*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/fNvSZiJLcMM"><img src="https://img.youtube.com/vi/fNvSZiJLcMM/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2025 workshop page](workshop25.md) for abstracts.

- Patrick Saber (Penn State): "An Explicit Description of Implementation of 4D, H(div)-conforming Simplicial Finite Elements in MFEM"
- Matthew Blomquist (UC Merced): "Characteristic Bending - A Robust Advection Scheme for Incompressible Flows"
- Ramin Pahnabi (Brigham Young University): "High-order Space–Time Finite Element Simulations of Fluid Mechanics Using MFEM"

---

#### 2025 Student Lightning Talks
#### *Session 2*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/GIMKHkU7m90"><img src="https://img.youtube.com/vi/GIMKHkU7m90/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2025 workshop page](workshop25.md) for abstracts.

- Topher Eyre (Brigham Young University): "Parameter Extraction from Electromagnetic Eigenmode Simulations of Multimodal Cavities using MFEM"
- Tyler Fara (Oregon State University): "A Stable FEM Framework for Coupled PDE–ODE Bioheat Models with Nonlinear Boundary Conditions"
- Barry Fadness (Portland State University): "Algebraic Hybridization for the Darcy Problem"
- Anthony Kolshorn (Portland State University): "Implementation of IMEX Integrators in MFEM with Examples"

---

#### 2025 Student Lightning Talks
#### *Session 3*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/8OChIOPRfPM"><img src="https://img.youtube.com/vi/8OChIOPRfPM/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2025 workshop page](workshop25.md) for abstracts.

- Rushan Zhang (Georgia Tech): "Structure-preserving Transfer of Grad-Shafranov Equilibria to Magnetohydrodynamic Solvers"
- Leonardo Molinari (Emory University): "A Domain-Decomposition Framework for Multiphysics Biomedical Modeling: Application to Cardiac Radiofrequency Ablation"
- Vimarsh Sathia (UIUC): "AD-aware Compiler Optimizations in Enzyme MLIR"

---

#### Julian Andrej (LLNL)
#### *dFEM: Differentiating Large-Scale Finite Element Applications with MFEM*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/ulgFLxXqmz4"><img src="https://img.youtube.com/vi/ulgFLxXqmz4/maxresdefault.jpg"></img></a>

LLNL's Julian Andrej presented a detailed look into the recent developments of Automatic Differentiation (dFEM) in MFEM which leverages modern compiler framework techniques of the LLVM project. The presentation concluded with exciting new experiments as well as news about recent developments.

---

#### Joseph Signorelli (UIUC)
#### *Particles in MFEM*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/oL8ThrRqRVw"><img src="https://img.youtube.com/vi/oL8ThrRqRVw/maxresdefault.jpg"></img></a>

Joseph Signorelli (University of Illinois at Urbana-Champaign) discussed particles in MFEM. Accurately and efficiently modeling billions of particles computationally at-scale is essential for research in a wide range of fields such as electromagnetics and fluid dynamics. This talk introduced a new scalable particle tracking framework in MFEM. Key features are discussed including (i) support for an arbitrary number of “fields” (vector data of any vector dimension), “tags” (integer data), and a global identifier associated with each particle, (ii) rebalancing of particle data across MPI ranks, (iii) seamless integration with existing MFEM data structures such as Vector, making it easy to leverage GPU acceleration, and (iv) IO functionality for visualizing particle trajectories in GLVis and ParaView. Example usage was demonstrated through new and improved miniapps, including an electromagnetics example and a new incompressible Navier-Stokes particle solver.

---

#### Christopher Vogl (LLNL)
#### *Coupling MFEM with Structured Mesh Libraries*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/MONG1T7YXb8"><img src="https://img.youtube.com/vi/MONG1T7YXb8/maxresdefault.jpg"></img></a>

LLNL's Christopher Vogl discussed coupling MFEM with structured mesh libraries. When solving partial differential equations, scientific software libraries typically target either structured mesh or unstructured mesh approaches. Recent investment in those libraries has resulted in powerful capabilities; however, users are typically restricted to one of the two meshing approaches. With multiphysics application needs in mind, recent work removes that restriction by developing features in the MFEM library to enable coupling with structured mesh libraries. One such feature is the ability to transfer fields between the element-based adaptive mesh refinement framework in MFEM and the patched-based AMR framework in structured mesh libraries. Another feature is the generalization of the 2:1 AMR capability in MFEM to support the N:1 refinement common in structured mesh libraries. To showcase these features, this demo included results coupling MFEM with the PISALE library and coupling MFEM with the AMReX library.

---

#### Hugh Carson (AWS Center for Quantum Computing)
#### *Electromagnetic Simulation with Palace*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/y8wgFts5Juo"><img src="https://img.youtube.com/vi/y8wgFts5Juo/maxresdefault.jpg"></img></a>

Hugh Carson (AWS Center for Quantum Computing) described the Palace solver, a 3D electromagnetics solver built within the AWS Center for Quantum Computing and making use of the MFEM and libCEED projects for efficient large-scale solving. In this talk he introduced Palace, its capabilities, and recent developments.

---

#### Jaewook Lee (TU Wien)
#### *Spline-Based Framework for Fluid-Structure-Contact Interaction Modeling*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/7aE7lIBdWLM"><img src="https://img.youtube.com/vi/7aE7lIBdWLM/maxresdefault.jpg"></img></a>

Jaewook Lee (TU Wien) presented a framework for modeling the secondary shear-zone in orthogonal cutting as a fluid–structure–contact interaction problem. The structural solver, built on MFEM’s NURBS discretization, is coupled to an in-house fluid solver. He highlighted how MFEM’s modular architecture enabled our spline-based extensions and their seamless integration into the coupled process. This work provides a starting point for exploring complex multiphysics phenomena in the orthogonal cutting contact zone.

</div><div class="col-md-6"  markdown="1">

#### Jan Nikl (LLNL)
#### *Framework for Hybridization of Mixed Systems in MFEM*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/1H8WI0itwdY"><img src="https://img.youtube.com/vi/1H8WI0itwdY/maxresdefault.jpg"></img></a>

LLNL's Jan Nikl introduced the framework for mixed systems in MFEM, which enables an easy construction of such systems for problems from hydrodynamics, thermodynamics, electromagnetics and other disciplines. It also enables automatic elimination of the discontinuous potentials or fluxes to reduce the size of the discrete system. However, the key feature of the framework is the single-line hybridization procedure, which weakly enforces continuity of the total flux, reducing the whole problem to only a discrete system for the trace variables defined on the skeleton of the mesh. This reformulation offers manyfold benefits in terms of more efficient preconditioning, increased stability and performance. Usage of the framework is shown on multiple examples spanning from steady-state diffusion to time resolved convection-diffusion problems. Additionally, new extensions and features are summarized, like reconstruction of the superconvergent quantities or support for systems of equations.

---

#### Ketan Mittal (LLNL)
#### *A Method for Bounding High-Order Functions*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/7sIrIJmUEYI"><img src="https://img.youtube.com/vi/7sIrIJmUEYI/maxresdefault.jpg"></img></a>

LLNL's Ketan Mittal introduced a novel method for bounding high-order multi-dimensional polynomials in finite element approximations. The method involves precomputing optimal piecewise-linear bounding boxes for polynomial basis functions, which can then be used to locally bound any combination of these basis functions. This approach can be applied to any element/basis type at any approximation order and can be evaluated efficiently on-the-fly in simulations. He also presented some recent developments to high-order mesh optimization in MFEM. These include a technique for tangential relaxation on curved boundaries, detecting mesh validity through bounds on the determinant of the Jacobian of the nodal position function, and a PDE-constrained approach for r-adaptivity that improves mesh quality to reduce error in the PDE solution.

---

#### Vladimir Tomov (LLNL)
#### *Remap Through Interpolation and Optimization*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/LlShUFat_bY"><img src="https://img.youtube.com/vi/LlShUFat_bY/maxresdefault.jpg"></img></a>

LLNL's Vladimir Tomov introduced a novel field remap method and its application to multimaterial Arbitrary Lagrangian–Eulerian (ALE) hydrodynamics. Given an initial and a final mesh, we first perform a direct interpolation in physical space. This step is computationally practical thanks to recent advances in GPU-accelerated interpolation routines provided by the GSLIB library. The interpolation produces bounded fields with low diffusion but does not guarantee conservation. To recover conservation while maintaining physical bounds, we apply two complementary optimization strategies. The first uses interior-point methods implemented in C. Petra's HiOp optimization library. The second, based on B. Keith's Proximal Galerkin framework, performs optimization in a latent space that inherently enforces bounds without explicit constraints. The approach achieves minimal diffusion for finite element fields of arbitrary order and supports direct remapping of integration-point quantities, eliminating the need for projection onto finite element spaces. It also circumvents long-standing difficulties in synchronizing primal variables and conserved quantities inherent to advection-based remap methods. We demonstrate results on standard 2D and 3D benchmarks as well as full ALE hydrodynamics simulations.

---

#### Syun'ichi Shiraiwa (PPPL)
#### *Radio-Frequency Wave Simulation in Hot Magnetized Plasma*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/-oJ9cgYWenc"><img src="https://img.youtube.com/vi/-oJ9cgYWenc/maxresdefault.jpg"></img></a>

As Syun'ichi Shiraiwa (Princeton Plasma Physics Laboratory) explained, the dielectric response of plasma with finite temperature is non-local, due to freely moving charged particles. For the finite element method, such a non-locality presents significant challenges, in both assembling and solving a linear system. In fact, the majority of radio-frequency wave simulation for fusion plasmas based on finite elements, to date, uses a some-sort of localized response. In our previous work (presented in the 2023 workshop), we proposed to utilize the numerical techniques to solve the fractional differential equation, in order to introduce the non-local dielectric response in the Maxwell equations. We demonstrated that such an approach can reproduce an expected propagation pattern of the electron Bernstein wave that can exist only when the plasma response is non-local. This work generalize the previous work. We start from a dielectric response of a uniform magnetized Maxwellian plasma, and we construct a semi-differential form of dielectric currents. At this point, the expression contains non-locality as perpendicular and parallel wave numbers. Then, we transform them to a set of PDEs using directional Laplacians. This approach yields a more generalized differential operator for the dielectric response, which can be used to simulate a variety of waves in fusion plasmas. We also discuss an approach to guarantee the self-adjointness of the operator, when plasma is loss-less. Using the new operator, 2D simulations of various waves in tokamak plasmas will be presented.

---

#### Alexander Blair (UK Atomic Energy Authority)
#### *MFEM in MOOSE*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/o5YZnw587HA"><img src="https://img.youtube.com/vi/o5YZnw587HA/maxresdefault.jpg"></img></a>

Alexander Blair (UK Atomic Energy Authority) gave this talk. In order to suitably assess complex components in challenging multiphysics environments, engineers must have access to performant, scalable simulation tools with simple user interfaces for design qualification. Earlier this year, support for MFEM as an available back-end was added to the large-scale open-source FE simulation framework MOOSE through a collaborative effort between UKAEA, STFC, and INL, enabling MOOSE's extensive user community to assemble and solve FE multiphysics problems on GPU architectures with MOOSE for the first time. In this talk, he presented an overview of MOOSE's current MFEM capabilities, show examples tackling thermal, electromagnetic, and solid mechanics use-cases, and outline our future plans for extending MFEM support in MOOSE for non-linear problems.

---

#### Tucker Hartland (LLNL)
#### *A Scalable Interior-Point Gauss-Newton Method*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/vKXhtSMTChQ"><img src="https://img.youtube.com/vi/vKXhtSMTChQ/maxresdefault.jpg"></img></a>

LLNL's Tucker Hartland presented a scalable method for large-scale PDE- and bound-constrained optimization. Such problems are a means to learn unknown aspects of PDE-based models. It is assumed that such model uncertainty is mathematically manifest in an unknown spatially distributed parameter field, ρ(x). Bound-constraints ρ(x)≥ρℓ(x) are a natural means to introduce additional knowledge of an unknown parameter field, e.g., nonnegativity of a diffusivity parameter field. Bound-constraints are, however, the source of additional computational challenges as they introduce complementarity conditions into the nonlinear optimality system. We utilize a robust, full-space, interior-point method to solve the optimization problem. In order to avoid the computational costs required to regularize the inertia of the linearized optimality system matrix, use a Gauss-Newton search direction. He discussed two related preconditioned Krylov-subspace solution strategies for said linear system. He showed that the number of preconditioned Krylov-subspace iterations is independent of not only discretization but also the ill-conditioning that notoriously plagues interior-point linear systems. He concluded with parallel scaling results on a nonlinear elliptic and linear parabolic PDE- and bound-constrained optimization example problems. The results were generated with a native implementation of the computational framework that makes extensive use of MFEM, a scalable C++ finite element library.

---

#### Socratis Petrides (LLNL)
#### *AMG with Filtering*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/4DFOH6-C6zU"><img src="https://img.youtube.com/vi/4DFOH6-C6zU/maxresdefault.jpg"></img></a>

Socratis Petrides (LLNL) gave this talk. Large-scale contact mechanics simulations are crucial in many engineering fields such as structural design and manufacturing. In the case of frictionless contact, the problems can be modeled by minimizing an energy functional; however, they are often nonlinear, non-convex, and become harder to solve with higher mesh resolution. In this work, we employ a Newton-based interior-point (IP) filter line-search method; an effective approach for large-scale constrained optimization. While this method converges rapidly, each iteration requires solving a large saddle-point linear system that becomes ill-conditioned as the optimization process converges to the optimizer, largely due to IP treatment of the contact constraints. Such ill-conditioning can hinder scalability and increase iteration counts as the mesh is refined. To address this challenge, we introduce a novel preconditioner, AMG with Filtering (AMGF), tailored to the Schur complement of the saddle-point system. Building on the classical algebraic multigrid (AMG) solver, routinely used for large-scale elasticity problems, we add a specialized subspace correction to filter the near null space components arising from the enforcement of contact interface constraints. Through theoretical analysis and numerical experiments on various linear and nonlinear contact problems, we showcase that the proposed solver demonstrates mesh-independent convergence and is robust to the ill-conditioning that notoriously plagues IP methods. These results indicate that the proposed preconditioner makes contact mechanics simulations more tractable and broadens the applicability of Newton-based IP methods in challenging engineering scenarios. More generally, the approach is well suited for problems, optimization or otherwise, where standard solvers perform well except on a low-dimensional subspace, such as those arising from localized constraints, interface conditions or model heterogeneities. This makes the method widely applicable beyond contact mechanics and constrained optimization.

---

#### David Williams (Penn State)
#### *Quadrature Procedures for 4D Applications and Beyond*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/H4JM_akcWOM"><img src="https://img.youtube.com/vi/H4JM_akcWOM/maxresdefault.jpg"></img></a>

David Williams (Penn State) gave this talk. Quadrature (i.e. numerical integration) is a frequently overlooked aspect of finite element methods. In this talk, he discussed the importance of quadrature, and the advantages/disadvantages of various quadrature procedures for hypercubic and simplicial finite elements. We are particularly concerned with unexpected pathologies related to numerical stability and accuracy, which arise for applications in dimensions 4D to 7D. This topic is relevant for researchers who are interested in solving space-time problems consisting of three spatial dimensions and one temporal dimension (3D+t problems), as well as radiation transport problems consisting of three spatial dimensions, three phase-space dimensions, and one temporal dimension (3D+3D+t) problems.

---

#### Ziheng Yu (Cambridge University)
#### *MFEM in Glacier Isostatic Adjustment*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/XTuyP0d8Dxw"><img src="https://img.youtube.com/vi/XTuyP0d8Dxw/maxresdefault.jpg"></img></a>

Ziheng Yu (Cambridge University) presented this research. Glacial isostatic adjustment (GIA) couples solid-Earth deformation, self-gravitation, and sea-level change—but the gravitational potential lives on an unbounded exterior, while our meshes do not. This talk presented MFEM-based treatments that bring the “infinite domain” into finite computations with controlled accuracy and stability. Yu outlined a compact, linearized GIA formulation (an elasticity–gravity core with optional rotation, sea level, and viscoelastic effects) and focus on three exterior closures for self-gravitation: (1) a Dirichlet-to-Neumann operator that enforces the exact exterior decay on a spherical outer boundary; once computed, it can be reused across solves and iterations; (2) a multipole continuation that represents the exterior field with spherical harmonics and injects it as a modification to the RHS, providing tunable accuracy and diagnostic access to modes; and (3) an infinite-element approach that captures far-field decay in a mapped radial layer. These methods are benchmarked against the "very-large-domain" fallback, showing why boundary operators win on both accuracy and cost. He also demonstrated a linearized gravity problem driven by a prescribed displacement field, illustrating how these operators integrate into forward and adjoint workflows in MFEM.

---

#### Sandilya Kambampati (Intact Solutions)
#### *Scalable Deployment of MFEM for Generative Design and Additive Manufacturing*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/eK_QYNK7ORs"><img src="https://img.youtube.com/vi/eK_QYNK7ORs/maxresdefault.jpg"></img></a>

Sandilya Kambampati (Intact Solutions) discussed the integration of MFEM within Intact.Simulation, a high-performance platform for generative design and additive manufacturing (AM). Intact.Simulation virtually eliminates manual pre-processing by enabling mesh-free analysis of extreme geometries and heterogeneous material models through commercial plugins and cloud services. The project seeks to deliver scalable, high-fidelity finite element analysis (FEA) for AM applications by leveraging MFEM’s capabilities, including immersed discretizations, advanced integration schemes, and support for high-performance computing. Our initial focus is on feasibility: embedding MFEM to automate grid generation, quadrature enforcement, and boundary condition handling. The overall goal is to scale the solution to handle industrial-grade nonlinear and viscoelastic models on non-conforming meshes. The anticipated outcomes of this project include optimized lattice-structured components for aerospace, defense, and medical sectors, thus accelerating adoption of AM technologies via robust generative design and simulation workflows.

---

#### Pierson Guthrey (LLNL)
#### *Finite Element Tensor Network Solvers for High Dimensional PDE*
##### **September 10-11, 2025** | [MFEM Workshop 2025](workshop25.md)
<a class="youtube" href="https://youtu.be/1gCK-AFHSBA"><img src="https://img.youtube.com/vi/1gCK-AFHSBA/maxresdefault.jpg"></img></a>

Pierson Guthrey of LLNL gave this talk. High-dimensional kinetic equations, such as those arising in radiation transport and Vlasov models, present significant computational challenges due to the curse of dimensionality. He presented a novel framework that combines the MFEM finite element library with the BoBa tensor network package to construct finite element tensor network solvers for these complex systems. He further discussed the architectural design for coupling finite element discretizations with tensor network representations, enabling efficient handling of high-dimensional state spaces.

</div><div class="col-md-12"  markdown="1">

## MFEM Workshop 2024

---

</div><div class="col-md-6"  markdown="1">

#### Aaron Fisher  (LLNL)
#### *Welcome and Overview*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/NX_PNUCdf2w"><img src="https://img.youtube.com/vi/NX_PNUCdf2w/maxresdefault.jpg"></img></a>

Aaron Fisher of LLNL kicked off the event with an overview of the workshop agenda, participant demographics, and community resources.

---

#### Tzanio Kolev (LLNL)
#### *The State of MFEM*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://www.youtube.com/watch?v=uqjR-yr3ggs"><img src="../img/videos/uqjR-yr3ggs-1280x720.png"></img></a>

MFEM project lead Tzanio Kolev described the project’s past, present, and future with an emphasis on its key capabilities, examples, and mini-apps. Kolev also highlighted the growth of the global community as well as features developed during 2024.

---

#### Veselin Dobrev (LLNL)
#### *Recent Developments*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/9ee8e9KXDuU"><img src="https://img.youtube.com/vi/9ee8e9KXDuU/maxresdefault.jpg"></img></a>

Veselin Dobrev of LLNL detailed the project’s recent developments including meshing and discretization improvements, GPU acceleration and partial/full assembly support, new examples and mini-apps, and more. He also highlighted functionality such as anisotropic refinement, conforming H1 spaces, square pyramid shaped elements, and hybridized discontinuous Galerkin solutions.

---

#### Máté Kovács (Braid Technologies)
#### *Rust Wrapper for MFEM*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/4X8Q06kKcFA"><img src="https://img.youtube.com/vi/4X8Q06kKcFA/maxresdefault.jpg"></img></a>

Rust is quickly emerging as a modern alternative to C++ for systems and performance-critical programming. With a user-centered design, "batteries included" philosophy around tooling, and principled approach to correctness, Rust holds a lot of potential to make complex libraries easier to use. Building a Rust wrapper for MFEM would achieve most of the benefits of a rewrite at a fraction of the effort. By showcasing this prototype, I hope to convince you that creating and maintaining a Rust wrapper for MFEM is a worthy goal. I will further argue that the small modifications to the C++ API that may be necessary to reach optimal integration with Rust would also improve the usability for C++.

---

#### Adrian Butscher (Autodesk Research)
#### *Geometrically Constrained Level Set Topology Optimization Using a Novel Hilbert Space Extension Method*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/Xqt_pVMe05Y"><img src="https://img.youtube.com/vi/Xqt_pVMe05Y/maxresdefault.jpg"></img></a>

We propose an approach for level-set based topology optimization which pairs conventional free-form shape updates with highly constrained shape updates along a user-specified part of the shape boundary. It is intended for the optimal design of shapes where certain parts of the shape boundary are required to preserve their geometry, up to well-defined parametric variations such as translations, rotations, and scalings. For instance, our approach could be used to optimize a shape that must include a circular aperture of optimal radius to accommodate a pin joint to another shape. Our approach allows us to optimize both the free-form geometry of the shape, as well as the position, orientation, and scale of the circular aperture. To generate the shape updates we construct a velocity field over the entire design space and transport the level-set function defining the shape along the field at each iteration. We construct this velocity field using a novel constrained Hilbert space extension (C-HSE) method that expands upon existing Hilbert space extension methods by incorporating the affine motion constraints into the variational problem. As a result, the C-HSE method generates a velocity field for the entire design domain that constitutes a descent direction for a user-specified optimization objective function, while ensuring that all constraints are met. The C-HSE allows multiple distinct regions to have different constraints, with many possible constraint types such as translation, rotation and scaling (or all three simultaneously). We show results on a variety of geometrically constrained boundary conditions on some canonical problems.

---

#### Ketan Mittal (LLNL)
#### *Interpolation at Arbitrary Points in High-Order Meshes on GPUs*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/jVQvPvgNr9I"><img src="https://img.youtube.com/vi/jVQvPvgNr9I/maxresdefault.jpg"></img></a>

Robust and scalable arbitrary point interpolation is required in the finite element method and spectral element method for querying the partial differential equation solution at points of interest in the domain, comparison of solution between different meshes, and Lagrangian particle tracking. This is a challenging problem, particularly for high-order unstructured meshes partitioned in parallel with MPI, as it requires identifying the element that overlaps a given point and computing the reference space coordinates inside the element corresponding to the point. We present a robust and efficient way to address this problem for large-scale high-order meshes. First, a combination of globally partitioned and processor-local maps are used to determine a list of candidate MPI ranks and element pairs that could contain the point. Next, element-wise bounding boxes are used to further narrow down the list of candidate elements. Finally, Newton's method with trust region-based approach is used to invert the affine map for the candidate elements and determine the reference space coordinates corresponding to the point. Since GPU-based architectures have demonstrated to accelerate computational analyses using meshes with tensor-product elements, specialized kernel have been developed to effect the arbitrary point search and interpolation on GPUs. We demonstrate the effectiveness of this approach using various high-order meshes.

---

#### 2024 Student Lightning Talks
#### *Part 1*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)
<a class="youtube" href="https://youtu.be/DXM9_HAk13Y"><img src="https://img.youtube.com/vi/DXM9_HAk13Y/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2024 workshop page](workshop24.md) for abstracts.

- Julian Lüken (University of Antwerp): “Simulating Atom Probe Tomography Using MFEM”
- Aditya Parik (Utah State University): “Arbitrary Point Search and Interpolation on Surface Meshes”
- Gabriel Pinochet-Soto (Portland State University): “Exploring Generalized Jacobi Preconditioners and Smoothers in MFEM”

---

#### 2024 Student Lightning Talks
#### *Part 2*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)
<a class="youtube" href="https://youtu.be/X0hZ2N01gbs"><img src="https://img.youtube.com/vi/X0hZ2N01gbs/maxresdefault.jpg"></img></a>

The following students presented lightning talks in this video. See the [2024 workshop page](workshop24.md) for abstracts.

- Matthew Blomquist (University of California Merced): “Semi-Lagrangian Characteristic Reconstruction and Projection for Transport under Incompressible Velocity Fields”
- Paul Moujaes (Technical University Dortmund): “Clip and Scale Limiting for Remapping H1 Velocity Fields in Lagrangian Hydrodynamics Simulations”
- Arjun Vijaywargiya (University of Notre Dame): “High Order Computation of MFC Barycenters with MFEM”
- Yi Zong (Tsinghua University): “FP16 Acceleration in Structured Multigrid Preconditioner for Real-World Problems”

---

#### Yu Leng (Los Alamos National Laboratory)
#### *Arbitrary Order Virtual Element Methods for High-Order Phase-Field Modeling of Dynamic Fracture*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)
<a class="youtube" href="https://youtu.be/R1WC2RO6B7Q"><img src="https://img.youtube.com/vi/R1WC2RO6B7Q/maxresdefault.jpg"></img></a>

Accurate modeling of fracture nucleation and propagation in brittle and ductile materials subjected to dynamic loading is important in predicting material damage and failure under extreme conditions. Phase-field fracture models have garnered a lot of attention in recent years due to their success in representing damage and fracture processes in a wide class of materials and under a variety of loading conditions. Second-order phase-field fracture models are by far the most popular among researchers (and increasingly, among practitioners), but fourth-order models have started to gain broader acceptance since their more recent introduction. The exact solution corresponding to these high-order phase-field fracture models has higher regularity. Thus, numerical solutions of the model equations can achieve improved accuracy and higher spatial convergence rates. In this work, we develop a virtual element framework for the high-order phase-field model of dynamic fracture. The virtual element method (VEM) can be regarded as a generalization of the classical finite element method. In addition to many other desirable characteristics, the VEM allows computing on polytopal meshes. Here, we use H1-conforming virtual elements and the generalized-α time integration method for the momentum balance equation, and adopt H2-conforming virtual elements for the high-order phase-field equation. We verify our virtual element framework using classical quasi-static benchmark problems and demonstrate its capabilities with the aid of numerical simulations of dynamic fracture in brittle materials.

---

#### Michael Tupek (LLNL)
#### *Automatic Parameter Sensitivities in Serac for Engineering Applications*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/KSQg-QE4Mpw"><img src="https://img.youtube.com/vi/KSQg-QE4Mpw/maxresdefault.jpg"></img></a>

We present a framework for automatically calculating sensitivities for both topology and shape design optimization workflows. Building on MFEM infrastructure, we provide abstractions for quickly specifying, solving, coupling, and differentiating new PDEs for engineering applications. Recent developments in Serac include: highly robust nonlinear solvers, integration of the Tribol library for contact enforcement, coupled thermal-mechanics, differentiable material model library, and checkpointing for transient adjoint calculations.

---

#### Jan Nikl (LLNL)
#### *Hybridization of Convection-Diffusion Systems in MFEM*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/xLe-zF-W994"><img src="https://img.youtube.com/vi/xLe-zF-W994/maxresdefault.jpg"></img></a>

Convection-diffusion systems are likely the most common class of partial differential equations appearing in practically all different applications. However, their mixed formulation typically suffers from prohibitively high computational costs and difficult preconditioning, especially close to the steady state where the system becomes a saddle point problem. The hybridization technique offers an appealing answer to these issues. The new framework for mixed systems enables single-line hybridization, reducing the problem to face traces of the total flux only. Solution of such system is then inexpensive, and preconditioning becomes nearly trivial. Non-linear convection is also supported with the action-based regime of operation. Description of the mechanism as well as code examples to show ease of usage are presented.

---

#### Vladimir Tomov (LLNL)
#### *Miniapps for Shock Hydro, Field Remap, and Mesh Optimization*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/EGFBm7A5S6o"><img src="https://img.youtube.com/vi/EGFBm7A5S6o/maxresdefault.jpg"></img></a>

This presentation discusses recent advancements, research, and exploratory work in the MFEM miniapps for shock hydrodynamics (Laghos), field remap (Remhos), and mesh optimization. For shock hydro, we present the implementation of slip wall boundary conditions for curved domains, along with research involving material interfaces using the shifted interface method or cut-element integration through Algoim and moments-based integration. In the field remap miniapp, we cover developments in stabilized remap for continuous fields, interface sharpening techniques, and matrix-free methods for GPU execution. Lastly, we explore recent progress in mesh optimization, including surface fitting and its GPU implementation, tangential relaxation, automatic differentiation (AD) for complex objective functionals, enhanced metric theory and quality metrics, and hpr-adaptivity for the mesh representation. While some of these advancements are public, general methods that can be applied across various practical miniapps, others are exploratory, demonstrating how the miniapps can serve as a starting point for research in specific areas.

</div><div class="col-md-6"  markdown="1">

#### Hui-Chia Yu (Michigan State University)
#### *Battery Electrode Simulation Toolkit using MFEM (BESFEM)*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/JY3r6JESv6c"><img src="https://img.youtube.com/vi/JY3r6JESv6c/maxresdefault.jpg"></img></a>

Conventional sharp-interface simulations require mesh systems conformal to the domain of interest for solving governing equations. Our research team employs an alternative approach, the smoothed boundary method (SBM), that utilizes a continuous domain function to describe geometries and reformulate governing equations. This formulation enables solving governing equations on a regular Cartesian grid, eliminating the need for body-conforming meshes. We have been developing an Open-Source Battery Electrode Simulation Toolkit using MFEM (BESFEM). This toolkit integrates the SBM approach on the MFEM solver library (a product of the DOE's Exascale Computing Project). To enhance accuracy and computational efficiency, our team leverage MFEM's built-in adaptive mesh refinement (AMR) functionality, where elements near SBM diffuse interfaces are multilevel refined. BESFEM will be made fully available as a research and education tool for the battery science and materials science communities.

---

#### Dylan Copeland (LLNL)
#### *Sparse, Approximate Quadrature for Acceleration of Isogeometric Analysis & ROMs*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/rhd665deQvQ"><img src="https://img.youtube.com/vi/rhd665deQvQ/maxresdefault.jpg"></img></a>

Numerical integration for assembly of FEM systems typically employs quadrature rules selected for the polynomial order of basis functions in each element. In some cases, a much sparser rule can maintain accuracy. We present an algebraic method for constructing sparse rules, by formulating a constraint system of states required to be integrated accurately. A nonnegative least squares solver finds a sparse, approximate solution to this constraint system, yielding a quadrature rule with fewer points. One application we demonstrate is isogeometric analysis, where a NURBS FEM space is defined on patches consisting of many elements. Setup times are greatly accelerated, by using patch-wise integration with sum factorization and reduced quadrature rules constructed on patches. Another area of application is reduced order models (ROM), where the FEM system is restricted to a reduced POD basis formed from training data. Instead of hyper-reduction methods such as DEIM, the empirical quadrature procedure (EQP) can be used to accelerate ROM simulations with a sparse quadrature rule in the reduced subspace. We demonstrate this on several benchmark problems in the Laghos miniapp and show that energy conservation is maintained.

---

#### Jacob Spainhour (CU Boulder)
#### *Robust Containment Queries over Collections of Parametric Curves via Generalized Winding Numbers*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/rk_NfKkbVe0"><img src="https://img.youtube.com/vi/rk_NfKkbVe0/maxresdefault.jpg"></img></a>

The containment query is an important geometric primitive in many multiphysics applications. For example, when initializing multimaterial Arbitrary Lagrangian-Eulerian (ALE) simulations, we often need to determine whether arbitrary quadrature points from the background mesh are inside or outside the regions associated with each material. However, existing methods require expensive refinement to accurately capture curved regions. At the same time, many methods are wholly incompatible with user-defined geometries that contain geometric and numeric gaps and/or self-intersections. In this work, we develop a containment query for 2D regions defined by rational Bezier curves that operates directly on curved objects. Our method relies on the generalized winding number (GWN), a mathematical construction that can be evaluated for each curve independently, making the derived containment query robust to non-watertightness. We use an adaptive algorithm to compute the GWN field exactly, which permits fast evaluation for points considered "distant" to the curve while being numerically stable for points that are arbitrarily close. Overall, this classification scheme greatly expands the types of bounding geometry that can be used directly in shaping applications without the need for otherwise expensive repair techniques. If time permits, we will also discuss our extensions of this idea to 3D shapes defined by parametric surfaces.

---

#### Alexander Blair (UK Atomic Energy Authority)
#### *Platypus: An Open-Source Application for MFEM Problem Set-Up and Assembly in the MOOSE Framework*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)
<a class="youtube" href="https://youtu.be/gTdB6eLRd8I"><img src="https://img.youtube.com/vi/gTdB6eLRd8I/maxresdefault.jpg"></img></a>

The large-scale open-source finite element simulation framework MOOSE has built an extensive user community around its capabilities in solving large-scale FE problems across a wide range of physics domains whilst maintaining a simple interface for users. However, it currently lacks support for problem set-up and solution on GPU architectures, due in part to its default finite element library backend libMesh, restricting the range of facilities that it may effectively leverage. Here we present Platypus, an open-source MOOSE application under development for the massively parallel multiphysics simulations of finite element problems using the MFEM finite element library, supporting problem assembly and solves on both CPU and GPU architectures. We shall show some initial results on simple thermal and electromagnetic test problems and outline our development plans for supporting upcoming experiments at UKAEA at the HIVE and CHIMERA facilities.

---

#### Qi Tang (Georgia Institute of Technology)
#### *An Adaptive Newton-Based Free-Boundary Grad-Shafranov Solver*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)
<a class="youtube" href="https://youtu.be/Lpm0qOdhVpI"><img src="https://img.youtube.com/vi/Lpm0qOdhVpI/maxresdefault.jpg"></img></a>

Equilibriums in magnetic confinement devices result from force balancing between the Lorentz force and the plasma pressure gradient. In an axisymmetric configuration like a tokamak, such an equilibrium is described by an elliptic equation for the poloidal magnetic flux, commonly known as the Grad-Shafranov equation. It is challenging to develop a scalable and accurate free-boundary Grad-Shafranov solver, since it is a fully nonlinear optimization problem that simultaneously solves for the magnetic field coil current outside the plasma to control the plasma shape. In this work, we develop a Newton-based free-boundary Grad-Shafranov solver using adaptive finite elements and preconditioning strategies. The free-boundary interaction leads to the evaluation of a domain-dependent nonlinear form of which its contribution to the Jacobian matrix is achieved through shape calculus. The optimization problem aims to minimize the distance between the plasma boundary and specified control points while satisfying two non-trivial constraints, which correspond to the nonlinear finite element discretization of the Grad-Shafranov equation and a constraint on the total plasma current involving a nonlocal coupling term. The linear system is solved by a block factorization, and AMG is called for sub-block elliptic operators. The unique contributions of this work include the treatment of a global constraint, preconditioning strategies, nonlocal reformulation, and the implementation of adaptive finite elements. It is found that the resulting Newton solver is robust, successfully reducing the nonlinear residual to 1e-6 and lower in a small handful of iterations while addressing the challenging case to find a Taylor state equilibrium where conventional Picard-based solvers fail to converge.

---

#### Dohyun Kim (Brown University)
#### *SiMPL Method: A Fast and Simple Method for Density-Based Topology Optimization*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)
<a class="youtube" href="https://youtu.be/4Tg4OyqBXlw"><img src="https://img.youtube.com/vi/4Tg4OyqBXlw/maxresdefault.jpg"></img></a>

This talk will present a new first-order method for density-based topology optimization called SiMPL: Sigmoidal Mirror descent with Projected Lagrangian. This method delivers point-wise bound preserving density fields at every iteration. The design updates are based only on the first-order derivative information of the objective function, significantly simplifying practical implementations. We accelerate this method with adaptive step size and back-tracking line search. We numerically verified the mesh-independent behavior of the SiMPL method and observed significantly faster convergence compared to other popular first-order optimization algorithms for topology optimization. To outline the general applicability of the technique, we also include examples with (self-load) compliance minimization and compliant mechanism problems.

---

#### Mathias Schmidt (LLNL)
#### *Level-Set Topology Optimization with PDE Generated Conformal Meshes*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/q3qCPVLJXn0"><img src="https://img.youtube.com/vi/q3qCPVLJXn0/maxresdefault.jpg"></img></a>

 The promise of topology optimization (TO) is to provide engineers with a systematic computational tool to support the development of optimal designs. A shortcoming of classic density based multi-material TO designs is the nebulous interphase region between materials, which leads to inaccurate response predictions in these very regions. In contrast, designs based on boundary and interface regions, rather than interphase regions, yield accurate response predictions. Level-set based TO is an example of such; however, the analysis of the response often requires repeated mesh generation or non-standard finite element computations. We present a solely PDE-based, level-set topology optimization approach in which geometries are described through the iso-contour of one or multiple level-set fields which are discretized over a mesh. The nodal heights serve as the design parameters. The governing field equations are discretized by a conformal discretization over a separate “analysis” mesh. In the optimization, the “analysis” mesh is morphed such that its boundary and interfaces conform with the isocontours of the LS fields. The mesh morphing is performed using the Target-Matrix Optimization Paradigm (TMOP) approach. Our TMOP formulation is a PDE-based mesh morphing operation which aims to improve the interface conformity while preserving mesh quality. Design sensitivities of the optimization cost and constraint functions with respect to all design level-set fields are computed through an adjoint approach which accounts for the mesh morphing process. The proposed analysis and optimization framework is based on MFEM, a free, lightweight, scalable C++ library for finite element methods which supports the optimization of large-scale problems. We investigate the robustness of the proposed optimization methodology by solving two- and three-dimensional multi-material optimization problems involving linear diffusion and elasticity. We discuss the advantages and challenges of our approach with regards to the mesh morphing process. LS regularization techniques are employed to produce a well-behaved mesh morphing problem throughout the optimization. Finally, select aspects and challenges of our approach with respect to parallel computing and processor decomposition are discussed.

 ---

#### Milan Holec (Xcimer)
#### *Predictive Modeling of the World's Most Powerful Fusion Laser at Xcimer*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/vzpHeLb1QVs"><img src="https://img.youtube.com/vi/vzpHeLb1QVs/maxresdefault.jpg"></img></a>

According to the techno-economic studies, the ultraviolet Xcimer lasers offer the most straightforward path to the commercial fusion given the lowest J/$ price and their capacity to withstand MJ laser pulses, a fluence when the traditional solid state lasers break. We present our vision on how to model the future laser system spanning the micro-scales at 248nm laser wavelength and macro-scales at tens of meters of the actual laser beamline, where MFEM allows us to design a computationally efficient and accurate discretization based on mathematical details which we will describe in the presentation.

---

#### Yohann Dudouit (LLNL)
#### *Mitigating Rays-Effect in Phase-Space Advection with Matrix-Free HD DG Methods*
##### **October 22-24, 2024** | [MFEM Workshop 2024](workshop24.md)

<a class="youtube" href="https://youtu.be/mC3tIq56FXU"><img src="https://img.youtube.com/vi/mC3tIq56FXU/maxresdefault.jpg"></img></a>

The mitigation of the rays-effect in phase-space advection problems is a critical challenge in deterministic transport simulations, particularly when using traditional methods that struggle with numerical artifacts. In this work, we propose a novel high-dimensional matrix-free discontinuous Galerkin (DG) approach designed to address the rays-effect by fully discretizing phase space, including velocity components, up to six dimensions. This methodology avoids the excessive computational cost associated with Monte Carlo simulations while offering a deterministic alternative that preserves accuracy and scalability. A key component of our approach is the use of advanced coordinate transformations, which optimize the coordinate system to minimize the rays-effect by aligning the coordinate system with the net flux. Our matrix-free formulation minimizes memory usage and improves computational efficiency by avoiding the assembly of large sparse matrices, a critical factor when scaling to high-dimensional problems. Numerical experiments demonstrate the effectiveness of this approach in reducing rays-effect artifacts, providing a robust and scalable solution for high-dimensional transport problems.

</div><div class="col-md-12"  markdown="1">

## MFEM Workshop 2023

---

</div><div class="col-md-6"  markdown="1">

#### Aaron Fisher (LLNL)
#### *Welcome and Overview*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=wgx0e8mdKu8"><img src="https://img.youtube.com/vi/wgx0e8mdKu8/maxresdefault.jpg"></img></a>

Aaron Fisher of LLNL kicked off the event with an overview of the workshop agenda, participant demographics, and community resources.

---

#### Tzanio Kolev (LLNL)
#### *The State of MFEM*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=95OJe5DjjkA"><img src="https://img.youtube.com/vi/95OJe5DjjkA/maxresdefault.jpg"></img></a>

MFEM principal investigator Tzanio Kolev described the project’s past, present, and future with an emphasis on its key capabilities (including adaptive mesh refinement, GPU support, and FEM operator decomposition and partial assembly), examples, and mini-apps. Kolev also highlighted the growth of the global community as well as features included in the recent v4.5 software release.

---

#### Veselin Dobrev (LLNL)
#### *Recent Developments*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=1FCP0T5oIeE"><img src="https://img.youtube.com/vi/1FCP0T5oIeE/maxresdefault.jpg"></img></a>

Veselin Dobrev of LLNL detailed the project’s recent developments including sub-mesh extraction, linear form assembly on GPUs, coefficient evaluation on GPUs, new mini-apps and examples, Windows 2022 CI testing on GitHub, and more. He also summarized MFEM’s integrations with other software libraries and the team’s engagements with the Extreme-scale Scientific Software Development Kit, SciDAC, and the FASTMath Institute.

---

#### Sebastian Grimberg (AWS)
#### *Palace: PArallel LArge-scale Computational Electromagnetics*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=jSuFUdLc8i0"><img src="https://img.youtube.com/vi/jSuFUdLc8i0/maxresdefault.jpg"></img></a>

Palace is a parallel finite element code for full-wave electromagnetics simulations based on the MFEM library. Palace is used at the AWS Center for Quantum Computing to perform large-scale 3D simulations of complex electromagnetics models and enable the design of quantum computing hardware. Grimberg provided an overview of the simulation capabilities of Palace as well as some recent developments for conforming and nonconforming adaptive mesh refinement, operator partial assembly, and GPU support.

---

#### Jacob Lotz (Delft University of Technology)
#### *Computation and Reduced Order Modelling of Periodic Flows*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=lNIXeirM6Gg"><img src="https://img.youtube.com/vi/lNIXeirM6Gg/maxresdefault.jpg"></img></a>

Many types of periodic flows can be found in nature and industrial applications and their computation is expensive due to lengthy time simulations. His work aims to reduce the cost of these computations. His team solves periodic flows in a space-time domain in which both ends in time are periodic such that they only have to model one period. MFEM is used to discretize the space-time domain and solve our discretized system of equations. Lotz applies a hyper-reduced Proper Orthogonal Decomposition Galerkin reduced order model to speed up our computations. During the presentation he showed (results of) their full order model and their advances in reduced order modelling.

---

#### Boyan Lazarov (LLNL)
#### *Scalable Design and Optimization with MFEM*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=7W8OCl5MLfw"><img src="https://img.youtube.com/vi/7W8OCl5MLfw/maxresdefault.jpg"></img></a>

Lazarov discussed recently added and ongoing code development facilitating the solution of shape and topology optimization problems. Both topology and shape optimization are gradient-based iterative algorithms aiming to find a material distribution that minimizes an objective and fulfills a set of constraints. Every optimization step includes a solution to a forward optimization problem, an evaluation of the objective and constraints, a solution to an adjoint problem associated with every objective or constraint, an evaluation of gradients, and an update of the design based on mathematical programming techniques. All these steps can be easily implemented and executed by using MFEM in a scalable manner, allowing the design and optimization of large-scale realistic industrial problems. Thus, the goal is to exemplify these features, highlight the techniques that simplify the implementation of new problems, and provide a glimpse into the future.

---

#### 2023 Student Lightning Talks
#### *Part 1*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=c8WVPnTpvtI"><img src="https://img.youtube.com/vi/c8WVPnTpvtI/maxresdefault.jpg"></img></a>

The following four students presented in this video:

- Shani Martinez Weissberg (Tel Aviv University): “µFEA of a Rabbit Femur”
- Paul Moujaes (TU-Dortmund): “Dissipation-Based Entropy Stabilization for Slope-Limited Discontinuous Galerkin Approximations of Hyperbolic Problems”
- Alejandro Muñoz (Universidad de Granada): “Discontinuous Galerkin in the Time Domain for Maxwell’s Equations”
- Bill Ellis (UK Atomic Energy Authority): “Comparing Thermo-Mechanical Solves in MOOSE and MFEM”

---

#### 2023 Student Lightning Talks
#### *Part 2*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=Gp88u3Eql2Y"><img src="https://img.youtube.com/vi/Gp88u3Eql2Y/maxresdefault.jpg"></img></a>

The following four students presented in this video:

- Alexander Mote (Oregon State University): “A Neural Network Surrogate Model for Nonlocal Thermal Flux Calculations” (LLNL-PRES-854134)
- Amit Rotem (Virginia Tech): “GPU Acceleration of IPDG in MFEM”
- Josiah Brown (Relogic Research): “Project Minerva”
- Mike Pozulp (UC Berkeley): “An Implicit Monte Carlo Acceleration Scheme”

</div><div class="col-md-6"  markdown="1">

#### Syun'ichi Shiraiwa (PPPL)
#### *Radio-Frequency Wave Simulation in Hot Magnetized Plasma using Differential Operator for Non-Local Conductivity Response*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=feUk70vXB7k"><img src="https://img.youtube.com/vi/feUk70vXB7k/maxresdefault.jpg"></img></a>

In high-temperature plasmas, the dielectric response to the RF fields is caused by freely moving charged particles, which naturally makes such a response non-local and correspondingly, the Maxwell wave problem becomes an integro-differential equation. A differential form of dielectric operator, based on the small k⊥ρ expansion, is widely used. However, they typically includes up-to the second order terms, and thus the use of such an operator is limited to the waves that satisfy k⊥ρ < 1. We propose an alternative approach to construct a dielectric operator, which includes all-order finite Larmor radius effects without explicitly containing higher order derivatives. We use a rational approximation of the plasma dielectric tensor in the wave number space, in order to yield a differential operator acting on the dielectric current (J). The 1D O-X-B mode-conversion of the electron Bernstein wave in the non-relativistic Maxwellian plasma was modeled using this approach. An agreement with analytic calculation and the conservation of wave energy carried by the Poynting flux and electron thermal motion (“sloshing”) is found. The connection between our construction method and superposition of Green’s function for these screened Poisson’s equations is presented. An approach to extend the operator in a multi-dimensional setting will also be discussed.

---

#### Tamas Horvath (Oakland University)
#### *Implementation of Hybridizable Discontinuous Galerkin Methods via the HDG Branch*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=cajYzhxBDkw"><img src="https://img.youtube.com/vi/cajYzhxBDkw/maxresdefault.jpg"></img></a>

Horvath presented the HDG branch, which was initially developed for HDG discretizations of advection-diffusion problems. Recent updates have made the branch highly adaptable for various applications, allowing a flexible implementation of HDG for many different PDEs. He showcased these enhancements and provide insights into their versatile usage across different problems.

---

#### Yohann Dudouit (LLNL)
#### *Empowering MFEM Using libCEED*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=32JWerSEQyA"><img src="https://img.youtube.com/vi/32JWerSEQyA/maxresdefault.jpg"></img></a>

Dudouit began with an overview of the features introduced to MFEM through the integration of libCEED. He emphasized capabilities that are distinct from native MFEM functionalities, marking an enhancement in the software’s suite of tools, such as support for simplices, handling of mixed meshes, and support for p-adaptivity. The presentation concluded by showcasing benchmarks for various problems executed on different HPC architectures, illustrating the performance gains and efficiencies achieved through the libCEED integration.

---

#### Zhang Chunyu (Sun Yat-Sen University)
#### *Homogenized Energy Theory for Solution of Elasticity Problems with Consideration of Higher-Order Microscopic Deformations*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=Ic5bujKlHh4"><img src="https://img.youtube.com/vi/Ic5bujKlHh4/maxresdefault.jpg"></img></a>

The classical continuum mechanics faces difficulties in solving problems involving highly inhomogeneous deformations. The proposed theory investigates the impact of high-order microscopic deformation on modeling of material behaviors and provides a refined interpretation of strain gradients through the averaged strain energy density. Only one scale parameter, i.e., the size of the Representative Volume Element(RVE), is required by the proposed theory. By employing the variational approach and the Augmented Lagrangian Method(ALM), the governing equations for deformation as well as the numerical solution procedure are derived. It is demonstrated that the homogenized energy theory offers plausible explanations and reasonable predictions for the problems yet unsolved by the classical theory such as the size effect of deformation and the stress singularity at the crack tip. The concept of averaged strain energy proves to be more suitable for describing the intricate mechanical behavior of materials. And high order partial differential equations can be effectively solved by the ALM by introducing supplementary variables to lower the highest order of the equations.

---

#### Eric Chin (LLNL)
#### *Contact Constraint Enforcement Using the Tribol Interface Physics Library*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=OCurPCdTcno"><img src="https://img.youtube.com/vi/OCurPCdTcno/maxresdefault.jpg"></img></a>

Chin discussed recent additions to the Tribol interface physics library to simplify MPI parallel contact constraint enforcement in large deformation, implicit and explicit continuum solid mechanics simulations using MFEM. [Tribol](https://github.com/LLNL/Tribol) is an open-source software package available on GitHub and includes tools for contact detection, state-of-the-art Lagrangian contact methods such as common plane and mortar, and various enforcement techniques such as penalty and Lagrange multiplier. Additionally, Tribol recently added a domain redecomposer for coalescing proximal contact pairs on a single rank. Tribol’s features are designed to interact seamlessly with MFEM and other codes that use MFEM, with native support for MFEM data structures such as ParMesh, ParGridFunction, and HypreParMatrix. Chin highlighted the simplicity of adding Tribol features to an MFEM-based code by looking at integration with [Serac](https://github.com/LLNL/serac), an open-source implicit nonlinear thermal-structural simulation code.

---

#### Milan Holec (LLNL)
#### *Deterministic Transport MFEM-Miniapp*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=Ijqv0v3zSQU"><img src="https://img.youtube.com/vi/Ijqv0v3zSQU/maxresdefault.jpg"></img></a>

Holec introduced a new multidimensional discretization in MFEM enabling efficient high-order phase-space simulations of various types of Boltzmann transport. In terms of a generalized form of the standard discrete ordinate SN method for the phase-space, his team carefully designs discrete analogs obeying important continuous properties such as conservation of energy, preservation of positivity, preservation of the diffusion limit of transport, preservation of symmetry leading to rays-effect mitigation, and other laws of physics. Finally, Holec showed how to apply this new phase-space MFEM feature to increase the fidelity of modeling of fusion energy experiments.

---

#### Aaron Fisher (LLNL)
#### *Wrap-Up and Visualization Contest Winners*
##### **October 26, 2023** | [MFEM Workshop 2023](workshop23.md)

<a class="youtube" href="https://www.youtube.com/watch?v=DfqH7n1Sekg"><img src="https://img.youtube.com/vi/DfqH7n1Sekg/maxresdefault.jpg"></img></a>

The workshop concluded with the announcement of winners of the simulation and visualization contest: (1) displacement distribution of a loaded excavator arm under static equilibrium, rendered by Mehran Ebrahimi from Autodesk Research; and (2) leapfrogging vortex rings based on an MFEM incompressible Schrödinger fluid solver, rendered by John Camier from LLNL. Contest winners are featured in the [gallery](gallery.md).

</div><div class="col-md-12"  markdown="1">

## MFEM Workshop 2022

---

</div><div class="col-md-6"  markdown="1">

#### Aaron Fisher (LLNL)
#### *Welcome and Overview*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=vaAA9zB1IQ8"><img src="https://img.youtube.com/vi/vaAA9zB1IQ8/maxresdefault.jpg"></img></a>

Held on October 25, 2022, the second annual MFEM community workshop brought together users and developers for a review of software features and the development roadmap, a showcase of technical talks and applications, an interactive Q&A session, and a visualization contest. Aaron Fisher of LLNL kicked off the event with an overview of the workshop agenda, participant demographics, and community survey results.

---

#### Tzanio Kolev (LLNL)
#### *The State of MFEM*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=I4pLPBYFR8o"><img src="https://img.youtube.com/vi/I4pLPBYFR8o/maxresdefault.jpg"></img></a>

MFEM principal investigator Tzanio Kolev described the project’s past, present, and future with an emphasis on its key capabilities (including adaptive mesh refinement, GPU support, and FEM operator decomposition and partial assembly), examples, and mini-apps. Kolev also highlighted the growth of the global community as well as features included in the recent v4.5 software release.

---

#### Veselin Dobrev (LLNL)
#### *Recent Developments in MFEM*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=pZQP0Q4SbWU"><img src="https://img.youtube.com/vi/pZQP0Q4SbWU/maxresdefault.jpg"></img></a>

Veselin Dobrev of LLNL detailed the project’s recent developments including sub-mesh extraction, linear form assembly on GPUs, coefficient evaluation on GPUs, new mini-apps and examples, Windows 2022 CI testing on GitHub, and more. He also summarized MFEM’s integrations with other software libraries and the team’s engagements with the Extreme-scale Scientific Software Development Kit, SciDAC, and the FASTMath Institute.

---

#### Ben Zwick (University of Western Australia)
#### *Solution of the Electroencephalography (EEG) Forward Problem*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=2BgDwwCERm8"><img src="https://img.youtube.com/vi/2BgDwwCERm8/maxresdefault.jpg"></img></a>

Ben Zwick of the University of Western Australia presented "Solution of the Electroencephalography (EEG) Forward Problem." The brain's electrical activity can be measured using EEG with electrodes attached to the scalp, or electrocorticography (ECoG), also known as intracranial EEG (iEEG), with electrodes implanted on the brain's surface. EEG source localization combines measurements from EEG or iEEG with data from medical imaging to estimate the location and strengths of the current sources that generated the measured electric potential at the electrodes. Source localization can be used to locate the epileptic zone in pharmaco-resistant focal epilepsies and study evoked related potentials. Accurate source localization requires fast and accurate solutions of the EEG forward problem, which involves calculating the electric potential within the brain volume given a predefined source. This presentation demonstrates how MFEM can be used to solve the EEG forward problem using patient-specific geometry and tissue conductivity obtained from medical images.

---

#### Carlos Brito Pacheco (Université Grenoble Alpes)
#### *Rodin: Density and Topology Optimization Framework*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=ZhfDFRJjnU0"><img src="https://img.youtube.com/vi/ZhfDFRJjnU0/maxresdefault.jpg"></img></a>

Carlos Brito Pacheco of Université Grenoble Alpes presented "Rodin: Lightweight and Modern C++17 Shape, Density and Topology Optimization Framework." He introduced the shape optimization library Rodin; a lightweight and modular shape optimization framework which provides many of the associated functionalities that are needed when implementing shape and topology optimization algorithms. These functionalities range from refining and remeshing the underlying shape, to providing elegant mechanisms to specify and solve variational problems. Learn more about [Rodin on GitHub](https://cbritopacheco.github.io/rodin/).

---

#### Tobias Duswald (CERN/TUM)
#### *Stochastic Fractional PDEs: Random Field Generation & Topology Optimization*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=s2s2YyxdTmU"><img src="https://img.youtube.com/vi/s2s2YyxdTmU/maxresdefault.jpg"></img></a>

Tobias Duswald of CERN/Technical University of Munich presented "Stochastic Fractional PDEs with MFEM with Applications to Random Field Generation and Topology Optimization." Over the last several centuries, engineers, physicists, and mathematicians have learned how to describe their problems accurately with partial differential equations (PDEs). PDEs govern the laws of continuum mechanics, quantum mechanics, heat transfer, and many other phenomena. More recently, fractional PDEs have gained popularity in the scientific community because they allow for a more general description of complicated systems (e.g., multiphysics) by leveraging a real-valued exponent for the operators. Besides fractional operators, stochastic PDEs have also sparked the community's interest because they generalize the PDE framework to account for randomness appearing in many disciplines. This talk addresses the numerical solution of stochastic, fractional PDEs with MFEM. To deal with these two flavors of PDEs, Duswald introduced MFEM’s WhiteNoiseIntegrator to treat a stochastic linear form and adopt a rational approximation for the fractional operator. He presented results for three different use cases. First, he showed numerical results for the fractional Laplacian problem with homogeneous Dirichlet boundary conditions. Second, he generated Matérn-type Gaussian random fields (GRFs) by solving a specific stochastic, fractional PDE using an approach commonly referred to as SPDE method in the spatial statistics literature. Thirdly, he used GRFs to model geometric uncertainties in additive manufacturing processes and apply the model for topology optimization under uncertainty.

---

#### Alvaro Sánchez Villar (Princeton Plasma Physics Laboratory)
#### *MFEM Application to EM-Wave Simulation in ECR Space Plasma Thrusters*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=PgsQwKFq9Yo"><img src="https://img.youtube.com/vi/PgsQwKFq9Yo/maxresdefault.jpg"></img></a>

Alvaro Sánchez Villar of the Princeton Plasma Physics Laboratory presented "MFEM Application to EM-Wave Simulation in ECR Space Plasma Thrusters." The solution of Maxwell equations using the cold-plasma approximation is shown in the context of the design of electron cyclotron resonance plasma thrusters for space propulsion applications. This thruster class utilizes the electron cyclotron resonance to energize the plasma constituents and to sustain the plasma discharge. MFEM finite element discretization is used to solve for the time-harmonic electromagnetic waves. The shape and magnitude of the electromagnetic power density absorbed by the plasma is coupled to the plasma transport variables, and therefore determines the thruster operation performance parameters. Coupled simulations of the electromagnetic-wave and the plasma transport problems are used to interpret thruster operational principles, to understand its sensitivity to operational and design parameters, and compared to experimental measurements to both assess the accuracy of the current numerical model and to highlight its main limitations.

---

#### Brian Young
#### *OpenParEM2D: A 2D Simulator for Guided Waves*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=_CqFJUu7E8E"><img src="https://img.youtube.com/vi/_CqFJUu7E8E/maxresdefault.jpg"></img></a>

Independent software developer Brian Young presented "OpenParEM2D: A Free, Open-Source Electromagnetic Simulator for 2D Waveguides and Transmission Lines." An overview is provided on a 2D electromagnetic simulator for guided waves called OpenParEM2D. It is an open-source and free project licensed under GPLv3 or later and released at its [website](https://openparem.org). Capabilities and methodology are presented.

---

#### Christina Migliore (MIT)
#### *The Development of the EM RF-Edge Interactions Mini-app “Stix” Using MFEM*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=44VeX-AVxU8"><img src="https://img.youtube.com/vi/44VeX-AVxU8/maxresdefault.jpg"></img></a>

Christina Migliore of MIT presented "The Development of the EM RF-Edge Interactions Mini-App Stix Using MFEM." Ion cyclotron radio frequency range (ICRF) power plays an important role in heating and current drive in fusion devices. However, experiments show that in the ICRF regime there is a formation of a radio frequency (RF) sheath at the material and antenna boundaries that influences sputtering and power dissipation. Given the size of the sheath relative to the scale of the device, it can be approximated as a boundary condition (BC). Electromagnetic field solvers in the ICRF regime typically treat material boundaries as perfectly conducting, thus ignoring the effect of the RF sheath. Here it is described progress of implementing a model for the RF sheath based on a finite impedance sheath BC formulated by J. Myra and D. A. D’Ippolito, Physics of Plasmas 22 (2015) which provides a representation of the RF rectified sheath including capacitive and resistive effects. This research will discuss the results from the development of a parallelized cold-plasma wave equation solver Stix that implements this non-linear sheath impedance BC through the method of finite elements in pseudo-1D and pseudo-2D using the MFEM library.

</div><div class="col-md-6"  markdown="1">

#### Will Pazner (Portland State University)
#### *High-Order Solvers + GPU Acceleration*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=dIC7d1q27hM"><img src="https://img.youtube.com/vi/dIC7d1q27hM/maxresdefault.jpg"></img></a>

Will Pazner of Portland State University presented "High-Order Solvers + GPU Acceleration." He discussed the benefits of high-order (HO) methods in modeling under-resolved physics and on modern computing architectures, acknowledging that solving HO finite element problems remains challenging. His talk included details about how MFEM supports matrix-free solvers for HO methods, HO operator setup and application, low-order-refined (LOR) preconditioning and matrix assembly, LOR assembly throughput on GPUs (including CPU and GPU comparisons and parallel scalability), and LOR adaptive mesh refinement preconditioning.

---

#### Jorge-Luis Barrera (LLNL)
#### *Shape and Topology Optimization Powered by MFEM*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=eD6Xr2jRrss"><img src="https://img.youtube.com/vi/eD6Xr2jRrss/maxresdefault.jpg"></img></a>

Jorge-Luis Barrera of LLNL presented "Shape and Topology Optimization Powered by MFEM." He discussed the Livermore Design Optimization (LiDO) code, which solves optimization problems for a wide range of Lab-relevant engineering applications. Leveraging MFEM and the LLNL-developed engineering simulation code Serac, LiDO delivers a powerful suite of design tools that run on HPC systems. The talk highlighted several design examples that benefit from LiDO’s integration with MFEM, including multi-material geometries, octet truss lattices, and a concrete dam under stress. LiDO’s graph architecture that seamlessly integrates MFEM features ensures robust topology optimization, as well as shape optimization using nodal coordinates and level set fields as optimization variables.

---

#### Siu Wun Cheung (LLNL)
#### *Reduced Order Modeling for FE Simulations with MFEM & libROM*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=QfczefW8Xgk"><img src="https://img.youtube.com/vi/QfczefW8Xgk/maxresdefault.jpg"></img></a>

Siu Wun Cheung of LLNL presented "Reduced Order Modeling for Finite Element Simulations Through the Partnership of MFEM and libROM." MFEM provides a wide variety of mesh types and high-order finite element discretizations. However, subject to the model complexity and fine resolution of the discretization, the computational cost can be high, requiring a long time to complete a single forward simulation. In this talk, we will introduce various reduced order modeling techniques, which aim to lower the computational complexity and maintain good accuracy, including intrusive projection-based model reduction and non-intrusive approaches. We will demonstrate the use of reduced order modeling techniques in libROM (www.librom.net), which can be applied to various MFEM examples, including the Poisson problem, linear elasticity, linear advection, mixed nonlinear diffusion, nonlinear elasticity, nonlinear heat conduction, Euler equation, and optimal control problems.

---

#### Devlin Hayduke (ReLogic Research)
#### *Accelerated Deployment of MFEM Based Solvers in Large Scale Industrial Problems*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=JT3RwzEeq8k"><img src="https://img.youtube.com/vi/JT3RwzEeq8k/maxresdefault.jpg"></img></a>

Devlin Hayduke of ReLogic Research presented "Project Minerva: Accelerated Deployment of MFEM Based Solvers in Large Scale Industrial Problems." While many Advanced Scientific Computing Research (ASCR) supported software packages are open source, they are often complicated to use, distributed primarily in source-code form targeting HPC systems, and potential adopters lack options for purchasing commercial support, training, and custom-development services. In response to this need, ReLogic Research, Inc., in collaboration with LLNL, is developing a secure, cloud deployable platform based on the MFEM software termed Minerva. Minerva will feature an integration layer allowing users of commercially available finite element pre/post-processing software (e.g., Abaqus/CAE, Hypermesh, Femap) for use with the Abaqus solver to run simulation studies with the MFEM discretization library and will strengthen further MFEM implemented solvers to make them applicable for solving large scale industrial design and optimization problems.

---

#### Synthetik Applied Technologies
#### *blastFEM: GPU-Accelerated, High-Performance, Energy-Efficient Solver*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=tzQUlm0hlvE"><img src="https://img.youtube.com/vi/tzQUlm0hlvE/maxresdefault.jpg"></img></a>

Tim Brewer, Ben Shields, Peter Vonk, Jeff Heylmun, and Barlev Raymond of Synthetik Applied Technologies presented "blastFEM: A GPU-Accelerated, Very High-Performance and Energy-Efficient Solver for Highly Compressible Flows." Highly compressible multiphase and reactive flows are important, and manifest across a myriad of practical applications: novel energy production and propulsion methods, building design, safety and energy efficiency, material discovery, and maintenance of our nuclear arsenal. There are, however, few tools available to industry capable of simulating these flows at a resolution and scale suitable make predictions of adequate detail—at least within reasonable timeframes and budgetary constraints—to inform engineers and designers. A next generation, highly efficient simulation code is needed that can deliver results within useful timeframes, with sufficient detail to be useful to support simulation-driven design, discovery, and optimization. Furthermore, the code must be designed to run on modern and emerging heterogeneous architectures, and can efficiently leverage these architectures though the use of numerical schemes designed to maximized computational efficiency.

---

#### Adolfo Rodriguez (OpenSim Technology)
#### *Using MFEM for Wellbore Stability Analysis*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=gBEApU1V_80"><img src="https://img.youtube.com/vi/gBEApU1V_80/maxresdefault.jpg"></img></a>

Adolfo Rodriguez of OpenSim Technology presented "Using MFEM for Wellbore Stability Analysis." He discussed the results from a Department of Energy Small Business Innovation Research project regarding the implementation of wellbore stability analysis for hydrocarbon producing wells.

---

#### Julian Andrej (LLNL)
#### *AWS Tutorial*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=tsr6vza_7DM"><img src="https://img.youtube.com/vi/tsr6vza_7DM/maxresdefault.jpg"></img></a>

In this tutorial, Julian Andrej of LLNL demonstrated how to use MFEM in the cloud (e.g., an Amazon Web Services instance) for scalable finite element discretization application development. Step-by-step instructions for the tutorial can be found on the [tutorial page](https://mfem.org/tutorial/).

---

#### Aaron Fisher (LLNL)
#### *Wrap-Up and Simulation Contest Winners*
##### **October 25, 2022** | [MFEM Workshop 2022](workshop22.md)

<a class="youtube" href="https://www.youtube.com/watch?v=7uExaQm8Dmk"><img src="https://img.youtube.com/vi/7uExaQm8Dmk/maxresdefault.jpg"></img></a>

Aaron Fisher of LLNL concluded the workshop by announcing the winners of the simulation and visualization contest: (1) streamlines of the electric field generated by a current dipole source located in the temporal lobe of an epilepsy patient, rendered by Ben Zwick of the University of Western Australia; (2) a topology-optimized heat sink, rendered by Tobias Duswald of CERN/Technical University of Munich; (3) the magnetic field induced by current running through copper wire in air, rendered by Will Pazner of Portland State University. Contest winners are featured in the MFEM [gallery](gallery.md).

</div><div class="col-md-12"  markdown="1">

## MFEM Workshop 2021

---

</div><div class="col-md-6"  markdown="1">

#### Aaron Fisher (LLNL)
#### *Wrap-Up and Simulation Contest Winners*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=9WViLXI7wx4"><img src="https://img.youtube.com/vi/9WViLXI7wx4/maxresdefault.jpg"></img></a>

MFEM’s first community workshop was held virtually on October 20, 2021, with participants around the world. Aaron Fisher of LLNL concluded the workshop by announcing the results of the simulation and visualization contest. The winners represent two very different research applications using MFEM: (1) the electric field generated by electrocardiogram waves of a rabbit’s heart ventricles, rendered by Dennis Ogiermann of Ruhr-University Bochum (Germany); (2) incompressible fluid flow around a rotating turbine, animated by Tamas Horvath of Oakland University (Michigan). Contest submissions are featured in the [gallery](gallery.md).

---

#### Will Pazner (LLNL)
#### *High-Order Matrix-Free Solvers*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=d6Ic9itl21g"><img src="https://img.youtube.com/vi/d6Ic9itl21g/maxresdefault.jpg"></img></a>

For users unfamiliar with MFEM’s solver library, Will Pazner of LLNL demonstrated a few ways—in some cases adding just a single line of code—to run scalable solvers for differential equations. These solvers execute hierarchical finite element discretizations for both low- and high-order problems.

---

#### Vladimir Tomov (LLNL)
#### *MFEM Capabilities for High-Order Mesh Optimization*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=c-VcclDfT7Y"><img src="https://img.youtube.com/vi/c-VcclDfT7Y/maxresdefault.jpg"></img></a>

Vladimir Tomov of LLNL described MFEM’s mesh optimization strategies including ways the user can define target elements. He demonstrated optimizing a mesh’s shape by limiting displacements to preserve a boundary layer and by changing the size of a uniform mesh in a specific region. MFEM’s mesh-optimizing miniapps are [available online](https://mfem.org/meshing-miniapps).

---

#### William Dawn (NCSU)
#### *Unstructured Finite Element Neutron Transport using MFEM*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=Gfq6HFOpKmA"><img src="https://img.youtube.com/vi/Gfq6HFOpKmA/maxresdefault.jpg"></img></a>

William Dawn from North Carolina State University described his work with unstructured neutron transport. His team models microreactors, a new class of compact reactor with relatively small electrical output. As part of the Exascale Computing Project, Dawn’s team is modeling the MARVEL reactor, which is planned for construction at Idaho National Laboratory. MFEM satisfies their need for a finite element framework with GPU support and rapid prototyping. With MFEM, the team discretizes a neutron transport equation with six independent variables in space, direction, and energy.

Traditional neutron transport methods use a “sweeping” method to transport particles through a problem, but this is not feasible for generally unstructured meshes. In Dawn’s models, the Self-Adjoint Angular Flux (SAAF) form of the neutron transport equation is used to transform the neutron transport equation from a first-order hyperbolic form to a second-order elliptic form. Then, the SAAF equations are discretized with the finite element method and solved using MFEM. Due to the dependence of the neutron flux on angle and direction, these problems have a high vector-dimension with hundreds to thousands of degrees of freedom (DOF) per mesh vertex. Also, due to the second-order nature of these equations, highly refined meshes are required to sufficiently resolve reactor geometries with millions of vertices in a mesh. Results have been prepared for problems with billions of DOF using the Summit supercomputer at Oak Ridge National Laboratory.

---

#### Syun’ichi Shiraiwa (PPPL)
#### *Development of PyMFEM Python Wrapper for MFEM & Scalable RF Wave Simulation for Nuclear Fusion*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=8MBXq1PwUV8"><img src="https://img.youtube.com/vi/8MBXq1PwUV8/maxresdefault.jpg"></img></a>

Syun’ichi Shiraiwa of Pacific Northwest National Laboratory introduced PyMFEM, a Python wrapper for MFEM that his team uses in radiofrequency (RF) wave simulations for the RF-SciDAC project. RF waves can be used to heat plasma in a nuclear fusion reaction. Simulations of this process present multiple challenges when incorporating a variety of antenna structures at different frequencies, waves with different wave lengths in the same space or spatially diverse, and RF wave effects on background plasma. To integrate MFEM, a C++ software library, into their multiphysics platform, Shiraiwa’s team created a code “wrapper” that binds MFEM to the external Python components of RF wave simulations, ultimately extending MFEM’s features to Python users. Shiraiwa described how the PyMFEM module works in serial and parallel and invited the audience to contribute to the open-source code.

---

#### Qi Tang (LANL)
#### *An Adaptive, Scalable Fully Implicit Resistive MHD Solver*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=-YPgim5GrqE"><img src="../img/videos/YPgim5GrqE-1280x720.png"></img></a>

Qi Tang of Los Alamos National Laboratory described his team’s development of an efficient, scalable solver for tokamak plasma simulations. Magnetohydrodynamics (MHD) equations are important for studying plasma systems, but efficient numerical solutions for MHD are extremely challenging due to disparate time and length scales, strong hyperbolic phenomena, and nonlinearity. Tang’s team has developed a high-order stabilized finite element algorithm for incompressible resistive MHD equations based on MFEM, which provides physics-based preconditioners, adaptive mesh refinement, parallelization, and load balancing. Tang showed animated examples of the model’s scalable and efficient results.

---

#### Jan Nikl (ELI Beamlines)
#### *Laser Plasma Modeling with High-Order Finite Elements*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=N7kwS0FdaD8"><img src="https://img.youtube.com/vi/N7kwS0FdaD8/maxresdefault.jpg"></img></a>

Jan Nikl outlined how his team at the ELI Beamlines Centre uses MFEM for laser plasma modeling. Lasers have found their application in many scientific disciplines, where generation of plasma, the fourth state of matter, holds great potential for the future. A detailed description of laser produced plasmas is then essential for many applications, like (pre)pulses of ultra-intense lasers and ion acceleration beamlines, laboratory astrophysics, inertial confinement fusion, and many others. All of the mentioned are investigated at ELI Beamlines in the Czech Republic, a European laser facility aiming to operate the most intense laser system in the world. In this context, Nikl described the numerical construction based on the finite element method. This effort concentrates mainly on the Lagrangian hydrodynamics and Vlasov–Fokker–Planck–Maxwell kinetic description of plasma, utilizing the MFEM library for its flexibility and scalability.

---

#### Mathias Davids (Harvard)
#### *Modeling Peripheral Nerve Stimulations (PNS) in Magnetic Resonance Imaging (MRI)*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=Mkz13lAH9Ak"><img src="https://img.youtube.com/vi/Mkz13lAH9Ak/maxresdefault.jpg"></img></a>

Mathias Davids from Harvard Medical School presented MFEM’s use in a medical setting. Peripheral nerve stimulation (PNS) limits the usable image encoding performance in the latest generation of magnetic resonance imaging (MRI) scanners. The rapid switching of the MRI gradient coils’ magnetic fields induces electric fields in the human body strong enough to evoke unwanted action potential in peripheral nerves, leading to muscle contractions or touch perceptions. Despite its limiting role in MRI, PNS effects are not directly included during the coil design phase. Davids’ team developed a modeling tool to predict PNS thresholds and locations in the human body, allowing them to directly incorporate PNS metrics in the numeric coil winding optimization to design PNS-optimized coil layouts. This modeling tool relies on electromagnetic field simulations in heterogeneous finite element body models coupled to neurodynamic models of myelinated nerve fibers. This tool enables researchers to develop strategies that mitigate PNS effects without building expensive prototype MRI systems, maximizing the usable image encoding performance.

</div><div class="col-md-6"  markdown="1">

#### Marc Bolinches (UT)
#### *Development of DG Compressible Navier-Stokes Solver with MFEM*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=3T9dQI1SU88"><img src="https://img.youtube.com/vi/3T9dQI1SU88/maxresdefault.jpg"></img></a>

Marc Bolinches from the University of Texas at Austin described a compressible Navier-Stokes solver using MFEM v4.2 which did not include full support for GPUs. The solver uses the discontinuous Galerkin (DG) method as a space discretization and an explicit Runge-Kutta time-integration scheme. An effort has been made to fully support GPU computation by taking over some of the loops internal to the NonLinearForm class. This has also allowed us to implement overlap between computation and communication. The team hopes their open-source code will help other researchers in creating high-fidelity simulations of compressible flows.

---

#### Robert Rieben (LLNL)
#### *The Multiphysics on Advanced Platforms Project: Performance, Portability and Scaling*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=4BK0-VzM1Po"><img src="https://img.youtube.com/vi/4BK0-VzM1Po/maxresdefault.jpg"></img></a>

High-energy-density physics (HEDP) experiments performed at LLNL and other Department of Energy laboratories require multiphysics simulations to predict the behavior of complex physical systems for applications including inertial confinement fusion, pulsed power, and material strength/equations-of-state studies. Robert Rieben described the variety of mathematical algorithms needed for these simulations, including ALE methods, unstructured adaptive mesh refinement, and high-order discretizations. LLNL’s Multiphysics on Advanced Platforms Project (MAPP) is developing a next-generation multiphysics code, called MARBL, based on high-order numerical methods and modular infrastructure for deployment on advanced HPC architectures. MARBL’s use of high-order methods produce better throughput on GPUs. MARBL uses MFEM for finite elements and mesh/field/operator abstractions while leveraging its support for efficient memory management. Rieben explained that co-design efforts among the MARBL, MFEM, and RAJA (portability software) teams led to better device utilization and improved performance for the MARBL code.

---

#### Felipe Gómez, Carlos del Valle, & Julián Jiménez (National University of Colombia)
#### *Phase Change Heat and Mass Transfer Simulation with MFEM*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=OPRIpc2o_EA"><img src="https://img.youtube.com/vi/OPRIpc2o_EA/maxresdefault.jpg"></img></a>

Three undergraduate students—Felipe Gómez, Carlos del Valle, and Julián Jiménez—from the National University of Colombia presented their work using MFEM in an oceanographic model. Below the Arctic sea ice, and under the right conditions, a flux of icy brine flows down into the sea. The icy brine has a much lower fusion point and a higher density than normal seawater. As a result, it sinks while freezing everything around it, forming an ice channel called a brinicle (also known as ice stalactite). The team shared their simulations of this phenomenon assuming cylindrical symmetry. The fluid is considered viscous and quasi-stationary, and the problem is simulated taking advantage of the setup symmetries. The heat and salt transport are weakly coupled to the fluid motion and are modeled with the corresponding conservation equations, taking into account diffusive and convective effects. The coupled system of partial differential equations is discretized and solved with the help of the MFEM finite element library.

---

#### Thomas Helfer (CEA)
#### *MFEM-MGIS-MFront, a MFEM-Based Library for Nonlinear Solid Thermomechanic*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=K6HrhFWdfx8"><img src="https://img.youtube.com/vi/K6HrhFWdfx8/maxresdefault.jpg"></img></a>

Thomas Helfer from the French Atomic Energy Commission (CEA) introduced the MFEM-MGIS-MFront library (MMM), which aims for efficient use of supercomputers in the field of implicit nonlinear thermomechanics. His team’s primary focus is to develop advanced nuclear fuel element simulations where the evolution of materials under irradiation are influenced by multiple phenomena (e.g., viscoplasticity, damage, phase transitions, swelling due to solid and gaseous fission products). MFEM provides this project with finite element abstractions, adaptive mesh refinement, and a parallel API. However, as applications dedicated to solid mechanics in MFEM are mostly limited to a few constitutive equations such as elasticity and hyperelasticity, Helfer explained that his team extended the software’s functionality to cover a broader spectrum of mechanics. Thus, this MMM project combines MFEM with the MFrontGenericInterfaceSupport (MGIS), an open-source C++ library that provides data structures to support arbitrarily complex nonlinear constitutive equations generated by the MFront code generator. MMM is developed within the scope of CEA’s PLEIADES project. Helfer’s presentation provided (1) an introduction to MMM goals; (2) a tutorial of MMM usage with a focus on the high-level user interface; (3) an overview of the core design choices of MMM and how MFEM was extended to support a range of scenarios; and (4) feedback on the two main issues encountered during MMM development.

---

#### Jamie Bramwell (LLNL)
#### *Serac: User-Friendly Abstractions for MFEM-Based Engineering Applications*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=EHUID3fnHwU"><img src="https://img.youtube.com/vi/EHUID3fnHwU/maxresdefault.jpg"></img></a>

Jamie Bramwell of LLNL presented an overview of the open-source [Serac project](https://serac.readthedocs.io/en/latest), whose goal is to provide user-friendly abstractions and modules that enable rapid development of complex nonlinear multiphysics simulation codes. She provided an overview of both the high-level physics modules (thermal conduction, solid mechanics, incompressible flow, electromagnetics) as well as the serac::Functional framework for quickly developing nonlinear GPU-enabled finite element method kernels.

---

#### Veselin Dobrev (LLNL)
#### *Recent Developments in MFEM*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=oUk6tkHWjI4"><img src="https://img.youtube.com/vi/oUk6tkHWjI4/maxresdefault.jpg"></img></a>

Veselin Dobrev of LLNL detailed the project’s recent developments including memory manager improvements; serial support for p- and hp-refinement; high-order/low-order refined solution transfer; GLVis visualization via Jupyter Notebooks; and additional GPU support regarding HYPRE preconditioners, PETSc tools, and mesh optimization. MFEM now also integrates with various new libraries (AmgX, Ginkgo, FMS, and others), and continuous integration testing has been conducted on LLNL’s Quartz, Lassen, and Corona machines. Additionally, Dobrev summarized MFEM’s integrations with other software libraries and the team’s engagements with the Exascale Computing Project, SciDAC, the FASTMath Institute, and other projects.

---

#### Tzanio Kolev (LLNL)
#### *The State of MFEM*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=p4u4AlUhamY"><img src="https://img.youtube.com/vi/p4u4AlUhamY/maxresdefault.jpg"></img></a>

MFEM principal investigator Tzanio Kolev described the project’s past, present, and future with an emphasis on its key capabilities of discretization algorithms, built-in solvers, parallel scalability, adaptive mesh refinement, and support for a range of computing architectures. Kolev also highlighted the global community’s contributions as well as features included in the recent v4.3 software release.

---

#### Aaron Fisher (LLNL)
#### *Welcome and Overview*
##### **October 20, 2021** | [MFEM Workshop 2021](workshop21.md)

<a class="youtube" href="https://www.youtube.com/watch?v=534cBuede4w"><img src="https://img.youtube.com/vi/534cBuede4w/maxresdefault.jpg"></img></a>

The MFEM community workshop held virtually on October 20, 2021, brought together users and developers for a review of software features and the development roadmap, a showcase of technical talks and applications, collaborative breakout sessions, and a simulation contest. Aaron Fisher of LLNL kicked off the event with an overview of the workshop agenda, participant demographics, and community survey results.

</div><div class="col-md-12"  markdown="1">


## Other Videos

---

</div><div class="col-md-6"  markdown="1">

#### *LLNL HPC Software Tutorials: MFEM*
##### **September 22, 2026**

<a class="youtube" href="https://youtu.be/gzGWRXlZBwA"><img src="https://img.youtube.com/vi/gzGWRXlZBwA/maxresdefault.jpg"></img></a>

Instructions for a self-paced overview of MFEM.

---

#### *LLNL HPC Software Tutorials: MFEM*
##### **September 9, 2025**

<a class="youtube" href="https://youtu.be/Sq1EwYyjFzc"><img src="https://img.youtube.com/vi/Sq1EwYyjFzc/maxresdefault.jpg"></img></a>

Instructions for a self-paced overview of MFEM.

---

#### *LLNL HPC Software Tutorials: MFEM*
##### **August 22, 2024**

<a class="youtube" href="https://www.youtube.com/watch?v=Ps0wAuMbLVU"><img src="https://img.youtube.com/vi/Ps0wAuMbLVU/maxresdefault.jpg"></img></a>

Instructions for a self-paced overview of MFEM.

</div><div class="col-md-6"  markdown="1">

#### *MFEM: Advanced Simulation Algorithms for HPC Applications*
##### **June 24, 2020**

<a class="youtube" href="https://www.youtube.com/watch?v=Rpccj3NopSE"><img src="https://img.youtube.com/vi/Rpccj3NopSE/maxresdefault.jpg"></img></a>

Overview of MFEM 4.0 featuring some of its developers.

---

#### *Center for Applied Scientific Computing*
##### **July 12, 2019**

<a class="youtube" href="https://www.youtube.com/watch?v=5CIeSLWs7hI"><img src="https://img.youtube.com/vi/5CIeSLWs7hI/maxresdefault.jpg"></img></a>

Overview of the Center for Applied Scientific Computing at Lawrence Livermore National Laboratory, including a highlight of MFEM.

---

#### *S&TR Preview: Exascale Computing*
##### **October 6, 2016**

<a class="youtube" href="https://www.youtube.com/watch?v=ePWyiDf_XTg"><img src="../img/videos/ePWyiDf_XTg-1280x720.png"></img></a>

Some early MFEM results in the [BLAST](https://computing.llnl.gov/projects/blast) project.

</div>
