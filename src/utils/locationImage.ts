/**
 * Fetches a scenic banner image and converts to data URL.
 * Uses Lorem Picsum for reliable, CORS-friendly images.
 */

// Cache to avoid re-fetching the same location
const imageCache = new Map<string, string>();

export async function getLocationImageUrl(locationName: string): Promise<string | null> {
  // Check cache first
  const cacheKey = locationName.toLowerCase();
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey)!;
  }

  try {
    // Use Lorem Picsum with a seed based on location name
    // This gives consistent images for the same location
    // We use nature/landscape category IDs that look good as banners
    const seed = hashString(locationName);
    const url = `https://picsum.photos/seed/${seed}/1600/400`;

    // Fetch the image as a blob and convert to data URL
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const blob = await response.blob();
    const dataUrl = await blobToDataUrl(blob);

    // Cache the result
    imageCache.set(cacheKey, dataUrl);

    return dataUrl;
  } catch (error) {
    console.error('Failed to fetch banner image:', error);
    return null;
  }
}

/**
 * Simple string hash for consistent seeding
 */
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString();
}

/**
 * Convert a blob to a data URL
 */
function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Preload an image and return a promise that resolves when loaded
 */
export function preloadImage(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = url;
  });
}
