import { BoundedGoban, type Marker } from '@sabaki/shudan';
import '@sabaki/shudan/css/goban.css';
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Vertex } from '../sgf/types.ts';

interface Props {
  signMap: number[][];
  lastMove: Vertex | null;
  onTap: () => void;
}

export function Board({ signMap, lastMove, onTap }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const markerMap = useMemo(() => {
    const map: (Marker | null)[][] = signMap.map((row) => row.map(() => null));
    if (lastMove) map[lastMove[1]][lastMove[0]] = { type: 'circle' };
    return map;
  }, [signMap, lastMove]);

  return (
    <div class="board-box" ref={box}>
      {size.width > 0 && size.height > 0 && (
        <BoundedGoban
          maxWidth={size.width}
          maxHeight={size.height}
          signMap={signMap as (-1 | 0 | 1)[][]}
          markerMap={markerMap}
          showCoordinates={false}
          fuzzyStonePlacement
          animateStonePlacement
          onVertexClick={() => onTap()}
        />
      )}
    </div>
  );
}
