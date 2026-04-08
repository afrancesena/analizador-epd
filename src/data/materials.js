// ============================================================
// LCA Studio — Materials Database
// EN 15804+A2 compliant impact data
// Values based on published EPDs and scientific literature
// ============================================================

// 7 EN 15804 environmental impact categories
export const IMPACT_CATEGORIES = [
  { id: 'gwp',  label: 'GWP',  fullName: 'Potencial de Calentamiento Global',          unit: 'kg CO₂-eq',      color: '#ef4444' },
  { id: 'odp',  label: 'ODP',  fullName: 'Agotamiento de la Capa de Ozono',            unit: 'kg CFC-11-eq',   color: '#f97316' },
  { id: 'ap',   label: 'AP',   fullName: 'Potencial de Acidificación',                  unit: 'kg SO₂-eq',      color: '#eab308' },
  { id: 'ep',   label: 'EP',   fullName: 'Potencial de Eutrofización',                  unit: 'kg PO₄-eq',      color: '#84cc16' },
  { id: 'pocp', label: 'POCP', fullName: 'Creación Fotoquímica de Ozono',               unit: 'kg NMVOC-eq',    color: '#22c55e' },
  { id: 'adpe', label: 'ADPe', fullName: 'Agotamiento de Recursos Abióticos (elem.)',   unit: 'kg Sb-eq',       color: '#06b6d4' },
  { id: 'adpf', label: 'ADPf', fullName: 'Agotamiento de Recursos Abióticos (fósil)',   unit: 'MJ',             color: '#8b5cf6' },
];

// Lifecycle modules per EN 15804
export const LIFECYCLE_MODULES = [
  { id: 'A1A3', label: 'A1-A3', name: 'Fabricación',      description: 'Extracción de materias primas, transporte interno y fabricación', color: '#3b82f6', required: true },
  { id: 'A4',   label: 'A4',   name: 'Transporte',        description: 'Transporte desde fábrica a obra', color: '#60a5fa', required: false },
  { id: 'A5',   label: 'A5',   name: 'Instalación',       description: 'Procesos de instalación y construcción en obra', color: '#93c5fd', required: false },
  { id: 'B2B5', label: 'B2-B5', name: 'Mantenimiento',    description: 'Mantenimiento, reparación y sustitución durante la vida útil', color: '#f59e0b', required: false },
  { id: 'C3C4', label: 'C3-C4', name: 'Fin de vida',      description: 'Procesado de residuos y disposición final', color: '#ef4444', required: false },
  { id: 'D',    label: 'D',    name: 'Más allá del sistema', description: 'Potencial neto de reutilización, recuperación y reciclado', color: '#10b981', required: false },
];

// Building types with RIBA 2030 / LETI embodied carbon benchmarks (kg CO₂-eq/m² GFA)
export const BUILDING_TYPES = [
  { id: 'residential',  name: 'Residencial',       benchmarks: { outstanding: 150, target2030: 250, target2025: 350, baseline: 600  } },
  { id: 'office',       name: 'Oficinas',           benchmarks: { outstanding: 200, target2030: 350, target2025: 500, baseline: 750  } },
  { id: 'education',    name: 'Educacional',        benchmarks: { outstanding: 175, target2030: 300, target2025: 430, baseline: 650  } },
  { id: 'healthcare',   name: 'Sanitario',          benchmarks: { outstanding: 250, target2030: 400, target2025: 550, baseline: 850  } },
  { id: 'retail',       name: 'Comercial',          benchmarks: { outstanding: 200, target2030: 360, target2025: 500, baseline: 780  } },
  { id: 'industrial',   name: 'Industrial',         benchmarks: { outstanding: 150, target2030: 280, target2025: 400, baseline: 620  } },
];

// Element categories for building model
export const ELEMENT_CATEGORIES = [
  'Cimentación',
  'Estructura',
  'Cerramientos verticales',
  'Cubiertas',
  'Particiones interiores',
  'Revestimientos y acabados',
  'Carpintería y vidriería',
  'Instalaciones',
  'Urbanización',
];

// ============================================================
// MATERIALS DATABASE — 13 materials with full EN 15804 data
// Impact values per declared unit (see `unit` field)
// Sources: EPD Norway, IBU, AENOR, Ecoinvent v3.9
// ============================================================
export const MATERIALS = [
  // ── ESTRUCTURA ─────────────────────────────────────────
  {
    id: 'concrete_c30',
    name: 'Hormigón C30/37',
    category: 'Estructura',
    unit: 'm³',
    density: 2400,
    declaredUnit: '1 m³ de hormigón fresco',
    epdRef: 'EPD-IBU-ECO-2022-001',
    description: 'Hormigón estructural C30/37 con áridos silíceos. Aplicable a cimentaciones, forjados y muros de sótano.',
    color: '#94a3b8',
    impacts: {
      gwp:  { A1A3: 310,    A4: 8.2,   A5: 3.5,  B2B5: 0,    C3C4: 8.5,  D: -12    },
      odp:  { A1A3: 1.8e-6, A4: 2e-8,  A5: 1e-8, B2B5: 0,    C3C4: 2e-8, D: 0      },
      ap:   { A1A3: 0.42,   A4: 0.022, A5: 0.01, B2B5: 0,    C3C4: 0.025,D: -0.015 },
      ep:   { A1A3: 0.082,  A4: 0.004, A5: 0.002,B2B5: 0,    C3C4: 0.005,D: -0.003 },
      pocp: { A1A3: 0.118,  A4: 0.012, A5: 0.005,B2B5: 0,    C3C4: 0.01, D: -0.006 },
      adpe: { A1A3: 2.1e-4, A4: 5e-6,  A5: 3e-6, B2B5: 0,    C3C4: 6e-6, D: -1e-5  },
      adpf: { A1A3: 1850,   A4: 105,   A5: 48,   B2B5: 0,    C3C4: 55,   D: -85    },
    },
  },
  {
    id: 'steel_rebar',
    name: 'Acero Corrugado B500SD',
    category: 'Estructura',
    unit: 'kg',
    density: 7850,
    declaredUnit: '1 kg de acero corrugado',
    epdRef: 'EPD-WORLDSTEEL-2023-001',
    description: 'Acero corrugado laminado en caliente B500SD para armadura de hormigón. Mix de producción europeo (60% EAF).',
    color: '#64748b',
    impacts: {
      gwp:  { A1A3: 0.780,  A4: 0.018, A5: 0.005,B2B5: 0,    C3C4: 0.008,D: -0.280 },
      odp:  { A1A3: 4.5e-8, A4: 5e-10, A5: 2e-10,B2B5: 0,    C3C4: 2e-10,D: -1e-9  },
      ap:   { A1A3: 3.2e-3, A4: 5e-5,  A5: 2e-5, B2B5: 0,    C3C4: 2e-5, D: -1.1e-3},
      ep:   { A1A3: 6.5e-4, A4: 1e-5,  A5: 4e-6, B2B5: 0,    C3C4: 4e-6, D: -2.3e-4},
      pocp: { A1A3: 9.8e-4, A4: 1.5e-5,A5: 5e-6, B2B5: 0,    C3C4: 5e-6, D: -3.4e-4},
      adpe: { A1A3: 1.8e-6, A4: 5e-8,  A5: 2e-8, B2B5: 0,    C3C4: 2e-8, D: -6e-7  },
      adpf: { A1A3: 8.9,    A4: 0.22,  A5: 0.06, B2B5: 0,    C3C4: 0.05, D: -3.1   },
    },
  },
  {
    id: 'structural_steel',
    name: 'Acero Estructural S355',
    category: 'Estructura',
    unit: 'kg',
    density: 7850,
    declaredUnit: '1 kg de perfil laminado en caliente',
    epdRef: 'EPD-IBU-STL-2023-002',
    description: 'Perfil de acero laminado en caliente S355 para estructura metálica. Producción europea (EAF y BOF).',
    color: '#475569',
    impacts: {
      gwp:  { A1A3: 1.85,   A4: 0.025, A5: 0.008,B2B5: 0,    C3C4: 0.012,D: -0.52  },
      odp:  { A1A3: 9.2e-8, A4: 6e-10, A5: 2e-10,B2B5: 0,    C3C4: 3e-10,D: -2e-9  },
      ap:   { A1A3: 8.5e-3, A4: 7e-5,  A5: 2e-5, B2B5: 0,    C3C4: 3e-5, D: -2.4e-3},
      ep:   { A1A3: 2.1e-3, A4: 1.4e-5,A5: 5e-6, B2B5: 0,    C3C4: 5e-6, D: -5.9e-4},
      pocp: { A1A3: 2.85e-3,A4: 2e-5,  A5: 7e-6, B2B5: 0,    C3C4: 7e-6, D: -8.0e-4},
      adpe: { A1A3: 4.2e-6, A4: 7e-8,  A5: 2e-8, B2B5: 0,    C3C4: 3e-8, D: -1.2e-6},
      adpf: { A1A3: 24.0,   A4: 0.32,  A5: 0.10, B2B5: 0,    C3C4: 0.08, D: -6.72  },
    },
  },
  {
    id: 'glulam',
    name: 'Madera Laminada Encolada GL24h',
    category: 'Estructura',
    unit: 'm³',
    density: 480,
    declaredUnit: '1 m³ de madera GL24h',
    epdRef: 'EPD-PEFC-GLU-2022-001',
    description: 'Madera laminada encolada de abeto GL24h. Incluye captura de carbono biogénico. Certificada PEFC.',
    color: '#92400e',
    impacts: {
      // Net GWP includes biogenic carbon storage (~-900) + fossil emissions (~+220)
      gwp:  { A1A3: -680,   A4: 12.5,  A5: 4.2,  B2B5: 8.5,  C3C4: 12.0, D: -42    },
      odp:  { A1A3: 2.8e-7, A4: 3e-8,  A5: 1e-8, B2B5: 2e-8, C3C4: 3e-8, D: -1e-8  },
      ap:   { A1A3: 1.80,   A4: 0.035, A5: 0.012,B2B5: 0.025,C3C4: 0.030,D: -0.12  },
      ep:   { A1A3: 0.42,   A4: 0.007, A5: 0.002,B2B5: 0.005,C3C4: 0.006,D: -0.025 },
      pocp: { A1A3: 0.55,   A4: 0.018, A5: 0.006,B2B5: 0.012,C3C4: 0.015,D: -0.038 },
      adpe: { A1A3: 2.8e-4, A4: 3.5e-5,A5: 1e-5, B2B5: 2e-5, C3C4: 2.5e-5,D:-8e-5  },
      adpf: { A1A3: 820,    A4: 160,   A5: 54,   B2B5: 110,  C3C4: 98,   D: -5800  },
    },
  },
  {
    id: 'precast_hollow',
    name: 'Forjado Alveolar Pretensado',
    category: 'Estructura',
    unit: 'm²',
    density: 395, // kg/m² for 200mm slab
    declaredUnit: '1 m² de forjado alveolar 200mm',
    epdRef: 'EPD-ANAFRIC-2022-001',
    description: 'Placa alveolar de hormigón pretensado, canto 200 mm. Para forjados horizontales. Peso ~395 kg/m².',
    color: '#9ca3af',
    impacts: {
      gwp:  { A1A3: 90,     A4: 5.8,   A5: 2.0,  B2B5: 0,    C3C4: 5.5,  D: -8.0   },
      odp:  { A1A3: 5.2e-7, A4: 1.5e-8,A5: 5e-9, B2B5: 0,    C3C4: 1.5e-8,D:0       },
      ap:   { A1A3: 0.12,   A4: 0.016, A5: 0.006,B2B5: 0,    C3C4: 0.015,D: -0.010 },
      ep:   { A1A3: 0.022,  A4: 0.003, A5: 0.001,B2B5: 0,    C3C4: 0.003,D: -0.002 },
      pocp: { A1A3: 0.032,  A4: 0.008, A5: 0.003,B2B5: 0,    C3C4: 0.007,D: -0.004 },
      adpe: { A1A3: 5.5e-5, A4: 1.6e-5,A5: 5e-6, B2B5: 0,    C3C4: 1.5e-5,D:-2e-5  },
      adpf: { A1A3: 520,    A4: 74,    A5: 26,   B2B5: 0,    C3C4: 36,   D: -52    },
    },
  },

  // ── CERRAMIENTOS ───────────────────────────────────────
  {
    id: 'brick_facing',
    name: 'Ladrillo Cara Vista',
    category: 'Cerramientos',
    unit: 'm²',
    density: 218, // kg/m² for 115mm wall
    declaredUnit: '1 m² de fábrica de ladrillo cara vista 115mm',
    epdRef: 'EPD-HISPALYT-2021-001',
    description: 'Fábrica de ladrillo cerámico cara vista de 115 mm, incluye mortero de junta. Resistente a la intemperie.',
    color: '#b45309',
    impacts: {
      gwp:  { A1A3: 65,     A4: 2.5,   A5: 1.2,  B2B5: 0,    C3C4: 1.8,  D: 0      },
      odp:  { A1A3: 3.8e-7, A4: 6e-9,  A5: 3e-9, B2B5: 0,    C3C4: 4e-9, D: 0      },
      ap:   { A1A3: 0.28,   A4: 0.007, A5: 0.003,B2B5: 0,    C3C4: 0.005,D: 0      },
      ep:   { A1A3: 0.055,  A4: 0.001, A5: 0.001,B2B5: 0,    C3C4: 0.001,D: 0      },
      pocp: { A1A3: 0.075,  A4: 0.004, A5: 0.002,B2B5: 0,    C3C4: 0.002,D: 0      },
      adpe: { A1A3: 8.5e-5, A4: 7e-6,  A5: 3e-6, B2B5: 0,    C3C4: 4e-6, D: 0      },
      adpf: { A1A3: 490,    A4: 32,    A5: 15,   B2B5: 0,    C3C4: 12,   D: 0      },
    },
  },
  {
    id: 'aac_block',
    name: 'Bloque de Hormigón Celular (AAC)',
    category: 'Cerramientos',
    unit: 'm²',
    density: 130, // kg/m² for 200mm wall
    declaredUnit: '1 m² de fábrica de AAC 200mm',
    epdRef: 'EPD-XELLA-2023-001',
    description: 'Bloque de hormigón celular autoclavado (AAC/Ytong) de 200 mm. Excelente aislamiento térmico λ=0,10 W/mK.',
    color: '#e2e8f0',
    impacts: {
      gwp:  { A1A3: 25,     A4: 1.8,   A5: 0.8,  B2B5: 0,    C3C4: 1.2,  D: 0      },
      odp:  { A1A3: 1.5e-7, A4: 4.5e-9,A5: 2e-9, B2B5: 0,    C3C4: 3e-9, D: 0      },
      ap:   { A1A3: 0.085,  A4: 0.005, A5: 0.002,B2B5: 0,    C3C4: 0.003,D: 0      },
      ep:   { A1A3: 0.018,  A4: 0.001, A5: 0.0004,B2B5:0,    C3C4: 0.001,D: 0      },
      pocp: { A1A3: 0.025,  A4: 0.003, A5: 0.001,B2B5: 0,    C3C4: 0.001,D: 0      },
      adpe: { A1A3: 3.2e-5, A4: 5e-6,  A5: 2e-6, B2B5: 0,    C3C4: 2.5e-6,D:0      },
      adpf: { A1A3: 175,    A4: 23,    A5: 10,   B2B5: 0,    C3C4: 8,    D: 0      },
    },
  },
  {
    id: 'eps_insulation',
    name: 'Aislamiento EPS 100mm (SATE)',
    category: 'Cerramientos',
    unit: 'm²',
    density: 2.0, // kg/m² (20kg/m³ × 0.1m)
    declaredUnit: '1 m² de panel EPS 100mm, ρ=20 kg/m³',
    epdRef: 'EPD-ANAPE-2022-001',
    description: 'Panel de poliestireno expandido EPS 100mm, densidad 20 kg/m³. λ=0,036 W/mK. Para sistemas SATE/ETICS.',
    color: '#fef3c7',
    impacts: {
      gwp:  { A1A3: 6.58,   A4: 0.12,  A5: 0.08, B2B5: 0,    C3C4: 6.85, D: -0.52  },
      odp:  { A1A3: 6.2e-8, A4: 3e-10, A5: 1e-10,B2B5: 0,    C3C4: 8e-9, D: -5e-10 },
      ap:   { A1A3: 0.018,  A4: 3.4e-4,A5: 1e-4, B2B5: 0,    C3C4: 0.012,D: -1.2e-3},
      ep:   { A1A3: 0.004,  A4: 6.5e-5,A5: 2.5e-5,B2B5:0,   C3C4: 0.002,D: -2.4e-4},
      pocp: { A1A3: 0.006,  A4: 1e-4,  A5: 4e-5, B2B5: 0,    C3C4: 0.004,D: -3.5e-4},
      adpe: { A1A3: 5.5e-6, A4: 3.5e-7,A5: 1e-7, B2B5: 0,    C3C4: 1.2e-6,D:-6e-7  },
      adpf: { A1A3: 171.4,  A4: 1.55,  A5: 1.05, B2B5: 0,    C3C4: 15.2, D: -7.5   },
    },
  },
  {
    id: 'mineral_wool',
    name: 'Lana de Roca 100mm (Aislamiento)',
    category: 'Cerramientos',
    unit: 'm²',
    density: 4.5, // kg/m² (45kg/m³ × 0.1m)
    declaredUnit: '1 m² de panel de lana de roca 100mm, ρ=45 kg/m³',
    epdRef: 'EPD-ROCKWOOL-2023-001',
    description: 'Panel de lana de roca 100mm, densidad 45 kg/m³. λ=0,035 W/mK. Clase A1 reacción al fuego. No combustible.',
    color: '#fcd34d',
    impacts: {
      gwp:  { A1A3: 5.76,   A4: 0.25,  A5: 0.15, B2B5: 0,    C3C4: 0.28, D: 0      },
      odp:  { A1A3: 3.5e-8, A4: 6e-10, A5: 2e-10,B2B5: 0,    C3C4: 3e-10,D: 0      },
      ap:   { A1A3: 0.027,  A4: 7e-4,  A5: 2.5e-4,B2B5:0,    C3C4: 0.001,D: 0      },
      ep:   { A1A3: 0.0054, A4: 1.4e-4,A5: 5e-5, B2B5: 0,    C3C4: 2e-4, D: 0      },
      pocp: { A1A3: 0.0075, A4: 2e-4,  A5: 8e-5, B2B5: 0,    C3C4: 2.5e-4,D:0      },
      adpe: { A1A3: 8.5e-6, A4: 7e-7,  A5: 2.5e-7,B2B5:0,   C3C4: 5e-7, D: 0      },
      adpf: { A1A3: 74.7,   A4: 3.2,   A5: 2.0,  B2B5: 0,    C3C4: 1.95, D: 0      },
    },
  },

  // ── ACABADOS ───────────────────────────────────────────
  {
    id: 'ceramic_floor',
    name: 'Pavimento Cerámico Porcelánico',
    category: 'Acabados',
    unit: 'm²',
    density: 22, // kg/m² (10mm slab ~22kg/m²)
    declaredUnit: '1 m² de pavimento cerámico porcelánico 10mm',
    epdRef: 'EPD-ASCER-2023-001',
    description: 'Baldosa cerámica de gres porcelánico 60×60 cm, espesor 10 mm. Incluye lecho de mortero de agarre.',
    color: '#d97706',
    impacts: {
      gwp:  { A1A3: 12.0,   A4: 0.65,  A5: 0.55, B2B5: 0,    C3C4: 0.55, D: 0      },
      odp:  { A1A3: 7.2e-8, A4: 1.7e-9,A5: 1.4e-9,B2B5:0,   C3C4: 1.4e-9,D:0       },
      ap:   { A1A3: 0.038,  A4: 0.0018,A5: 0.0015,B2B5:0,    C3C4: 0.0015,D:0       },
      ep:   { A1A3: 0.008,  A4: 3.5e-4,A5: 3e-4,  B2B5: 0,   C3C4: 3e-4, D: 0      },
      pocp: { A1A3: 0.010,  A4: 5e-4,  A5: 4e-4,  B2B5: 0,   C3C4: 4e-4, D: 0      },
      adpe: { A1A3: 1.8e-5, A4: 1.8e-6,A5: 1.5e-6,B2B5:0,    C3C4: 1.5e-6,D:0      },
      adpf: { A1A3: 128,    A4: 8.3,   A5: 7.2,   B2B5: 0,   C3C4: 3.6,  D: 0      },
    },
  },
  {
    id: 'gypsum_board',
    name: 'Placa de Yeso Laminado (Trasdosado)',
    category: 'Acabados',
    unit: 'm²',
    density: 11.25, // kg/m² for 12.5mm
    declaredUnit: '1 m² de placa de yeso laminado 12,5mm',
    epdRef: 'EPD-KNAUF-2022-001',
    description: 'Placa de yeso laminado estándar 12,5 mm para tabiquería en seco, trasdosados y techos continuos.',
    color: '#f1f5f9',
    impacts: {
      gwp:  { A1A3: 3.20,   A4: 0.18,  A5: 0.12, B2B5: 0,    C3C4: 0.38, D: 0      },
      odp:  { A1A3: 1.9e-8, A4: 4.5e-10,A5:3e-10,B2B5: 0,    C3C4: 9e-10,D: 0      },
      ap:   { A1A3: 0.012,  A4: 5e-4,  A5: 3.5e-4,B2B5:0,    C3C4: 0.0014,D:0      },
      ep:   { A1A3: 0.0028, A4: 1e-4,  A5: 7e-5, B2B5: 0,    C3C4: 3e-4, D: 0      },
      pocp: { A1A3: 0.0038, A4: 1.5e-4,A5: 1e-4, B2B5: 0,    C3C4: 4e-4, D: 0      },
      adpe: { A1A3: 4.8e-6, A4: 5e-7,  A5: 3.5e-7,B2B5:0,   C3C4: 8.5e-7,D:0      },
      adpf: { A1A3: 35.0,   A4: 2.3,   A5: 1.6,  B2B5: 0,    C3C4: 2.6,  D: 0      },
    },
  },

  // ── CUBIERTAS ──────────────────────────────────────────
  {
    id: 'bitumen_membrane',
    name: 'Lámina Bituminosa LBM-40',
    category: 'Cubiertas',
    unit: 'm²',
    density: 4.0, // kg/m²
    declaredUnit: '1 m² de lámina bituminosa LBM 40-FP',
    epdRef: 'EPD-CHOVA-2022-001',
    description: 'Lámina bituminosa modificada con polímero APP/SBS, 4 kg/m². Para impermeabilización de cubiertas planas.',
    color: '#1e293b',
    impacts: {
      gwp:  { A1A3: 4.80,   A4: 0.22,  A5: 0.18, B2B5: 4.85, C3C4: 2.10, D: -0.45  },
      odp:  { A1A3: 3.8e-8, A4: 5.5e-10,A5:4e-10,B2B5: 4e-8, C3C4: 2e-9, D: -5e-10 },
      ap:   { A1A3: 0.016,  A4: 6e-4,  A5: 5e-4, B2B5: 0.016,C3C4: 0.007,D: -1.5e-3},
      ep:   { A1A3: 0.0038, A4: 1.2e-4,A5: 1e-4, B2B5: 0.004,C3C4: 0.0014,D:-3.5e-4},
      pocp: { A1A3: 0.005,  A4: 1.8e-4,A5: 1.5e-4,B2B5:0.005,C3C4: 0.0018,D:-4.5e-4},
      adpe: { A1A3: 7.2e-6, A4: 6e-7,  A5: 5e-7, B2B5: 7.2e-6,C3C4:3.2e-6,D:-8.5e-7},
      adpf: { A1A3: 65,     A4: 2.8,   A5: 2.3,  B2B5: 65,   C3C4: 28,   D: -6.2   },
    },
  },
  {
    id: 'aluminum_cladding',
    name: 'Chapa de Aluminio (Fachada/Cubierta)',
    category: 'Cubiertas',
    unit: 'm²',
    density: 5.4, // kg/m² (2mm × 2700 kg/m³)
    declaredUnit: '1 m² de chapa de aluminio lacado 2mm',
    epdRef: 'EPD-EAA-2023-001',
    description: 'Chapa de aluminio lacado 2 mm (EN AW-1050A) para fachadas ventiladas y cubiertas metálicas. Alta durabilidad.',
    color: '#cbd5e1',
    impacts: {
      gwp:  { A1A3: 44.5,   A4: 0.55,  A5: 0.28, B2B5: 0,    C3C4: 0.32, D: -31.2  },
      odp:  { A1A3: 4.8e-7, A4: 1.4e-9,A5: 7e-10,B2B5: 0,    C3C4: 8e-10,D: -1.1e-8},
      ap:   { A1A3: 0.225,  A4: 1.5e-3,A5: 8e-4, B2B5: 0,    C3C4: 9e-4, D: -0.162 },
      ep:   { A1A3: 0.048,  A4: 3e-4,  A5: 1.5e-4,B2B5:0,    C3C4: 1.6e-4,D:-0.032 },
      pocp: { A1A3: 0.065,  A4: 4.5e-4,A5: 2.5e-4,B2B5:0,    C3C4: 2.8e-4,D:-0.044 },
      adpe: { A1A3: 2.2e-4, A4: 1.5e-6,A5: 8e-7, B2B5: 0,    C3C4: 9e-7, D: -6.3e-5},
      adpf: { A1A3: 835,    A4: 7.1,   A5: 3.6,  B2B5: 0,    C3C4: 4.1,  D: -588   },
    },
  },
];

// ============================================================
// CERTIFICATION BENCHMARKS
// ============================================================
export const BREEAM_THRESHOLDS = [
  { level: 'Outstanding', minScore: 85, color: '#059669', bg: '#d1fae5' },
  { level: 'Excellent',   minScore: 70, color: '#10b981', bg: '#ecfdf5' },
  { level: 'Very Good',   minScore: 55, color: '#3b82f6', bg: '#eff6ff' },
  { level: 'Good',        minScore: 45, color: '#f59e0b', bg: '#fffbeb' },
  { level: 'Pass',        minScore: 30, color: '#ef4444', bg: '#fef2f2' },
  { level: 'Unclassified',minScore: 0,  color: '#6b7280', bg: '#f9fafb' },
];

export const LEED_MR_CREDITS = [
  { id: 'MRc1', name: 'Reducción del Impacto de ACV del Edificio', maxPoints: 5, category: 'Materiales' },
  { id: 'MRc2', name: 'Divulgación de Productos - EPDs',            maxPoints: 2, category: 'Materiales' },
  { id: 'MRc4', name: 'Ingredientes de Materiales',                 maxPoints: 2, category: 'Materiales' },
  { id: 'INc1', name: 'Innovación en diseño',                       maxPoints: 1, category: 'Innovación' },
];

// ============================================================
// SAMPLE PROJECT — pre-loaded demo data
// ============================================================
export const SAMPLE_PROJECT = {
  project: {
    name: 'Edificio Residencial Europan',
    type: 'residential',
    area: 3200,
    lifespan: 60,
    location: 'Madrid, España',
    stories: 8,
  },
  elements: [
    { id: 'sp1', name: 'Losa de cimentación HA-30',       category: 'Cimentación',            materialId: 'concrete_c30',       quantity: 420,   unit: 'm³'  },
    { id: 'sp2', name: 'Armadura cimentación',             category: 'Cimentación',            materialId: 'steel_rebar',        quantity: 38000, unit: 'kg'  },
    { id: 'sp3', name: 'Forjados alveolares',              category: 'Estructura',             materialId: 'precast_hollow',     quantity: 3500,  unit: 'm²'  },
    { id: 'sp4', name: 'Pilares y vigas HA-30',            category: 'Estructura',             materialId: 'concrete_c30',       quantity: 280,   unit: 'm³'  },
    { id: 'sp5', name: 'Armado estructura vertical',       category: 'Estructura',             materialId: 'steel_rebar',        quantity: 28000, unit: 'kg'  },
    { id: 'sp6', name: 'Cerramiento ladrillo cara vista',  category: 'Cerramientos verticales',materialId: 'brick_facing',       quantity: 2800,  unit: 'm²'  },
    { id: 'sp7', name: 'Trasdosado aislante EPS',          category: 'Cerramientos verticales',materialId: 'eps_insulation',     quantity: 2800,  unit: 'm²'  },
    { id: 'sp8', name: 'Tabiques bloques AAC',             category: 'Particiones interiores', materialId: 'aac_block',          quantity: 1800,  unit: 'm²'  },
    { id: 'sp9', name: 'Cubierta plana invertida (LBM)',   category: 'Cubiertas',              materialId: 'bitumen_membrane',   quantity: 420,   unit: 'm²'  },
    { id: 'sp10',name: 'Aislamiento cubierta lana roca',   category: 'Cubiertas',              materialId: 'mineral_wool',       quantity: 420,   unit: 'm²'  },
    { id: 'sp11',name: 'Pavimento porcelánico (viviendas)',category: 'Revestimientos y acabados',materialId:'ceramic_floor',     quantity: 2900,  unit: 'm²'  },
    { id: 'sp12',name: 'Trasdosados interiores PYL',       category: 'Revestimientos y acabados',materialId:'gypsum_board',      quantity: 4200,  unit: 'm²'  },
  ],
};
