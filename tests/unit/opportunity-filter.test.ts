import { describe, expect, it } from 'vitest';
import { filterAndDeduplicateOpportunities } from '../../src/domain/opportunity-filter.js';
import type { NormalizedOpportunity } from '../../src/domain/opportunity-schema.js';

const SAMPLES: NormalizedOpportunity[] = [
  {
    opportunityId: 'opp-1',
    solicitationNumber: 'S1',
    title: 'Cybersecurity Operations',
    noticeTypeCode: 'o',
    noticeType: 'Solicitation',
    department: 'DEPT OF DEFENSE',
    agency: 'NAVY',
    office: null,
    isActive: true,
    isCanceled: false,
    publishedDate: '2026-11-20',
    modifiedDate: '2026-11-22',
    responseDeadline: '2026-12-15',
    naicsCodes: [],
    classificationCode: null,
    pointOfContact: [],
    description: null,
    samUrl: 'https://sam.gov/opp/opp-1/view',
  },
  {
    opportunityId: 'opp-1',
    solicitationNumber: 'S1',
    title: 'Cybersecurity Operations',
    noticeTypeCode: 'o',
    noticeType: 'Solicitation',
    department: 'DEPT OF DEFENSE',
    agency: 'NAVY',
    office: null,
    isActive: true,
    isCanceled: false,
    publishedDate: '2026-11-20',
    modifiedDate: '2026-11-22',
    responseDeadline: '2026-12-15',
    naicsCodes: [],
    classificationCode: null,
    pointOfContact: [],
    description: null,
    samUrl: 'https://sam.gov/opp/opp-1/view',
  },
  {
    opportunityId: 'opp-2',
    solicitationNumber: 'S2',
    title: 'Canceled Notice',
    noticeTypeCode: 'p',
    noticeType: 'Presolicitation',
    department: 'HOMELAND SECURITY',
    agency: null,
    office: null,
    isActive: true,
    isCanceled: true,
    publishedDate: '2026-11-24',
    modifiedDate: '2026-11-24',
    responseDeadline: '2026-12-30',
    naicsCodes: [],
    classificationCode: null,
    pointOfContact: [],
    description: null,
    samUrl: 'https://sam.gov/opp/opp-2/view',
  },
];

describe('filterAndDeduplicateOpportunities', () => {
  it('deduplicates, excludes canceled when activeOnly=true, and filters by department & deadline', () => {
    const result = filterAndDeduplicateOpportunities(SAMPLES, {
      noticeTypes: ['o'],
      departments: ['defense'],
      activeOnly: true,
      publishedFrom: '2026-11-15',
      minDeadline: '2026-12-01',
      maxItems: 50,
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.opportunityId).toBe('opp-1');
  });

  describe('noticeTypes exact matching', () => {
    const mk = (id: string, code: string, name: string): NormalizedOpportunity => ({
      ...SAMPLES[0]!,
      opportunityId: id,
      noticeTypeCode: code,
      noticeType: name,
    });
    const TYPES = [
      mk('a', 'o', 'Solicitation'),
      mk('b', 'k', 'Combined Synopsis/Solicitation'),
      mk('c', 'r', 'Sources Sought'),
      mk('d', 's', 'Special Notice'),
      mk('e', 'p', 'Presolicitation'),
    ];
    const base = { departments: [], activeOnly: false, maxItems: 50 };

    it('matches single-letter codes exactly, not as substrings of the name', () => {
      const result = filterAndDeduplicateOpportunities(TYPES, { ...base, noticeTypes: ['o', 'k'] });
      expect(result.map((r) => r.opportunityId).sort()).toEqual(['a', 'b']);
    });

    it('matches full names exactly and case-insensitively', () => {
      const result = filterAndDeduplicateOpportunities(TYPES, {
        ...base,
        noticeTypes: ['SOLICITATION', 'sources sought'],
      });
      expect(result.map((r) => r.opportunityId).sort()).toEqual(['a', 'c']);
    });

    it('does not match a partial name', () => {
      const result = filterAndDeduplicateOpportunities(TYPES, { ...base, noticeTypes: ['solicit'] });
      expect(result).toHaveLength(0);
    });
  });
});
