/* ============ Nav scroll state ============ */
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');

const onScroll = () => {
  if (window.scrollY > 30) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

navToggle.addEventListener('click', () => nav.classList.toggle('menu-open'));
document.querySelectorAll('.nav__links a').forEach(a =>
  a.addEventListener('click', () => nav.classList.remove('menu-open'))
);

/* ============ Cursor glow ============ */
const cursor = document.getElementById('cursorGlow');
let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
let tx = cx, ty = cy;

window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
window.addEventListener('mouseleave', () => cursor.style.opacity = 0);
window.addEventListener('mouseenter', () => cursor.style.opacity = 1);

const animateCursor = () => {
  cx += (tx - cx) * 0.12;
  cy += (ty - cy) * 0.12;
  cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
  requestAnimationFrame(animateCursor);
};
animateCursor();

/* ============ Portfolio filter ============ */
const filterBtns = document.querySelectorAll('.filter__btn');
const cards = document.querySelectorAll('.card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');

    const cat = btn.dataset.filter;
    cards.forEach(c => {
      if (cat === 'all' || c.dataset.cat === cat) c.classList.remove('is-hidden');
      else c.classList.add('is-hidden');
    });
  });
});

/* ============ Reveal on scroll ============ */
const revealEls = document.querySelectorAll(
  '.section__head, .service, .card, .step, .quote, .why__item, .split__visual, .split__content, .contact__form, .contact__left'
);
revealEls.forEach(el => el.classList.add('reveal'));

const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

revealEls.forEach(el => io.observe(el));

/* ============ Contact form ============ */
const form = document.getElementById('contactForm');
const success = document.getElementById('formSuccess');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  success.classList.add('show');
  form.reset();
  setTimeout(() => success.classList.remove('show'), 5000);
});

/* ============ Three.js hero scene ============ */
(function initHero() {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('heroCanvas');
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xfaf8f3, 8, 22);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  // Central wireframe object — a faceted icosahedron
  const geo = new THREE.IcosahedronGeometry(1.8, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xff5b3a,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });
  const fillMat = new THREE.MeshBasicMaterial({
    color: 0xfaf8f3,
    transparent: true,
    opacity: 0.92,
  });
  const wire = new THREE.Mesh(geo, wireMat);
  const fill = new THREE.Mesh(geo, fillMat);
  fill.scale.setScalar(0.99);
  const group = new THREE.Group();
  group.add(fill);
  group.add(wire);
  scene.add(group);

  // Orbit rings
  const ringGeo = new THREE.TorusGeometry(2.8, 0.005, 8, 120);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xd97a2c, transparent: true, opacity: 0.45 });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  const ring2 = new THREE.Mesh(ringGeo, ringMat.clone());
  ring2.material.opacity = 0.28;
  ring1.rotation.x = Math.PI / 2.4;
  ring2.rotation.x = Math.PI / 3.5;
  ring2.rotation.y = Math.PI / 6;
  ring2.scale.setScalar(1.25);
  scene.add(ring1);
  scene.add(ring2);

  // Shift everything to the right side of the hero so it sits beside the headline
  const setOffset = () => {
    const w = window.innerWidth;
    const offset = w > 1400 ? 4.0
                 : w > 1100 ? 3.4
                 : w > 900  ? 2.8
                 : w > 700  ? 2.2
                 : 0;
    group.position.x = offset;
    ring1.position.x = offset;
    ring2.position.x = offset;
  };
  setOffset();

  // Particle field
  const particleCount = 600;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 6 + Math.random() * 8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    positions[i*3]   = r * Math.sin(phi) * Math.cos(theta);
    positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i*3+2] = r * Math.cos(phi);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x15151a,
    size: 0.025,
    transparent: true,
    opacity: 0.45,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Mouse parallax
  let mx = 0, my = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth - 0.5) * 0.5;
    my = (e.clientY / window.innerHeight - 0.5) * 0.5;
  });

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    setOffset();
  });

  // Animate
  let t = 0;
  const animate = () => {
    requestAnimationFrame(animate);
    t += 0.005;

    group.rotation.x += 0.002;
    group.rotation.y += 0.0035;

    ring1.rotation.z += 0.001;
    ring2.rotation.z -= 0.0015;

    particles.rotation.y += 0.0004;
    particles.rotation.x += 0.0002;

    // parallax
    camera.position.x += (mx * 1.5 - camera.position.x) * 0.04;
    camera.position.y += (-my * 1.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  };
  animate();
})();
