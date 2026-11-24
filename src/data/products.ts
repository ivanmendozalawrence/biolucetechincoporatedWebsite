export type ProductModelType =
  | "chemistry-analyzer"
  | "hematology-analyzer"
  | "elisa-reader"
  | "elisa-washer"
  | "laboratory-centrifuge"
  | "laboratory-microscope";

export interface ProductGalleryImage {
  id: string;
  label: string;
  caption: string;
  kind: "product" | "dna";
  badge: string;
}

export interface ProductHotspot {
  id: string;
  title: string;
  detail: string;
  position: [number, number, number];
}

export interface BioluceProduct {
  id: string;
  slug: ProductModelType;
  eyebrow: string;
  subcategory: string;
  categoryTag: string;
  categoryDisplay: string;
  title: string;
  shortDescription: string;
  heroDescription: string;
  overviewNote: string;
  relatedNote: string;
  gallery: ProductGalleryImage[];
  hotspots: ProductHotspot[];
  specs: { label: string; value: string }[];
  glanceMetrics: { title: string; value: string }[];
}

const DEFAULT_SPECS = [
  { label: "Model", value: "To be confirmed" },
  { label: "Throughput", value: "To be confirmed" },
  { label: "Sample volume", value: "To be confirmed" },
  { label: "Dimensions", value: "To be confirmed" },
  { label: "Power requirements", value: "To be confirmed" },
  { label: "Documentation", value: "To be confirmed" },
];

const DEFAULT_GLANCE = [
  { title: "Throughput", value: "To be provided" },
  { title: "Sample volume", value: "To be provided" },
  { title: "Dimensions", value: "To be provided" },
];

function createPlaceholderGallery(equipmentLabel: string): ProductGalleryImage[] {
  return [
    {
      id: "front",
      label: "Front visual",
      badge: "PRODUCT PLACEHOLDER",
      caption: `Representative front visual for ${equipmentLabel}, not actual equipment.`,
      kind: "product",
    },
    {
      id: "benchtop",
      label: "Benchtop angle",
      badge: "PRODUCT PLACEHOLDER",
      caption: "Representative benchtop placement visual, not actual equipment.",
      kind: "product",
    },
    {
      id: "workflow",
      label: "Workflow view",
      badge: "WORKFLOW PLACEHOLDER",
      caption: "Representative laboratory workflow visual, not actual equipment.",
      kind: "dna",
    },
    {
      id: "packaging",
      label: "Packaging & kit",
      badge: "PRODUCT PLACEHOLDER",
      caption: "Representative consumables & packaging visual, not actual equipment.",
      kind: "product",
    },
  ];
}

export const BIOLUCE_PRODUCTS: BioluceProduct[] = [
  {
    id: "01",
    slug: "chemistry-analyzer",
    eyebrow: "CLINICAL CHEMISTRY ANALYZER / PRODUCT PLACEHOLDER",
    subcategory: "Chemistry analyzer",
    categoryTag: "Instruments",
    categoryDisplay: "Clinical chemistry",
    title: "Equipment placeholder 01",
    shortDescription: "Product details to be added.",
    heroDescription:
      "Product information and specifications to be provided. Representative visual only, not actual equipment.",
    overviewNote: "Product overview to be provided.",
    relatedNote: "Compatible categories to be confirmed.",
    gallery: createPlaceholderGallery("chemistry analyzer"),
    hotspots: [
      {
        id: "display",
        title: "Touchscreen interface",
        detail: "Placeholder operator display — interface specs to be confirmed.",
        position: [0.58, 0.72, 0.42],
      },
      {
        id: "carousel",
        title: "Sample carousel bay",
        detail: "Placeholder sample tray — tube capacity to be confirmed.",
        position: [-0.42, 0.46, 0.36],
      },
      {
        id: "reagent",
        title: "Reagent housing",
        detail: "Placeholder cooled reagent compartment — specifications to be provided.",
        position: [-0.25, 0.76, -0.32],
      },
    ],
    specs: DEFAULT_SPECS,
    glanceMetrics: DEFAULT_GLANCE,
  },
  {
    id: "02",
    slug: "hematology-analyzer",
    eyebrow: "HEMATOLOGY ANALYZER / PRODUCT PLACEHOLDER",
    subcategory: "Hematology analyzer",
    categoryTag: "Instruments",
    categoryDisplay: "Hematology",
    title: "Equipment placeholder 02",
    shortDescription: "Product details to be added.",
    heroDescription:
      "Product information and specifications to be provided. Representative visual only, not actual equipment.",
    overviewNote: "Product overview to be provided.",
    relatedNote: "Compatible hematology reagents to be confirmed.",
    gallery: createPlaceholderGallery("hematology analyzer"),
    hotspots: [
      {
        id: "screen",
        title: "Status & display panel",
        detail: "Placeholder front control interface — details to be provided.",
        position: [0.0, 0.92, 0.56],
      },
      {
        id: "probe",
        title: "Sample aspiration bay",
        detail: "Placeholder whole-blood sampling port — specifications to be confirmed.",
        position: [-0.34, 0.34, 0.52],
      },
      {
        id: "reagent-port",
        title: "Reagent inlet manifold",
        detail: "Placeholder side reagent connection — details to be provided.",
        position: [0.62, 0.52, -0.15],
      },
    ],
    specs: DEFAULT_SPECS,
    glanceMetrics: DEFAULT_GLANCE,
  },
  {
    id: "03",
    slug: "elisa-reader",
    eyebrow: "ELISA MICROPLATE READER / PRODUCT PLACEHOLDER",
    subcategory: "ELISA reader",
    categoryTag: "ELISA",
    categoryDisplay: "ELISA test kits & systems",
    title: "Equipment placeholder 03",
    shortDescription: "Product details to be added.",
    heroDescription:
      "Product information and specifications to be provided. Representative visual only, not actual equipment.",
    overviewNote: "Product overview to be provided.",
    relatedNote: "Compatible ELISA test kits to be confirmed.",
    gallery: createPlaceholderGallery("ELISA reader"),
    hotspots: [
      {
        id: "plate",
        title: "96-well microplate tray",
        detail: "Placeholder motorized carrier — plate formats to be confirmed.",
        position: [0.0, 0.2, 0.72],
      },
      {
        id: "optics",
        title: "Optical read housing",
        detail: "Placeholder wavelength filter optics — range to be confirmed.",
        position: [0.0, 0.62, -0.1],
      },
      {
        id: "panel",
        title: "Front keypad & screen",
        detail: "Placeholder angled control readout — specs to be provided.",
        position: [0.52, 0.44, 0.44],
      },
    ],
    specs: DEFAULT_SPECS,
    glanceMetrics: DEFAULT_GLANCE,
  },
  {
    id: "04",
    slug: "elisa-washer",
    eyebrow: "ELISA MICROPLATE WASHER / PRODUCT PLACEHOLDER",
    subcategory: "ELISA washer",
    categoryTag: "ELISA",
    categoryDisplay: "ELISA test kits & systems",
    title: "Equipment placeholder 04",
    shortDescription: "Product details to be added.",
    heroDescription:
      "Product information and specifications to be provided. Representative visual only, not actual equipment.",
    overviewNote: "Product overview to be provided.",
    relatedNote: "Compatible ELISA readers and wash buffers to be confirmed.",
    gallery: createPlaceholderGallery("ELISA washer"),
    hotspots: [
      {
        id: "manifold",
        title: "Wash manifold head",
        detail: "Placeholder dispense/aspirate manifold — channels to be confirmed.",
        position: [-0.08, 0.68, 0.16],
      },
      {
        id: "bottles",
        title: "Wash & waste reservoirs",
        detail: "Placeholder fluid bottles — capacities to be confirmed.",
        position: [0.78, 0.46, -0.1],
      },
      {
        id: "stage",
        title: "Microplate stage",
        detail: "Placeholder plate carrier — dimensions to be confirmed.",
        position: [-0.08, 0.24, 0.56],
      },
    ],
    specs: DEFAULT_SPECS,
    glanceMetrics: DEFAULT_GLANCE,
  },
  {
    id: "05",
    slug: "laboratory-centrifuge",
    eyebrow: "LABORATORY CENTRIFUGE / PRODUCT PLACEHOLDER",
    subcategory: "Laboratory centrifuge",
    categoryTag: "Instruments",
    categoryDisplay: "Laboratory instruments",
    title: "Equipment placeholder 05",
    shortDescription: "Product details to be added.",
    heroDescription:
      "Product information and specifications to be provided. Representative visual only, not actual equipment.",
    overviewNote: "Product overview to be provided.",
    relatedNote: "Compatible rotors and tube adapters to be confirmed.",
    gallery: createPlaceholderGallery("laboratory centrifuge"),
    hotspots: [
      {
        id: "lid",
        title: "Safety viewing lid",
        detail: "Placeholder interlocking lid assembly — specs to be confirmed.",
        position: [0.0, 0.68, 0.0],
      },
      {
        id: "rotor",
        title: "Internal sample rotor",
        detail: "Placeholder fixed-angle rotor — RPM & capacity to be confirmed.",
        position: [0.24, 0.48, 0.08],
      },
      {
        id: "controls",
        title: "Speed & timer console",
        detail: "Placeholder digital control bezel — details to be provided.",
        position: [0.0, 0.26, 0.72],
      },
    ],
    specs: DEFAULT_SPECS,
    glanceMetrics: DEFAULT_GLANCE,
  },
  {
    id: "06",
    slug: "laboratory-microscope",
    eyebrow: "LABORATORY MICROSCOPE / PRODUCT PLACEHOLDER",
    subcategory: "Laboratory microscope",
    categoryTag: "Instruments",
    categoryDisplay: "Laboratory instruments",
    title: "Equipment placeholder 06",
    shortDescription: "Product details to be added.",
    heroDescription:
      "Product information and specifications to be provided. Representative visual only, not actual equipment.",
    overviewNote: "Product overview to be provided.",
    relatedNote: "Compatible objectives and imaging accessories to be confirmed.",
    gallery: createPlaceholderGallery("laboratory microscope"),
    hotspots: [
      {
        id: "eyepiece",
        title: "Binocular viewing head",
        detail: "Placeholder ergonomic eyepiece head — magnification to be confirmed.",
        position: [0.0, 1.18, 0.24],
      },
      {
        id: "objectives",
        title: "Revolving nosepiece",
        detail: "Placeholder multi-objective turret — optics to be confirmed.",
        position: [0.0, 0.72, 0.2],
      },
      {
        id: "stage",
        title: "Mechanical specimen stage",
        detail: "Placeholder X-Y slide stage & illuminator — specs to be provided.",
        position: [0.0, 0.42, 0.28],
      },
    ],
    specs: DEFAULT_SPECS,
    glanceMetrics: DEFAULT_GLANCE,
  },
];

export function getProductBySlug(slug: string): BioluceProduct | undefined {
  return BIOLUCE_PRODUCTS.find((p) => p.slug === slug);
}
