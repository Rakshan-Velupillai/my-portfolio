// --- Jarvis Boot-up Sequence ---
document.addEventListener('DOMContentLoaded', () => {
    const bootScreen = document.getElementById('boot-screen');
    const hudInterface = document.getElementById('hud-interface');
    const jarvisText = document.getElementById('jarvis-text');
    const bootCompleted = localStorage.getItem('bootCompleted');
    if (bootCompleted) {
        bootScreen.classList.add('hidden');
        hudInterface.classList.remove('hidden');
        initCarousel();
        startClock();
        return;
    }
    // continue with boot animation

    // Updated boot messages to single fetching info
const messages = ["FETCHING INFO..."];
    
    let msgIndex = 0;
    let charIndex = 0;
    
    function typeMessage() {
    if (msgIndex < messages.length) {
        if (charIndex < messages[msgIndex].length) {
            jarvisText.textContent += messages[msgIndex].charAt(charIndex);
            charIndex++;
            setTimeout(typeMessage, 40);
        } else {
            setTimeout(() => {
                jarvisText.textContent = '';
                charIndex = 0;
                msgIndex++;
                typeMessage();
            }, 800);
        }
    } else {
        endBoot();
    }
}
function endBoot() {
    bootScreen.classList.add('hidden');
    hudInterface.classList.remove('hidden');
    initCarousel();
    startClock();
    localStorage.setItem('bootCompleted', 'true');
}
setTimeout(typeMessage, 500);
});

// --- System Clock ---
function startClock() {
    const clockEl = document.getElementById('clock');
    setInterval(() => {
        const now = new Date();
        clockEl.textContent = now.toLocaleTimeString('en-US', { hour12: false });
    }, 1000);
}

// --- 3D Carousel Logic ---
let selectedIndex = 0;
let carouselRadius = 0;

function calcRadius(totalItems) {
  const w = window.innerWidth;
  // Reduce radius on mobile so panels don't extend off-screen
  const baseRadius = w < 480 ? 180 : w < 768 ? 220 : 250;
  return Math.round(baseRadius / Math.tan(Math.PI / totalItems)) + (w < 768 ? 150 : 200);
}

function initCarousel() {
    const carousel = document.getElementById('carousel');
    const items = document.querySelectorAll('.carousel-item');
    const totalItems = items.length;

    carouselRadius = calcRadius(totalItems);
    const theta = 360 / totalItems;

    // Create indicators
    const indicatorContainer = document.getElementById('nav-indicators');
    items.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.classList.add('indicator');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => rotateCarousel(i));
        indicatorContainer.appendChild(dot);
    });

    function updateCarousel() {
        const angle = theta * selectedIndex * -1;
        carousel.style.transform = `translateZ(${-carouselRadius}px) rotateY(${angle}deg)`;

        items.forEach((item, i) => {
            const itemAngle = theta * i;
            item.style.transform = `rotateY(${itemAngle}deg) translateZ(${carouselRadius}px)`;
            if (i === selectedIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        document.getElementById('current-title').textContent = items[selectedIndex].getAttribute('data-title');

        document.querySelectorAll('.indicator').forEach((dot, i) => {
            dot.classList.toggle('active', i === selectedIndex);
        });
    }

    function rotateCarousel(index) {
        selectedIndex = index;
        if (selectedIndex < 0) selectedIndex = totalItems - 1;
        if (selectedIndex >= totalItems) selectedIndex = 0;
        updateCarousel();
    }

    document.getElementById('prevBtn').addEventListener('click', () => {
        rotateCarousel(selectedIndex - 1);
    });
    document.getElementById('nextBtn').addEventListener('click', () => {
        rotateCarousel(selectedIndex + 1);
    });

    // Touch / swipe support
    let touchStartX = 0;
    let touchStartY = 0;
    let isSwiping = false;

    document.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        isSwiping = false;
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
        const dx = e.touches[0].clientX - touchStartX;
        const dy = e.touches[0].clientY - touchStartY;
        // Only treat as horizontal swipe if x movement dominates
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
            isSwiping = true;
        }
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        if (!isSwiping) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) {
            if (dx < 0) {
                rotateCarousel(selectedIndex + 1);
            } else {
                rotateCarousel(selectedIndex - 1);
            }
        }
        isSwiping = false;
    }, { passive: true });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') rotateCarousel(selectedIndex + 1);
        if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   rotateCarousel(selectedIndex - 1);
    });

    // Initial position
    carousel.style.transform = `translateZ(${-carouselRadius}px) rotateY(0deg)`;
    updateCarousel();

    // Recalc on resize
    window.addEventListener('resize', () => {
        carouselRadius = calcRadius(totalItems);
        items.forEach((item, i) => {
            const itemAngle = theta * i;
            item.style.transform = `rotateY(${itemAngle}deg) translateZ(${carouselRadius}px)`;
        });
        const angle = theta * selectedIndex * -1;
        carousel.style.transform = `translateZ(${-carouselRadius}px) rotateY(${angle}deg)`;
    });
}

// --- Background Particle Canvas ---
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();

const particles = [];
const numParticles = window.innerWidth < 480 ? 40 : 80; // fewer on mobile

class Particle {
    constructor() {
        this.reset();
    }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = Math.random() * -1 - 0.5;
        this.color = Math.random() > 0.5 ? 'rgba(0, 240, 255, ' : 'rgba(255, 204, 0, ';
        this.alpha = Math.random() * 0.5 + 0.1;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.y < 0) { this.y = canvas.height; this.x = Math.random() * canvas.width; }
        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
    }
    draw() {
        ctx.fillStyle = this.color + this.alpha + ')';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color + '1)';
    }
}

for (let i = 0; i < numParticles; i++) particles.push(new Particle());

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle grid
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.03)';
    ctx.lineWidth = 1;
    ctx.shadowBlur = 0;
    for (let i = 0; i < canvas.height; i += 50) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }
    for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }

    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
}
animateParticles();

window.addEventListener('resize', resizeCanvas);
