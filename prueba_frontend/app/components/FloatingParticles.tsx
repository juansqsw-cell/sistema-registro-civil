'use client';

import { useState, useEffect } from 'react';

interface Particle {
  id: number;
  left: number;
  top: number;
  delay: number;
  duration: number;
}

export default function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Generar partículas solo en el cliente
    const generatedParticles = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 6,
      duration: 6 + Math.random() * 4,
    }));
    
    setParticles(generatedParticles);
  }, []);

  if (!mounted) {
    // Renderizar placeholder para evitar hidratación
    return <>{[...Array(15)].map((_, i) => (
      <div
        key={i}
        className="absolute w-2 h-2 bg-emerald-300/40 rounded-full animate-float"
        style={{ left: '0%', top: '0%', animationDelay: '0s', animationDuration: '0s' }}
      />
    ))}</>;
  }

  return (
    <>
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 bg-emerald-300/40 rounded-full animate-float"
          style={{
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`
          }}
        />
      ))}
    </>
  );
}