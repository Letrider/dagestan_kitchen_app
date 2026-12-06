import { BadRequestException } from '@nestjs/common';
import * as express from 'express';
import { mkdtemp, readFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import * as sharp from 'sharp';
import * as request from 'supertest';
import { getRecipeImageVariants, saveRecipeImage } from './recipe-image';
import { enrichDishWithMedia } from '../dishes/dish-media';

describe('recipe image processing', () => {
  let uploadsRoot: string;

  beforeEach(async () => {
    uploadsRoot = await mkdtemp(join(tmpdir(), 'dagestan-recipe-image-'));
  });

  afterEach(async () => {
    await rm(uploadsRoot, { recursive: true, force: true });
  });

  it('stores the original privately and produces WebP variants without upscaling', async () => {
    const original = await sharp({
      create: {
        width: 1000,
        height: 600,
        channels: 3,
        background: '#ff734a',
      },
    })
      .jpeg()
      .toBuffer();

    const result = await saveRecipeImage(original, uploadsRoot);
    const variants = getRecipeImageVariants(result.url);
    expect(variants).toBeDefined();
    const id = result.url.split('/')[3];
    expect(
      await readFile(join(uploadsRoot, '.originals', id, 'original.jpg')),
    ).toEqual(original);

    for (const [width, expectedWidth] of [
      [320, 320],
      [768, 768],
      [1600, 1000],
    ]) {
      const metadata = await sharp(
        join(uploadsRoot, 'authors', id, `${width}.webp`),
      ).metadata();
      expect(metadata.format).toBe('webp');
      expect(metadata.width).toBe(expectedWidth);
    }

    const app = express();
    app.use('/uploads', express.static(uploadsRoot, { dotfiles: 'deny' }));
    await request(app).get(result.url).expect(200);
    await request(app)
      .get(`/uploads/.originals/${id}/original.jpg`)
      .expect(404);
    await request(app)
      .get(`/uploads/%2eoriginals/${id}/original.jpg`)
      .expect(404);

    expect(
      enrichDishWithMedia({ id: 'author_test', imageUrl: result.url }),
    ).toMatchObject({
      img: result.url,
      imageVariants: variants,
    });
  });

  it('rejects invalid images and preserves legacy image URLs', async () => {
    await expect(
      saveRecipeImage(Buffer.from('not an image'), uploadsRoot),
    ).rejects.toBeInstanceOf(BadRequestException);
    const legacy = '/uploads/authors/older.jpg';
    expect(
      enrichDishWithMedia({ id: 'author_test', imageUrl: legacy }),
    ).toMatchObject({
      img: legacy,
      imageVariants: undefined,
    });
  });

  it('applies EXIF orientation and bounds both dimensions', async () => {
    const original = await sharp({
      create: {
        width: 1000,
        height: 600,
        channels: 3,
        background: '#ff734a',
      },
    })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer();
    const { url } = await saveRecipeImage(original, uploadsRoot);
    const id = url.split('/')[3];
    const image = await sharp(
      join(uploadsRoot, 'authors', id, '320.webp'),
    ).metadata();
    expect(image.width).toBe(192);
    expect(image.height).toBe(320);
    expect(image.orientation).toBeUndefined();
  });
});
