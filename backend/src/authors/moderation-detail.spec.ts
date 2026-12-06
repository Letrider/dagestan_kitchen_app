import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../common/prisma.service';
import { AuthorsService } from './authors.service';
import { RecipeImageStorage } from './recipe-image-storage';
import { RecipeImagesService } from './recipe-images.service';

describe('moderation detail', () => {
  it('only lets moderators load submitted recipes', async () => {
    const findDraft = jest.fn().mockResolvedValue(null);
    const findUser = jest
      .fn()
      .mockResolvedValue({ role: 'user', email: 'user@example.test' });
    const module = await Test.createTestingModule({
      providers: [
        AuthorsService,
        {
          provide: PrismaService,
          useValue: {
            user: { findUnique: findUser },
            recipeDraft: { findFirst: findDraft },
          },
        },
        { provide: ConfigService, useValue: { get: () => undefined } },
        { provide: RecipeImageStorage, useValue: {} },
        { provide: RecipeImagesService, useValue: {} },
      ],
    }).compile();
    const service = module.get(AuthorsService);
    const user = { sub: 'user-1', isGuest: false };

    await expect(
      service.getModerationDraft(user, 'draft-1'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(findDraft).not.toHaveBeenCalled();

    findUser.mockResolvedValue({
      role: 'moderator',
      email: 'mod@example.test',
    });
    await expect(
      service.getModerationDraft(user, 'draft-1'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(findDraft).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'draft-1',
          status: {
            in: ['pending_review', 'needs_changes', 'approved', 'rejected'],
          },
        },
      }),
    );

    findDraft.mockResolvedValue({ id: 'draft-1', status: 'pending_review' });
    await expect(service.getModerationDraft(user, 'draft-1')).resolves.toEqual({
      id: 'draft-1',
      status: 'pending_review',
    });
    await module.close();
  });
});
