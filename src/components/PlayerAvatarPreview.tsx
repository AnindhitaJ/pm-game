import { getProtagonistBustAsset } from '../data/assetManifest';
import type { PlayerProfile } from '../types/player';
import type { CharacterExpression } from '../types/vn';
import { PixelImage } from './common/PixelImage';

interface PlayerAvatarPreviewProps {
  profile: PlayerProfile;
  expression?: CharacterExpression;
  size?: 'sm' | 'md' | 'lg';
}

export function PlayerAvatarPreview({
  profile,
  expression = 'neutral',
  size = 'lg',
}: PlayerAvatarPreviewProps) {
  const asset = getProtagonistBustAsset(
    profile.gender,
    expression,
    profile.name
  );
  const dimClass =
    size === 'lg' ? 'h-32 w-32' : size === 'md' ? 'h-16 w-16' : 'h-9 w-9';

  return (
    <div
      className={`relative flex shrink-0 items-end justify-center overflow-hidden border-2 border-[#7252A5] bg-[#E8DDF3] shadow-[2px_2px_0px_#55505D] ${dimClass}`}
      aria-label={`Avatar ${profile.name}`}
    >
      <PixelImage
        src={asset.src}
        alt={asset.label}
        fallbackLabel={profile.name}
        fallbackSublabel={profile.gender}
        fallbackAccent="#7252A5"
        variant="avatar"
        className="h-full w-full object-contain object-bottom"
      />
    </div>
  );
}
