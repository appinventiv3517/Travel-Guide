import { useState, type CSSProperties } from 'react';

import { objects, objectUrl, type ObjectId } from '@/data/objects';
import { ease } from '@/theme/tokens';

type Props = {
  id: ObjectId;
  /** The longer side, as any CSS length. */
  size: string;
  /** Empty when nearby text already names it. */
  alt?: string;
  /** Only its outline, for something not found yet. */
  ghost?: boolean;
  eager?: boolean;
  shadow?: string;
  style?: CSSProperties;
};

/** An object photographed on its own, with nothing behind it. If the file is missing, a plain disc holds its place. */
export function Cutout({ id, size, alt = '', ghost, eager, shadow = 'drop-shadow(0 22px 20px rgba(20,18,15,.32))', style }: Props) {
  const [failed, setFailed] = useState(false);
  const { width, height } = objects[id];
  const wide = width >= height;
  const box: CSSProperties = { display: 'block', aspectRatio: `${width} / ${height}`, [wide ? 'width' : 'height']: size, [wide ? 'height' : 'width']: 'auto', maxWidth: 'none' };
  if (failed) return <span role={alt ? 'img' : undefined} aria-label={alt || undefined} style={{ ...box, borderRadius: '50%', background: 'rgba(143,179,164,.45)', ...style }} />;
  return (
    <img
      src={objectUrl(id)}
      alt={alt}
      width={width}
      height={height}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      style={{ ...box, filter: ghost ? 'brightness(0) opacity(.42)' : `brightness(1) opacity(1) ${shadow}`, transition: `filter 1.1s ${ease.out}`, ...style }}
    />
  );
}
