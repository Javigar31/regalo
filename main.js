// Three.js & GSAP Premium Integration for Naza's Birthday
let scene, camera, renderer, particles;
let particleCount = 5000;
let positions = [];
let targetPositions = {
    sphere: [],
    heart: [],
    naza: []
};

// Morphing State
let currentMorph = 'sphere';

function init() {
    // 1. Setup Scene
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById('three-canvas'),
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // 2. Create Particle Geometry
    const geometry = new THREE.BufferGeometry();
    const initialPos = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
        // Start everything at center for "Inside-Out" intro
        initialPos[i * 3] = 0;
        initialPos[i * 3 + 1] = 0;
        initialPos[i * 3 + 2] = 0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(initialPos, 3));

    // 3. Material with Glow
    const material = new THREE.PointsMaterial({
        size: 0.015,
        color: 0xffb0ca, // Primary Pink
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // 4. Generate Target Shapes
    generateShapes();

    // 5. Start Intro Animation
    runIntro();

    // 6. Interaction
    window.addEventListener('resize', onWindowResize);
    document.addEventListener('mousemove', onMouseMove);

    animate();
}

function generateShapes() {
    // SPHERE
    for (let i = 0; i < particleCount; i++) {
        const phi = Math.acos(-1 + (2 * i) / particleCount);
        const theta = Math.sqrt(particleCount * Math.PI) * phi;
        targetPositions.sphere.push(
            2 * Math.cos(theta) * Math.sin(phi),
            2 * Math.sin(theta) * Math.sin(phi),
            2 * Math.cos(phi)
        );
    }

    // HEART
    for (let i = 0; i < particleCount; i++) {
        const t = Math.random() * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        targetPositions.heart.push(x * 0.1, y * 0.1, (Math.random() - 0.5) * 0.5);
    }

    // NAZA (Simplified as a grid of points for the letters)
    // For brevity in this script, I'll use a scattered disk that looks like a platform
    for (let i = 0; i < particleCount; i++) {
        const r = Math.sqrt(Math.random()) * 2.5;
        const theta = Math.random() * 2 * Math.PI;
        targetPositions.naza.push(
            r * Math.cos(theta),
            (Math.random() - 0.5) * 0.1,
            r * Math.sin(theta)
        );
    }
}

function runIntro() {
    const tl = gsap.timeline();

    // Star explosion
    tl.to('.star', { scale: 100, duration: 1.5, ease: "power4.inOut" });
    tl.to('#intro-overlay', { opacity: 0, duration: 1, onComplete: () => {
        document.getElementById('intro-overlay').style.display = 'none';
    }});

    // Morph particles from center to sphere
    const posAttr = particles.geometry.attributes.position;
    for (let i = 0; i < particleCount; i++) {
        gsap.to(posAttr.array, {
            [i * 3]: targetPositions.sphere[i * 3],
            [i * 3 + 1]: targetPositions.sphere[i * 3 + 1],
            [i * 3 + 2]: targetPositions.sphere[i * 3 + 2],
            duration: 2 + Math.random() * 2,
            ease: "elastic.out(1, 0.5)",
            delay: 0.5 + Math.random() * 0.5,
            onUpdate: () => posAttr.needsUpdate = true
        });
    }

    // Fade in UI
    tl.from('.glass-card', { y: 100, opacity: 0, duration: 1.5, ease: "power4.out" }, "-=1");
    tl.from('.logo, .bottom-nav', { opacity: 0, duration: 1, stagger: 0.2 }, "-=0.5");
}

function morphTo(shape) {
    if (currentMorph === shape) return;
    currentMorph = shape;
    
    const posAttr = particles.geometry.attributes.position;
    const target = targetPositions[shape];

    for (let i = 0; i < particleCount; i++) {
        gsap.to(posAttr.array, {
            [i * 3]: target[i * 3],
            [i * 3 + 1]: target[i * 3 + 1],
            [i * 3 + 2]: target[i * 3 + 2],
            duration: 2,
            ease: "power4.inOut",
            delay: Math.random() * 0.5,
            onUpdate: () => posAttr.needsUpdate = true
        });
    }

    // Change colors based on shape
    const colorHex = shape === 'heart' ? "#ff0080" : (shape === 'naza' ? "#00ffff" : "#ffb0ca");
    const colorObj = new THREE.Color(colorHex);
    
    gsap.to(particles.material.color, {
        r: colorObj.r,
        g: colorObj.g,
        b: colorObj.b,
        duration: 1
    });

    // Update Global CSS Variable for Dot Grid
    gsap.to(':root', {
        '--primary': colorHex,
        duration: 1
    });
}

function onMouseMove(event) {
    const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

    // Update Three.js rotation
    gsap.to(particles.rotation, {
        y: mouseX * 0.2,
        x: -mouseY * 0.2,
        duration: 2,
        ease: "power2.out"
    });

    // Update CSS Flashlight
    gsap.to(':root', {
        '--mouse-x': event.clientX + 'px',
        '--mouse-y': event.clientY + 'px',
        duration: 0.5,
        ease: "power2.out"
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    
    // Constant slow rotation
    particles.rotation.y += 0.002;
    
    renderer.render(scene, camera);
}

// Sequence morphing every 5 seconds for visual interest
setInterval(() => {
    const shapes = ['sphere', 'heart', 'naza'];
    const nextIdx = (shapes.indexOf(currentMorph) + 1) % shapes.length;
    morphTo(shapes[nextIdx]);
}, 6000);

// Initialize when scripts are loaded
window.onload = init;
