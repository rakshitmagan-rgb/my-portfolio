// Enhanced 3D Portfolio Script using Three.js

// Scene setup
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0a0a0a, 150, 500); // Further reduced fog for clarity

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#bg'), antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Further reduced for clarity
renderer.setClearColor(0x0a0a0a, 1); // Dark background with slight color

// Camera position
camera.position.setZ(30);

// Mouse interaction
let mouseX = 0;
let mouseY = 0;
let targetMouseX = 0;
let targetMouseY = 0;

document.addEventListener('mousemove', (event) => {
    targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Smooth mouse interpolation
function updateMouse() {
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;
    requestAnimationFrame(updateMouse);
}
updateMouse();

// Create multiple 3D objects - organized 3D grid pattern
const objects = [];
const gridSize = 4;
const spacing = 20;

// Create a 3D grid of cubes with HSL colors
for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
        for (let z = 0; z < gridSize; z++) {
            const geometry = new THREE.BoxGeometry(3, 3, 3);
            const material = new THREE.MeshStandardMaterial({
                color: new THREE.Color().setHSL((x + y + z) / (gridSize * 3), 0.8, 0.6),
                transparent: true,
                opacity: 0.9
            });
            const cube = new THREE.Mesh(geometry, material);
            cube.position.set(
                (x - gridSize/2) * spacing,
                (y - gridSize/2) * spacing,
                (z - gridSize/2) * spacing - 30
            );
            cube.originalPosition = cube.position.clone();
            scene.add(cube);
            objects.push(cube);
        }
    }
}

// Add floating geometric shapes in a spiral pattern
const shapes = [];
const shapeTypes = [THREE.TetrahedronGeometry, THREE.OctahedronGeometry, THREE.DodecahedronGeometry];

for (let i = 0; i < 12; i++) {
    const ShapeClass = shapeTypes[i % shapeTypes.length];
    const geometry = new ShapeClass(2);
    const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(i / 12, 0.7, 0.5),
        wireframe: true,
        transparent: true,
        opacity: 0.7
    });
    const shape = new THREE.Mesh(geometry, material);
    
    // Position in a spiral
    const angle = (i / 12) * Math.PI * 4;
    const radius = 40 + i * 5;
    shape.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        (Math.random() - 0.5) * 50
    );
    scene.add(shape);
    shapes.push(shape);
}

// Main torus
const torusGeometry = new THREE.TorusGeometry(12, 4, 16, 100);
const torusMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xff6b6b, 
    wireframe: true,
    transparent: true,
    opacity: 0.8
});
const torus = new THREE.Mesh(torusGeometry, torusMaterial);
torus.position.z = -20;
scene.add(torus);
objects.push(torus);

// Particle system - reduced for clarity
const particleGeometry = new THREE.BufferGeometry();
const particleCount = 300;
const positions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 300;
}

particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const particleMaterial = new THREE.PointsMaterial({
    color: 0x4ecdc4,
    size: 1,
    transparent: true,
    opacity: 0.6
});

const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0xff6b6b, 1, 100);
pointLight1.position.set(10, 10, 10);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x4ecdc4, 1, 100);
pointLight2.position.set(-10, -10, 10);
scene.add(pointLight2);

const pointLight3 = new THREE.PointLight(0x45b7d1, 1, 100);
pointLight3.position.set(0, 0, -10);
scene.add(pointLight3);

// Scroll Animation - enhanced for more dramatic effect
const moveCamera = () => {
    const t = document.body.getBoundingClientRect().top;
    const scrollProgress = t * -0.001;
    
    camera.position.z = scrollProgress * 50 + 30;
    camera.position.x = scrollProgress * 10;
    camera.position.y = scrollProgress * 5;
    camera.rotation.y = scrollProgress * 0.5;
    camera.rotation.x = scrollProgress * 0.2;
    
    // Move the entire scene based on scroll
    scene.rotation.y = scrollProgress * 0.3;
    scene.rotation.x = scrollProgress * 0.1;
};

document.body.onscroll = moveCamera;
moveCamera();

// Animation loop
const animate = () => {
    requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    // Animate main torus
    torus.rotation.x += 0.01;
    torus.rotation.y += 0.005;
    torus.rotation.z += 0.008;

    // Animate grid cubes with wave pattern
    objects.forEach((obj, index) => {
        if (obj.geometry.type === 'BoxGeometry') {
            // Wave animation based on position
            const wave = Math.sin(time + obj.originalPosition.x * 0.1 + obj.originalPosition.y * 0.1) * 2;
            obj.position.y = obj.originalPosition.y + wave;
            obj.rotation.x += 0.005;
            obj.rotation.y += 0.003;
        } else {
            // Torus animation
            obj.rotation.x += 0.01;
            obj.rotation.y += 0.005;
            obj.rotation.z += 0.008;
        }
    });

    // Animate spiral shapes
    shapes.forEach((shape, index) => {
        shape.rotation.x += 0.01 + index * 0.001;
        shape.rotation.y += 0.015 + index * 0.002;
        shape.position.y += Math.sin(time * 2 + index) * 0.5;
    });

    // Animate particles
    particles.rotation.x += 0.001;
    particles.rotation.y += 0.002;

    // Enhanced mouse interaction for camera
    camera.rotation.y += mouseX * 0.01;
    camera.rotation.x += mouseY * 0.01;

    renderer.render(scene, camera);
};

animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Contact form handling
const contactForm = document.querySelector('.contact-form');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for your message! I\'ll get back to you soon.');
    contactForm.reset();
});

// Header scroll effect
const header = document.querySelector('.header');
const nav = document.querySelector('.nav');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

// Name transfer animation: clone hero name and animate it into the navbar when hero scrolls up
const heroName = document.getElementById('hero-name');
const navLogo = document.getElementById('nav-logo');
let flyingName = null;
let docked = false;

function createFlyingName() {
    if (flyingName) return flyingName;
    if (!heroName) return null;
    const f = document.createElement('div');
    f.className = 'flying-name';
    f.textContent = heroName.textContent;
    document.body.appendChild(f);
    flyingName = f;
    return f;
}

function animateToNav() {
    if (!heroName || !navLogo || docked) return;
    const f = createFlyingName();
    if (!f) return;
    const start = heroName.getBoundingClientRect();
    const end = navLogo.getBoundingClientRect();

    // Position the clone at the hero name start
    f.style.left = start.left + 'px';
    f.style.top = start.top + 'px';
    f.style.fontSize = window.getComputedStyle(heroName).fontSize;
    f.style.opacity = '1';

    // Force reflow so transition will run
    f.getBoundingClientRect();

    // Compute scale and translation
    const scale = (end.width / start.width) || 0.45;
    const translateX = end.left - start.left;
    const translateY = end.top - start.top;

    f.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;

    const onEnd = (e) => {
        if (e.propertyName && e.propertyName.indexOf('transform') === -1) return;
        // Dock the text into the nav and remove the floating clone
        navLogo.textContent = heroName.textContent;
        f.style.opacity = '0';
        setTimeout(() => { if (f && f.parentNode) { f.parentNode.removeChild(f); flyingName = null; } }, 320);
        docked = true;
        f.removeEventListener('transitionend', onEnd);
    };

    f.addEventListener('transitionend', onEnd);
}

function undockNav() {
    if (!docked) return;
    navLogo.textContent = '';
    docked = false;
}

function checkNameTransfer() {
    if (!heroName) return;
    const heroRect = heroName.getBoundingClientRect();
    const headerHeight = document.querySelector('.header').offsetHeight || 70;
    if (heroRect.bottom < headerHeight + 10 && !docked) {
        animateToNav();
    } else if (heroRect.bottom >= headerHeight + 40 && docked) {
        undockNav();
    }
}

window.addEventListener('scroll', checkNameTransfer);
window.addEventListener('resize', () => {
    if (flyingName && flyingName.parentNode) {
        flyingName.parentNode.removeChild(flyingName);
        flyingName = null;
    }
    checkNameTransfer();
});

// Active navigation link
const navSections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

const updateActiveLink = () => {
    let current = '';
    navSections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (window.scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').substring(1) === current) {
            link.classList.add('active');
        }
    });
};

window.addEventListener('scroll', updateActiveLink);

// Mobile menu toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinksContainer = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
    navLinksContainer.classList.toggle('active');
    navToggle.classList.toggle('active');
});

// Close mobile menu when clicking a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navLinksContainer.classList.remove('active');
        navToggle.classList.remove('active');
    });
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// Section animations on scroll
const sections = document.querySelectorAll('.section');

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate');
        }
    });
}, {
    threshold: 0.3,
    rootMargin: '0px 0px -100px 0px'
});

sections.forEach(section => {
    sectionObserver.observe(section);
});

/* Lightweight 2D particle system (mouse-reactive). Uses a separate canvas `#particles`. */
(function(){
    const canvas = document.getElementById('particles');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const particles = [];
    const MAX = 120; // keep modest for performance
    const mouse = { x: w/2, y: h/2, down: false };

    function rand(a,b){ return a + Math.random()*(b-a); }

    class P{
        constructor(){
            this.reset();
        }
        reset(){
            this.x = rand(0,w); this.y = rand(0,h);
            this.vx = rand(-0.2,0.2); this.vy = rand(-0.2,0.2);
            this.size = rand(0.8,2.6);
            this.hue = rand(160,200);
            this.life = rand(80,220);
            this.age = 0;
        }
        step(){
            // attraction to mouse
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const d2 = Math.max(100, dx*dx+dy*dy);
            const f = 3000 / d2; // force
            this.vx += dx * f * 0.00008;
            this.vy += dy * f * 0.00008;
            this.vx *= 0.98; this.vy *= 0.98;
            this.x += this.vx; this.y += this.vy;
            this.age++;
            if(this.age > this.life || this.x<-50 || this.x>w+50 || this.y<-50 || this.y>h+50) this.reset();
        }
        draw(ctx){
            ctx.beginPath();
            const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size*8);
            g.addColorStop(0, `hsla(${this.hue},70%,60%,0.85)`);
            g.addColorStop(0.6, `hsla(${this.hue},70%,60%,0.18)`);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.arc(this.x, this.y, this.size*6, 0, Math.PI*2);
            ctx.fill();
        }
    }

    for(let i=0;i<MAX;i++) particles.push(new P());

    function resize(){ w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    window.addEventListener('resize', resize);

    window.addEventListener('mousemove', (e)=>{ mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('touchmove', (e)=>{ const t = e.touches[0]; if(t){ mouse.x = t.clientX; mouse.y = t.clientY; } }, {passive:true});

    let rafId;
    function loop(){
        ctx.clearRect(0,0,w,h);
        // subtle global tint to blend particles
        ctx.globalCompositeOperation = 'lighter';
        for(const p of particles){ p.step(); p.draw(ctx); }
        ctx.globalCompositeOperation = 'source-over';
        rafId = requestAnimationFrame(loop);
    }

    // throttle on small screens — stop heavy animations to save CPU
    function shouldRun(){ return window.innerWidth > 480; }
    function startStop(){ if(shouldRun() && !rafId) loop(); if(!shouldRun() && rafId){ cancelAnimationFrame(rafId); rafId = null; ctx.clearRect(0,0,w,h);} }
    window.addEventListener('resize', startStop);
    startStop();
})();

    // Lightweight ripple effect for buttons and slots
    (function(){
        function createRipple(e){
            try{
                const btn = e.currentTarget || e.target;
                if(!btn || btn.disabled) return;
                const rect = btn.getBoundingClientRect();
                const ripple = document.createElement('span');
                ripple.className = 'ripple';
                const x = (e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX) || (rect.left + rect.width/2)) - rect.left;
                const y = (e.clientY || (e.touches && e.touches[0] && e.touches[0].clientY) || (rect.top + rect.height/2)) - rect.top;
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                const size = Math.max(rect.width, rect.height) * 1.2;
                ripple.style.width = size + 'px';
                ripple.style.height = size + 'px';
                btn.appendChild(ripple);
                // remove after animation
                setTimeout(()=>{ try{ ripple.remove(); }catch(e){} }, 700);
            }catch(err){ /* noop */ }
        }

        const els = Array.from(document.querySelectorAll('.cta-button, .slot'));
        els.forEach(el => {
            el.addEventListener('pointerdown', createRipple, {passive:true});
        });
    })();