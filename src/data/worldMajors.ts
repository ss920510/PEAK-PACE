export interface WorldMajorEntry {
  id: string;
  name: string;
  englishName: string;
  city: string;
  typicalMonth: string;
}

export const WORLD_MARATHON_MAJORS: WorldMajorEntry[] = [
  {
    id: 'major-tokyo',
    name: '東京馬拉松',
    englishName: 'Tokyo Marathon',
    city: '日本 東京',
    typicalMonth: '3 月',
  },
  {
    id: 'major-boston',
    name: '波士頓馬拉松',
    englishName: 'Boston Marathon',
    city: '美國 波士頓',
    typicalMonth: '4 月',
  },
  {
    id: 'major-london',
    name: '倫敦馬拉松',
    englishName: 'London Marathon',
    city: '英國 倫敦',
    typicalMonth: '4 月',
  },
  {
    id: 'major-sydney',
    name: '雪梨馬拉松',
    englishName: 'Sydney Marathon',
    city: '澳洲 雪梨',
    typicalMonth: '8–9 月',
  },
  {
    id: 'major-berlin',
    name: '柏林馬拉松',
    englishName: 'Berlin Marathon',
    city: '德國 柏林',
    typicalMonth: '9 月',
  },
  {
    id: 'major-chicago',
    name: '芝加哥馬拉松',
    englishName: 'Chicago Marathon',
    city: '美國 芝加哥',
    typicalMonth: '10 月',
  },
  {
    id: 'major-nyc',
    name: '紐約馬拉松',
    englishName: 'New York City Marathon',
    city: '美國 紐約',
    typicalMonth: '11 月',
  },
];
