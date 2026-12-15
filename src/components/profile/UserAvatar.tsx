import { useState } from 'react';
import {
  Award,
  Bike,
  Compass,
  Dumbbell,
  Flame,
  Footprints,
  Mountain,
  Target,
  Tent,
  Trees,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { getAvatarPresetById } from '../../data/avatarPresets';
import type { AvatarPreset, UserProfile } from '../../types/models';

const PRESET_ICON_MAP: Record<AvatarPreset['iconName'], LucideIcon> = {
  mountain: Mountain,
  footprints: Footprints,
  flame: Flame,
  dumbbell: Dumbbell,
  trees: Trees,
  bike: Bike,
  waves: Waves,
  zap: Zap,
  target: Target,
  tent: Tent,
  compass: Compass,
  award: Award,
};

interface UserAvatarProps {
  user?: Pick<UserProfile, 'displayName' | 'avatarType' | 'avatarValue'> | null;
  fallbackName?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  title?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<UserAvatarProps['size']>,
  { box: string; icon: string }
> = {
  xs: { box: 'h-6 w-6', icon: 'h-3.5 w-3.5' },
  sm: { box: 'h-8 w-8', icon: 'h-4 w-4' },
  md: { box: 'h-9 w-9', icon: 'h-4 w-4' },
  lg: { box: 'h-12 w-12', icon: 'h-5 w-5' },
  xl: { box: 'h-16 w-16', icon: 'h-7 w-7' },
};

export function PresetAvatarIcon({
  iconName,
  className = 'h-4 w-4',
}: {
  iconName: AvatarPreset['iconName'];
  className?: string;
}) {
  const Icon = PRESET_ICON_MAP[iconName] ?? Mountain;
  return <Icon className={className} strokeWidth={1.9} />;
}

export function UserAvatar({
  user,
  fallbackName = '夥伴',
  size = 'md',
  className = '',
  title,
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const { box, icon } = SIZE_CLASSES[size];
  const label = title || user?.displayName || fallbackName;

  if (
    user?.avatarType === 'upload' &&
    user.avatarValue &&
    user.avatarValue.startsWith('data:image/') &&
    !imgFailed
  ) {
    return (
      <img
        src={user.avatarValue}
        alt={label}
        title={label}
        onError={() => setImgFailed(true)}
        className={`${box} shrink-0 rounded-full object-cover ring-1 ring-white ${className}`}
      />
    );
  }

  const preset = getAvatarPresetById(user?.avatarValue || 'preset-hiker');

  return (
    <div
      title={label}
      aria-label={label}
      style={{ backgroundColor: preset.bgColor }}
      className={`${box} inline-flex shrink-0 select-none items-center justify-center rounded-full text-white ring-1 ring-white ${className}`}
    >
      <PresetAvatarIcon iconName={preset.iconName} className={icon} />
    </div>
  );
}
