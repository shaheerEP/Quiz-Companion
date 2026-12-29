import * as THREE from "three";
import { flowFrame, type Profile } from "./sukoon";

type Point = [number, number, number?];
type Layer = "air" | "sound" | "folds";
export type Layers = Record<Layer, boolean>;

// Sagittal section. The drawing coordinates run down the face, with depth
// towards the student. All tissues and the flow paths share these landmarks.
function point([x, y, z = 0]: Point) {
  return new THREE.Vector3(x - 155, 155 - y, z);
}

const landmarks = {
  nose: [157, 77],
  mouth: [184, 132],
  throat: [103, 196],
  folds: [109, 260],
} satisfies Record<string, Point>;
export type Landmark = keyof typeof landmarks;

export function makeFlowScene(canvas: HTMLCanvasElement, pins: Record<Landmark, HTMLElement>) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const camera = new THREE.OrthographicCamera(-200, 200, 160, -160, 1, 900);
  camera.position.z = 500;
  const scene = new THREE.Scene();
  const head = new THREE.Group();
  scene.add(head);
  scene.add(new THREE.HemisphereLight(0xfff6ee, 0xd4c8ff, 1.65));
  const light = new THREE.DirectionalLight(0xfff3e4, 2.05);
  light.position.set(170, 250, 340);
  scene.add(light);
  const rim = new THREE.DirectionalLight(0xa8dfff, 1.4);
  rim.position.set(-240, 30, 20);
  scene.add(rim);

  function tissue(geometry: THREE.BufferGeometry, color: string) {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.58 });
    const mesh = new THREE.Mesh(geometry, material);
    head.add(mesh);
    return mesh;
  }

  function section(contour: Point[], color: string, z: number, bevel = 2, depth = 8) {
    const curve = new THREE.CatmullRomCurve3(contour.map(point), true);
    const shape = new THREE.Shape(curve.getPoints(contour.length * 6).map(v => new THREE.Vector2(v.x, v.y)));
    const mesh = tissue(new THREE.ExtrudeGeometry(shape, {
      bevelSegments: 5, bevelSize: bevel, bevelThickness: bevel, depth,
    }), color);
    mesh.position.z = z - depth;
    return mesh;
  }

  function tube(path: Point[], radius: number, color: string) {
    return tissue(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(point)), 48, radius, 12), color);
  }

  function oval(center: Point, size: [number, number, number], color: string) {
    const mesh = tissue(new THREE.SphereGeometry(1, 32, 20), color);
    mesh.position.copy(point(center));
    mesh.scale.set(...size);
    return mesh;
  }

  // Skin, pharyngeal wall and the recessed air spaces behind the cut plane.
  section([
    [67, 300], [65, 231], [55, 160], [49, 87], [55, 29], [110, 14],
    [201, 12], [219, 24], [217, 48], [238, 77], [262, 93], [265, 101],
    [254, 107], [232, 113], [230, 127], [237, 138], [229, 152],
    [237, 169], [228, 183], [231, 201], [221, 218], [174, 232],
    [150, 252], [153, 298], [120, 301],
  ], "#d18e7d", -22, 4, 18);
  section([
    [87, 297], [87, 230], [81, 133], [83, 79], [108, 49], [160, 35],
    [207, 36], [219, 62], [246, 95], [234, 105], [188, 107], [180, 132],
    [228, 137], [245, 151], [226, 169], [173, 181], [137, 217],
    [126, 261], [128, 298],
  ], "#401e30", -15);
  section([[60, 30], [139, 22], [207, 18], [207, 39], [172, 41],
    [127, 60], [98, 83], [94, 137], [93, 207], [98, 253], [94, 298],
    [72, 298], [70, 222], [61, 138]], "#a95458", -2);
  tube([[74, 39, 0], [84, 126, 0], [82, 193, 0], [85, 297, 0]], 6, "#e19378");
  tube([[96, 90, -2], [94, 150, -2], [96, 220, -2], [100, 296, -2]], 3.5, "#eb8781");

  // Nasal turbinates, nasal cartilage and the bony roof of the mouth.
  section([[113, 72], [143, 51], [192, 39], [204, 47], [187, 58],
    [151, 62], [133, 76], [117, 80]], "#cc6b6f", 0, 3);
  section([[124, 88], [141, 74], [187, 66], [202, 73], [191, 81],
    [154, 81], [139, 92]], "#d96c70", 1, 3);
  tube([[147, 91, 0], [178, 89, 0], [206, 89, 0]], 4, "#cc696a");
  tube([[216, 56, -5], [231, 80, -5], [253, 95, -5]], 5, "#f2b79c");
  oval([245, 106, -4], [11, 3, 5], "#552737").rotation.z = 0.2;
  section([[135, 109], [165, 104], [202, 104], [224, 110], [229, 128],
    [216, 135], [192, 125], [167, 121], [135, 124]], "#d77871", 3, 2.5);
  section([[139, 111], [193, 108], [218, 114], [220, 123], [194, 117],
    [170, 115], [140, 119]], "#ffe0b6", 7, 1.5);
  const velum = section([[141, 110], [123, 111], [98, 101], [95, 109],
    [103, 119], [121, 126], [140, 123]], "#ef8682", 5, 2);
  const hinge = point([140, 117]);
  velum.geometry.translate(-hinge.x, -hinge.y, 0);
  velum.position.set(hinge.x, hinge.y, velum.position.z);

  // Teeth in section, lips, jaw and larynx.
  section([[211, 124], [219, 122], [223, 142], [215, 143]], "#fff4d9", 8, 1.2);
  section([[170, 220], [193, 192], [201, 170], [220, 168],
    [221, 193], [211, 210]], "#edb48e", 2, 3);
  section([[207, 182], [207, 162], [214, 161], [216, 180]], "#fff4d9", 7, 1.3);
  const upperLip = oval([233, 139, 6], [13, 8, 12], "#c44053");
  upperLip.rotation.z = -0.28;
  const lowerLip = oval([232, 166, 6], [14, 9, 13], "#d85464");
  lowerLip.rotation.z = 0.2;
  section([[130, 297], [127, 265], [129, 239], [124, 222], [141, 222],
    [150, 244], [147, 298]], "#a95154", -2);
  for (let y = 271; y <= 295; y += 10) {
    oval([133, y, 2], [9, 4, 5], "#e8af94");
  }
  const epiglottis = section([[130, 246], [116, 226], [113, 210], [123, 219], [136, 234]], "#de766d", 5);
  section([[131, 219], [137, 206], [174, 207], [188, 217], [155, 237]], "#a94753", -4, 4);
  const leftFold = oval([93, 260, 5], [12, 5, 9], "#f7d3c9");
  const rightFold = oval([125, 260, 5], [12, 5, 9], "#f7d3c9");

  // Loft the tongue around its midline. The dorsal contour deforms at the
  // selected place of articulation while the underside stays on the jaw.
  const slices = 72;
  const bands = 24;
  const tongueGeometry = new THREE.BufferGeometry();
  const vertices = new THREE.BufferAttribute(new Float32Array((slices + 1) * (bands + 1) * 3), 3);
  tongueGeometry.setAttribute("position", vertices);
  const indices: number[] = [];
  for (let i = 0; i < slices; i++) {
    for (let j = 0; j < bands; j++) {
      const a = i * (bands + 1) + j;
      const b = a + bands + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  tongueGeometry.setIndex(indices);
  const tongue = tissue(tongueGeometry, "#d55461");
  tongue.material.side = THREE.DoubleSide;
  tongue.frustumCulled = false;
  const underside = new THREE.CatmullRomCurve3([
    [136, 222], [158, 222], [184, 200], [200, 175], [206, 163],
  ].map(p => point([p[0], p[1]])));
  const base = underside.getPoints(slices);
  function setTongue(letter: string, pose: number) {
    const weight = (letters: string) => letters.includes(letter) ? pose : 0;
    const tip = weight("تدطنلر");
    const dental = weight("ثذظ");
    const sibilant = weight("سزص");
    const back = weight("قكخصضطظغ");
    const middle = weight("جشي");
    const dorsal: Point[] = [
      [136, 222], [120 - 11 * weight("حع"), 192],
      [119 - 8 * weight("خغ") - 7 * weight("عح"), 163 - 16 * back],
      [133, 153 - 28 * weight("ق") - 18 * weight("كغخ") - 9 * weight("طظضص")],
      [151, 150 - 26 * weight("ك") - 19 * weight("قج") - 13 * weight("شيض")],
      [174, 155 - 31 * weight("ج") - 22 * weight("شضي") - 8 * tip],
      [191, 159 - 25 * tip - 11 * middle - 13 * weight("ض") - 6 * sibilant - 8 * dental],
      [202 + 21 * dental + 3 * sibilant + 4 * weight("تدط"), 161 - 32 * tip - 15 * dental + 6 * sibilant],
    ];
    const surface = new THREE.CatmullRomCurve3(dorsal.map(point)).getPoints(slices);
    for (let i = 0; i <= slices; i++) {
      const top = surface[i], bottom = base[i];
      const width = 17 * Math.sin(Math.PI * i / slices) ** 0.45 + 1;
      for (let j = 0; j <= bands; j++) {
        const angle = j * Math.PI * 2 / bands;
        const k = (1 + Math.cos(angle)) / 2;
        vertices.setXYZ(i * (bands + 1) + j,
          bottom.x + (top.x - bottom.x) * k,
          bottom.y + (top.y - bottom.y) * k,
          1 + width * Math.sin(angle));
      }
    }
    vertices.needsUpdate = true;
    tongueGeometry.computeVertexNormals();
  }

  function marker(geometry: THREE.BufferGeometry, color: string) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }));
    head.add(mesh);
    return mesh;
  }
  const air = Array.from({ length: 36 }, () => marker(new THREE.SphereGeometry(1.8, 10, 8), "#58e5ff"));
  const waves = Array.from({ length: 10 }, () => {
    const arc = new THREE.TorusGeometry(8, 1.15, 8, 24, 2.05);
    arc.rotateZ(-1.025);
    arc.translate(-6, 0, 0);
    return marker(arc, "#ffce55");
  });
  const vibration = marker(new THREE.TorusGeometry(15, 1.25, 8, 40), "#c4a2ff");
  vibration.position.copy(point([109, 260, 22]));
  const stop = marker(new THREE.CapsuleGeometry(1.9, 14, 6, 10), "#ffce55");
  const closures: Record<string, Point> = {
    "ء": [109, 260], "ب": [233, 152], "ت": [206, 131], "ط": [206, 131],
    "د": [206, 131], "ق": [132, 124], "ك": [151, 124], "ج": [174, 124],
  };

  // Distances along each curved channel are sampled by arc length. A wave
  // starts at its sound source, which can be well ahead of the vocal folds.
  const path = (points: Point[]) => new THREE.CatmullRomCurve3(points.map(([x,y,z]) => point([x,y,z ?? 21])));
  const airway: Point[] = [[111, 298], [109, 260], [106, 221], [104, 180], [105, 147]];
  const nasal = path([...airway, [106, 107], [115, 95], [168, 98], [214, 96], [245, 106], [268, 119], [286, 132]]);
  function mouthPath(letter: string, pose: number) {
    const tip = "تدطنرل".includes(letter) ? pose : 0;
    const middle = "شجي".includes(letter) ? pose : 0;
    const back = "خغقك".includes(letter) ? pose : 0;
    const lip = letter === "ف" ? pose : 0;
    const throat = "عح".includes(letter) ? pose : 0;
    const entrance: Point[] = [[111, 298], [109, 260], [106 - 4 * throat, 221],
      [104 - 2 * throat, 180], [105, 147]];
    return path([...entrance, [126, 139 - 10 * back], [153, 137 - 6 * middle - 8 * back],
      [177, 137 - 8 * middle - 4 * tip], [202, 146 - 11 * tip, 21 + 14 * tip],
      [222, 151 - 6 * lip], [242, 152 - 3 * lip], [275, 153], [308, 155]]);
  }
  let oral = mouthPath("", 0);
  let lastPose = -1;
  let lastLetter = "";
  const render = () => {
    head.updateMatrixWorld();
    camera.updateMatrixWorld();
    for (const id of Object.keys(pins) as Landmark[]) {
      const position = point(landmarks[id]).applyMatrix4(head.matrixWorld).project(camera);
      pins[id].style.top = (50 - position.y * 50) + "%";
      pins[id].style.width = (50 + (id === "mouth" ? -1 : 1) * position.x * 50) + "%";
    }
    renderer.render(scene, camera);
  };
  function draw(p: Profile, ms: number, layers: Layers) {
    const { letter } = p;
    const frame = flowFrame(p, ms);
    // Rā' has one light tap, rather than a sustained seal at the ridge.
    const pose = frame.pose * (0.76 + 0.24 * frame.tap);
    if (lastLetter !== letter || pose !== lastPose) {
      setTongue(letter, pose);
      oral = mouthPath(letter, pose);
      lastLetter = letter;
      lastPose = pose;
    }
    const seal = "مب".includes(letter) ? pose : letter === "و" ? pose * 0.45 : 0;
    const round = letter === "و" ? pose : 0;
    const lip = letter === "ف" ? pose : 0;
    upperLip.position.copy(point([233 + round * 6, 139 + 5 * seal, 6]));
    lowerLip.position.copy(point([232 + round * 6 - 9 * lip, 166 - 6 * seal - 13 * lip, 6]));
    velum.rotation.z = p.nasal ? pose * 1.05 : 0;
    const narrowing = "عح".includes(letter) ? pose : 0;
    epiglottis.position.x = -6 * narrowing;
    epiglottis.position.y = 4 * narrowing;
    const buzz = frame.folds === "buzz" && layers.folds;
    const flutter = Math.sin(ms * 0.052);
    const gap = frame.folds === "shut" ? 0 : frame.folds === "buzz" ? 1.6 + (buzz ? 1.5 * flutter : 0) : 5;
    leftFold.position.x = 109 - 155 - 12 - gap;
    rightFold.position.x = 109 - 155 + 12 + gap;
    vibration.visible = buzz;
    vibration.scale.set(1.25 + flutter * 0.16, 0.65 + flutter * 0.12, 1);
    stop.visible = layers.sound && frame.stopped;
    if (stop.visible) {
      const [x, y] = closures[letter];
      stop.position.copy(point([x, y, 26]));
      stop.rotation.z = letter === "ب" ? 0 : Math.PI / 2;
    }

    const route = frame.air === "throughNose" ? nasal : oral;
    const restricted = frame.air === "gentle" || frame.air === "throughNose";
    const cutoff = frame.stopped ? closures[letter] : undefined;
    const contact = cutoff ? point([cutoff[0], cutoff[1], 21]) : null;
    let limit = 1;
    if (contact) {
      let shortest = Infinity;
      for (let i = 0; i <= 60; i++) {
        const distance = route.getPointAt(i / 60).distanceTo(contact);
        if (distance < shortest) {
          shortest = distance;
          limit = i / 60 - 0.035;
        }
      }
    }
    air.forEach((dot, i) => {
      dot.visible = layers.air && frame.air !== "rest" && (!restricted || i % 2 === 0);
      if (!dot.visible) return;
      const time = frame.stopped ? p.consonant : ms;
      const t = (i / air.length + time * (restricted ? 0.00084 : 0.00165)) % 1;
      dot.visible = t < limit;
      dot.position.copy(route.getPointAt(t));
      const spread = t > 0.8 ? 4 : 1.5;
      dot.position.x += Math.sin(i * 7) * spread;
      dot.position.y += Math.cos(i * 7) * spread;
      dot.scale.setScalar(restricted ? 0.94 : 1.12);
    });
    let source = 0.13;
    if (frame.active && !p.nasal) {
      if (frame.released) source = letter === "ق" ? 0.48 : letter === "ج" ? 0.6 : letter === "ب" ? 0.79 : 0.71;
      else if ("ثذظسزصف".includes(letter)) source = 0.72;
      else if (letter === "ش") source = 0.55;
      else if ("خغ".includes(letter)) source = 0.44;
      else if (letter === "ح") source = 0.31;
    }
    const count = frame.released ? 2 : frame.sound === "part" || source > 0.7 ? 6 : 9;
    waves.forEach((wave, i) => {
      wave.visible = layers.sound && frame.sound !== "rest" && frame.sound !== "breathOnly" && !frame.stopped && i < count;
      if (!wave.visible) return;
      const t = source + ((i / count + ms * 0.0028) % 1) * (1 - source);
      const direction = route.getTangentAt(t);
      wave.position.copy(route.getPointAt(t));
      wave.position.z += 4;
      wave.rotation.z = Math.atan2(direction.y, direction.x);
      wave.scale.setScalar(t > 0.82 ? 1 + (t - 0.82) * 9 : 0.85);
    });
    render();
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const scale = Math.max(324 / height, 383 / width);
    camera.right = width * scale / 2;
    camera.left = -camera.right;
    camera.top = height * scale / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    render();
  }
  function turn(yaw = -0.12, pitch = 0.06) {
    head.rotation.set(THREE.MathUtils.clamp(pitch, -0.4, 0.4), THREE.MathUtils.clamp(yaw, -0.8, 0.8), 0);
    render();
  }
  let drag: { x: number; y: number } | undefined;
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX - head.rotation.y * 140, y: e.clientY - head.rotation.x * 160 };
  };
  canvas.onpointermove = e => {
    if (drag) turn((e.clientX - drag.x) / 140, (e.clientY - drag.y) / 160);
  };
  canvas.onlostpointercapture = () => { drag = undefined; };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  turn();
  return {
    draw, turn,
    dispose() {
      observer.disconnect();
      canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = null;
      head.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
