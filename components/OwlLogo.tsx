"use client";

interface OwlLogoProps {
  size?: number;
  className?: string;
}

export default function OwlLogo({ size = 32, className = "" }: OwlLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Owl Nest logo"
    >
      {/* Body */}
      <ellipse cx="32" cy="40" rx="16" ry="18" fill="#c4b5a0" />
      {/* Head */}
      <ellipse cx="32" cy="22" rx="13" ry="12" fill="#c4b5a0" />
      {/* Ear tufts */}
      <path d="M22 13 L19 7 L25 12Z" fill="#9b7560" />
      <path d="M42 13 L45 7 L39 12Z" fill="#9b7560" />
      {/* Left eye ring */}
      <circle cx="26" cy="22" r="5.5" fill="#faf7f2" />
      {/* Right eye ring */}
      <circle cx="38" cy="22" r="5.5" fill="#faf7f2" />
      {/* Left eye */}
      <circle cx="26" cy="22" r="3.5" fill="#6b4f3a" />
      {/* Right eye */}
      <circle cx="38" cy="22" r="3.5" fill="#6b4f3a" />
      {/* Eye shine left */}
      <circle cx="27.2" cy="20.8" r="1.2" fill="#faf7f2" />
      {/* Eye shine right */}
      <circle cx="39.2" cy="20.8" r="1.2" fill="#faf7f2" />
      {/* Beak */}
      <path d="M29 27 L32 31 L35 27 Q32 25 29 27Z" fill="#9b7560" />
      {/* Wing left */}
      <path d="M16 36 Q10 40 13 50 Q18 44 24 42Z" fill="#b0a090" />
      {/* Wing right */}
      <path d="M48 36 Q54 40 51 50 Q46 44 40 42Z" fill="#b0a090" />
      {/* Belly pattern */}
      <ellipse cx="32" cy="44" rx="8" ry="10" fill="#e8dfd0" />
      {/* Feet / branch */}
      <rect x="14" y="56" width="36" height="4" rx="2" fill="#9b7560" />
      <line x1="26" y1="56" x2="24" y2="62" stroke="#9b7560" strokeWidth="2" strokeLinecap="round" />
      <line x1="32" y1="56" x2="32" y2="62" stroke="#9b7560" strokeWidth="2" strokeLinecap="round" />
      <line x1="38" y1="56" x2="40" y2="62" stroke="#9b7560" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
