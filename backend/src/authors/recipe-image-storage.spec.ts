import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import * as sharp from 'sharp';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../common/prisma.service';
import { RecipeImageStorage } from './recipe-image-storage';
import { RecipeImagesService } from './recipe-images.service';

describe('S3 recipe image storage', () => {
  let server: Server;
  const objects = new Map<string, Buffer>();
  const signedPayloads: Array<string | undefined> = [];
  const variables = [
    'RECIPE_IMAGE_STORAGE',
    'S3_ENDPOINT',
    'S3_BUCKET',
    'S3_ACCESS_KEY_ID',
    'S3_SECRET_ACCESS_KEY',
    'S3_REGION',
  ] as const;
  const previous = new Map<string, string | undefined>();
  let failUpload = false;

  beforeAll(async () => {
    server = createServer((req, res) => {
      const signedPayload = req.headers['x-amz-content-sha256'];
      signedPayloads.push(
        typeof signedPayload === 'string' ? signedPayload : undefined,
      );
      const chunks: Buffer[] = [];
      req.on('data', (chunk: Buffer) => chunks.push(chunk));
      req.on('end', () => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const key = decodeURIComponent(
          url.pathname.replace(/^\/test-bucket\//, ''),
        );
        if (req.method === 'PUT') {
          if (failUpload && key.endsWith('/768.webp')) {
            res.writeHead(403, { 'Content-Type': 'application/xml' });
            res.end(
              '<Error><Code>AccessDenied</Code><Message>Denied</Message></Error>',
            );
            return;
          }
          objects.set(key, Buffer.concat(chunks));
          res.writeHead(200).end();
        } else if (req.method === 'GET') {
          const body = objects.get(key);
          if (!body) {
            res.writeHead(404, { 'Content-Type': 'application/xml' });
            res.end('<Error><Code>NoSuchKey</Code></Error>');
            return;
          }
          res.writeHead(200, { 'Content-Type': 'image/webp' }).end(body);
        } else if (req.method === 'POST' && url.searchParams.has('delete')) {
          const xml = Buffer.concat(chunks).toString();
          for (const match of xml.matchAll(/<Key>([^<]+)<\/Key>/g))
            objects.delete(match[1]);
          res.writeHead(200, { 'Content-Type': 'application/xml' });
          res.end(
            '<DeleteResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"></DeleteResult>',
          );
        } else {
          res.writeHead(400).end();
        }
      });
    });
    await new Promise<void>((resolve) =>
      server.listen(0, '127.0.0.1', resolve),
    );
    for (const key of variables) previous.set(key, process.env[key]);
    process.env.RECIPE_IMAGE_STORAGE = 's3';
    process.env.S3_ENDPOINT = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    process.env.S3_BUCKET = 'test-bucket';
    process.env.S3_ACCESS_KEY_ID = 'test-key';
    process.env.S3_SECRET_ACCESS_KEY = 'test-secret';
    process.env.S3_REGION = 'us-east-1';
  });

  afterAll(async () => {
    for (const key of variables) {
      const value = previous.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  beforeEach(() => {
    objects.clear();
    signedPayloads.length = 0;
    failUpload = false;
  });

  it('stores the original and WebP variants privately and reads a variant', async () => {
    const original = await sharp({
      create: { width: 900, height: 600, channels: 3, background: '#ff734a' },
    })
      .png()
      .toBuffer();
    const storage = new RecipeImageStorage();
    const image = await storage.save(original);
    expect(image.storage).toBe('s3');
    expect(objects.size).toBe(4);
    expect(objects.get(`originals/${image.id}/original.png`)).toEqual(original);
    const medium = await storage.read(image.url, 's3');
    expect((await sharp(medium).metadata()).width).toBe(768);
    expect(signedPayloads).toHaveLength(5);
    expect(signedPayloads.every(Boolean)).toBe(true);
    let published = false;
    const module = await Test.createTestingModule({
      providers: [
        RecipeImagesService,
        { provide: RecipeImageStorage, useValue: storage },
        { provide: ConfigService, useValue: { get: () => undefined } },
        {
          provide: PrismaService,
          useValue: {
            recipeImage: {
              findFirst: ({ where }: { where: { userId: string } }) =>
                where.userId === 'owner' ? image : null,
              findUnique: () => image,
            },
            recipeDraft: { findFirst: () => null },
            dish: { findFirst: () => (published ? { id: 'dish' } : null) },
          },
        },
      ],
    }).compile();
    const access = module.get(RecipeImagesService);
    await expect(access.publicImage(image.url)).rejects.toThrow(
      'Image not found',
    );
    await expect(
      access.privateImage({ sub: 'other' }, image.url),
    ).rejects.toThrow('Image not found');
    expect(
      (await access.privateImage({ sub: 'owner' }, image.url)).body,
    ).toEqual(medium);
    published = true;
    expect((await access.publicImage(image.url)).body).toEqual(medium);
    await storage.remove(image);
    expect(objects.size).toBe(0);
    await module.close();
  });

  it('cleans up objects and reports a failed upload', async () => {
    failUpload = true;
    const original = await sharp({
      create: { width: 20, height: 20, channels: 3, background: '#fff' },
    })
      .png()
      .toBuffer();
    await expect(new RecipeImageStorage().save(original)).rejects.toThrow();
    expect(objects.size).toBe(0);
  });

  it('rejects incomplete S3 configuration without falling back to disk', async () => {
    delete process.env.S3_BUCKET;
    try {
      await expect(
        new RecipeImageStorage().save(Buffer.from('image')),
      ).rejects.toThrow('Incomplete S3 configuration');
    } finally {
      process.env.S3_BUCKET = 'test-bucket';
    }
  });
});
