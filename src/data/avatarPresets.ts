import type { AvatarPreset } from '../types/models';

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'preset-hiker', label: '百岳山友', iconName: 'mountain', bgColor: '#047857' },
  { id: 'preset-runner', label: '馬拉松', iconName: 'footprints', bgColor: '#1D4ED8' },
  { id: 'preset-harco', label: 'HYROX', iconName: 'flame', bgColor: '#B45309' },
  { id: 'preset-lifter', label: '重訓', iconName: 'dumbbell', bgColor: '#3F3F46' },
  { id: 'preset-trail', label: '越野山林', iconName: 'trees', bgColor: '#15803D' },
  { id: 'preset-cyclist', label: '公路單車', iconName: 'bike', bgColor: '#0369A1' },
  { id: 'preset-swimmer', label: '鐵人三項', iconName: 'waves', bgColor: '#1E40AF' },
  { id: 'preset-bolt', label: '配速列車', iconName: 'zap', bgColor: '#FC4C02' },
  { id: 'preset-badminton', label: '目標挑戰', iconName: 'target', bgColor: '#B91C1C' },
  { id: 'preset-camp', label: '野營紮營', iconName: 'tent', bgColor: '#4D7C0F' },
  { id: 'preset-sunrise', label: '方向定位', iconName: 'compass', bgColor: '#52525B' },
  { id: 'preset-trophy', label: '完賽紀錄', iconName: 'award', bgColor: '#18181B' },
];

export function getAvatarPresetById(id: string): AvatarPreset {
  return AVATAR_PRESETS.find((p) => p.id === id) ?? AVATAR_PRESETS[0];
}
