// Illustrative project preview (not a screenshot). Replace with real, compressed screenshots
// by adding /public/work/<slug>.webp — the component uses it automatically when `image` is passed.
import Image from 'next/image';

const palettes = [
  ['#111824', '#c8f04a', '#f6f3ee'],
  ['#0b3b2e', '#8ee6bf', '#f3efe7'],
  ['#2b2140', '#f0b86e', '#f7f2ea'],
  ['#14324d', '#7cc4ff', '#f4f1ec'],
];

export function CaseThumb({ title, seed = 0, image }: { title: string; seed?: number; image?: string }) {
  if (image) return <Image src={image} alt={`${title} screenshot`} width={800} height={500} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
  const [bg, accent, paper] = palettes[seed % palettes.length];
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label={`Illustrative preview for ${title}`} style={{ width: '100%', height: '100%' }}>
      <rect width="320" height="200" fill={bg} />
      <rect x="28" y="26" width="264" height="174" rx="10" fill={paper} />
      <rect x="28" y="26" width="264" height="18" rx="9" fill="#e4ddd2" />
      <circle cx="40" cy="35" r="3" fill="#c9bfb0" /><circle cx="50" cy="35" r="3" fill="#c9bfb0" /><circle cx="60" cy="35" r="3" fill="#c9bfb0" />
      <rect x="44" y="60" width="120" height="12" rx="3" fill={bg} />
      <rect x="44" y="80" width="150" height="6" rx="3" fill="#b9b1a4" />
      <rect x="44" y="92" width="130" height="6" rx="3" fill="#b9b1a4" />
      <rect x="44" y="110" width="58" height="18" rx="9" fill={accent} />
      <rect x="196" y="58" width="80" height="80" rx="8" fill={bg} opacity="0.92" />
      <path d={`M206 ${120 - seed * 3} l14 -12 l14 6 l14 -18 l18 -8`} stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="44" y="148" width="70" height="40" rx="6" fill="#ece6dc" />
      <rect x="122" y="148" width="70" height="40" rx="6" fill="#ece6dc" />
      <rect x="200" y="148" width="76" height="40" rx="6" fill="#ece6dc" />
    </svg>
  );
}
