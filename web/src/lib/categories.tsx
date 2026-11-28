import type { ReactNode } from 'react';

// Ícones botânicos/cozinha delicados por categoria (SVG line-art).
function Pan() {
  return (
    <>
      <path d="M8 13h8a3 3 0 0 1 0 6H9a3 3 0 0 1-3-3v-3z" />
      <path d="M16 15h4" />
    </>
  );
}
function Fridge() {
  return (
    <>
      <rect x="7" y="4" width="10" height="16" rx="2" />
      <path d="M7 10h10M11 7v1M11 12v3" />
    </>
  );
}
function Bed() {
  return (
    <>
      <path d="M4 17v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5" />
      <path d="M4 17h16M4 13h16M8 10V9a1 1 0 0 1 1-1h2" />
    </>
  );
}
function Sofa() {
  return (
    <>
      <path d="M5 11V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2" />
      <path d="M4 12a1.5 1.5 0 0 1 1.5 1.5V16h13v-2.5A1.5 1.5 0 0 1 20 12M6 16v2M18 16v2" />
    </>
  );
}
function Drop() {
  return <path d="M12 4s5 5.5 5 9a5 5 0 0 1-10 0c0-3.5 5-9 5-9z" />;
}
function Shirt() {
  return (
    <path d="M9 5l3 2 3-2 3 2-2 2v8H8v-8L6 7l3-2z" />
  );
}
function Leaf() {
  return (
    <>
      <path d="M6 18C6 10 12 6 18 6c0 8-6 12-12 12z" />
      <path d="M6 18c3-4 6-6 9-7" />
    </>
  );
}
function Gift() {
  return (
    <>
      <rect x="5" y="10" width="14" height="9" rx="1" />
      <path d="M5 13h14M12 10v9M9 10c-2 0-3-3 0-3 1.5 0 3 3 3 3s1.5-3 3-3c3 0 2 3 0 3" />
    </>
  );
}

const MAP: Record<string, { color: string; tint: string; icon: () => ReactNode }> = {
  Cozinha: { color: '#6D3914', tint: '#EFE4D3', icon: Pan },
  Eletrodomésticos: { color: '#846F4F', tint: '#EFE4D3', icon: Fridge },
  Quarto: { color: '#C0825A', tint: '#F2E4D4', icon: Bed },
  Sala: { color: '#A08A6A', tint: '#EEE3D1', icon: Sofa },
  Banheiro: { color: '#846F4F', tint: '#ECE3D2', icon: Drop },
  Lavanderia: { color: '#A08A6A', tint: '#F0E6D5', icon: Shirt },
  Limpeza: { color: '#A08A6A', tint: '#EEE3D1', icon: Drop },
  Sacada: { color: '#6D3914', tint: '#EFE4D3', icon: Leaf },
};

const FALLBACK = { color: '#A08A6A', tint: '#F0E6D5', icon: Gift };

export function categoryVisual(category: string) {
  return MAP[category] ?? FALLBACK;
}
