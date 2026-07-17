"use client";

import { useEffect, useRef } from "react";

export default function Background3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    const particles: {
      x: number; y: number; z: number;
      vx: number; vy: number; vz: number;
      size: number; color: string; alpha: number;
    }[] = [];

    const colors = [
      "6, 182, 212",   // cyan
      "217, 70, 239",  // magenta
      "16, 185, 129",  // emerald
      "201, 168, 76",  // gold
      "245, 158, 11",  // amber
    ];

    const count = Math.min(80, Math.floor((w * h) / 12000));

    for (let i = 0; i < count; i++) {
      particles.push({
        x: (Math.random() - 0.5) * w * 2,
        y: (Math.random() - 0.5) * h * 2,
        z: Math.random() * 1000,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        vz: (Math.random() - 0.5) * 0.2,
        size: Math.random() * 2 + 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.5 + 0.1,
      });
    }

    let mouseX = w / 2;
    let mouseY = h / 2;
    const handleMouse = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("mousemove", handleMouse);

    const animate = () => {
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        if (p.z < 0) p.z = 1000;
        if (p.z > 1000) p.z = 0;

        const scale = 300 / (p.z + 300);
        const sx = cx + (p.x - cx + (mouseX - cx) * 0.02) * scale;
        const sy = cy + (p.y - cy + (mouseY - cy) * 0.02) * scale;
        const size = p.size * scale;

        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha * scale})`;
        ctx.fill();
      });

      // Draw connection lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dz = particles[i].z - particles[j].z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < 200) {
            const alpha = (1 - dist / 200) * 0.06;
            ctx.beginPath();
            const s1 = 300 / (particles[i].z + 300);
            const s2 = 300 / (particles[j].z + 300);
            const x1 = cx + (particles[i].x - cx + (mouseX - cx) * 0.02) * s1;
            const y1 = cy + (particles[i].y - cy + (mouseY - cy) * 0.02) * s1;
            const x2 = cx + (particles[j].x - cx + (mouseX - cx) * 0.02) * s2;
            const y2 = cy + (particles[j].y - cy + (mouseY - cy) * 0.02) * s2;
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animate);
    };

    const onResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    window.addEventListener("resize", onResize);

    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  );
}
