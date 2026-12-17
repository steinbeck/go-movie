import type { ComponentChildren } from 'preact';

interface IconProps {
  size?: number;
}

function Icon({ size = 22, stroke = false, children }: IconProps & { stroke?: boolean; children: ComponentChildren }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill={stroke ? 'none' : 'currentColor'}
      stroke={stroke ? 'currentColor' : 'none'}
      stroke-width={stroke ? 2 : 0}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {children}
    </svg>
  );
}

export const PlayIcon = (p: IconProps) => <Icon {...p}><path d="M8 5.5v13l11-6.5z" /></Icon>;
export const PauseIcon = (p: IconProps) => <Icon {...p}><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></Icon>;
export const FirstIcon = (p: IconProps) => <Icon {...p}><path d="M6 6h2v12H6zM19 6v12l-9-6z" /></Icon>;
export const PrevIcon = (p: IconProps) => <Icon {...p}><path d="M16 6v12l-9-6z" /></Icon>;
export const NextIcon = (p: IconProps) => <Icon {...p}><path d="M8 6v12l9-6z" /></Icon>;
export const LastIcon = (p: IconProps) => <Icon {...p}><path d="M5 6v12l9-6zM16 6h2v12h-2z" /></Icon>;
export const LoopIcon = (p: IconProps) => (
  <Icon {...p} stroke>
    <path d="M17 2l4 4-4 4" />
    <path d="M3 11V9a3 3 0 0 1 3-3h15" />
    <path d="M7 22l-4-4 4-4" />
    <path d="M21 13v2a3 3 0 0 1-3 3H3" />
  </Icon>
);
export const SoundIcon = (p: IconProps) => (
  <Icon {...p} stroke>
    <path d="M4 9v6h4l5 4V5L8 9z" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7" />
    <path d="M19 6a8.5 8.5 0 0 1 0 12" />
  </Icon>
);
export const MuteIcon = (p: IconProps) => (
  <Icon {...p} stroke>
    <path d="M4 9v6h4l5 4V5L8 9z" />
    <path d="M16 9.5l5 5M21 9.5l-5 5" />
  </Icon>
);
export const DownloadIcon = (p: IconProps) => (
  <Icon {...p} stroke>
    <path d="M12 4v11" />
    <path d="M7 10.5l5 5 5-5" />
    <path d="M5 20h14" />
  </Icon>
);
export const StarIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 2.5l2.9 6.1 6.6.7-4.9 4.5 1.4 6.6L12 17l-6 3.4 1.4-6.6-4.9-4.5 6.6-.7z" />
  </Icon>
);
