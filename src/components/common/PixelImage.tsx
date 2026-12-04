import { useEffect, useState } from 'react';

interface PixelImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  fallbackSublabel?: string;
  fallbackAccent?: string;
  className?: string;
  variant?: 'background' | 'bust' | 'avatar' | 'item';
}

export function PixelImage({
  src,
  alt,
  fallbackLabel,
  fallbackSublabel,
  fallbackAccent = '#7252A5',
  className = '',
  variant = 'avatar',
}: PixelImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    if (variant === 'background') {
      return (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden ${className}`}
          style={{
            background: `linear-gradient(135deg, ${fallbackAccent}55 0%, #E8DDF3 48%, #FFF5E8 100%)`,
          }}
        >
          {/* Subtle pixel grid texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, #7252A5 1px, transparent 1px), linear-gradient(to bottom, #7252A5 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <div className="relative z-10 border-4 border-[#7252A5] bg-[#FFF5E8]/92 px-6 py-4 text-center shadow-[4px_4px_0px_#55505D]">
            <div className="text-xs font-extrabold tracking-widest text-[#7252A5] uppercase">
              Pixel Art Scene Placeholder
            </div>
            <div className="mt-1 text-lg font-black text-[#55505D]">
              {fallbackLabel}
            </div>
            {fallbackSublabel && (
              <div className="mt-0.5 text-xs font-semibold text-[#A77E62]">
                {fallbackSublabel}
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center border-2 border-[#7252A5] bg-[#FFF5E8] p-2 text-center shadow-[3px_3px_0px_#55505D] ${className}`}
      >
        <div
          className="h-3 w-3 border border-[#55505D]"
          style={{ backgroundColor: fallbackAccent }}
        />
        <span className="mt-1 text-[11px] font-extrabold leading-tight text-[#55505D]">
          {fallbackLabel}
        </span>
        {fallbackSublabel && (
          <span className="text-[9px] font-semibold text-[#7252A5]">
            {fallbackSublabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={className}
      style={{ imageRendering: 'pixelated' }}
      draggable={false}
    />
  );
}
