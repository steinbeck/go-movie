import Board from '@sabaki/go-board';
import type { GameRecord, Vertex } from '../sgf/types.ts';

export interface Position {
  signMap: number[][];
  lastMove: Vertex | null;
  /** true, wenn der Zug, der zu dieser Stellung führte, ein Passen war */
  pass: boolean;
  capturedByBlack: number;
  capturedByWhite: number;
}

export class IllegalMoveError extends Error {
  name = 'IllegalMoveError';
  moveNumber: number;

  constructor(moveNumber: number, reason: string) {
    super(`Zug ${moveNumber} ist unzulässig (${reason})`);
    this.moveNumber = moveNumber;
  }
}

function snapshot(board: Board, lastMove: Vertex | null): Position {
  return {
    signMap: board.signMap,
    lastMove,
    pass: false,
    capturedByBlack: board.getCaptures(1),
    capturedByWhite: board.getCaptures(-1),
  };
}

/** positions[0] ist die Ausgangsstellung, positions[n] die Stellung nach Zug n. */
export function buildPositions(record: GameRecord): Position[] {
  let board = Board.fromDimensions(record.size);
  for (const vertex of record.setup.black) board.set(vertex, 1);
  for (const vertex of record.setup.white) board.set(vertex, -1);

  const positions: Position[] = [snapshot(board, null)];
  record.moves.forEach((move, i) => {
    if (move.vertex === null) {
      positions.push({ ...positions[positions.length - 1], lastMove: null, pass: true });
      return;
    }
    const sign = move.color === 'B' ? 1 : -1;
    try {
      // ohne preventKo: die Ko-Sperre von go-board überdauert ein Passen
      board = board.makeMove(sign, move.vertex, { preventOverwrite: true, preventSuicide: true });
    } catch (e) {
      throw new IllegalMoveError(i + 1, (e as Error).message);
    }
    positions.push(snapshot(board, move.vertex));
  });
  return positions;
}
