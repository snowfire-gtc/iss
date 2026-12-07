// render/station/CoreModule.js
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

export function buildCoreModule() {
  const g = new THREE.Group();

  const hullMat  = new THREE.MeshStandardMaterial({ color: 0xd8d8d0, metalness: 0.35, roughness: 0.55 });
  const darkMat  = new THREE.MeshStandardMaterial({ color: 0x30343a, metalness: 0.6,  roughness: 0.4 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x14235a, metalness: 0.5,  roughness: 0.35 });
  const radMat   = new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.2,  roughness: 0.6, side: THREE.DoubleSide });

  // Герметичный корпус вдоль X.
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 7, 24), hullMat);
  body.rotation.z = Math.PI / 2;
  g.add(body);

  // Торцевые конусы и стыковочные порты.
  for (const sx of [-1, 1]) {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.1, 1.2, 24), hullMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.x = sx * 4.1;
    g.add(cone);

    const port = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 16), darkMat);
    port.rotation.z = Math.PI / 2;
    port.position.x = sx * 4.9;
    g.add(port);
  }

  // Радиальные порты (4 шт.).
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const dir = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.6, 16), darkMat);
    p.position.copy(dir).multiplyScalar(2.2);
    p.quaternion.setFromUnitVectors(UP, dir);
    g.add(p);
  }

  // Солнечные батареи: две консоли вдоль ±Z.
  for (const sz of [-1, 1]) {
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.5, 8), darkMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.z = sz * 3.2;
    g.add(boom);

    const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 9), panelMat);
    panel.position.z = sz * 8.5;
    g.add(panel);
  }

  // Радиатор сверху.
  const rad = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.05, 4), radMat);
  rad.position.y = 3.0;
  g.add(rad);

  return g;
}