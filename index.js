const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0,
    rootMargin: "0px 0px -50px 0px"
});

document.querySelectorAll(".reveal").forEach((element) => {
    observer.observe(element);
});

(() => {
    
    const canvas = document.getElementById("bg-particles");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width, height, stars, meteors, animId;
    const STAR_COUNT = 45;
    const METEOR_COUNT = 5;
    const LINK_DIST = 135;
    const LINK_DIST_SQ = LINK_DIST * LINK_DIST;

    function createMeteor(randomStart = false) {
        const angle = (Math.PI / 5) + (Math.random() - 0.5) * 0.08;
        const speed = Math.random() * 5 + 5;
        const len = Math.random() * 110 + 70;

        const spawnFromTop = Math.random() > 0.3;
        let x = spawnFromTop ? Math.random() * width : -40;
        let y = spawnFromTop ? -40 : Math.random() * height * 0.6;

        if (randomStart) {
            x = Math.random() * width;
            y = Math.random() * height;
        }

        return {
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            len,
            size: Math.random() * 1.4 + 1.2,
            alpha: Math.random() * 0.4 + 0.55,
            delay: randomStart ? 0 : Math.random() * 100
        };
    }

    function init() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;

        stars = Array.from({ length: STAR_COUNT }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.3 + 0.6,
            vx: (Math.random() - 0.5) * 0.25,
            vy: (Math.random() - 0.5) * 0.25,
            phase: Math.random() * Math.PI * 2,
            isBlue: Math.random() > 0.6
        }));

        meteors = Array.from({ length: METEOR_COUNT }, (_, i) =>
            createMeteor(i < 2)
        );
    }

    function animate(time = 0) {
        ctx.clearRect(0, 0, width, height);

        ctx.lineWidth = 0.75;
        for (let i = 0; i < stars.length; i++) {
            const s1 = stars[i];
            s1.x += s1.vx;
            s1.y += s1.vy;

            if (s1.x < 0 || s1.x > width) s1.vx *= -1;
            if (s1.y < 0 || s1.y > height) s1.vy *= -1;

            for (let j = i + 1; j < stars.length; j++) {
                const s2 = stars[j];
                const dx = s1.x - s2.x;
                const dy = s1.y - s2.y;
                const distSq = dx * dx + dy * dy;

                if (distSq < LINK_DIST_SQ) {
                    const alpha = 0.28 * (1 - distSq / LINK_DIST_SQ);
                    ctx.strokeStyle = `rgba(156, 203, 255, ${alpha})`;
                    ctx.beginPath();
                    ctx.moveTo(s1.x, s1.y);
                    ctx.lineTo(s2.x, s2.y);
                    ctx.stroke();
                }
            }
        }

        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            const twinkle = 0.45 + 0.45 * Math.sin(time * 0.002 + s.phase);

            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = s.isBlue
                ? `rgba(156, 203, 255, ${twinkle})`
                : `rgba(255, 255, 255, ${twinkle})`;
            ctx.fill();
        }

        ctx.lineCap = "round";
        for (let i = 0; i < meteors.length; i++) {
            const m = meteors[i];

            if (m.delay > 0) {
                m.delay--;
                continue;
            }

            const speed = Math.hypot(m.vx, m.vy);
            const tailX = m.x - (m.vx / speed) * m.len;
            const tailY = m.y - (m.vy / speed) * m.len;

            const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
            grad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
            grad.addColorStop(0.2, `rgba(156, 203, 255, ${m.alpha * 0.75})`);
            grad.addColorStop(0.55, `rgba(58, 134, 255, ${m.alpha * 0.35})`);
            grad.addColorStop(1, "rgba(58, 134, 255, 0)");

            ctx.strokeStyle = grad;
            ctx.lineWidth = m.size * 1.4;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size * 3.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(58, 134, 255, ${m.alpha * 0.3})`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${m.alpha})`;
            ctx.fill();

            m.x += m.vx;
            m.y += m.vy;

            if (tailX > width + 50 || tailY > height + 50) {
                meteors[i] = createMeteor(false);
            }
        }

        animId = requestAnimationFrame(animate);
    }

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelAnimationFrame(animId);
        else animId = requestAnimationFrame(animate);
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(init, 150);
    });

    init();
    animId = requestAnimationFrame(animate);
})();
