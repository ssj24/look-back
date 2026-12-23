export type SectionCategory = 'retrospect' | 'plan' | 'custom';

export type SectionType =
  | 'short-text'
  | 'long-text'
  | 'list'
  | 'tags'
  | 'rating'
  | 'balance'
  | 'awards'
  | 'two-column';

export interface AwardRow {
  label: string;
  value: string;
}

export interface ListEntry {
  id: string;
  text: string;
  checked?: boolean;
}

export interface ShortTextData {
  text: string;
}

export interface LongTextData {
  text: string;
}

export interface ListData {
  items: ListEntry[];
  checkable?: boolean;
}

export interface TagsData {
  tags: string[];
}

export interface RatingData {
  score: number;
  maxScore: number;
  note: string;
  touched?: boolean;
}

export interface BalanceEntry {
  label: string;
  score: number;
}

export interface BalanceData {
  items: BalanceEntry[];
  touched?: boolean;
}

export interface AwardsData {
  rows: AwardRow[];
}

export interface TwoColumnData {
  leftLabel: string;
  rightLabel: string;
  leftItems: string[];
  rightItems: string[];
}

export type SectionData =
  | ShortTextData
  | LongTextData
  | ListData
  | TagsData
  | RatingData
  | BalanceData
  | AwardsData
  | TwoColumnData;

export interface SectionItem {
  id: string;
  presetId?: string;
  category: SectionCategory;
  type: SectionType;
  code: string;
  title: string;
  subtitle?: string;
  colSpan: 1 | 2;
  hiddenInExport?: boolean;
  data: SectionData;
}

export interface SectionPreset {
  presetId: string;
  category: SectionCategory;
  type: SectionType;
  code: string;
  title: string;
  subtitle: string;
  defaultColSpan: 1 | 2;
  isDefault?: boolean;
  createData: () => SectionData;
}

export interface ReceiptBoard {
  year: number;
  nextYear: number;
  nickname: string;
  orderNo: string;
  createdDate: string;
  sections: SectionItem[];
  hideEmptyInExport: boolean;
  showServiceUrlInExport: boolean;
  showStampInExport: boolean;
}

export type ExportRatio = 'poster' | 'story' | 'feed';
export type ExportThemeMode = 'auto' | 'light' | 'dark';
