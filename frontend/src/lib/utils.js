import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function getPackageFallbackImage(pkg) {
  if (!pkg) return '/images/hero-1.png';
  if (pkg.coverImage && pkg.coverImage.trim() !== "") {
    return pkg.coverImage;
  }
  
  const name = (pkg.name || '').toLowerCase();
  const category = (pkg.category || '').toLowerCase();

  if (name.includes('kashi') || name.includes('varanasi') || category.includes('kashi')) {
    return '/images/kashi_ghats.png';
  }
  if (name.includes('ayodhya') || category.includes('ayodhya')) {
    return '/images/ayodhya.png';
  }
  if (name.includes('kashmir') || category.includes('kashmir')) {
    return '/images/kashmir_dal_lake.png';
  }
  if (name.includes('kerala') || category.includes('kerala')) {
    return '/images/tropical_beach.png';
  }
  if (name.includes('goa') || category.includes('goa')) {
    return '/images/goa_beach_sunset.png';
  }
  if (name.includes('himachal') || name.includes('manali') || category.includes('himachal')) {
    return '/images/north_india_nature.png';
  }
  if (name.includes('meghalaya') || name.includes('shillong') || category.includes('meghalaya') || name.includes('root bridge')) {
    return '/images/east_india_nature.png';
  }
  if (name.includes('tirupati') || category.includes('tirupati')) {
    return '/images/ooty_tea.png';
  }
  if (name.includes('tea') || name.includes('bungalow')) {
    return '/images/green_bungalow.png';
  }
  if (name.includes('west') || name.includes('desert') || name.includes('rajasthan') || name.includes('jaipur') || name.includes('udaipur')) {
    return '/images/rajasthan_fort.png';
  }

  // General category fallbacks
  if (category.includes('religious') || category.includes('spiritual')) {
    return '/images/kashi_ghats.png';
  }
  
  return '/images/hero-1.png';
}
