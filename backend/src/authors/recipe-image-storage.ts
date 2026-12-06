import {
  DeleteObjectsCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { readFile, rm } from 'fs/promises';
import { join } from 'path';
import { processRecipeImage, saveRecipeImage } from './recipe-image';

type StoredImage = {
  id: string;
  url: string;
  mimeType: string;
  size: number;
  storage: 'local' | 's3';
};

@Injectable()
export class RecipeImageStorage implements OnModuleDestroy {
  private readonly logger = new Logger(RecipeImageStorage.name);
  private s3Config?: { bucket: string; client: S3Client };

  onModuleDestroy() {
    this.s3Config?.client.destroy();
  }

  private s3() {
    if (this.s3Config) return this.s3Config;
    const endpoint = process.env.S3_ENDPOINT;
    const bucket = process.env.S3_BUCKET;
    const accessKeyId = process.env.S3_ACCESS_KEY_ID;
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
    if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) {
      throw new ServiceUnavailableException('Incomplete S3 configuration');
    }
    let url: URL;
    try {
      url = new URL(endpoint);
    } catch {
      throw new ServiceUnavailableException('Invalid S3 endpoint');
    }
    const localTestEndpoint =
      process.env.NODE_ENV === 'test' &&
      url.protocol === 'http:' &&
      ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
    if (
      (url.protocol !== 'https:' && !localTestEndpoint) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new ServiceUnavailableException('S3 endpoint must use HTTPS');
    }
    this.s3Config = {
      bucket,
      client: new S3Client({
        endpoint,
        region: process.env.S3_REGION || 'us-east-1',
        forcePathStyle: true,
        credentials: { accessKeyId, secretAccessKey },
      }),
    };
    return this.s3Config;
  }

  async save(buffer: Buffer): Promise<StoredImage> {
    const mode = process.env.RECIPE_IMAGE_STORAGE || 'local';
    if (mode === 'local') {
      if (
        [
          'S3_ENDPOINT',
          'S3_BUCKET',
          'S3_ACCESS_KEY_ID',
          'S3_SECRET_ACCESS_KEY',
        ].some((key) => process.env[key])
      ) {
        throw new ServiceUnavailableException(
          'S3 settings require RECIPE_IMAGE_STORAGE=s3',
        );
      }
      const saved = await saveRecipeImage(
        buffer,
        join(process.cwd(), 'uploads'),
      );
      return { ...saved, id: saved.url.split('/')[3], storage: 'local' };
    }
    if (mode !== 's3')
      throw new ServiceUnavailableException('Invalid recipe image storage');
    const config = this.s3();
    const { extension, variants, medium } = await processRecipeImage(buffer);
    const id = randomUUID();
    const objects = [
      {
        key: `originals/${id}/original.${extension}`,
        body: buffer,
        type: `image/${extension === 'jpg' ? 'jpeg' : extension}`,
      },
      ...Array.from(variants, ([width, body]) => ({
        key: `authors/${id}/${width}.webp`,
        body,
        type: 'image/webp',
      })),
    ];
    try {
      for (const object of objects) {
        await config.client.send(
          new PutObjectCommand({
            Bucket: config.bucket,
            Key: object.key,
            Body: object.body,
            ContentType: object.type,
          }),
        );
      }
    } catch (error) {
      try {
        await this.deleteS3(
          config,
          objects.map((object) => object.key),
        );
      } catch (cleanupError) {
        this.logger.error(
          'Failed to clean up incomplete S3 image',
          cleanupError,
        );
      }
      throw error;
    }
    return {
      id,
      url: `/uploads/authors/${id}/768.webp`,
      mimeType: 'image/webp',
      size: medium.length,
      storage: 's3',
    };
  }

  async remove(image: StoredImage) {
    if (image.storage === 'local') {
      await Promise.all([
        rm(join(process.cwd(), 'uploads', 'authors', image.id), {
          recursive: true,
          force: true,
        }),
        rm(join(process.cwd(), 'uploads', '.originals', image.id), {
          recursive: true,
          force: true,
        }),
      ]);
      return;
    }
    const config = this.s3();
    await this.deleteS3(config, [
      ...['jpg', 'png', 'webp'].map(
        (ext) => `originals/${image.id}/original.${ext}`,
      ),
      ...[320, 768, 1600].map((size) => `authors/${image.id}/${size}.webp`),
    ]);
  }

  async read(path: string, storage: 'local' | 's3'): Promise<Buffer> {
    if (storage === 'local') {
      return readFile(join(process.cwd(), path.replace(/^\//, '')));
    }
    const config = this.s3();
    const object = await config.client.send(
      new GetObjectCommand({
        Bucket: config.bucket,
        Key: path.replace(/^\/uploads\//, ''),
      }),
    );
    if (!object.Body) throw new Error('S3 returned an empty image body');
    return Buffer.from(await object.Body.transformToByteArray());
  }

  private async deleteS3(
    config: { client: S3Client; bucket: string },
    keys: string[],
  ) {
    const result = await config.client.send(
      new DeleteObjectsCommand({
        Bucket: config.bucket,
        Delete: { Objects: keys.map((Key) => ({ Key })) },
      }),
    );
    if (result.Errors?.length) throw new Error('S3 image cleanup failed');
  }
}
