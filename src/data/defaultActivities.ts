import type { PeakInfo, SportCategory } from '../types/models';

export interface DefaultActivitySeed {
  id: string;
  title: string;
  category: SportCategory;
  customSportName: string | null;
  peakInfo: PeakInfo | null;
  eventDate: Date;
  endDate: Date | null;
  registrationDeadline: Date | null;
  location: string;
  locationUrl: string | null;
  description: string;
  completed: boolean;
  completionNote: string | null;
  completedAt: Date | null;
  defaultCreatorRsvp?: 'going' | 'maybe';
}

export function getDefaultActivitySeeds(): DefaultActivitySeed[] {
  return [
    {
      id: 'act-2026-mianyue',
      title: '阿里山眠月線',
      category: 'hiking',
      customSportName: null,
      peakInfo: {
        group: 'custom',
        name: '阿里山眠月線',
        county: '嘉義縣阿里山鄉',
      },
      eventDate: new Date(2026, 11, 9, 7, 0),
      endDate: new Date(2026, 11, 10, 17, 0),
      registrationDeadline: null,
      location: '嘉義縣阿里山鄉 沼平車站',
      locationUrl: null,
      description: '12/9–12/10 兩天一夜眠月線完登',
      completed: true,
      completionNote: '12/9–12/10 兩天一夜完登',
      completedAt: new Date(2026, 11, 10, 17, 0),
      defaultCreatorRsvp: 'going',
    },
    {
      id: 'act-2027-yuanzui',
      title: '大年初一 鳶嘴山',
      category: 'hiking',
      customSportName: null,
      peakInfo: {
        group: 'custom',
        name: '鳶嘴山',
        county: '臺中市和平區',
      },
      eventDate: new Date(2027, 1, 6, 7, 0),
      endDate: null,
      registrationDeadline: null,
      location: '台中和平區 鳶嘴山登山口',
      locationUrl: null,
      description: '2027 農曆正月初一走春開爬',
      completed: false,
      completionNote: null,
      completedAt: null,
      defaultCreatorRsvp: 'going',
    },
    {
      id: 'act-2027-hyrox-kh',
      title: 'HYROX 高雄展覽館',
      category: 'harco',
      customSportName: null,
      peakInfo: null,
      eventDate: new Date(2027, 5, 12, 8, 0),
      endDate: new Date(2027, 5, 13, 18, 0),
      registrationDeadline: null,
      location: '高雄展覽館',
      locationUrl: null,
      description: '6/12–6/13 兩日賽程',
      completed: false,
      completionNote: null,
      completedAt: null,
      defaultCreatorRsvp: 'going',
    },
    {
      id: 'act-2027-sunmoonlake',
      title: '泳渡日月潭',
      category: 'other',
      customSportName: '泳渡',
      peakInfo: null,
      eventDate: new Date(2027, 8, 20, 7, 30),
      endDate: null,
      registrationDeadline: null,
      location: '南投魚池鄉 日月潭',
      locationUrl: null,
      description: '日期依 2027 主辦單位最終公告微調',
      completed: false,
      completionNote: null,
      completedAt: null,
      defaultCreatorRsvp: 'maybe',
    },
    {
      id: 'act-2027-taichung-mara',
      title: '麗晨臺中國際馬拉松',
      category: 'marathon',
      customSportName: null,
      peakInfo: null,
      eventDate: new Date(2027, 11, 5, 6, 0),
      endDate: null,
      registrationDeadline: null,
      location: '台中中央球場',
      locationUrl: null,
      description: '日期暫定（參考往年 12 月初），待官方公告後更新',
      completed: false,
      completionNote: null,
      completedAt: null,
    },
    {
      id: 'act-2028-tokyo-mara',
      title: '東京馬拉松 2028',
      category: 'marathon',
      customSportName: null,
      peakInfo: null,
      eventDate: new Date(2028, 2, 5, 9, 10),
      endDate: null,
      registrationDeadline: new Date(2027, 7, 31, 23, 59),
      location: '日本東京',
      locationUrl: null,
      description: '預計 2027 年 8 月開放一般抽籤，別忘記抽！',
      completed: false,
      completionNote: null,
      completedAt: null,
      defaultCreatorRsvp: 'going',
    },
  ];
}
