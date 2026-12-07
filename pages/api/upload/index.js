import { v2 as cloudinary } from 'cloudinary'
import { requireAuth } from '../../../lib/auth'

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
}

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  try {
    const { image, folder = 'techblog' } = req.body

    if (!image) {
      return res.status(400).json({ success: false, message: 'Image data is required' })
    }

    const result = await cloudinary.uploader.upload(image, {
      folder,
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' },
      ],
    })

    return res.status(200).json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    })
  } catch (error) {
    console.error('Upload error:', error)
    return res.status(500).json({ success: false, message: 'Upload failed: ' + error.message })
  }
}

export default requireAuth(handler)
