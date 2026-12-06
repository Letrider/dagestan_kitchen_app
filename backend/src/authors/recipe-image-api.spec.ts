import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { mkdtemp, rm, stat, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import * as sharp from 'sharp';
import * as request from 'supertest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../common/prisma.service';
import { AuthorsController } from './authors.controller';
import { AuthorsService } from './authors.service';
import { RecipeImageStorage } from './recipe-image-storage';
import { recipeImagesMiddleware } from './recipe-images.middleware';
import { RecipeImagesService } from './recipe-images.service';

describe('recipe image upload and access', () => {
  it('protects unpublished images and exposes only published variants', async () => {
    const root = await mkdtemp(join(tmpdir(), 'dagestan-upload-api-'));
    const previousCwd = process.cwd();
    const findAuthor = jest.fn().mockResolvedValue(null);
    const images = new Map<
      string,
      { id: string; userId: string; storage: string }
    >();
    let draft: {
      id: string;
      imageUrl: string;
      userId: string;
      status: string;
    } | null = null;
    let publishedUrl: string | null = null;
    const prisma = {
      authorProfile: { findUnique: findAuthor },
      recipeImage: {
        create: jest.fn(({ data }) => {
          images.set(data.id, data);
          return data;
        }),
        findUnique: jest.fn(({ where }) => images.get(where.id) ?? null),
        findFirst: jest.fn(({ where }) => {
          const image = images.get(where.id);
          return image?.userId === where.userId ? image : null;
        }),
      },
      recipeDraft: {
        findFirst: jest.fn(({ where }) =>
          draft?.imageUrl === where.imageUrl &&
          (!where.userId || draft.userId === where.userId)
            ? draft
            : null,
        ),
        findUnique: jest.fn(() => draft),
        update: jest.fn(),
      },
      dish: {
        findFirst: jest.fn(({ where }) =>
          where.imageUrl === publishedUrl ? { id: 'dish' } : null,
        ),
      },
      user: {
        findUnique: jest.fn(({ where }) =>
          where.id === 'moderator'
            ? { role: 'moderator', email: 'mod@example.test' }
            : { role: 'user', email: 'user@example.test' },
        ),
      },
    };
    const module = await Test.createTestingModule({
      controllers: [AuthorsController],
      providers: [
        AuthorsService,
        RecipeImageStorage,
        RecipeImagesService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: { get: () => undefined } },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();
          req.user = {
            sub: req.headers['x-test-user'] || 'owner',
            isGuest: req.headers['x-test-guest'] === 'true',
          };
          return true;
        },
      })
      .compile();
    const app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(
      '/uploads',
      recipeImagesMiddleware(module.get(RecipeImagesService)),
    );

    try {
      process.chdir(root);
      await app.init();
      const image = await sharp({
        create: { width: 900, height: 600, channels: 3, background: '#ff734a' },
      })
        .png()
        .toBuffer();
      await request(app.getHttpServer())
        .post('/api/authors/uploads/image')
        .attach('image', image, {
          filename: 'recipe.png',
          contentType: 'image/png',
        })
        .expect(400);
      await expect(stat(join(root, 'uploads'))).rejects.toMatchObject({
        code: 'ENOENT',
      });
      findAuthor.mockResolvedValue({ id: 'author-1' });
      await request(app.getHttpServer())
        .post('/api/authors/uploads/image')
        .attach('image', Buffer.alloc(5 * 1024 * 1024 + 1), {
          filename: 'large.png',
          contentType: 'image/png',
        })
        .expect(413);
      const response = await request(app.getHttpServer())
        .post('/api/authors/uploads/image')
        .attach('image', image, {
          filename: 'recipe.png',
          contentType: 'image/png',
        })
        .expect(201);
      const url: string = response.body.url;
      const id = url.split('/')[3];
      expect(response.body.mimeType).toBe('image/webp');
      await request(app.getHttpServer()).get(url).expect(404);
      await request(app.getHttpServer())
        .get(`/uploads/authors/${id}/320.webp`)
        .expect(404);
      await request(app.getHttpServer())
        .get(`/uploads/.originals/${id}/original.png`)
        .expect(404);
      await request(app.getHttpServer())
        .get(`/uploads/%2eoriginals/${id}/original.png`)
        .expect(404);
      const preview = '/api/authors/uploads/preview';
      await request(app.getHttpServer())
        .get(preview)
        .query({ url })
        .expect(200)
        .expect('Cache-Control', 'private, no-store');
      await request(app.getHttpServer())
        .get(preview)
        .query({ url })
        .set('x-test-user', 'other')
        .expect(404);
      await request(app.getHttpServer())
        .get(preview)
        .query({ url })
        .set('x-test-guest', 'true')
        .expect(404);
      await request(app.getHttpServer())
        .get(preview)
        .query({ url })
        .set('x-test-user', 'moderator')
        .expect(404);
      draft = {
        id: 'other-draft',
        imageUrl: '',
        userId: 'other',
        status: 'draft',
      };
      await request(app.getHttpServer())
        .patch('/api/authors/drafts/other-draft')
        .set('x-test-user', 'other')
        .send({ imageUrl: url })
        .expect(404);
      expect(prisma.recipeDraft.update).not.toHaveBeenCalled();
      draft = {
        id: 'draft',
        imageUrl: url,
        userId: 'owner',
        status: 'pending_review',
      };
      await request(app.getHttpServer())
        .get(preview)
        .query({ url })
        .set('x-test-user', 'moderator')
        .expect(200);
      await request(app.getHttpServer())
        .get(preview)
        .query({ url })
        .set('x-test-user', 'other')
        .expect(404);
      publishedUrl = url;
      await request(app.getHttpServer())
        .get(url)
        .expect(200)
        .expect('Cache-Control', 'no-store');
      await request(app.getHttpServer())
        .get(`/uploads/authors/${id}/320.webp`)
        .expect(200);
      await request(app.getHttpServer())
        .get(`/uploads/.originals/${id}/original.png`)
        .expect(404);

      const legacyUrl = '/uploads/authors/legacy.png';
      await writeFile(join(root, 'uploads', 'authors', 'legacy.png'), image);
      draft = {
        id: 'legacy',
        imageUrl: legacyUrl,
        userId: 'owner',
        status: 'draft',
      };
      await request(app.getHttpServer()).get(legacyUrl).expect(404);
      await request(app.getHttpServer())
        .get(preview)
        .query({ url: legacyUrl })
        .expect(200);
      await request(app.getHttpServer())
        .get(preview)
        .query({ url: legacyUrl })
        .set('x-test-user', 'other')
        .expect(404);
      publishedUrl = legacyUrl;
      await request(app.getHttpServer()).get(legacyUrl).expect(200);
    } finally {
      await app.close();
      process.chdir(previousCwd);
      await rm(root, { recursive: true, force: true });
    }
  });
});
