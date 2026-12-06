import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../common/prisma.service';
import { AuthorsService } from './authors.service';
import { RecipeImageStorage } from './recipe-image-storage';
import { RecipeImagesService } from './recipe-images.service';

describe('author recipe image publishing', () => {
  it('copies the draft image to the published dish', async () => {
    const dishUpsert = jest.fn().mockResolvedValue({});
    const draft = {
      id: 'draft-1',
      authorId: 'author-1',
      name: 'Dish',
      categories: ['traditional'],
      time: 30,
      imgClass: '',
      imageUrl: '/uploads/authors/example/768.webp',
      info: null,
      steps: ['Cook'],
      stepSeconds: [],
      ingredients: ['Flour'],
      orderPhraseRu: null,
      translations: null,
      status: 'pending_review',
      publishedDishId: null,
    };
    const tx = {
      dish: { upsert: dishUpsert },
      dishTranslation: { upsert: jest.fn() },
      recipeDraft: { update: jest.fn().mockResolvedValue(draft) },
      recipeModerationEvent: { create: jest.fn().mockResolvedValue({}) },
    };
    const prisma = {
      user: {
        findUnique: jest
          .fn()
          .mockResolvedValue({ role: 'moderator', email: 'mod@example.test' }),
      },
      recipeDraft: { findUnique: jest.fn().mockResolvedValue(draft) },
      $transaction: jest.fn((callback) => callback(tx)),
    };
    const module = await Test.createTestingModule({
      providers: [
        AuthorsService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: { get: () => undefined } },
        { provide: RecipeImageStorage, useValue: {} },
        { provide: RecipeImagesService, useValue: {} },
      ],
    }).compile();

    await module
      .get(AuthorsService)
      .reviewDraft({ sub: 'moderator', isGuest: false }, draft.id, {
        action: 'approved',
      });

    expect(dishUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ imageUrl: draft.imageUrl }),
        update: expect.objectContaining({ imageUrl: draft.imageUrl }),
      }),
    );
    await module.close();
  });
});
