import { useEffect, useRef } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

const palette = ["#E07A1F", "#F09945", "#FFD0A3", "#C4A06E", "#FFF6EC"] as const;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  radius: number;
  delay: number;
  color: string;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia(reducedMotionQuery).matches;
}

function burst(x: number, y: number, count: number, delay: number): Spark[] {
  const sparks: Spark[] = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (Math.PI * 2 * index) / count + index * 0.07;
    const speed = 1.15 + (index % 6) * 0.38;
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      radius: 1.8 + (index % 3),
      delay,
      color: palette[index % palette.length] ?? "#E07A1F",
    });
  }
  return sparks;
}

function createSparks(width: number, height: number): Spark[] {
  return [
    ...burst(width - 36, 32, 18, 0),
    ...burst(width - 108, Math.min(96, height - 24), 16, 18),
    ...burst(width - 52, Math.min(150, height - 12), 14, 36),
  ];
}

function playFireworks(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
): () => void {
  const sparks = createSparks(width, height);
  let frame = 0;
  let raf = 0;

  const draw = () => {
    frame += 1;
    context.clearRect(0, 0, width, height);
    let alive = false;
    for (const spark of sparks) {
      if (frame < spark.delay) {
        alive = true;
        continue;
      }
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.vy += 0.028;
      spark.life -= 0.014;
      if (spark.life <= 0) {
        continue;
      }
      alive = true;
      context.globalAlpha = spark.life;
      context.fillStyle = spark.color;
      context.beginPath();
      context.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    if (alive && frame < 180) {
      raf = requestAnimationFrame(draw);
    }
  };

  draw();
  return () => {
    cancelAnimationFrame(raf);
  };
}

export function PartyFireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = prefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      return undefined;
    }
    const canvas = canvasRef.current;
    if (canvas === null) {
      return undefined;
    }
    const context = canvas.getContext("2d");
    if (context === null) {
      return undefined;
    }
    return playFireworks(context, canvas.width, canvas.height);
  }, [reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="party-fireworks"
      data-testid="party-fireworks"
      width={280}
      height={220}
      aria-hidden="true"
    />
  );
}
