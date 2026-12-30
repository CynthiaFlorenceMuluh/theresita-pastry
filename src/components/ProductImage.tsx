import { useState } from "react";
import { creationSrcSet, webpSrc } from "../config/bakery";

type Props = {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  eager?: boolean;
  sizes?: string;
};

export function ProductImage({
  src,
  alt,
  className,
  width,
  height,
  eager,
  sizes = "(max-width: 767px) 46vw, 280px",
}: Props) {
  const [failed, setFailed] = useState(false);
  const avif = creationSrcSet(src, "avif");
  const webp = creationSrcSet(src, "webp") ?? webpSrc(src);

  if (failed) {
    return <div className={`photo-fallback ${className ?? ""}`} role="img" aria-label={alt} />;
  }

  return (
    <picture>
      {avif && <source srcSet={avif} sizes={sizes} type="image/avif" />}
      <source srcSet={webp} sizes={creationSrcSet(src, "webp") ? sizes : undefined} type="image/webp" />
      <img
        className={className}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(true)}
      />
    </picture>
  );
}
