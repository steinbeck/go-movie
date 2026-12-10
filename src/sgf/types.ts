export type Vertex = [x: number, y: number];
export type Color = 'B' | 'W';

export interface Move {
  color: Color;
  /** null bedeutet Passen */
  vertex: Vertex | null;
}

export interface PlayerInfo {
  name: string;
  rank?: string;
}

export interface GameMeta {
  black: PlayerInfo;
  white: PlayerInfo;
  date?: string;
  event?: string;
  round?: string;
  place?: string;
  result?: string;
  komi?: number;
  handicap: number;
  source?: string;
}

export interface GameRecord {
  size: number;
  setup: { black: Vertex[]; white: Vertex[] };
  moves: Move[];
  meta: GameMeta;
}
