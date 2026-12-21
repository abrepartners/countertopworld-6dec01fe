import { getHeroPhotos, HERO_PHOTO_CAPTION } from '../data/cityPhotos';
import { cityStyles } from './cityPageStyles';

// The stack of big photos beside the city headline. Its static twin is
// cityHeroPhotosHtml() in scripts/prerender.mjs.
export default function CityHeroPhotos({ slug }: { slug: string }) {
  const photos = getHeroPhotos(slug);
  if (!photos.length) return null;

  return (
    <div className={cityStyles.heroStack}>
      {photos.map((photo, i) => (
        <img
          key={photo.id}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes={cityStyles.heroPhotoSizes}
          width={photo.width}
          height={photo.height}
          loading={i === 0 ? 'eager' : 'lazy'}
          fetchPriority={i === 0 ? 'high' : 'auto'}
          decoding="async"
          alt={photo.alt}
          className={cityStyles.heroPhoto}
        />
      ))}
      <p className={cityStyles.heroCaption}>{HERO_PHOTO_CAPTION}</p>
    </div>
  );
}
