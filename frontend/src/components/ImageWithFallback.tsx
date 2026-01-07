import { useState, useEffect } from "react";

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallback?: string;
}

export default function ImageWithFallback({
  src,
  alt,
  className = "",
  fallback = "/images/ImagePlaceholder.jpg",
}: ImageWithFallbackProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImgSrc(src);
    setHasError(false);

    // 🔥 FIX QUAN TRỌNG
    if (src) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallback);
    }
  };

  const handleLoad = () => {
    setIsLoaded(true);
  };

  return (
    <div className="relative overflow-hidden">
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 loading-skeleton animate-shimmer" />
      )}
      <img
        src={imgSrc}
        alt={alt}
        className={`${className} ${
          isLoaded ? "image-fade-in loaded" : "image-fade-in"
        } transition-all duration-500`}
        onError={handleError}
        onLoad={handleLoad}
        loading="lazy"
      />
      {hasError && imgSrc === fallback && (
        <div className="absolute inset-0 flex items-center justify-center bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">
          <div className="text-center">
            <div className="text-4xl mb-2">🌱</div>
            <p className="text-sm">Đang tải ảnh...</p>
          </div>
        </div>
      )}
    </div>
  );
}
