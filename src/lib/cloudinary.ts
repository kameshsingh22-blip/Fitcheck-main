import { v2 as cloudinary } from 'cloudinary'

// Configure Cloudinary server-side SDK using environment variables
const cloudName = process.env.CLOUDINARY_CLOUD_NAME
const apiKey = process.env.CLOUDINARY_API_KEY
const apiSecret = process.env.CLOUDINARY_API_SECRET

if (!cloudName || !apiKey || !apiSecret) {
  console.warn('WARNING: Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are missing. Image uploads will fail.')
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
})

export interface CloudinaryUploadResult {
  url: string
  public_id: string
  width: number
  height: number
}

/**
 * Uploads a Web File or Node Buffer to Cloudinary under a specific folder.
 * Uses a signed upload stream server-side.
 */
export async function uploadImage(
  file: File | Buffer,
  folder: string
): Promise<CloudinaryUploadResult> {
  let buffer: Buffer

  if (file instanceof File) {
    const arrayBuffer = await file.arrayBuffer()
    buffer = Buffer.from(arrayBuffer)
  } else if (Buffer.isBuffer(file)) {
    buffer = file
  } else {
    throw new Error('Unsupported file type: must be standard File or Buffer')
  }

  const b64 = buffer.toString('base64');
  let mimeType = 'image/jpeg';
  if (file instanceof File && file.type) {
    mimeType = file.type;
  }
  const dataUri = `data:${mimeType};base64,${b64}`;

  try {
    const result = await cloudinary.uploader.upload(dataUri, {
      folder,
      resource_type: 'auto',
      timeout: 120000 // 2 minutes
    });
    
    return {
      url: result.secure_url,
      public_id: result.public_id,
      width: result.width,
      height: result.height,
    };
  } catch (error: any) {
    console.error('Cloudinary upload error:', error);
    throw new Error(`Cloudinary upload failed: ${error.message || 'Unknown error'}`);
  }
}

export { cloudinary }
