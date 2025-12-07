import React from 'react';
import { Category } from 'types/adTypes';
import vehiclesImg from 'assets/vehicles.png';
import propertyImg from 'assets/property.png';
import mobilesImg from 'assets/mobile-phones-accessories.png';
import electronicsImg from 'assets/electronics-home-appliances.png';
import furnitureImg from 'assets/home-furniture-decor.png';
import businessImg from 'assets/business-industrial.png';
import petsImg from 'assets/pets.png';
import kidsImg from 'assets/kids-babies.png';
import sportsImg from 'assets/sports-equipment.png';
import hobbiesImg from 'assets/hobbies-music-art-books.png';
import jobsImg from 'assets/jobs.png';
import fashionImg from 'assets/fashion-beauty.png';
import servicesImg from 'assets/services.png';

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  vehicles: vehiclesImg,
  vehicle: vehiclesImg,
  property: propertyImg,
  properties: propertyImg,
  'mobile phones accessories': mobilesImg,
  'mobiles accessories': mobilesImg,
  'mobiles tablets accessories': mobilesImg,
  'electronics appliances': electronicsImg,
  electronics: electronicsImg,
  'home furniture decor': furnitureImg,
  'furniture decor': furnitureImg,
  'businesses industrial': businessImg,
  'business industrial': businessImg,
  pets: petsImg,
  pet: petsImg,
  'kids babies': kidsImg,
  'kids baby': kidsImg,
  'sports equipment': sportsImg,
  hobbies: hobbiesImg,
  'hobbies music art books': hobbiesImg,
  jobs: jobsImg,
  job: jobsImg,
  'fashion beauty': fashionImg,
  services: servicesImg,
};

const normalizeCategoryKey = (value?: string) =>
  value?.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim() || '';

const normalizedEntries: [string, string][] = Object.entries(CATEGORY_IMAGE_MAP).map(
  ([key, src]) => [normalizeCategoryKey(key), src],
);

const CATEGORY_IMAGE_NORMALIZED_MAP = new Map<string, string>(normalizedEntries);
const CATEGORY_IMAGE_KEYS = Array.from(CATEGORY_IMAGE_NORMALIZED_MAP.keys());

const getCategoryImage = (category: Category) => {
  const normalizedSlug = normalizeCategoryKey(category.slug);
  const normalizedName = normalizeCategoryKey(category.name);

  const directMatch =
    CATEGORY_IMAGE_NORMALIZED_MAP.get(normalizedSlug) ??
    CATEGORY_IMAGE_NORMALIZED_MAP.get(normalizedName);
  if (directMatch) {
    return directMatch;
  }

  const matchKey = CATEGORY_IMAGE_KEYS.find(
    (key) => normalizedSlug.includes(key) || normalizedName.includes(key),
  );

  return matchKey ? CATEGORY_IMAGE_NORMALIZED_MAP.get(matchKey) ?? null : null;
};

type CategoryIconProps = {
  category: Category;
  size?: number;
  className?: string;
  fallbackClassName?: string;
};

const CategoryIcon: React.FC<CategoryIconProps> = React.memo(
  ({ category, size = 48, className, fallbackClassName }) => {
    const imageSrc = getCategoryImage(category);
    const dimensionStyle = { width: size, height: size };

    if (imageSrc) {
      return (
        <img
          src={imageSrc}
          alt={category.name}
          loading="lazy"
          decoding="async"
          className={className}
          draggable={false}
          width={size}
          height={size}
        />
      );
    }

    return (
      <span
        className={fallbackClassName ?? 'category-icon-fallback'}
        aria-label={category.name}
        style={dimensionStyle}
      >
        {category.name.charAt(0).toUpperCase()}
      </span>
    );
  },
);

CategoryIcon.displayName = 'CategoryIcon';

export default CategoryIcon;

