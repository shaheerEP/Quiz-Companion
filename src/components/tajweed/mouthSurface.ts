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
