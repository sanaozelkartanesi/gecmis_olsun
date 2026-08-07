// GSAP Eklentilerini Kaydediyoruz
gsap.registerPlugin(ScrollTrigger);

// ==========================================
// 2. İLK EKRAN: SVG ÇİZİM VE RENKLENME (Önce Tanımlanmalı)
// ==========================================
const paths = document.querySelectorAll('.snow-path');
paths.forEach(path => {
    const length = path.getTotalLength();
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;
});

// DİKKAT: paused: true ekledik ki şifre girilmeden çizim başlamasın
const tl = gsap.timeline({ paused: true, delay: 0.3 });

tl.to('.snow-path', {
    strokeDashoffset: 0,
    duration: 2.5,
    ease: "power2.inOut",
    stagger: 0.1
})
    .to('.snow-crystal', {
        opacity: 1,
        fill: "url(#snowGrad)",
        stroke: "url(#snowGrad)",
        duration: 1.2,
        ease: "power2.out"
    }, "-=1")
    .to('.snow-path', {
        stroke: "url(#snowGrad)",
        duration: 1.2,
        ease: "power2.out"
    }, "-=1.2")
    .to('#message', {
        opacity: 1,
        y: 0,
        duration: 1.5,
        ease: "back.out(1.2)"
    }, "-=0.5");


// ==========================================
// 0. ŞİFRE (GİRİŞ) MEKANİĞİ
// ==========================================
const passInput = document.getElementById('password-input');
const unlockBtn = document.getElementById('unlock-btn');
const errorMsg = document.getElementById('error-msg');
const loginScreen = document.getElementById('login-screen');
const loginBox = document.querySelector('.login-glass-box');

if (passInput && unlockBtn) {
    // Kullanıcı rakam girdikçe aralara otomatik nokta (.) koyma
    passInput.addEventListener('input', function (e) {
        let val = e.target.value.replace(/\D/g, ''); // Sadece rakamları al
        if (val.length > 2) val = val.substring(0, 2) + '.' + val.substring(2);
        if (val.length > 5) val = val.substring(0, 5) + '.' + val.substring(5);
        e.target.value = val;
    });

    // Şifre Kontrolü
    unlockBtn.addEventListener('click', () => {
        const enteredPass = passInput.value;

        if (enteredPass === '02.05.2003') {
            // ŞİFRE DOĞRU
            errorMsg.style.opacity = 0;
            if (navigator.vibrate) try { navigator.vibrate([30, 50, 30]); } catch (e) { }

            // Giriş ekranını pürüzsüzce sil ve kar tanesi animasyonunu başlat
            gsap.to(loginScreen, {
                opacity: 0,
                duration: 1.2,
                ease: "power2.inOut",
                onComplete: () => {
                    loginScreen.remove(); // DOM'dan tamamen temizle
                    tl.play(); // Kar tanesi çizimini ŞİMDİ başlat
                }
            });
        } else {
            // ŞİFRE YANLIŞ
            errorMsg.style.opacity = 1;
            if (navigator.vibrate) try { navigator.vibrate(100); } catch (e) { }

            // Formu sağa sola titretme efekti
            gsap.fromTo(loginBox,
                { x: -10 },
                {
                    x: 10, duration: 0.1, yoyo: true, repeat: 5, ease: "none",
                    onComplete: () => gsap.set(loginBox, { x: 0 })
                }
            );
        }
    });
}


// ==========================================
// 1. CANVAS KAR FIRTINASI MOTORU
// ==========================================
const canvas = document.getElementById('snowfield');
const ctx = canvas.getContext('2d');
let width, height;
let particles = [];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

class Snowflake {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.r = Math.random() * 2 + 0.5;
        this.speedX = Math.random() * 1 - 0.5;
        this.baseSpeedY = Math.random() * 1.5 + 0.5;
        this.speedY = this.baseSpeedY;
        this.opacity = Math.random() * 0.5 + 0.2;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.y > height) {
            this.y = -10;
            this.x = Math.random() * width;
        }
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.fill();
    }
}

for (let i = 0; i < 150; i++) {
    particles.push(new Snowflake());
}

function animateSnow() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateSnow);
}
animateSnow();


// ==========================================
// 3. SCROLL-TELLING & HİSSİYAT GEÇİŞLERİ
// ==========================================

// Kar fırtınası içine girme ve Frost efekti
ScrollTrigger.create({
    trigger: ".story-section",
    start: "top bottom",
    end: "bottom bottom",
    scrub: 1,
    onUpdate: (self) => {
        gsap.to(".frost-overlay", { opacity: self.progress * 1.5, duration: 0.1 });
        particles.forEach(p => {
            p.speedY = p.baseSpeedY + (self.progress * 4); // Aşağı indikçe fırtına hızlanır
        });
    }
});

// İlk Ekranın Kaybolması
gsap.to(".hero-section", {
    opacity: 0,
    y: -100,
    scrollTrigger: {
        trigger: ".story-section",
        start: "top 80%",
        end: "top 20%",
        scrub: true
    }
});

// Hikaye Metinleri ve Fener Butonunun Görünmesi
const extraElements = gsap.utils.toArray(['.story-text', '.lantern-wrapper']);
extraElements.forEach((el) => {
    gsap.to(el, {
        opacity: 1,
        y: 0,
        scrollTrigger: {
            trigger: el,
            start: "top 80%",
            end: "top 50%",
            scrub: 1,
            toggleActions: "play none none reverse"
        }
    });
});

// Fener alanına gelince ortamın Isınması (Turuncu Geçiş)
ScrollTrigger.create({
    trigger: "#wish-btn",
    start: "top 90%",
    end: "top 30%",
    scrub: true,
    onUpdate: (self) => {
        gsap.to(".warm-overlay", { opacity: self.progress, duration: 0.1 });
    }
});


// ==========================================
// 4. DİLEK FENERİ SPAMLAMA MEKANİĞİ
// ==========================================
const wishBtn = document.getElementById('wish-btn');
if (wishBtn) {
    const lanternSVGCode = wishBtn.querySelector('.lantern-svg').outerHTML;

    wishBtn.addEventListener('click', (e) => {
        if (navigator.vibrate) try { navigator.vibrate(20); } catch (err) { }

        gsap.fromTo(wishBtn.querySelector('.lantern-svg'),
            { scale: 0.8 },
            { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.3)" }
        );

        const flyingLantern = document.createElement('div');
        flyingLantern.classList.add('flying-lantern');
        flyingLantern.innerHTML = lanternSVGCode;
        document.body.appendChild(flyingLantern);

        const rect = wishBtn.getBoundingClientRect();
        gsap.set(flyingLantern, {
            left: rect.left,
            top: rect.top,
            scale: 0.9
        });

        const flyDuration = 4 + Math.random() * 3;
        const randomDrift = (Math.random() - 0.5) * window.innerWidth * 0.6;
        const randomRotation = (Math.random() - 0.5) * 30;

        gsap.to(flyingLantern, {
            y: -window.innerHeight - 200,
            x: `+=${randomDrift}`,
            scale: 0.3 + (Math.random() * 0.4),
            rotation: randomRotation,
            opacity: 0,
            duration: flyDuration,
            ease: "power1.inOut",
            onComplete: () => flyingLantern.remove()
        });
    });
}


// ==========================================
// 5. BUZLU CAM (KAZI-KAZAN) EFEKTİ
// ==========================================

// Buzlu cama gelindiğinde fenerlerin turuncu atmosferini kapatma
ScrollTrigger.create({
    trigger: ".frost-glass-section",
    start: "top 70%",
    end: "top 30%",
    scrub: true,
    onUpdate: (self) => {
        gsap.to(".warm-overlay", { opacity: 1 - self.progress, duration: 0.1 });
    }
});

gsap.to([".glass-title", ".scratch-container"], {
    opacity: 1,
    y: 0,
    stagger: 0.3,
    scrollTrigger: {
        trigger: ".frost-glass-section",
        start: "top 60%",
        end: "top 40%",
        scrub: 1
    }
});

const scratchContainer = document.getElementById('scratch-area');
const canvasFrost = document.getElementById('frost-canvas');

if (canvasFrost && scratchContainer) {
    const ctxFrost = canvasFrost.getContext('2d', { willReadFrequently: true });
    let isDrawing = false;
    let canvasWidth, canvasHeight;
    let brushSize = 40;
    let isRevealed = false;

    function resizeCanvas() {
        if (isRevealed) return;
        canvasWidth = scratchContainer.offsetWidth;
        canvasHeight = scratchContainer.offsetHeight;
        canvasFrost.width = canvasWidth;
        canvasFrost.height = canvasHeight;
        fillFrost();
    }

    function fillFrost() {
        ctxFrost.globalCompositeOperation = 'source-over';

        // 1. Işık Yansıması (Buzun ana katmanı)
        const grad = ctxFrost.createLinearGradient(0, 0, canvasWidth, canvasHeight);
        grad.addColorStop(0, 'rgba(235, 245, 255, 0.98)');
        grad.addColorStop(0.5, 'rgba(200, 230, 255, 0.96)');
        grad.addColorStop(1, 'rgba(240, 250, 255, 0.99)');

        ctxFrost.fillStyle = grad;
        ctxFrost.fillRect(0, 0, canvasWidth, canvasHeight);

        // 2. Buz Çatlakları
        ctxFrost.lineWidth = 1.5;
        ctxFrost.lineCap = "round";
        ctxFrost.lineJoin = "round";

        for (let i = 0; i < 25; i++) {
            ctxFrost.beginPath();
            let startX = Math.random() * canvasWidth;
            let startY = Math.random() * canvasHeight;
            ctxFrost.moveTo(startX, startY);

            for (let j = 0; j < 4; j++) {
                startX += (Math.random() - 0.5) * 60;
                startY += (Math.random() - 0.5) * 60;
                ctxFrost.lineTo(startX, startY);
            }
            ctxFrost.strokeStyle = `rgba(255, 255, 255, ${Math.random() * 0.6 + 0.2})`;
            ctxFrost.stroke();
        }

        // 3. Kırağı / Noise Dokusu
        for (let i = 0; i < 3500; i++) {
            ctxFrost.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.35})`;
            ctxFrost.fillRect(Math.random() * canvasWidth, Math.random() * canvasHeight, 1.5, 1.5);
        }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function scratch(x, y) {
        ctxFrost.globalCompositeOperation = 'destination-out';
        ctxFrost.beginPath();
        const gradient = ctxFrost.createRadialGradient(x, y, 0, x, y, brushSize);
        gradient.addColorStop(0, 'rgba(0,0,0,1)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctxFrost.fillStyle = gradient;
        ctxFrost.arc(x, y, brushSize, 0, Math.PI * 2);
        ctxFrost.fill();
    }

    function getCoordinates(e) {
        const rect = canvasFrost.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return { x: clientX - rect.left, y: clientY - rect.top };
    }

    const startInteraction = (e) => {
        if (isRevealed) return;
        isDrawing = true;
        const { x, y } = getCoordinates(e);
        scratch(x, y);
    };

    const moveInteraction = (e) => {
        if (!isDrawing || isRevealed) return;
        if (e.cancelable) e.preventDefault();
        const { x, y } = getCoordinates(e);
        scratch(x, y);
        checkReveal();
    };

    const endInteraction = () => { isDrawing = false; };

    canvasFrost.addEventListener('mousedown', startInteraction);
    canvasFrost.addEventListener('mousemove', moveInteraction);
    window.addEventListener('mouseup', endInteraction);

    canvasFrost.addEventListener('touchstart', startInteraction, { passive: false });
    canvasFrost.addEventListener('touchmove', moveInteraction, { passive: false });
    window.addEventListener('touchend', endInteraction);

    function checkReveal() {
        if (isRevealed) return;
        const imageData = ctxFrost.getImageData(0, 0, canvasWidth, canvasHeight);
        const pixels = imageData.data;
        let transparentPixels = 0;

        for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] === 0) transparentPixels++;
        }

        const clearPercentage = (transparentPixels / (pixels.length / 4)) * 100;

        if (clearPercentage > 50) {
            isRevealed = true;
            gsap.to(canvasFrost, {
                opacity: 0,
                duration: 1.5,
                ease: "power2.out",
                onComplete: () => canvasFrost.remove()
            });
        }
    }
}


// ==========================================
// 6. FİNAL: FIRTINAYI DİNDİRME VE SİNEMATİK PATLAMA
// ==========================================
ScrollTrigger.create({
    trigger: ".heart-section",
    start: "top 60%",
    end: "top 20%",
    scrub: true,
    onUpdate: (self) => {
        gsap.to("#snowfield", { opacity: 1 - self.progress, duration: 0.1 });
    }
});

gsap.to(".heart-title", {
    opacity: 1,
    y: 0,
    scrollTrigger: {
        trigger: ".heart-section",
        start: "top 70%",
        toggleActions: "play none none reverse"
    }
});

const heartBtnFinal = document.getElementById('heart-btn');
const heartSvgFinal = heartBtnFinal ? heartBtnFinal.querySelector('.heart-svg') : null;
const heartTextFinal = document.getElementById('heart-text');
const explosionScreen = document.getElementById('explosion-screen');

if (heartBtnFinal) {
    let growProgress = 0;
    let isExploded = false;
    let growAnim;

    function updateHeartText(progress) {
        if (progress < 0.15) {
            heartTextFinal.style.opacity = 0;
        } else if (progress >= 0.15 && progress < 0.45) {
            heartTextFinal.style.opacity = 1;
            heartTextFinal.innerHTML = "Yavaş bas<br>kalbimi sökücen... 😅";
        } else if (progress >= 0.45 && progress < 0.75) {
            heartTextFinal.style.opacity = 1;
            heartTextFinal.innerHTML = "Az daha dayan,<br>geçecek hepsi... ❤️‍🩹";
        } else if (progress >= 0.75 && progress < 0.98) {
            heartTextFinal.style.opacity = 1;
            heartTextFinal.innerHTML = "Dur dur,<br>patlayacak şimdi! 😰";
        } else {
            heartTextFinal.style.opacity = 0;
        }
    }

    const startHold = (e) => {
        if (e.cancelable) e.preventDefault();
        if (isExploded) return;

        heartSvgFinal.classList.remove('idle-beat');
        if (growAnim) growAnim.kill();
        if (navigator.vibrate) try { navigator.vibrate(20); } catch (err) { }

        growAnim = gsap.to({ val: growProgress }, {
            val: 1,
            duration: 5,
            ease: "power1.inOut",
            onUpdate: function () {
                growProgress = this.targets()[0].val;

                gsap.set(heartSvgFinal, { scale: 1 + (growProgress * 5) });
                gsap.set(heartTextFinal, {
                    scale: 1 + (growProgress * 2.5),
                    transform: "translate(-50%, -50%)"
                });

                updateHeartText(growProgress);

                if (navigator.vibrate && Math.random() < growProgress * 0.5) {
                    try { navigator.vibrate(30); } catch (err) { }
                }
            },
            onComplete: () => explodeHeart()
        });
    };

    const stopHold = () => {
        if (isExploded) return;
        if (growAnim) growAnim.kill();

        growAnim = gsap.to({ val: growProgress }, {
            val: 0,
            duration: 0.8,
            ease: "bounce.out",
            onUpdate: function () {
                growProgress = this.targets()[0].val;
                gsap.set(heartSvgFinal, { scale: 1 + (growProgress * 5) });
                gsap.set(heartTextFinal, {
                    scale: 1 + (growProgress * 2.5),
                    transform: "translate(-50%, -50%)"
                });
                updateHeartText(growProgress);
            },
            onComplete: () => {
                heartSvgFinal.classList.add('idle-beat');
                heartTextFinal.style.opacity = 0;
            }
        });
    };

    function explodeHeart() {
        isExploded = true;

        if (navigator.vibrate) try { navigator.vibrate([100, 50, 100, 50, 200, 100, 300]); } catch (err) { }

        gsap.to(heartSvgFinal, { scale: 20, opacity: 0, duration: 0.5, ease: "power3.in" });
        heartTextFinal.style.opacity = 0;

        const rect = heartBtnFinal.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        for (let i = 0; i < 30; i++) {
            createExplosionParticle(centerX, centerY);
        }

        gsap.to(explosionScreen, {
            opacity: 1,
            duration: 1.2,
            delay: 0.3,
            ease: "power2.inOut",
            onStart: () => explosionScreen.classList.add('active')
        });

        gsap.fromTo(".final-text",
            { y: 30, opacity: 0, filter: "blur(10px)" },
            { y: 0, opacity: 1, filter: "blur(0px)", duration: 2.5, delay: 1.2, ease: "power3.out" }
        );
    }

    function createExplosionParticle(x, y) {
        const particle = document.createElement('div');
        particle.classList.add('particle-heart');
        particle.textContent = ['❤️', '🤍', '💖', '✨'][Math.floor(Math.random() * 4)];
        document.body.appendChild(particle);

        gsap.set(particle, { x: x, y: y, scale: 0 });

        const angle = Math.random() * Math.PI * 2;
        const velocity = 100 + Math.random() * 200;

        gsap.to(particle, {
            x: x + Math.cos(angle) * velocity,
            y: (y + Math.sin(angle) * velocity) + 200,
            scale: 0.5 + Math.random(),
            rotation: (Math.random() - 0.5) * 360,
            opacity: 0,
            duration: 1.5 + Math.random(),
            ease: "power3.out",
            onComplete: () => particle.remove()
        });
    }

    const handleTouch = (e) => startHold(e);
    heartBtnFinal.addEventListener('mousedown', handleTouch);
    heartBtnFinal.addEventListener('touchstart', handleTouch, { passive: false });

    window.addEventListener('mouseup', stopHold);
    window.addEventListener('touchend', stopHold);
    window.addEventListener('touchcancel', stopHold);
}