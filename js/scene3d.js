// ===== SCENE 3D — Three.js Animations =====

const Scene3D = (() => {
  // --- Background Particle Field ---
  const initBackground = () => {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas || !window.THREE) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    // Starfield particles
    const geo = new THREE.BufferGeometry();
    const count = 1200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      const r = Math.random();
      if (r < 0.4) { colors[i*3]=0; colors[i*3+1]=0.83; colors[i*3+2]=1; } // cyan
      else if (r < 0.7) { colors[i*3]=0.48; colors[i*3+1]=0.15; colors[i*3+2]=0.8; } // purple
      else { colors[i*3]=1; colors[i*3+1]=1; colors[i*3+2]=1; } // white
      sizes[i] = Math.random() * 3 + 0.5;
      velocities[i * 3]     = (Math.random() - 0.5) * 0.003;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.003;
      velocities[i * 3 + 2] = 0;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.04,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    // Floating grid lines
    const gridGeo = new THREE.BufferGeometry();
    const gridPts = [];
    for (let i = -5; i <= 5; i++) {
      gridPts.push(-10, i * 2, -8, 10, i * 2, -8);
      gridPts.push(i * 2, -10, -8, i * 2, 10, -8);
    }
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3));
    const gridMat = new THREE.LineBasicMaterial({ color: 0x0d2044, transparent: true, opacity: 0.35 });
    scene.add(new THREE.LineSegments(gridGeo, gridMat));

    let time = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.005;
      const pos = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        pos[i * 3]     += velocities[i * 3];
        pos[i * 3 + 1] += velocities[i * 3 + 1];
        if (Math.abs(pos[i * 3]) > 15) velocities[i * 3] *= -1;
        if (Math.abs(pos[i * 3 + 1]) > 15) velocities[i * 3 + 1] *= -1;
      }
      geo.attributes.position.needsUpdate = true;
      particles.rotation.y = time * 0.05;
      particles.rotation.x = Math.sin(time * 0.1) * 0.05;
      renderer.render(scene, camera);
    };
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  };

  // --- Body 3D Viewer ---
  const initBody = () => {
    const canvas = document.getElementById('body-canvas');
    if (!canvas || !window.THREE) return;

    const W = 300, H = 480;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
    camera.position.set(0, 0, 5);

    // Ambient + directional light
    scene.add(new THREE.AmbientLight(0x112244, 2));
    const dirLight = new THREE.DirectionalLight(0x00d4ff, 3);
    dirLight.position.set(2, 4, 2);
    scene.add(dirLight);
    const dirLight2 = new THREE.DirectionalLight(0x7c3aed, 2);
    dirLight2.position.set(-3, -1, 2);
    scene.add(dirLight2);

    const bodyGroup = new THREE.Group();
    scene.add(bodyGroup);

    // Helper to create rounded body parts
    const addPart = (geo, color, x, y, z, emissive = 0x000000) => {
      const mat = new THREE.MeshPhongMaterial({
        color, emissive, emissiveIntensity: 0.3,
        transparent: true, opacity: 0.85,
        shininess: 80,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      bodyGroup.add(mesh);
      return mesh;
    };

    // Head
    const head = addPart(new THREE.SphereGeometry(0.32, 32, 32), 0x1a3a5c, 0, 1.6, 0, 0x002244);

    // Torso
    const torso = addPart(new THREE.CylinderGeometry(0.38, 0.32, 1.0, 32), 0x0e2a4a, 0, 0.7, 0, 0x001833);

    // Heart glow (pulsing sphere inside torso)
    const heartGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const heartMat = new THREE.MeshPhongMaterial({
      color: 0xff4757, emissive: 0xff1a2e, emissiveIntensity: 1.5,
      transparent: true, opacity: 0.9,
    });
    const heart = new THREE.Mesh(heartGeo, heartMat);
    heart.position.set(-0.1, 0.8, 0.2);
    scene.add(heart);

    // Arms
    addPart(new THREE.CylinderGeometry(0.1, 0.08, 0.8, 16), 0x0e2a4a, -0.5, 0.65, 0, 0x001533);
    addPart(new THREE.CylinderGeometry(0.1, 0.08, 0.8, 16), 0x0e2a4a,  0.5, 0.65, 0, 0x001533);
    // Forearms
    addPart(new THREE.CylinderGeometry(0.08, 0.07, 0.7, 16), 0x112a44, -0.55, 0.0, 0, 0x001033);
    addPart(new THREE.CylinderGeometry(0.08, 0.07, 0.7, 16), 0x112a44,  0.55, 0.0, 0, 0x001033);

    // Hips
    addPart(new THREE.CylinderGeometry(0.36, 0.33, 0.45, 32), 0x0c2240, 0, 0.12, 0, 0x00101a);

    // Thighs
    addPart(new THREE.CylinderGeometry(0.16, 0.13, 0.8, 20), 0x0e2545, -0.18, -0.52, 0, 0x001528);
    addPart(new THREE.CylinderGeometry(0.16, 0.13, 0.8, 20), 0x0e2545,  0.18, -0.52, 0, 0x001528);

    // Calves
    addPart(new THREE.CylinderGeometry(0.12, 0.09, 0.75, 20), 0x0c2040, -0.18, -1.25, 0, 0x001020);
    addPart(new THREE.CylinderGeometry(0.12, 0.09, 0.75, 20), 0x0c2040,  0.18, -1.25, 0, 0x001020);

    // Feet
    addPart(new THREE.BoxGeometry(0.2, 0.1, 0.3), 0x0a1830, -0.18, -1.7, 0.05);
    addPart(new THREE.BoxGeometry(0.2, 0.1, 0.3), 0x0a1830,  0.18, -1.7, 0.05);

    // Wireframe overlay
    const wfMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff, wireframe: true, transparent: true, opacity: 0.06 });
    const wfGeo = new THREE.SphereGeometry(1.4, 12, 12);
    const wireframe = new THREE.Mesh(wfGeo, wfMat);
    wireframe.scale.set(1, 1.5, 0.7);
    scene.add(wireframe);

    // Scan line
    const scanGeo = new THREE.PlaneGeometry(2, 0.015);
    const scanMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.6 });
    const scanLine = new THREE.Mesh(scanGeo, scanMat);
    scene.add(scanLine);

    // Pulse rings
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const rg = new THREE.TorusGeometry(0.18 + i * 0.12, 0.008, 8, 40);
      const rm = new THREE.MeshBasicMaterial({ color: 0xff4757, transparent: true, opacity: 0.6 });
      const ring = new THREE.Mesh(rg, rm);
      ring.position.set(-0.1, 0.8, 0.2);
      ring.rotation.x = Math.PI / 2;
      ring.userData = { delay: i * 0.33 };
      scene.add(ring);
      rings.push(ring);
    }

    let time = 0;
    let scanDir = 1;

    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.016;

      // Body rotation
      bodyGroup.rotation.y = Math.sin(time * 0.3) * 0.35;

      // Heart pulse
      const pulse = 1 + Math.sin(time * 4.5) * 0.15;
      heart.scale.setScalar(pulse);
      heartMat.emissiveIntensity = 1.0 + Math.sin(time * 4.5) * 0.8;

      // Pulse rings expand & fade
      rings.forEach((ring, i) => {
        const t = ((time + ring.userData.delay) * 1.5) % 2;
        ring.scale.setScalar(0.5 + t * 2);
        ring.material.opacity = Math.max(0, 0.6 - t * 0.4);
      });

      // Scan line
      scanLine.position.y = Math.sin(time * 0.6) * 1.8;
      scanLine.scale.set(1 + Math.sin(time) * 0.2, 1, 1);
      scanMat.opacity = 0.3 + Math.sin(time * 2) * 0.2;

      // Wireframe rotation
      wireframe.rotation.y = time * 0.2;
      wireframe.rotation.z = time * 0.08;

      // Lights orbit
      dirLight.position.x = Math.sin(time * 0.5) * 4;
      dirLight.position.z = Math.cos(time * 0.5) * 4;

      renderer.render(scene, camera);
    };
    animate();
  };

  // --- Activity 3D Heatmap ---
  const initActivity3D = () => {
    const canvas = document.getElementById('activity-3d-canvas');
    if (!canvas || !window.THREE) return;

    const W = canvas.offsetWidth || 500;
    const H = 300;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(W, H);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
    camera.position.set(4, 5, 8);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0x112244, 3));
    const dLight = new THREE.DirectionalLight(0x00d4ff, 4);
    dLight.position.set(5, 8, 5);
    scene.add(dLight);

    const data = [
      [40, 70, 55, 80, 65, 90, 45],
      [60, 85, 45, 95, 75, 55, 70],
      [30, 60, 80, 50, 85, 70, 60],
      [55, 75, 65, 88, 50, 80, 65],
    ];

    const colors = [0x1a3a5c, 0x1a5a8c, 0x00a0d4, 0x00d4ff, 0x2ed573];

    data.forEach((row, r) => {
      row.forEach((val, c) => {
        const h = val / 100 * 2;
        const geo = new THREE.BoxGeometry(0.7, h, 0.7);
        const ci = Math.floor((val / 100) * (colors.length - 1));
        const mat = new THREE.MeshPhongMaterial({
          color: colors[ci],
          emissive: colors[ci],
          emissiveIntensity: 0.2 + val / 100 * 0.4,
          transparent: true,
          opacity: 0.8,
        });
        const box = new THREE.Mesh(geo, mat);
        box.position.set(c - 3, h / 2 - 1, r - 2);
        box.userData = { targetH: h, val };
        scene.add(box);
      });
    });

    let time = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.01;
      camera.position.x = Math.sin(time * 0.15) * 6 + 2;
      camera.position.z = Math.cos(time * 0.15) * 6 + 4;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();
  };

  // --- Sleep 3D Wave ---
  const initSleep3D = () => {
    const canvas = document.getElementById('sleep-3d-canvas');
    if (!canvas || !window.THREE) return;

    const W = canvas.offsetWidth || 400;
    const H = 340;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(W, H);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);
    camera.position.set(0, 3, 8);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0x112244, 3));
    const dLight = new THREE.DirectionalLight(0x7c3aed, 5);
    dLight.position.set(3, 5, 3);
    scene.add(dLight);

    // Wavy plane for sleep waves
    const W_seg = 60, H_seg = 20;
    const planeGeo = new THREE.PlaneGeometry(12, 4, W_seg, H_seg);
    const planeMat = new THREE.MeshPhongMaterial({
      color: 0x1a0844,
      emissive: 0x3a0cac,
      emissiveIntensity: 0.3,
      wireframe: false,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 4;
    scene.add(plane);

    // Sleep phase lines
    const phases = [
      { y: 0.5, color: 0x5f27cd, label: 'Deep' },
      { y: 1.0, color: 0x48dbfb, label: 'REM' },
      { y: 1.8, color: 0x54a0ff, label: 'Light' },
      { y: 2.4, color: 0xff6b6b, label: 'Awake' },
    ];

    phases.forEach(({ y, color }) => {
      const lineGeo = new THREE.BufferGeometry();
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        pts.push(-6 + i * 0.2, y, 0);
      }
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.3 });
      scene.add(new THREE.Line(lineGeo, lineMat));
    });

    let time = 0;
    const origPos = [...planeGeo.attributes.position.array];

    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.02;

      const pos = planeGeo.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        const x = origPos[i], z = origPos[i + 2];
        pos[i + 2] = origPos[i + 2] +
          Math.sin(x * 0.6 + time * 1.2) * 0.3 +
          Math.sin(z * 1.2 + time * 0.8) * 0.2 +
          Math.sin(x * 1.4 + z * 0.5 + time * 0.5) * 0.15;
      }
      planeGeo.attributes.position.needsUpdate = true;
      planeGeo.computeVertexNormals();

      plane.rotation.z = Math.sin(time * 0.2) * 0.03;
      camera.position.y = 3 + Math.sin(time * 0.3) * 0.3;

      renderer.render(scene, camera);
    };
    animate();
  };

  const initAll = () => {
    initBackground();
    initBody();
    initActivity3D();
    initSleep3D();
  };

  return { initAll };
})();

window.Scene3D = Scene3D;
