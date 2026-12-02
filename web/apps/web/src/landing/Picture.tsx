import { landingAsset, type LandingImage } from './data';

type Props = {
  image: LandingImage;
  alt: string;
  sizes: string;
  className?: string;
  /** Ảnh ở màn hình đầu: tải ngay, ưu tiên cao. Các ảnh khác tải lười. */
  priority?: boolean;
};

export function Picture({ image, alt, sizes, className, priority = false }: Props) {
  const { name, fallback, width, height, small } = image;
  return (
    <picture className={className}>
      <source
        type="image/webp"
        srcSet={`${landingAsset(`${name}-${small}.webp`)} ${small}w, ${landingAsset(`${name}.webp`)} ${width}w`}
        sizes={sizes}
      />
      <img
        src={landingAsset(`${name}.${fallback}`)}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
      />
    </picture>
  );
}
