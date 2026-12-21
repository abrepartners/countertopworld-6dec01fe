import { CITY_PHOTOS, CITY_PHOTO_KICKERS, CITY_PHOTO_TITLES } from '../data/cityPhotos';
import { cityStyles } from './cityPageStyles';

export default function CityPhotoGallery({ slug, cityName }: { slug: string; cityName: string }) {
  const photos = CITY_PHOTOS[slug];
  if (!photos?.length) return null;

  return (
    <section aria-labelledby="city-photos-heading" className={`${cityStyles.gallerySection} px-6 lg:px-10`}>
      <div className={cityStyles.inner}>
        <p className={cityStyles.kicker}>{CITY_PHOTO_KICKERS[slug] ?? 'REAL PROJECTS'}</p>
        <h2 id="city-photos-heading" className={cityStyles.sectionHeading}>
          {CITY_PHOTO_TITLES[slug] ?? `Recent work near ${cityName}`}
        </h2>
        <div className={cityStyles.galleryGrid}>
          {photos.map((photo) => (
            <div key={photo.src800} className={cityStyles.galleryCell}>
              <img
                src={photo.src800}
                srcSet={`${photo.src800} 800w, ${photo.src1600} 1600w`}
                sizes={cityStyles.gallerySizes}
                width={photo.w}
                height={photo.h}
                loading="lazy"
                decoding="async"
                alt={photo.alt}
                className={cityStyles.galleryImage}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
