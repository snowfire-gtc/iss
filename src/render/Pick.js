// render/Pick.js
import * as THREE from 'three';

export class Pick {
  constructor(camera, scene, domElement, onPick) {
    this.ray = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.down = null;

    domElement.addEventListener('pointerdown', (e) => {
      this.down = [e.clientX, e.clientY];
    });

    domElement.addEventListener('pointerup', (e) => {
      if (!this.down) return;
      const dx = e.clientX - this.down[0];
      const dy = e.clientY - this.down[1];
      this.down = null;
      if (dx * dx + dy * dy > 25) return; // это было вращение камеры, не клик

      const r = domElement.getBoundingClientRect();
      this.ndc.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
      );
      this.ray.setFromCamera(this.ndc, camera);

      const hits = this.ray.intersectObjects(scene.children, true);
      for (const h of hits) {
        let o = h.object;
        while (o && !o.userData.moduleId) o = o.parent;
        if (o) { onPick(o.userData.moduleId); return; }
      }
      onPick(null); // клик в пустоту — снять выделение
    });
  }
}