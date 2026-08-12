import { LocalStorageProvider } from './LocalStorageProvider.js';
import { S3StorageProvider } from './S3StorageProvider.js';
import { CloudinaryStorageProvider } from './CloudinaryStorageProvider.js';
import { env } from '../config/env.js';

export function createStorage() {
  switch (env.storageProvider) {
    case 's3':
      return new S3StorageProvider();
    case 'cloudinary':
      return new CloudinaryStorageProvider();
    case 'local':
    default:
      return new LocalStorageProvider();
  }
}

export const storage = createStorage();