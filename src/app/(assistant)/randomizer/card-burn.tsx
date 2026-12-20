import { useLayoutEffect, useRef } from "react";

// Draw in the card back's 150 x 210 coordinates, with room for sparks above the card.
const width = 150;
const height = 210;
const margin = 30;
const headroom = 105;
const canvasWidth = width + 2 * margin;
const canvasHeight = height + headroom + margin;

// The burn crosses the card between 20% and 80% of the toss.
const frontAt = (progress: number) => height * (.8 - progress) / .6;

function burn(ctx: CanvasRenderingContext2D, progress: number, index: number) {
    const time = progress * 30 + index * 7;
    const front = frontAt(progress);
    const edge = (x: number) => front + 10 * Math.sin(x * .09 + time * .25)
        + 5 * Math.cos(x * .23 - time * .4) + 3 * Math.sin(x * 1.7 + index);

    ctx.clearRect(-margin, -headroom, ctx.canvas.width, ctx.canvas.height);

    // Cut the paper and trace the incandescent rim along the same ragged line.
    const paper = ["0 0", "100% 0"];
    const rim = new Path2D();
    for (let x = width; x >= 0; x -= 3) {
        const y = edge(x);
        paper.push(`${Math.round(x / width * 100)}% ${Math.max(0, y / height * 100).toFixed(1)}%`);
        if (y > height || y < 0) rim.moveTo(x, y);
        else rim.lineTo(x, y);
    }
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, (front + 20) / 30));
    ctx.lineJoin = "round";
    ctx.shadowColor = "#ff4700";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = "#e53105";
    ctx.lineWidth = 9;
    ctx.stroke(rim);
    ctx.shadowBlur = 0;
    for (let x = 3; x < width; x += 6) {
        const y = edge(x);
        if (y > height || y < -8) continue;
        const h = 30 + 14 * Math.sin(time * 1.65 + x) + 11 * Math.cos(x * .13 - time);
        const bend = 8 * Math.sin(time + x * .07);
        const heat = ctx.createLinearGradient(x, y, x, y - h);
        heat.addColorStop(0, "#fff6a0");
        heat.addColorStop(.25, "#ffab09");
        heat.addColorStop(.64, "#ff4700df");
        heat.addColorStop(1, "#fa240028");
        ctx.fillStyle = heat;
        ctx.beginPath();
        ctx.moveTo(x - 8, y);
        ctx.bezierCurveTo(x - 14, y - h * .5, x + bend, y - h * .4, x + bend - 4, y - h);
        ctx.bezierCurveTo(x + bend + 12, y - h * .5, x + 5, y - h * .75, x + 9, y);
        ctx.fill();
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fffbc1";
    ctx.stroke(rim);
    ctx.restore();

    // Each ember keeps rising from the point where it broke off the edge.
    ctx.shadowColor = "#ff4800";
    ctx.shadowBlur = 4;
    for (let i = 0; i < 48; i++) {
        const birth = .2 + i * .0125;
        const age = (progress - birth) / .28;
        if (age <= 0 || age >= 1) continue;
        const x = (i * 67 + index * 13) % width + 28 * age * Math.sin(i * 3.1 + time * .35);
        const y = frontAt(birth) - age * (170 + (i * 41) % 90);
        const size = 3 * Math.sqrt(1 - age);
        ctx.fillStyle = i % 3 ? "#ff6500" : "#ffd75b";
        ctx.fillRect(x, y, size, size * 1.8);
    }
    ctx.shadowBlur = 0;
    return `polygon(${paper.join(",")})`;
}

export default function CardBurn({ index }: { index: number }) {
    const canvas = useRef<HTMLCanvasElement>(null);

    useLayoutEffect(() => {
        const ctx = canvas.current?.getContext("2d");
        const card = canvas.current?.parentElement;
        const toss = card?.getAnimations()[0]?.effect;
        if (!ctx || !card || !toss) return;
        ctx.setTransform(1, 0, 0, 1, margin, headroom);
        // Follow the CSS timeline so each staggered launch ignites at the same point in its arc.
        let frame: number;
        const draw = () => {
            const progress = toss.getComputedTiming().progress ?? 0;
            if (progress > .14) card.style.setProperty("--paper", burn(ctx, progress, index));
            if (progress < 1) frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(frame);
    }, [index]);

    return (
        <canvas ref={canvas} width={canvasWidth} height={canvasHeight}
            style={{
                position: "absolute", top: `-${headroom / height * 100}%`, left: `-${margin / width * 100}%`,
                width: `${canvasWidth / width * 100}%`, height: `${canvasHeight / height * 100}%`,
            }} />
    );
}
