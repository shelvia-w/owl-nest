"use client";

import Image from "next/image";

interface LoadingOwlProps {
  message?: string;
}

export default function LoadingOwl({ message = "The owl is thinking…" }: LoadingOwlProps) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6">
      <Image
        src="/assets/loading-owl.png"
        alt="Owl thinking"
        width={96}
        height={96}
        className="object-contain animate-gentle-pulse mb-3"
        priority
      />
      <p className="text-[#9b7560] text-sm">{message}</p>
    </div>
  );
}
