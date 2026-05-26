"use client";

import Image from "next/image";
import OwlLogo from "./OwlLogo";

interface EmptyStateProps {
  message: string;
  submessage?: string;
  imageSrc?: string;
  imageAlt?: string;
  imageSize?: number;
  imageLoading?: "eager" | "lazy";
  messageOffsetClassName?: string;
}

export default function EmptyState({
  message,
  submessage,
  imageSrc,
  imageAlt,
  imageSize = 140,
  imageLoading = "lazy",
  messageOffsetClassName = "-mt-3",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <div>
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={imageAlt ?? ""}
            width={imageSize}
            height={imageSize}
            loading={imageLoading}
            className="object-contain"
          />
        ) : (
          <div className="opacity-35">
            <OwlLogo size={64} />
          </div>
        )}
      </div>
      <p className={`text-[#9b7560] text-base font-medium leading-relaxed max-w-xs ${messageOffsetClassName}`}>{message}</p>
      {submessage && (
        <p className="text-[#c4b5a0] text-sm mt-2 leading-relaxed max-w-xs">{submessage}</p>
      )}
    </div>
  );
}
