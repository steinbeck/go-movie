import sgf from '@sabaki/sgf';
import { buildPositions, IllegalMoveError } from '../../src/engine/positions.ts';
import type { IndexEntry } from '../../src/library/types.ts';
import { GameParseError, parseGame } from '../../src/sgf/parse.ts';
import type { GameRecord } from '../../src/sgf/types.ts';
import { normalizeDate } from './dates.ts';

export const MIN_MOVES = 60;

export class RejectedGame extends Error {
  name = 'RejectedGame';
}

export interface NormalizeOptions {
  id: string;
  sourceUrl: string;
  /** für Dateien ohne DT/DTX, z.B. die AlphaGo-Selbstspiele */
  defaultDate?: string;
  /** Schreibweisen vereinheitlichen, z.B. „Alphago“ → „AlphaGo“ */
  displayNames?: Record<string, string>;
}

export interface NormalizedGame {
  sgf: string;
  entry: Omit<IndexEntry, 'collections'> & { place?: string };
}

interface TreeNode {
  id: number;
  data: Record<string, string[]>;
  parentId: number | null;
  children: TreeNode[];
}

export function normalizeGame(text: string, opts: NormalizeOptions): NormalizedGame {
  if (/US\[[^\]]*GoGoD/i.test(text)) throw new RejectedGame('aus GoGoD abgeleitet');

  let record: GameRecord;
  try {
    record = parseGame(text);
  } catch (e) {
    if (e instanceof GameParseError) throw new RejectedGame(e.message);
    throw e;
  }
  if (record.size !== 19) throw new RejectedGame(`Brettgröße ${record.size}`);
  if (record.moves.length < MIN_MOVES) throw new RejectedGame(`nur ${record.moves.length} Züge`);
  try {
    buildPositions(record);
  } catch (e) {
    if (e instanceof IllegalMoveError) throw new RejectedGame(e.message);
    throw e;
  }
  const when = normalizeDate(record.meta.date) ?? normalizeDate(opts.defaultDate);
  if (!when) throw new RejectedGame('kein Datum');

  const meta = record.meta;
  const names = opts.displayNames ?? {};
  const black = names[meta.black.name] ?? meta.black.name;
  const white = names[meta.white.name] ?? meta.white.name;

  const rootData: Record<string, string[]> = { GM: ['1'], FF: ['4'], CA: ['UTF-8'], SZ: ['19'] };
  const put = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== '') rootData[key] = [String(value)];
  };
  put('PB', black);
  put('BR', meta.black.rank);
  put('PW', white);
  put('WR', meta.white.rank);
  put('EV', meta.event);
  put('RO', meta.round);
  put('DT', when.date);
  put('PC', meta.place);
  put('KM', meta.komi);
  if (meta.handicap > 0) put('HA', meta.handicap);
  put('RE', meta.result);
  if (record.setup.black.length > 0) rootData.AB = record.setup.black.map((v) => sgf.stringifyVertex(v));
  if (record.setup.white.length > 0) rootData.AW = record.setup.white.map((v) => sgf.stringifyVertex(v));
  put('SO', opts.sourceUrl);

  const root: TreeNode = { id: 0, data: rootData, parentId: null, children: [] };
  let parent = root;
  record.moves.forEach((move, i) => {
    const value = move.vertex ? sgf.stringifyVertex(move.vertex) : '';
    const node: TreeNode = { id: i + 1, data: { [move.color]: [value] }, parentId: parent.id, children: [] };
    parent.children.push(node);
    parent = node;
  });

  // Kopf in einer Zeile, danach zehn Züge pro Zeile
  const output = sgf
    .stringify([root] as never, { linebreak: '', indent: '' })
    .replace(/;[BW]\[/, '\n$&')
    .replace(/(?:;[BW]\[[a-s]{0,2}\]){10}(?!\))/g, '$&\n');

  return {
    sgf: output,
    entry: {
      id: opts.id,
      black,
      blackRank: meta.black.rank,
      white,
      whiteRank: meta.white.rank,
      date: when.date,
      year: when.year,
      event: meta.event,
      round: meta.round,
      place: meta.place,
      result: meta.result,
      komi: meta.komi,
      handicap: meta.handicap,
      moves: record.moves.length,
      source: opts.sourceUrl,
    },
  };
}
