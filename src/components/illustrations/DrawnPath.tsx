import { Path } from 'react-native-svg';

import { useReducedMotion } from '@/hooks/useReducedMotion';

type Props = {
  d: string;
  length: number;
  /** Pixels of the path to show, measured from its start. */
  drawn: number;
  stroke: string;
  strokeWidth: number;
  duration?: number;
  delay?: number;
};

/** A route line that inks itself in whenever `drawn` changes. */
export function DrawnPath({ d, length, drawn, stroke, strokeWidth, duration = 900, delay = 0 }: Props) {
  const reduced = useReducedMotion();
  const total = Math.ceil(length) + 2;
  // Stroke transitions are plain CSS. PathProps has no `style`, though the web renderer applies it.
  const style = {
    strokeDashoffset: total - drawn,
    opacity: drawn <= 0 ? 0 : 1,
    transitionProperty: 'stroke-dashoffset, opacity',
    transitionDuration: reduced ? '0ms' : `${duration}ms, 120ms`,
    transitionDelay: reduced ? '0ms' : `${delay}ms`,
    transitionTimingFunction: 'cubic-bezier(0.5, 0, 0.2, 1)',
  };
  return (
    <Path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={`${total} ${total}`}
      {...{ style }}
    />
  );
}
