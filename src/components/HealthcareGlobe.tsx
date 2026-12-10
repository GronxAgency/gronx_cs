"use client";

import { useEffect, useRef } from "react";

interface GlobePoint {
  lat: number;
  lon: number;
  isLand: boolean;
}

interface ConnectionArc {
  fromLat: number;
  fromLon: number;
  toLat: number;
  toLon: number;
  color: "white" | "amber";
  nodeSize: number;
}

const CONNECTION_ARCS: ConnectionArc[] = [
  { fromLat: 48, fromLon: 12, toLat: -15, toLon: 28, color: "white", nodeSize: 4.5 },
  { fromLat: 35, fromLon: 105, toLat: 18, toLon: -18, color: "white", nodeSize: 4 },
  { fromLat: 26, fromLon: 78, toLat: -26, toLon: 24, color: "amber", nodeSize: 5 },
  { fromLat: 52, fromLon: -2, toLat: 30, toLon: 48, color: "amber", nodeSize: 4.5 },
  { fromLat: 12, fromLon: 45, toLat: -32, toLon: 115, color: "white", nodeSize: 4 },
  { fromLat: 40, fromLon: -74, toLat: 22, toLon: 55, color: "amber", nodeSize: 4 },
];

/**
 * Approximates major landmass regions so the dotted sphere resembles
 * a global healthcare connectivity map without external geojson assets.
 */
function isApproxLand(lat: number, lon: number): boolean {
  // Africa
  if (lat >= -34 && lat <= 36 && lon >= -16 && lon <= 50) {
    if (lat > 5 && lon > -16 && lon < 48) return true;
    if (lat <= 5 && lon >= 10 && lon <= 40) return true;
  }
  // Europe
  if (lat >= 36 && lat <= 70 && lon >= -10 && lon <= 42) return true;
  // Asia
  if (lat >= 8 && lat <= 72 && lon >= 42 && lon <= 142) {
    if (lat < 25 && lon > 92 && lon < 108) return true;
    if (lat >= 20) return true;
  }
  // North America
  if (lat >= 15 && lat <= 70 && lon >= -140 && lon <= -55) {
    if (lat < 30 && lon > -108 && lon < -80) return true;
    if (lat >= 30) return true;
  }
  // South America
  if (lat >= -52 && lat <= 12 && lon >= -80 && lon <= -35) {
    if (lat > -20 || lon > -72) return true;
  }
  // Australia
  if (lat >= -38 && lat <= -12 && lon >= 114 && lon <= 152) return true;
  return false;
}

function buildGlobePoints(): GlobePoint[] {
  const points: GlobePoint[] = [];
  const latSteps = 34;

  for (let i = 1; i < latSteps; i++) {
    const lat = -90 + (180 * i) / latSteps;
    const radLat = (lat * Math.PI) / 180;
    const circumferenceScale = Math.cos(radLat);
    const lonSteps = Math.max(8, Math.round(64 * circumferenceScale));

    for (let j = 0; j < lonSteps; j++) {
      const lon = -180 + (360 * j) / lonSteps;
      points.push({
        lat,
        lon,
        isLand: isApproxLand(lat, lon),
      });
    }
  }
  return points;
}

function latLonTo3D(
  lat: number,
  lon: number,
  rotationY: number,
  tiltX: number
): { x: number; y: number; z: number } {
  const phi = (lat * Math.PI) / 180;
  const theta = (lon * Math.PI) / 180 + rotationY;

  const x0 = Math.cos(phi) * Math.sin(theta);
  const y0 = Math.sin(phi);
  const z0 = Math.cos(phi) * Math.cos(theta);

  // Tilt slightly forward/upward for 3D perspective
  const y1 = y0 * Math.cos(tiltX) - z0 * Math.sin(tiltX);
  const z1 = y0 * Math.sin(tiltX) + z0 * Math.cos(tiltX);

  return { x: x0, y: -y1, z: z1 };
}

export function HealthcareGlobe() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const points = buildGlobePoints();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId = 0;
    let rotationY = -0.35;
    const tiltX = 0.22;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const width = canvas.getBoundingClientRect().width;
      const height = canvas.getBoundingClientRect().height;
      if (width === 0 || height === 0) return;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.44;

      // Subtle inner sphere glow
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.25,
        cy - radius * 0.25,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, "rgba(0, 180, 156, 0.24)");
      sphereGrad.addColorStop(0.65, "rgba(2, 62, 58, 0.45)");
      sphereGrad.addColorStop(1, "rgba(1, 32, 30, 0.72)");

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Draw latitude/longitude dots
      for (const pt of points) {
        const p = latLonTo3D(pt.lat, pt.lon, rotationY, tiltX);
        if (p.z < -0.12) continue;

        const depth = (p.z + 1) / 2; // 0..1
        const sx = cx + p.x * radius;
        const sy = cy + p.y * radius;

        if (pt.isLand) {
          const dotRadius = 1.25 + depth * 1.45;
          const alpha = 0.22 + depth * 0.78;
          ctx.beginPath();
          ctx.arc(sx, sy, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(20, 240, 212, ${alpha.toFixed(3)})`;
          ctx.fill();
        } else {
          const dotRadius = 0.8 + depth * 0.65;
          const alpha = 0.06 + depth * 0.22;
          ctx.beginPath();
          ctx.arc(sx, sy, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 195, 170, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      // Draw connection arcs and glowing nodes
      for (const arc of CONNECTION_ARCS) {
        const p1 = latLonTo3D(arc.fromLat, arc.fromLon, rotationY, tiltX);
        const p2 = latLonTo3D(arc.toLat, arc.toLon, rotationY, tiltX);

        if (p1.z < -0.25 && p2.z < -0.25) continue;

        const x1 = cx + p1.x * radius;
        const y1 = cy + p1.y * radius;
        const x2 = cx + p2.x * radius;
        const y2 = cy + p2.y * radius;

        // Arc control point elevated outward from sphere center
        const midX = (p1.x + p2.x) * 0.5;
        const midY = (p1.y + p2.y) * 0.5;
        const midLen = Math.hypot(midX, midY) || 1;
        const arcLift = 1.28;
        const ctrlX = cx + (midX / midLen) * radius * arcLift;
        const ctrlY = cy + (midY / midLen) * radius * arcLift;

        const isAmber = arc.color === "amber";
        const strokeColor = isAmber
          ? "rgba(235, 148, 36, 0.85)"
          : "rgba(255, 255, 255, 0.82)";

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(ctrlX, ctrlY, x2, y2);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = isAmber ? 1.8 : 1.5;
        ctx.stroke();

        // Draw visible endpoint nodes
        const drawNode = (px: number, py: number, pz: number) => {
          if (pz < -0.05) return;
          ctx.save();
          ctx.beginPath();
          ctx.arc(px, py, arc.nodeSize, 0, Math.PI * 2);
          ctx.fillStyle = isAmber ? "#f59e0b" : "#ffffff";
          ctx.shadowColor = isAmber
            ? "rgba(245, 158, 11, 0.9)"
            : "rgba(255, 255, 255, 0.95)";
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.restore();
        };

        drawNode(x1, y1, p1.z);
        drawNode(x2, y2, p2.z);
      }

      if (!prefersReducedMotion) {
        rotationY += 0.0022;
        animationFrameId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center w-75 h-75 sm:w-100 sm:h-100 lg:w-120 lg:h-120 select-none pointer-events-none">
      {/* Concentric outer radar rings */}
      <div
        aria-hidden="true"
        className="absolute -inset-24 rounded-full border border-[#00c8ad]/10 bg-[#00b398]/3"
      />
      <div
        aria-hidden="true"
        className="absolute -inset-12 rounded-full border border-[#00c8ad]/15 bg-[#00b398]/4"
      />
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-full border border-[#00e5c3]/20"
      />

      {/* Glowing white/emerald halo ring matching reference */}
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full border-4 border-white/95 shadow-[0_0_28px_rgba(0,245,212,0.85),0_0_70px_rgba(0,180,156,0.55),inset_0_0_28px_rgba(0,245,212,0.45)] animate-pulse-slow"
      />

      {/* 3D Dotted Globe Canvas */}
      <canvas
        ref={canvasRef}
        aria-label="Global healthcare network globe"
        className="relative z-10 w-full h-full rounded-full"
      />
    </div>
  );
}
