import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env.js';

export class S3StorageProvider {
  kind = 's3';

  constructor(options = {}) {
    this.bucket = options.bucket ?? env.s3.bucket;
    this.publicUrl = (options.publicUrl ?? env.s3.publicUrl).replace(/\/+$/, '');
    const config = { region: options.region ?? env.s3.region };
    const endpoint = options.endpoint ?? env.s3.endpoint;
    if (endpoint) config.endpoint = endpoint;
    const acc = options.accessKeyId ?? env.s3.accessKeyId;
    if (acc) {
      config.credentials = {
        accessKeyId: acc,
        secretAccessKey: options.secretAccessKey ?? env.s3.secretAccessKey,
      };
    }
    const force = options.forcePathStyle;
    if (force ?? env.s3.forcePathStyle) config.forcePathStyle = force ?? env.s3.forcePathStyle;
    this.client = new S3Client(config);
  }

  keyFor(...parts) {
    return parts.filter(Boolean).map(String).join('/');
  }

  async put({ buffer, key, mime }) {
    if (!this.bucket) throw new Error('S3_BUCKET non configure');
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mime || 'application/octet-stream',
      }),
    );
    return { key, url: await this.getUrl(key) };
  }

  async remove(key) {
    if (!this.bucket) return;
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  async getUrl(key) {
    if (this.publicUrl) {
      return `${this.publicUrl}/${key.split('/').map(encodeURIComponent).join('/')}`;
    }
    return getSignedUrl(this.client, new GetObjectCommand({ Bucket: this.bucket, Key: key }), {
      expiresIn: 3600,
    });
  }
}