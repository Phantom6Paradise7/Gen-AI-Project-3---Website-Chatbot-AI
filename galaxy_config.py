"""
galaxy_config.py

Cosmic sector definitions, journey chapters, and shader defaults
for the AETHER AI 3D Galaxy Observatory.
"""

SECTORS = [
    {
        "id": "spiral-nexus",
        "name": "Spiral Nexus",
        "code": "NGC-AE1 · GALAXY I",
        "target_morph": 0.0,
        "image": "/static/images/galaxy-1.jpg",
        "accent": "accent-cyan",
        "summary": (
            "A four-arm logarithmic spiral galaxy anchored by a high-luminosity "
            "cyan-white stellar core and sweeping outer violet dust lanes."
        ),
        "prompt": (
            "Describe the astrophysics and spiral arm structure of Galaxy I "
            "(Spiral Nexus NGC-AE1)."
        ),
        "metrics": [
            {"label": "Diameter", "value": "118,000 ly"},
            {"label": "Arm Count", "value": "4 Logarithmic"},
            {"label": "Core Temp", "value": "28,400 K"},
        ],
    },
    {
        "id": "bipolar-singularity",
        "name": "Bipolar Singularity",
        "code": "AE-RIFT · GALAXY II",
        "target_morph": 1.0,
        "image": "/static/images/galaxy-2.jpg",
        "accent": "accent-violet",
        "summary": (
            "A post-collapse bipolar nebula rift radiating opposing electric-blue "
            "and violet ionization plumes around a luminous central singularity."
        ),
        "prompt": (
            "What cosmic forces shape Galaxy II, the Bipolar Singularity (AE-RIFT)?"
        ),
        "metrics": [
            {"label": "Outflow Span", "value": "64,200 ly"},
            {"label": "Morph State", "value": "100% Target"},
            {"label": "Ionization", "value": "O III / H-alpha"},
        ],
    },
    {
        "id": "quantum-filaments",
        "name": "Gravitational Shear",
        "code": "PHASE 0.5 · TRANSITION",
        "target_morph": 0.52,
        "image": "/static/images/galaxy-1.jpg",
        "accent": "accent-blue",
        "summary": (
            "Mid-transformation helical curl wave where 52,000 GPU particles spiral "
            "through three-dimensional phase space with chromatic ionization."
        ),
        "prompt": (
            "Explain the helical curl mathematics and color interpolation happening "
            "halfway between Galaxy I and Galaxy II."
        ),
        "metrics": [
            {"label": "Shear Peak", "value": "52% Morph"},
            {"label": "Curl Axis", "value": "Helical Y-Z"},
            {"label": "Shader Pass", "value": "Single Draw"},
        ],
    },
    {
        "id": "exoplanet-horizon",
        "name": "Exoplanet Horizon",
        "code": "SECTOR IV · ORBITAL RING",
        "target_morph": 1.0,
        "image": "/static/images/galaxy-2.jpg",
        "accent": "accent-horizon",
        "summary": (
            "Inclined debris belts and crescent-lit exoplanet clusters orbiting "
            "the outer perimeter of the Bipolar Singularity."
        ),
        "prompt": (
            "Tell me about the Exoplanet Horizon and the debris belt orbiting the "
            "Bipolar Singularity."
        ),
        "metrics": [
            {"label": "Worlds", "value": "3 Clustered"},
            {"label": "Inclination", "value": "50.4 deg"},
            {"label": "Belt Radius", "value": "3.1 - 4.5 AU"},
        ],
    },
]

JOURNEY_STAGES = [
    {
        "step": "01",
        "range": "0% - 25%",
        "title": "Galactic Equilibrium",
        "subtitle": "Logarithmic Spiral Cohesion",
        "description": (
            "At uMorph = 0.00, 52,000 star particles lock onto four logarithmic "
            "spiral arms around a cyan-white stellar bulge, rotating smoothly in "
            "gravitational balance."
        ),
        "telemetry": "pos = aPositionA · color = #22D3EE -> #3B82F6",
    },
    {
        "step": "02",
        "range": "25% - 55%",
        "title": "Gravitational Shear",
        "subtitle": "Helical Curl & Staggered Cascade",
        "description": (
            "As you scroll deeper, per-particle stagger offsets trigger a cascading "
            "orbital vortex. A sinusoidal curl displacement lifts stars out of the "
            "galactic plane."
        ),
        "telemetry": "arc = sin(t * PI) · swirl = rot2D(1.55 * arc)",
    },
    {
        "step": "03",
        "range": "55% - 85%",
        "title": "Chromatic Inversion",
        "subtitle": "GPU Color-Space Recombination",
        "description": (
            "Electric blue arm stars ionize through cyan-violet plasma before "
            "re-condensing along opposing diagonal outflow lobes and an inclined "
            "asteroid ring."
        ),
        "telemetry": "vColor = mix(aColorA, aColorB, smoothstep(t))",
    },
    {
        "step": "04",
        "range": "85% - 100%",
        "title": "Singularity Horizon",
        "subtitle": "Bipolar Rift & Exoplanet Formation",
        "description": (
            "At uMorph = 1.00, Galaxy II stabilizes: a luminous central singularity "
            "flanked by opposing blue and violet nebula wings and three "
            "crescent-lit exoplanets."
        ),
        "telemetry": "pos = aPositionB · target = AE-RIFT (100%)",
    },
]

STARTER_PROMPTS = [
    "Explain how Galaxy I morphs into Galaxy II",
    "What happens inside the Bipolar Nebula Rift?",
    "How does the GLSL particle shader work?",
    "Tell me about the Exoplanet Horizon sector",
]
