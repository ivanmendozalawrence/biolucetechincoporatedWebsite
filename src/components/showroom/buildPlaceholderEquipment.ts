import * as THREE from "three";
import type { ProductModelType } from "@/data/products";

export interface BuiltEquipmentModel {
  group: THREE.Group;
  update?: (elapsedSeconds: number) => void;
}

function createMaterials() {
  return {
    shell: new THREE.MeshStandardMaterial({
      color: 0xf7f9fa,
      roughness: 0.34,
      metalness: 0.06,
    }),
    shellWarm: new THREE.MeshStandardMaterial({
      color: 0xebeff2,
      roughness: 0.42,
      metalness: 0.08,
    }),
    navy: new THREE.MeshStandardMaterial({
      color: 0x1d2942,
      roughness: 0.38,
      metalness: 0.16,
    }),
    slate: new THREE.MeshStandardMaterial({
      color: 0x556672,
      roughness: 0.45,
      metalness: 0.25,
    }),
    metal: new THREE.MeshStandardMaterial({
      color: 0xd0d8de,
      roughness: 0.24,
      metalness: 0.78,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x2c394f,
      roughness: 0.3,
      metalness: 0.65,
    }),
    screen: new THREE.MeshStandardMaterial({
      color: 0x152238,
      emissive: 0x264b7a,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.2,
    }),
    accentLed: new THREE.MeshStandardMaterial({
      color: 0x4ea8de,
      emissive: 0x4ea8de,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.1,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xd9e8f5,
      roughness: 0.1,
      metalness: 0.05,
      transmission: 0.55,
      transparent: true,
      opacity: 0.55,
    }),
    vialAmber: new THREE.MeshStandardMaterial({
      color: 0x8b4513,
      roughness: 0.22,
      metalness: 0.1,
    }),
    vialTeal: new THREE.MeshStandardMaterial({
      color: 0x3b8299,
      roughness: 0.25,
      metalness: 0.1,
    }),
  };
}

function addFeet(group: THREE.Group, mat: THREE.Material, halfW: number, halfD: number) {
  const footGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.06, 20);
  const positions: [number, number][] = [
    [-halfW, -halfD],
    [halfW, -halfD],
    [-halfW, halfD],
    [halfW, halfD],
  ];
  for (const [x, z] of positions) {
    const foot = new THREE.Mesh(footGeo, mat);
    foot.position.set(x, 0.03, z);
    foot.castShadow = true;
    foot.receiveShadow = true;
    group.add(foot);
  }
}

function buildChemistryAnalyzer(): BuiltEquipmentModel {
  const m = createMaterials();
  const group = new THREE.Group();

  addFeet(group, m.darkMetal, 0.72, 0.48);

  // Lower chassis
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.34, 1.14), m.shell);
  base.position.set(0, 0.23, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Navy trim band
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.06, 1.16), m.navy);
  trim.position.set(0, 0.38, 0);
  group.add(trim);

  // Rear analytical tower
  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.44, 0.54), m.shell);
  rearDeck.position.set(0, 0.62, -0.29);
  rearDeck.castShadow = true;
  group.add(rearDeck);

  // Reagent cooling lid
  const reagentLid = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.44), m.navy);
  reagentLid.position.set(-0.32, 0.87, -0.28);
  reagentLid.castShadow = true;
  group.add(reagentLid);

  // Recessed sample carousel tray
  const trayWell = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 36), m.shellWarm);
  trayWell.position.set(-0.4, 0.42, 0.24);
  group.add(trayWell);

  const carousel = new THREE.Group();
  carousel.position.set(-0.4, 0.45, 0.24);
  const rotorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 32), m.metal);
  rotorDisc.castShadow = true;
  carousel.add(rotorDisc);

  const vialGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.13, 14);
  const capGeo = new THREE.CylinderGeometry(0.031, 0.031, 0.03, 14);
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const vx = Math.cos(angle) * 0.22;
    const vz = Math.sin(angle) * 0.22;
    const vial = new THREE.Mesh(vialGeo, i % 2 === 0 ? m.vialAmber : m.vialTeal);
    vial.position.set(vx, 0.08, vz);
    vial.castShadow = true;
    carousel.add(vial);

    const cap = new THREE.Mesh(capGeo, m.navy);
    cap.position.set(vx, 0.155, vz);
    carousel.add(cap);
  }
  group.add(carousel);

  // Protective clear acrylic cover over sample bay
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.56), m.glass);
  cover.position.set(-0.38, 0.54, 0.24);
  group.add(cover);

  // Pipette arm gantry
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.46, 16), m.metal);
  post.position.set(0.08, 0.64, 0.02);
  group.add(post);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.07), m.navy);
  arm.position.set(-0.14, 0.84, 0.02);
  group.add(arm);

  const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.22, 10), m.metal);
  probe.position.set(-0.34, 0.72, 0.02);
  group.add(probe);

  // Angled operator touchscreen console
  const consoleMount = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.14), m.slate);
  consoleMount.position.set(0.56, 0.56, 0.18);
  group.add(consoleMount);

  const screenHousing = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.06), m.navy);
  screenHousing.position.set(0.56, 0.74, 0.32);
  screenHousing.rotation.x = -0.34;
  screenHousing.castShadow = true;
  group.add(screenHousing);

  const screenGlass = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.31, 0.015), m.screen);
  screenGlass.position.set(0.56, 0.74, 0.352);
  screenGlass.rotation.x = -0.34;
  group.add(screenGlass);

  // Subtle status LED strip
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.02), m.accentLed);
  led.position.set(0.56, 0.38, 0.585);
  group.add(led);

  return {
    group,
    update: (t) => {
      carousel.rotation.y = t * 0.28;
    },
  };
}

function buildHematologyAnalyzer(): BuiltEquipmentModel {
  const m = createMaterials();
  const group = new THREE.Group();

  addFeet(group, m.darkMetal, 0.44, 0.44);

  // Upright clinical tower
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.12, 1.02), m.shell);
  body.position.set(0, 0.62, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Front navy vertical accent stripe
  const sideAccent = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.12, 1.04), m.navy);
  sideAccent.position.set(0.44, 0.62, 0);
  group.add(sideAccent);

  // Recessed upper screen bezel
  const screenBezel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.06), m.navy);
  screenBezel.position.set(-0.08, 0.88, 0.51);
  group.add(screenBezel);

  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.02), m.screen);
  screen.position.set(-0.08, 0.88, 0.545);
  group.add(screen);

  // Lower sample aspiration bay
  const bay = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.16), m.shellWarm);
  bay.position.set(-0.18, 0.34, 0.48);
  group.add(bay);

  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.2, 12), m.metal);
  needle.position.set(-0.18, 0.42, 0.52);
  group.add(needle);

  const sampleVial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 16), m.vialAmber);
  sampleVial.position.set(-0.18, 0.24, 0.52);
  group.add(sampleVial);

  const sampleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.03, 16), m.navy);
  sampleCap.position.set(-0.18, 0.33, 0.52);
  group.add(sampleCap);

  // Side reagent port cylinders
  for (let i = 0; i < 3; i++) {
    const port = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 14), m.metal);
    port.rotation.z = Math.PI / 2;
    port.position.set(0.58, 0.35 + i * 0.16, -0.15);
    group.add(port);
  }

  const led = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.02), m.accentLed);
  led.position.set(-0.08, 0.62, 0.52);
  group.add(led);

  return { group };
}

function buildElisaReader(): BuiltEquipmentModel {
  const m = createMaterials();
  const group = new THREE.Group();

  addFeet(group, m.darkMetal, 0.62, 0.5);

  // Low-profile main chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.38, 1.12), m.shell);
  chassis.position.set(0, 0.25, -0.05);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Optical hood arch
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.72), m.navy);
  hood.position.set(-0.1, 0.55, -0.12);
  hood.castShadow = true;
  group.add(hood);

  // Angled keypad + readout on right front
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.06), m.navy);
  panel.position.set(0.44, 0.44, 0.46);
  panel.rotation.x = -0.58;
  group.add(panel);

  const readout = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.02), m.screen);
  readout.position.set(0.44, 0.455, 0.49);
  readout.rotation.x = -0.58;
  group.add(readout);

  // Sliding 96-well microplate tray
  const trayGroup = new THREE.Group();
  const carrier = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.04, 0.52), m.metal);
  carrier.position.set(-0.18, 0.19, 0.58);
  carrier.castShadow = true;
  trayGroup.add(carrier);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.36), m.glass);
  plate.position.set(-0.18, 0.23, 0.6);
  trayGroup.add(plate);

  // Miniature wells grid
  const wellGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.025, 10);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const well = new THREE.Mesh(wellGeo, m.vialTeal);
      well.position.set(-0.36 + col * 0.072, 0.245, 0.48 + row * 0.08);
      trayGroup.add(well);
    }
  }
  group.add(trayGroup);

  const led = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.02), m.accentLed);
  led.position.set(-0.18, 0.4, 0.515);
  group.add(led);

  return {
    group,
    update: (t) => {
      trayGroup.position.z = Math.sin(t * 0.9) * 0.06;
    },
  };
}

function buildElisaWasher(): BuiltEquipmentModel {
  const m = createMaterials();
  const group = new THREE.Group();

  addFeet(group, m.darkMetal, 0.64, 0.44);

  // Base platform
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.24, 1.0), m.shell);
  base.position.set(0, 0.18, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Rear tower
  const rear = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.64, 0.36), m.shell);
  rear.position.set(-0.22, 0.58, -0.3);
  rear.castShadow = true;
  group.add(rear);

  // Top navy rail
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.1, 0.52), m.navy);
  gantry.position.set(-0.22, 0.88, -0.06);
  gantry.castShadow = true;
  group.add(gantry);

  // Wash manifold head + dispense pins
  const manifoldGroup = new THREE.Group();
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.16), m.metal);
  head.position.set(-0.22, 0.66, 0.14);
  manifoldGroup.add(head);

  const pinGeo = new THREE.CylinderGeometry(0.008, 0.006, 0.22, 8);
  for (let i = 0; i < 8; i++) {
    const pin = new THREE.Mesh(pinGeo, m.metal);
    pin.position.set(-0.43 + i * 0.06, 0.52, 0.14);
    manifoldGroup.add(pin);
  }
  group.add(manifoldGroup);

  // Plate carrier
  const carrier = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.44), m.slate);
  carrier.position.set(-0.22, 0.33, 0.2);
  group.add(carrier);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.34), m.glass);
  plate.position.set(-0.22, 0.37, 0.2);
  group.add(plate);

  // Side wash & waste bottles rack
  const bottleGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.42, 20);
  const b1 = new THREE.Mesh(bottleGeo, m.glass);
  b1.position.set(0.5, 0.52, -0.18);
  group.add(b1);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16), m.navy);
  c1.position.set(0.5, 0.76, -0.18);
  group.add(c1);

  const b2 = new THREE.Mesh(bottleGeo, m.vialAmber);
  b2.position.set(0.5, 0.52, 0.18);
  group.add(b2);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16), m.slate);
  c2.position.set(0.5, 0.76, 0.18);
  group.add(c2);

  return {
    group,
    update: (t) => {
      manifoldGroup.position.y = Math.sin(t * 1.4) * 0.05;
    },
  };
}

function buildCentrifuge(): BuiltEquipmentModel {
  const m = createMaterials();
  const group = new THREE.Group();

  addFeet(group, m.darkMetal, 0.54, 0.5);

  // Main body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.52, 40), m.shell);
  body.position.set(0, 0.32, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Navy rim collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.72, 0.07, 40), m.navy);
  collar.position.set(0, 0.6, 0);
  group.add(collar);

  // Internal 8-slot rotor
  const rotor = new THREE.Group();
  rotor.position.set(0, 0.54, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.12, 28), m.metal);
  rotor.add(hub);

  const tubeGeo = new THREE.CylinderGeometry(0.035, 0.025, 0.16, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tube = new THREE.Mesh(tubeGeo, i % 2 === 0 ? m.vialTeal : m.navy);
    tube.position.set(Math.cos(a) * 0.32, 0.04, Math.sin(a) * 0.32);
    tube.rotation.z = -Math.cos(a) * 0.35;
    tube.rotation.x = Math.sin(a) * 0.35;
    rotor.add(tube);
  }
  group.add(rotor);

  // Translucent dome lid
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.36),
    m.glass
  );
  dome.position.set(0, 0.36, 0);
  group.add(dome);

  // Angled front control console
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 0.18), m.navy);
  consoleBox.position.set(0, 0.22, 0.68);
  consoleBox.rotation.x = -0.35;
  consoleBox.castShadow = true;
  group.add(consoleBox);

  const display = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.02), m.screen);
  display.position.set(-0.08, 0.24, 0.765);
  display.rotation.x = -0.35;
  group.add(display);

  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20), m.metal);
  dial.rotation.x = Math.PI / 2 - 0.35;
  dial.position.set(0.2, 0.22, 0.77);
  group.add(dial);

  return {
    group,
    update: (t) => {
      rotor.rotation.y = t * 1.6;
    },
  };
}

function buildMicroscope(): BuiltEquipmentModel {
  const m = createMaterials();
  const group = new THREE.Group();

  // Heavy base platform
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 1.04), m.shell);
  base.position.set(0, 0.07, 0.05);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.035, 1.06), m.navy);
  baseTrim.position.set(0, 0.15, 0.05);
  group.add(baseTrim);

  // Illuminator lens in base
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.04, 24), m.accentLed);
  lamp.position.set(0, 0.17, 0.22);
  group.add(lamp);

  // Vertical curved-style column arm
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 0.22), m.shell);
  pillar.position.set(0, 0.58, -0.32);
  pillar.rotation.x = 0.08;
  pillar.castShadow = true;
  group.add(pillar);

  const topArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.64), m.shell);
  topArm.position.set(0, 0.98, -0.06);
  topArm.castShadow = true;
  group.add(topArm);

  // Focus knobs on both sides
  const knobGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.32, 24);
  const knob = new THREE.Mesh(knobGeo, m.navy);
  knob.rotation.z = Math.PI / 2;
  knob.position.set(0, 0.34, -0.28);
  group.add(knob);

  const fineKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.38, 20), m.metal);
  fineKnob.rotation.z = Math.PI / 2;
  fineKnob.position.set(0, 0.34, -0.28);
  group.add(fineKnob);

  // Mechanical specimen stage
  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.48), m.darkMetal);
  stage.position.set(0, 0.44, 0.16);
  stage.castShadow = true;
  group.add(stage);

  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.12), m.glass);
  slide.position.set(0, 0.47, 0.18);
  group.add(slide);

  // Revolving nosepiece + 4 objective lenses
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.07, 24), m.navy);
  turret.position.set(0, 0.86, 0.18);
  group.add(turret);

  const objGeo = new THREE.CylinderGeometry(0.028, 0.022, 0.18, 16);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const obj = new THREE.Mesh(objGeo, m.metal);
    obj.position.set(Math.cos(a) * 0.075, 0.74, 0.18 + Math.sin(a) * 0.075);
    obj.rotation.z = Math.cos(a) * 0.2;
    obj.rotation.x = -Math.sin(a) * 0.2;
    group.add(obj);
  }

  // Binocular viewing head + dual eyepieces
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.32), m.navy);
  head.position.set(0, 1.12, 0.14);
  head.rotation.x = 0.48;
  head.castShadow = true;
  group.add(head);

  const eyeGeo = new THREE.CylinderGeometry(0.04, 0.045, 0.24, 18);
  for (const xOff of [-0.085, 0.085]) {
    const eye = new THREE.Mesh(eyeGeo, m.darkMetal);
    eye.position.set(xOff, 1.24, 0.3);
    eye.rotation.x = 0.92;
    group.add(eye);
  }

  return { group };
}

export function buildPlaceholderEquipment(type: ProductModelType): BuiltEquipmentModel {
  switch (type) {
    case "chemistry-analyzer":
      return buildChemistryAnalyzer();
    case "hematology-analyzer":
      return buildHematologyAnalyzer();
    case "elisa-reader":
      return buildElisaReader();
    case "elisa-washer":
      return buildElisaWasher();
    case "laboratory-centrifuge":
      return buildCentrifuge();
    case "laboratory-microscope":
      return buildMicroscope();
  }
}
