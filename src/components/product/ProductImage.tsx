import { useState, useEffect, type ImgHTMLAttributes } from "react";

interface ProductImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "onError"> {
  src?: string | null;
  alt: string;
  className?: string;
  /** Tailwind classes applied to the outer fallback container (when no src or load fails). */
  wrapperClassName?: string;
}

/**
 * Branded product image with built-in error handling.
 * - Renders a branded placeholder (logo on muted background) when src is missing or fails to load.
 * - Prevents infinite onError loops.
 */
const ProductImage = ({ src, alt, className, wrapperClassName, ...rest }: ProductImageProps) => {
  const [errored, setErrored] = useState(false);

  // Reset error state when src changes (e.g. when a product card is reused).
  useEffect(() => {
    setErrored(false);
  }, [src]);

  if (!src || errored) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-muted ${wrapperClassName ?? ""}`}
        aria-label={alt}
        role="img"
      >
        <img
          src="/logo.png"
          alt=""
          aria-hidden="true"
          className="w-1/2 max-w-[120px] h-auto object-contain opacity-40 mix-blend-screen"
          loading="lazy"
        />
      </div>
    );
  }

  // Hotlinked product photos (Markaz CDN) must not send our Referer:
  // Markaz returns 403 for the original .jpeg/.jpg photos when the
  // request carries Referer: genzstoree.site. no-referrer fixes that.
  return (
    <img
      {...rest}
      referrerPolicy="no-referrer"
      src={src}
      alt={alt}
      className={className}
      onError={() => setErrored(true)}
    />
  );
};

export default ProductImage;
