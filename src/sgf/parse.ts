import sgf from '@sabaki/sgf';
import type { Color, GameRecord, Move, Vertex } from './types.ts';

export class GameParseError extends Error {
  name = 'GameParseError';
}

type NodeData = Record<string, string[] | undefined>;

interface SgfNode {
  data: NodeData;
  children: SgfNode[];
}

const COLORS: Color[] = ['B', 'W'];

function first(data: NodeData, key: string): string | undefined {
  const value = data[key]?.[0]?.trim();
  return value ? value : undefined;
}

function parseNumber(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : undefined;
}

function onBoard([x, y]: Vertex, size: number): boolean {
  return x >= 0 && y >= 0 && x < size && y < size;
}

function toVertex(value: string, size: number): Vertex | null {
  if (value === '' || (value === 'tt' && size <= 19)) return null;
  const vertex = sgf.parseVertex(value) as Vertex;
  if (!onBoard(vertex, size)) throw new GameParseError(`Ungültige Koordinate „${value}“`);
  return vertex;
}

function setupVertices(values: string[] | undefined, size: number): Vertex[] {
  if (!values) return [];
  const vertices = values.flatMap((v) => sgf.parseCompressedVertices(v)) as Vertex[];
  for (const vertex of vertices) {
    if (!onBoard(vertex, size)) throw new GameParseError('Vorgabestein außerhalb des Bretts');
  }
  return vertices;
}

export function parseGame(text: string): GameRecord {
  // @sabaki/sgf liefert auch für beliebigen Text einen leeren Wurzelknoten
  if (!/\(\s*;/.test(text)) throw new GameParseError('Die Datei enthält keine Partie');
  let roots: SgfNode[];
  try {
    roots = sgf.parse(text) as unknown as SgfNode[];
  } catch (e) {
    throw new GameParseError(`SGF nicht lesbar: ${(e as Error).message}`);
  }
  const root = roots[0];
  if (!root) throw new GameParseError('Die Datei enthält keine Partie');

  const data = root.data;
  const sizeRaw = first(data, 'SZ');
  if (sizeRaw !== undefined && !/^\d+$/.test(sizeRaw)) {
    throw new GameParseError(`Brettgröße „${sizeRaw}“ wird nicht unterstützt`);
  }
  const size = sizeRaw === undefined ? 19 : Number.parseInt(sizeRaw, 10);
  if (size < 2 || size > 25) throw new GameParseError(`Brettgröße „${sizeRaw}“ wird nicht unterstützt`);

  const moves: Move[] = [];
  for (let node: SgfNode | undefined = root; node; node = node.children[0]) {
    for (const color of COLORS) {
      const value = node.data[color]?.[0];
      if (value !== undefined) moves.push({ color, vertex: toVertex(value.trim(), size) });
    }
  }

  const handicap = parseNumber(first(data, 'HA')) ?? 0;
  return {
    size,
    setup: { black: setupVertices(data.AB, size), white: setupVertices(data.AW, size) },
    moves,
    meta: {
      black: { name: first(data, 'PB') ?? 'Schwarz', rank: first(data, 'BR') },
      white: { name: first(data, 'PW') ?? 'Weiß', rank: first(data, 'WR') },
      date: first(data, 'DT') ?? first(data, 'DTX'),
      event: first(data, 'EV'),
      round: first(data, 'RO'),
      place: first(data, 'PC'),
      result: first(data, 'RE'),
      komi: parseNumber(first(data, 'KM')),
      handicap: Math.max(0, Math.round(handicap)),
      source: first(data, 'SO'),
    },
  };
}
