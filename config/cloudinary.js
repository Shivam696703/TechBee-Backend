const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage for videos (recordings)
const videoStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'elearning/recordings',
    resource_type: 'video',
    allowed_formats: ['mp4', 'mkv', 'webm'],
  },
});

// Storage for documents (PDFs, resources)
const docStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'elearning/documents',
    resource_type: 'raw',
    allowed_formats: ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'zip'],
  },
});

// Storage for images (thumbnails)
const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'elearning/images',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 800, quality: 'auto' }],
  },
});

const uploadVideo = multer({ storage: videoStorage });
const uploadDoc = multer({ storage: docStorage });
const uploadImage = multer({ storage: imageStorage });

module.exports = { cloudinary, uploadVideo, uploadDoc, uploadImage };
