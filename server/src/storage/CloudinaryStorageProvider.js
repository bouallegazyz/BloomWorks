import { v2 as cloudinary } from 'cloudinary';
import { extname } from 'node:path';
import { env } from '../config/env.js';

function guessResourceType(mime, key) {
  if (mime) {
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('video/')) return 'video';
  }
  const ext = extname(key ?? '');
  if (['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.svg'].includes(ext)) return 'image';
  if (['.mp4', '.webm', '.mov', '.avi'].includes(ext)) return 'video';
  return 'raw';
}

export class CloudinaryStorageProvider {
  kind = 'cloudinary';

  constructor() {
    this.folder = env.cloudinary.folder;
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
      secure: true,
    });
  }

  keyFor(...parts) {
    return parts.filter(Boolean).map(String).join('/');
  }

  async put({ buffer, key, mime }) {
    const resourceType = guessResourceType(mime, key);
    const publicId = this.folder ? `${this.folder}/${key}` : key;
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { public_id: publicId, resource_type: resourceType },
        (error, created) => (error ? reject(error) : resolve(created)),
      );
      stream.end(buffer);
    });
    return { key: result.public_id, url: result.secure_url };
  }

  async remove(key, { mime } = {}) {
    const resourceType = guessResourceType(mime, key);
    await cloudinary.uploader.destroy(key, { resource_type: resourceType });
  }

  async getUrl(key) {
    const resourceType = guessResourceType(undefined, key);
    return cloudinary.url(key, { secure: true, resource_type: resourceType });
  }
}