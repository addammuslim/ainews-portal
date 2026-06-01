import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
})

const DEFAULT_IMAGE = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/v1/ainews/default-news.jpg`

export async function uploadImageFromUrl(
  imageUrl: string,
  folder = 'ainews'
): Promise<string> {
  try {
    const result = await cloudinary.uploader.upload(imageUrl, {
      folder,
      resource_type: 'image',
      format: 'webp',
      quality: 'auto:good',
      fetch_format: 'auto',
      transformation: [
        { width: 1200, height: 630, crop: 'fill', gravity: 'auto' },
        { quality: 'auto:good' },
        { format: 'webp' },
      ],
      overwrite: false,
      unique_filename: true,
    })

    return result.secure_url
  } catch (error) {
    console.error('Cloudinary upload error:', error)
    return DEFAULT_IMAGE
  }
}

export async function uploadImageFromBuffer(
  buffer: Buffer,
  filename: string,
  folder = 'ainews'
): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: filename,
        format: 'webp',
        quality: 'auto:good',
        transformation: [
          { width: 1200, height: 630, crop: 'fill', gravity: 'auto' },
        ],
      },
      (error, result) => {
        if (error) reject(error)
        else resolve(result?.secure_url || DEFAULT_IMAGE)
      }
    )
    uploadStream.end(buffer)
  })
}

export function getOptimizedImageUrl(
  url: string,
  options: { width?: number; height?: number; quality?: string } = {}
): string {
  const { width = 800, height = 450, quality = 'auto:good' } = options

  if (!url.includes('cloudinary.com')) return url

  // Insert transformation params into Cloudinary URL
  return url.replace(
    '/upload/',
    `/upload/w_${width},h_${height},c_fill,q_${quality},f_webp/`
  )
}

export { DEFAULT_IMAGE }
