import { BadRequestException, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, rm, writeFile } from 'fs/promises';
import { join } from 'path';
import * as sharp from 'sharp';

const logger = new Logger('RecipeImage');
const widths = [320, 768, 1600] as const;
const formats = {
  jpeg: { extension: 'jpg' },
  png: { extension: 'png' },
  webp: { extension: 'webp' },
} as const;

export async function processRecipeImage(buffer: Buffer) {
  let format: keyof typeof formats;
  const variants = new Map<number, Buffer>();

  try {
    const metadata = await sharp(buffer, {
      limitInputPixels: 24_000_000,
    }).metadata();
    if (
      !metadata.format ||
      !Object.prototype.hasOwnProperty.call(formats, metadata.format) ||
      (metadata.pages ?? 1) > 1
    ) {
      throw new BadRequestException(
        'Only JPEG, PNG and WebP images are allowed',
      );
    }
    if (
      !metadata.width ||
      !metadata.height ||
      metadata.width * metadata.height > 24_000_000
    ) {
      throw new BadRequestException('Invalid or unsupported image');
    }
    format = metadata.format as keyof typeof formats;
    for (const width of widths) {
      variants.set(
        width,
        await sharp(buffer, { limitInputPixels: 24_000_000 })
          .rotate()
          .resize({
            width,
            height: width,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 80 })
          .toBuffer(),
      );
    }
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    throw new BadRequestException('Invalid or unsupported image');
  }

  const medium = variants.get(768);
  if (!medium) throw new Error('Medium image variant was not generated');

  return { extension: formats[format].extension, variants, medium };
}

export async function saveRecipeImage(buffer: Buffer, uploadsRoot: string) {
  const { extension, variants, medium } = await processRecipeImage(buffer);
  const id = randomUUID();
  const publicRoot = join(uploadsRoot, 'authors');
  const privateRoot = join(uploadsRoot, '.originals');
  const publicDir = join(publicRoot, id);
  const privateDir = join(privateRoot, id);
  await Promise.all([
    mkdir(publicRoot, { recursive: true }),
    mkdir(privateRoot, { recursive: true }),
  ]);
  await mkdir(publicDir);
  let privateDirCreated = false;

  try {
    await mkdir(privateDir);
    privateDirCreated = true;
    await writeFile(join(privateDir, `original.${extension}`), buffer);
    for (const [width, data] of variants) {
      await writeFile(join(publicDir, `${width}.webp`), data);
    }
  } catch (error) {
    const cleanup = await Promise.allSettled([
      rm(publicDir, { recursive: true, force: true }),
      ...(privateDirCreated
        ? [rm(privateDir, { recursive: true, force: true })]
        : []),
    ]);
    cleanup.forEach((result) => {
      if (result.status === 'rejected') {
        logger.error(
          'Failed to clean up an incomplete image upload',
          result.reason,
        );
      }
    });
    throw error;
  }

  return {
    url: `/uploads/authors/${id}/768.webp`,
    mimeType: 'image/webp',
    size: medium.length,
  };
}

export function getRecipeImageVariants(imageUrl?: string | null) {
  const match = imageUrl?.match(
    /^\/uploads\/authors\/([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/768\.webp$/i,
  );
  if (!match) return undefined;
  const base = `/uploads/authors/${match[1]}`;
  return {
    small: `${base}/320.webp`,
    medium: `${base}/768.webp`,
    large: `${base}/1600.webp`,
  };
}
