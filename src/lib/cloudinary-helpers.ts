import { cloudinary } from './cloudinary'

/**
 * Generates an optimized Cloudinary transformation URL with optional dimensions.
 */
export function getOptimizedUrl(
  public_id: string,
  options?: { width?: number; height?: number }
): string {
  if (!public_id) return ''

  const transformation: any = {
    fetch_format: 'auto',
    quality: 'auto',
  }

  if (options?.width) transformation.width = options.width
  if (options?.height) transformation.height = options.height
  
  if (options?.width || options?.height) {
    transformation.crop = 'limit' // limit prevents upscaling small images
  }

  return cloudinary.url(public_id, transformation)
}

/**
 * Generates a standard 300x300 square thumbnail URL with auto-format and auto-quality.
 * Ideal for avatar and small preview cards.
 */
export function getThumbnailUrl(public_id: string): string {
  if (!public_id) return ''

  return cloudinary.url(public_id, {
    width: 300,
    height: 300,
    crop: 'fill',
    gravity: 'auto',
    fetch_format: 'auto',
    quality: 'auto',
  })
}

/**
 * Deletes an image from Cloudinary using the server-side Admin SDK API.
 * Returns true if successful, false otherwise.
 */
export async function deleteImage(public_id: string): Promise<boolean> {
  if (!public_id) return false

  try {
    const result = await cloudinary.uploader.destroy(public_id)
    return result.result === 'ok'
  } catch (error) {
    console.error(`Failed to delete Cloudinary image (${public_id}):`, error)
    return false
  }
}
