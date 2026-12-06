import * as THREE from "three";

/**
 * Builds a beveled 3D extruded Christmas star geometry centered at the origin.
 */
export function createChristmasStarGeometry(
  outerRadius = 1.1,
  innerRadius = 0.42,
  points = 5,
  depth = 0.22
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const totalVertices = points * 2;

  for (let i = 0; i < totalVertices; i++) {
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const x = Math.cos(angle) * r;
    const y = -Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.08,
  });

  geometry.center();
  return geometry;
}
