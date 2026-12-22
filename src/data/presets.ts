import type { SectionItem, SectionPreset } from '../types/receipt';

const uid = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export const SECTION_PRESETS: SectionPreset[] = [
  // === 2026 연말 회고 (Retrospect) ===
  {
    presetId: 'one-line',
    category: 'retrospect',
    type: 'short-text',
    code: '2026-01',
    title: '올해의 한 줄 요약',
    subtitle: '2026년을 한 문장으로 정리한다면?',
    defaultColSpan: 2,
    isDefault: true,
    createData: () => ({ text: '' }),
  },
  {
    presetId: 'keywords',
    category: 'retrospect',
    type: 'tags',
    code: '2026-02',
    title: '올해의 키워드',
    subtitle: '나를 대표하는 키워드 3~5개',
    defaultColSpan: 1,
    isDefault: true,
    createData: () => ({ tags: [] }),
  },
  {
    presetId: 'score',
    category: 'retrospect',
    type: 'rating',
    code: '2026-03',
    title: '2026 만족도',
    subtitle: '올해 나에게 주는 점수',
    defaultColSpan: 1,
    isDefault: true,
    createData: () => ({ score: 85, maxScore: 100, note: '' }),
  },
  {
    presetId: 'awards',
    category: 'retrospect',
    type: 'awards',
    code: '2026-04',
    title: '2026 취향 어워즈',
    subtitle: '올해의 노래 · 책/영화 · 장소 · 베스트 소비',
    defaultColSpan: 2,
    isDefault: true,
    createData: () => ({
      rows: [
        { label: '올해의 노래', value: '' },
        { label: '올해의 책/영화', value: '' },
        { label: '올해의 장소', value: '' },
        { label: '베스트 소비', value: '' },
      ],
    }),
  },
  {
    presetId: 'top3-proud',
    category: 'retrospect',
    type: 'list',
    code: '2026-05',
    title: '가장 잘한 일 TOP 3',
    subtitle: '올해 스스로를 칭찬해주고 싶은 순간들',
    defaultColSpan: 2,
    createData: () => ({
      checkable: false,
      items: [
        { id: uid('i'), text: '' },
        { id: uid('i'), text: '' },
        { id: uid('i'), text: '' },
      ],
    }),
  },
  {
    presetId: 'growth',
    category: 'retrospect',
    type: 'long-text',
    code: '2026-06',
    title: '올해의 성장 & 배움',
    subtitle: '작년의 나와 비교해 달라진 점은?',
    defaultColSpan: 2,
    createData: () => ({ text: '' }),
  },
  {
    presetId: 'regrets',
    category: 'retrospect',
    type: 'list',
    code: '2026-07',
    title: '아쉬웠던 점 / 놓아준 것',
    subtitle: '내년에는 다르게 해보고 싶은 것들',
    defaultColSpan: 1,
    createData: () => ({
      checkable: false,
      items: [
        { id: uid('i'), text: '' },
        { id: uid('i'), text: '' },
      ],
    }),
  },
  {
    presetId: 'thanks',
    category: 'retrospect',
    type: 'list',
    code: '2026-08',
    title: '고마웠던 사람',
    subtitle: '올해 곁을 지켜준 고마운 이름들',
    defaultColSpan: 1,
    createData: () => ({
      checkable: false,
      items: [
        { id: uid('i'), text: '' },
        { id: uid('i'), text: '' },
      ],
    }),
  },
  {
    presetId: 'kpt',
    category: 'retrospect',
    type: 'awards',
    code: '2026-09',
    title: 'KPT 회고',
    subtitle: 'Keep(유지) · Problem(아쉬움) · Try(시도)',
    defaultColSpan: 2,
    createData: () => ({
      rows: [
        { label: 'KEEP', value: '' },
        { label: 'PROBLEM', value: '' },
        { label: 'TRY', value: '' },
      ],
    }),
  },

  // === 2027 내년 계획 (Plan) ===
  {
    presetId: 'next-theme',
    category: 'plan',
    type: 'short-text',
    code: '2027-01',
    title: '2027 나의 테마',
    subtitle: '내년을 관통하는 한 단어 또는 슬로건',
    defaultColSpan: 1,
    createData: () => ({ text: '' }),
  },
  {
    presetId: 'next-goals',
    category: 'plan',
    type: 'list',
    code: '2027-02',
    title: '2027 핵심 목표',
    subtitle: '내년에 꼭 이루고 싶은 목표 체크리스트',
    defaultColSpan: 2,
    isDefault: true,
    createData: () => ({
      checkable: true,
      items: [
        { id: uid('g'), text: '', checked: false },
        { id: uid('g'), text: '', checked: false },
        { id: uid('g'), text: '', checked: false },
      ],
    }),
  },
  {
    presetId: 'more-less',
    category: 'plan',
    type: 'two-column',
    code: '2027-03',
    title: 'MORE & LESS',
    subtitle: '내년에 더할 것과 줄일 것',
    defaultColSpan: 2,
    isDefault: true,
    createData: () => ({
      leftLabel: 'MORE (+)',
      rightLabel: 'LESS (−)',
      leftItems: ['', ''],
      rightItems: ['', ''],
    }),
  },
  {
    presetId: 'routine',
    category: 'plan',
    type: 'list',
    code: '2027-04',
    title: '매일·매주의 루틴',
    subtitle: '작지만 꾸준히 지킬 습관',
    defaultColSpan: 1,
    createData: () => ({
      checkable: true,
      items: [
        { id: uid('r'), text: '', checked: false },
        { id: uid('r'), text: '', checked: false },
      ],
    }),
  },
  {
    presetId: 'quarters',
    category: 'plan',
    type: 'awards',
    code: '2027-05',
    title: '2027 분기별 계획',
    subtitle: 'Q1 ~ Q4 계절별 마일스톤',
    defaultColSpan: 2,
    createData: () => ({
      rows: [
        { label: 'Q1 (봄)', value: '' },
        { label: 'Q2 (여름)', value: '' },
        { label: 'Q3 (가을)', value: '' },
        { label: 'Q4 (겨울)', value: '' },
      ],
    }),
  },
  {
    presetId: 'bucket-list',
    category: 'plan',
    type: 'list',
    code: '2027-06',
    title: '2027 버킷리스트',
    subtitle: '가보고 싶은 곳, 해보고 싶은 도전',
    defaultColSpan: 1,
    createData: () => ({
      checkable: true,
      items: [
        { id: uid('b'), text: '', checked: false },
        { id: uid('b'), text: '', checked: false },
      ],
    }),
  },
  {
    presetId: 'letter',
    category: 'plan',
    type: 'long-text',
    code: '2027-07',
    title: '2027년 12월의 나에게',
    subtitle: '1년 뒤 이 영수증을 다시 볼 나에게 남기는 한 마디',
    defaultColSpan: 2,
    createData: () => ({ text: '' }),
  },
];

export function createSectionFromPreset(preset: SectionPreset): SectionItem {
  return {
    id: uid(preset.presetId),
    presetId: preset.presetId,
    category: preset.category,
    type: preset.type,
    code: preset.code,
    title: preset.title,
    subtitle: preset.subtitle,
    colSpan: preset.defaultColSpan,
    data: preset.createData(),
  };
}

export function createDefaultSections(): SectionItem[] {
  return SECTION_PRESETS.filter((p) => p.isDefault).map(createSectionFromPreset);
}

export function createSampleSections(): SectionItem[] {
  return [
    {
      id: 'sample-one-line',
      presetId: 'one-line',
      category: 'retrospect',
      type: 'short-text',
      code: '2026-01',
      title: '올해의 한 줄 요약',
      subtitle: '2026년을 한 문장으로 정리한다면?',
      colSpan: 2,
      data: { text: '새로운 도전을 미루지 않고 끝까지 완주해낸 한 해' },
    },
    {
      id: 'sample-keywords',
      presetId: 'keywords',
      category: 'retrospect',
      type: 'tags',
      code: '2026-02',
      title: '올해의 키워드',
      subtitle: '나를 대표하는 키워드 3~5개',
      colSpan: 1,
      data: { tags: ['성장', '러닝', '여유', '기록'] },
    },
    {
      id: 'sample-score',
      presetId: 'score',
      category: 'retrospect',
      type: 'rating',
      code: '2026-03',
      title: '2026 만족도',
      subtitle: '올해 나에게 주는 점수',
      colSpan: 1,
      data: { score: 88, maxScore: 100, note: '건강과 일의 균형을 조금씩 찾았다' },
    },
    {
      id: 'sample-awards',
      presetId: 'awards',
      category: 'retrospect',
      type: 'awards',
      code: '2026-04',
      title: '2026 취향 어워즈',
      subtitle: '올해의 노래 · 책/영화 · 장소 · 베스트 소비',
      colSpan: 2,
      data: {
        rows: [
          { label: '올해의 노래', value: 'Love wins all' },
          { label: '올해의 책/영화', value: '인사이드 아웃 2' },
          { label: '올해의 장소', value: '교토 철학의 길' },
          { label: '베스트 소비', value: '러닝화 & 노이즈캔슬링 이어폰' },
        ],
      },
    },
    {
      id: 'sample-next-goals',
      presetId: 'next-goals',
      category: 'plan',
      type: 'list',
      code: '2027-02',
      title: '2027 핵심 목표',
      subtitle: '내년에 꼭 이루고 싶은 목표 체크리스트',
      colSpan: 2,
      data: {
        checkable: true,
        items: [
          { id: 'sg-1', text: '하프 마라톤 완주하기', checked: false },
          { id: 'sg-2', text: '사이드 프로젝트 1개 직접 출시하기', checked: false },
          { id: 'sg-3', text: '한 달에 책 2권 읽고 짧은 메모 남기기', checked: false },
        ],
      },
    },
    {
      id: 'sample-more-less',
      presetId: 'more-less',
      category: 'plan',
      type: 'two-column',
      code: '2027-03',
      title: 'MORE & LESS',
      subtitle: '내년에 더할 것과 줄일 것',
      colSpan: 2,
      data: {
        leftLabel: 'MORE (+)',
        rightLabel: 'LESS (−)',
        leftItems: ['아침 산책 & 스트레칭', '소중한 사람들과의 저녁 식사'],
        rightItems: ['새벽까지 무의미한 스크롤', '완벽주의로 미루는 습관'],
      },
    },
  ];
}
