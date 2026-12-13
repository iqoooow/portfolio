import { useEffect, useRef } from 'react';

const CODE_TOKENS = [
    '{}',
    '</>',
    '=>',
    '::',
    '[]',
    '()',
    'API',
    'SQL',
    '200',
    'async',
    'await',
    'fn()',
    '&&',
    '!=',
    '0x1',
    'db',
];

const readPalette = () => {
    const root = document.documentElement;
    const isLight = root.getAttribute('data-theme') === 'light';
    const styles = getComputedStyle(root);
    const blue = styles.getPropertyValue('--light').trim() || (isLight ? '#2f5fc4' : '#7fa8ff');
    const gold = styles.getPropertyValue('--gold').trim() || (isLight ? '#8a6425' : '#d2ad72');
    const ink = styles.getPropertyValue('--text').trim() || (isLight ? '#111a30' : '#ece9e2');

    return {
        isLight,
        blue,
        gold,
        ink,
        symbolAlpha: isLight ? 0.62 : 0.48,
        lineAlpha: isLight ? 0.34 : 0.24,
        dotAlpha: isLight ? 0.92 : 0.92,
    };
};

const BackgroundCanvas = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let isReduced = reducedMotionQuery.matches;
        let palette = readPalette();

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const isMobile = () => width < 768;
        const focal = 0.75;

        const createNode = (randomZ = true) => ({
            x: (Math.random() - 0.5) * 2.1,
            y: (Math.random() - 0.5) * 2.1,
            z: randomZ ? 0.25 + Math.random() * 1.25 : 1.45,
            speedZ: 0.0011 + Math.random() * 0.0014,
            driftX: (Math.random() - 0.5) * 0.00025,
            driftY: (Math.random() - 0.5) * 0.00025,
            token: CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)],
        });

        let nodes = [];
        let pulses = [];

        const initScene = () => {
            const count = isMobile() ? 18 : 34;
            nodes = Array.from({ length: count }, () => createNode(true));
            const pulseCount = isMobile() ? 7 : 14;
            pulses = Array.from({ length: pulseCount }, () => ({
                a: 0,
                b: 1,
                t: Math.random(),
                speed: 0.007 + Math.random() * 0.009,
                active: false,
            }));
        };

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const targetCount = isMobile() ? 18 : 34;
            if (Math.abs(nodes.length - targetCount) > 6) {
                initScene();
            }
        };

        initScene();
        resize();

        let targetPx = 0;
        let targetPy = 0;
        let px = 0;
        let py = 0;

        const onPointerMove = (e) => {
            if (isReduced) return;
            targetPx = e.clientX / width - 0.5;
            targetPy = e.clientY / height - 0.5;
        };

        const onPointerLeave = () => {
            targetPx = 0;
            targetPy = 0;
        };

        let rafId = 0;

        const drawFrame = (animate) => {
            ctx.clearRect(0, 0, width, height);

            if (animate) {
                px += (targetPx - px) * 0.06;
                py += (targetPy - py) * 0.06;
            }

            const cx = width * 0.5;
            const cy = height * 0.5;
            const spreadX = width * 0.58;
            const spreadY = height * 0.58;
            const maxDist = isMobile() ? 175 : 245;

            const projected = new Array(nodes.length);

            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                if (animate) {
                    n.z -= n.speedZ;
                    n.x += n.driftX;
                    n.y += n.driftY;
                    if (n.z <= 0.16 || Math.abs(n.x) > 1.35 || Math.abs(n.y) > 1.35) {
                        nodes[i] = createNode(false);
                    }
                }

                const node = nodes[i];
                const scale = focal / (focal + node.z);
                const parallaxStrength = (1.6 - node.z) * 0.16;
                const sx = cx + (node.x - px * parallaxStrength) * spreadX * scale * 2.1;
                const sy = cy + (node.y - py * parallaxStrength) * spreadY * scale * 2.1;

                // Fade gently at far end (z -> 1.5) and near camera (z -> 0.16)
                const farFade = Math.min(1, Math.max(0, (1.5 - node.z) / 0.35));
                const nearFade = Math.min(1, Math.max(0, (node.z - 0.16) / 0.25));
                const alpha = farFade * nearFade;

                projected[i] = { x: sx, y: sy, z: node.z, scale, alpha, token: node.token };
            }

            // Collect connected pairs for blue lines and gold pulse routing
            const edges = [];
            ctx.lineWidth = 1;

            for (let i = 0; i < projected.length; i++) {
                const a = projected[i];
                if (a.alpha <= 0.02) continue;

                for (let j = i + 1; j < projected.length; j++) {
                    const b = projected[j];
                    if (b.alpha <= 0.02) continue;
                    if (Math.abs(a.z - b.z) > 0.65) continue;

                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const dist = Math.hypot(dx, dy);

                    if (dist < maxDist) {
                        const proximity = 1 - dist / maxDist;
                        const edgeAlpha = proximity * Math.min(a.alpha, b.alpha) * palette.lineAlpha;

                        if (edgeAlpha > 0.01) {
                            ctx.strokeStyle = palette.blue;
                            ctx.globalAlpha = edgeAlpha;
                            ctx.beginPath();
                            ctx.moveTo(a.x, a.y);
                            ctx.lineTo(b.x, b.y);
                            ctx.stroke();

                            edges.push({ i, j, a, b, alpha: Math.min(a.alpha, b.alpha) });
                        }
                    }
                }
            }

            // Update & draw gold dots traveling along active blue lines
            for (let pIdx = 0; pIdx < pulses.length; pIdx++) {
                const pulse = pulses[pIdx];

                if (edges.length === 0) break;

                let edge = null;
                if (pulse.active) {
                    const a = projected[pulse.a];
                    const b = projected[pulse.b];
                    if (a && b && a.alpha > 0.05 && b.alpha > 0.05) {
                        const dist = Math.hypot(b.x - a.x, b.y - a.y);
                        if (dist < maxDist && Math.abs(a.z - b.z) <= 0.65) {
                            edge = { a, b, alpha: Math.min(a.alpha, b.alpha) };
                        }
                    }
                }

                if (!edge) {
                    const pick = edges[Math.floor(Math.random() * edges.length)];
                    pulse.a = pick.i;
                    pulse.b = pick.j;
                    pulse.t = 0;
                    pulse.active = true;
                    edge = pick;
                }

                if (animate) {
                    pulse.t += pulse.speed;
                    if (pulse.t >= 1) {
                        pulse.active = false;
                        continue;
                    }
                }

                const gx = edge.a.x + (edge.b.x - edge.a.x) * pulse.t;
                const gy = edge.a.y + (edge.b.y - edge.a.y) * pulse.t;
                const dotSize = 1.6 + ((edge.a.scale + edge.b.scale) * 0.5) * 1.4;
                const dotOpacity = edge.alpha * palette.dotAlpha;

                // Soft halo
                ctx.fillStyle = palette.gold;
                ctx.globalAlpha = dotOpacity * 0.28;
                ctx.beginPath();
                ctx.arc(gx, gy, dotSize * 2.8, 0, Math.PI * 2);
                ctx.fill();

                // Core gold dot
                ctx.globalAlpha = dotOpacity;
                ctx.beginPath();
                ctx.arc(gx, gy, dotSize, 0, Math.PI * 2);
                ctx.fill();
            }

            // Draw depth-scaled code tokens on top of lines
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            for (let i = 0; i < projected.length; i++) {
                const p = projected[i];
                if (p.alpha <= 0.02) continue;

                const fontSize = Math.max(10, Math.min(18, Math.round(9 + p.scale * 11)));
                ctx.font = `600 ${fontSize}px "SF Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
                ctx.fillStyle = i % 3 === 0 ? palette.ink : palette.blue;
                ctx.globalAlpha = p.alpha * palette.symbolAlpha;
                ctx.fillText(p.token, p.x, p.y);
            }

            ctx.globalAlpha = 1;
        };

        const tick = () => {
            if (!document.hidden && !isReduced) {
                drawFrame(true);
            }
            if (!isReduced) {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        const startLoop = () => {
            window.cancelAnimationFrame(rafId);
            if (isReduced) {
                drawFrame(false);
            } else {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        const onMotionChange = (e) => {
            isReduced = e.matches;
            startLoop();
        };

        const themeObserver = new MutationObserver(() => {
            palette = readPalette();
            if (isReduced) {
                drawFrame(false);
            }
        });

        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme', 'class'],
        });

        window.addEventListener('resize', resize, { passive: true });
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerleave', onPointerLeave, { passive: true });
        reducedMotionQuery.addEventListener('change', onMotionChange);

        startLoop();

        return () => {
            window.cancelAnimationFrame(rafId);
            themeObserver.disconnect();
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerleave', onPointerLeave);
            reducedMotionQuery.removeEventListener('change', onMotionChange);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 z-0 pointer-events-none"
        />
    );
};

export default BackgroundCanvas;
