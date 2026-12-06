import { moderationSearchConditions } from './moderation-search';

describe('moderation search', () => {
  it('combines recipe, account and author terms with the displayed UTC date', () => {
    expect(moderationSearchConditions('чуду Амина 06.12.2026')).toEqual([
      {
        OR: [
          { name: { contains: 'чуду', mode: 'insensitive' } },
          {
            author: { displayName: { contains: 'чуду', mode: 'insensitive' } },
          },
          { user: { name: { contains: 'чуду', mode: 'insensitive' } } },
        ],
      },
      {
        OR: [
          { name: { contains: 'Амина', mode: 'insensitive' } },
          {
            author: { displayName: { contains: 'Амина', mode: 'insensitive' } },
          },
          { user: { name: { contains: 'Амина', mode: 'insensitive' } } },
        ],
      },
      {
        OR: [
          {
            submittedAt: {
              gte: new Date('2026-12-06T00:00:00Z'),
              lt: new Date('2026-12-07T00:00:00Z'),
            },
          },
          {
            submittedAt: null,
            updatedAt: {
              gte: new Date('2026-12-06T00:00:00Z'),
              lt: new Date('2026-12-07T00:00:00Z'),
            },
          },
        ],
      },
    ]);
  });

  it('accepts ISO dates and does not normalize invalid dates into another day', () => {
    expect(moderationSearchConditions('2026-12-06')).toEqual(
      moderationSearchConditions('06.12.2026'),
    );
    expect(moderationSearchConditions('31.02.2026')[0]).toEqual({
      OR: [
        { name: { contains: '31.02.2026', mode: 'insensitive' } },
        {
          author: {
            displayName: { contains: '31.02.2026', mode: 'insensitive' },
          },
        },
        { user: { name: { contains: '31.02.2026', mode: 'insensitive' } } },
      ],
    });
    expect(moderationSearchConditions('  ')).toEqual([]);
  });
});
