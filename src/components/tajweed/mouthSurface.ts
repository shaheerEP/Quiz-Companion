import * as THREE from "three";

export const defaultOpacity = { gums: 68, palate: 54, tongue: 100, lower: 78, lips: 76 };
export type MouthOpacity = typeof defaultOpacity;

export function setOpacity(material: THREE.Material, percent: number) {
  const transparent = percent < 100;
  if (transparent !== material.transparent) material.needsUpdate = true;
  material.visible = percent > 0;
  material.opacity = percent / 100;
  material.transparent = transparent;
  material.depthWrite = !transparent;
}

// Close the cut face of the roof. Its lower edge follows the same grid as the
// contact colours, including the moving soft palate during nasal sounds.
export function makePalateSection(
  surface: THREE.BufferGeometry, columns: number, start: number, end: number, soft = false,
) {
  const geometry = new THREE.PlaneGeometry(1, 1, 2, end - start);
  const position = geometry.getAttribute("position");
  const color = new THREE.BufferAttribute(new Float32Array(position.count * 3), 3);
  geometry.setAttribute("color", color);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide, forceSinglePass: true,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  function update() {
    const source = surface.attributes.position;
    const tint = surface.attributes.color;
    for (let row = start; row <= end; row++) {
      const index = row * (columns + 1) + columns / 2;
      const y = source.getY(index), z = source.getZ(index);
      const thickness = soft ? 0.065 * Math.sqrt(1 - (row / end) ** 2)
        : 0.065 + 0.035 * THREE.MathUtils.smoothstep(z, 0.66, 0.9);
      for (let j = 0; j < 3; j++) {
        const k = (row - start) * 3 + j;
        const shade = j === 0 ? 1.18 : j === 1 ? 1 : 0.62;
        position.setXYZ(k, 0, y + thickness * j / 2, z);
        color.setXYZ(k, tint.getX(index) * shade, tint.getY(index) * shade, tint.getZ(index) * shade);
      }
    }
    position.needsUpdate = color.needsUpdate = true;
  }
  return { mesh, update };
}

// Fill the sagittal cut from the live upper and lower midlines of the tongue.
// The thin outer rim carries the same contact colours as the dorsal surface.
export function makeTongueSection(columns: number, rows: number) {
  const bands = 16;
  const geometry = new THREE.PlaneGeometry(1, 1, bands, rows);
  geometry.deleteAttribute("normal");
  const position = geometry.getAttribute("position");
  const color = new THREE.BufferAttribute(new Float32Array(position.count * 3), 3);
  geometry.setAttribute("color", color);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide, forceSinglePass: true
  }));
  mesh.frustumCulled = false;
  function update(surface: Float32Array, colors: Float32Array) {
    for (let row = 0; row <= rows; row++) {
      const top = (row * (columns + 1) + columns / 4) * 3;
      const bottom = top + 3 * columns / 2;
      for (let i = 0; i <= bands; i++) {
        const index = row * (bands + 1) + i;
        const depth = (1 - Math.cos(Math.PI * i / bands)) / 2;
        const y = THREE.MathUtils.lerp(surface[top + 1], surface[bottom + 1], depth);
        const z = THREE.MathUtils.lerp(surface[top + 2], surface[bottom + 2], depth);
        position.setXYZ(index, 0, y, z);
        const rim = Math.exp(-((depth / 0.047) ** 2));
        const shade = 0.88 - 0.5 * depth + 0.08 * Math.cos(z * 4)
          + 0.038 * Math.cos(46 * Math.atan2(z - 0.38, y + 0.66));
        color.setXYZ(index,
          THREE.MathUtils.lerp(0.73 * shade, colors[top], rim),
          THREE.MathUtils.lerp(0.096 * shade, colors[top + 1], rim),
          THREE.MathUtils.lerp(0.147 * shade, colors[top + 2], rim));
      }
    }
    position.needsUpdate = color.needsUpdate = true;
  }
  return { mesh, update };
}

// Attach the relief to the tongue grid so the papillae travel with the tissue.
export function makeTongueSurface(geometry: THREE.BufferGeometry, columns: number, rows: number) {
  const uv = [];
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) uv.push(col / columns, row / rows);
  }
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));

  const size = 512;
  const heights = new Uint8Array(size * size).fill(64);
  let seed = 37;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 12000; i++) {
    const x = Math.floor(random() * size / 2);
    const y = Math.floor(random() * size);
    const dorsal = Math.sin(x / size * 2 * Math.PI) * Math.sin(y / size * Math.PI);
    const radius = random() < 0.05 ? 3 : 1.6;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const index = (y + dy) * size + x + dx;
        const relief = Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius));
        heights[index] = Math.max(heights[index], 64 + 165 * relief * dorsal);
      }
    }
  }
  const texture = new THREE.DataTexture(heights, size, size, THREE.RedFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
