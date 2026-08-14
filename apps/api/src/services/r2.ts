import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../lib/env.js';
import { v4 as uuidv4 } from 'uuid';

export const r2 = new S3Client({
  region: env.R2_REGION ?? 'auto',
  endpoint: env.R2_ENDPOINT,
  credentials: { accessKeyId: env.R2_ACCESS_KEY_ID!, secretAccessKey: env.R2_SECRET_ACCESS_KEY! },
});

export function buildObjectKey(userId: string, originalName: string) {
  const ext = originalName.split('.').pop()?.toLowerCase() ?? 'bin';
  const safe = originalName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  return `uploads/${userId}/${uuidv4()}-${safe}.${ext}`;
}

export async function createPresignedPutUrl(userId: string, fileName: string, contentType: string, expiresIn = 300) {
  const key = buildObjectKey(userId, fileName);
  const cmd = new PutObjectCommand({ Bucket: env.R2_BUCKET!, Key: key, ContentType: contentType });
  const url = await getSignedUrl(r2, cmd, { expiresIn });
  return { url, key, bucket: env.R2_BUCKET! };
}

export async function deleteObject(key: string) {
  await r2.send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET!, Key: key }));
}