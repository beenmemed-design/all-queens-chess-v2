export const BOARD_SIZE = 5;
export const START_CLASSIC = Object.freeze(['BABAB', '.....', 'A...B', '.....', 'ABABA']);

export function initialGameState() {
  return {
    board: START_CLASSIC.join('').split('').map((cell) => cell === '.' ? null : cell),
    turn: 'A',
    moves: [],
    history: [],
    lastMove: null,
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };
}

export function isCellIndex(value) {
  return Number.isInteger(value) && value >= 0 && value < BOARD_SIZE * BOARD_SIZE;
}

export function legalMoves(board, from) {
  if (!Array.isArray(board) || board.length !== 25 || !isCellIndex(from) || !board[from]) return [];
  const moves = [];
  const row = Math.floor(from / BOARD_SIZE);
  const col = from % BOARD_SIZE;
  for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
      const to = r * BOARD_SIZE + c;
      if (board[to] !== null) break;
      moves.push(to);
      r += dr;
      c += dc;
    }
  }
  return moves;
}

export function winningLines(board, side) {
  const lines = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
        const line = [];
        for (let step = 0; step < 4; step++) {
          const r = row + dr * step;
          const c = col + dc * step;
          if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) break;
          line.push(r * BOARD_SIZE + c);
        }
        if (line.length === 4 && line.every((index) => board[index] === side)) lines.push(line);
      }
    }
  }
  return lines;
}

function positionKey(board, turn) {
  return board.map((cell) => cell || '.').join('') + ':' + turn;
}

export function applyLegalMove(state, from, to) {
  if (!state || !Array.isArray(state.board) || state.board.length !== 25 ||
      !state.board.every((cell) => cell === null || cell === 'A' || cell === 'B') ||
      !['A','B'].includes(state.turn) || !isCellIndex(from) || !isCellIndex(to)) {
    throw new Error('INVALID_GAME_STATE_OR_MOVE');
  }
  if (state.winner || state.isDraw) throw new Error('GAME_ALREADY_FINISHED');
  const side = state.turn;
  if (state.board[from] !== side) throw new Error('NOT_YOUR_PIECE');
  if (!legalMoves(state.board, from).includes(to)) throw new Error('ILLEGAL_MOVE');

  const history = [...state.history, {
    board: state.board.slice(),
    turn: side,
    moves: state.moves.slice(),
    lastMove: state.lastMove ? { ...state.lastMove } : null
  }];
  const board = state.board.slice();
  board[to] = side;
  board[from] = null;
  const move = { n: state.moves.length + 1, p: side, from, to };
  const moves = [...state.moves, move];
  const lines = winningLines(board, side);
  if (lines.length) {
    return { board, turn: side, moves, history, lastMove: move, winner: side,
      winLines: lines, isDraw: false, drawReason: null };
  }

  const nextTurn = side === 'A' ? 'B' : 'A';
  if (!board.some((piece, index) => piece === nextTurn && legalMoves(board, index).length)) {
    return { board, turn: nextTurn, moves, history, lastMove: move, winner: null,
      winLines: [], isDraw: true, drawReason: 'stalemate' };
  }
  const key = positionKey(board, nextTurn);
  let repetitions = 1;
  for (const snapshot of history) {
    if (positionKey(snapshot.board, snapshot.turn) === key) repetitions++;
  }
  return { board, turn: nextTurn, moves, history, lastMove: move, winner: null,
    winLines: [], isDraw: repetitions >= 3, drawReason: repetitions >= 3 ? 'repetition' : null };
}

export function validatePlayerMove(state, playerSide, from, to) {
  if (playerSide !== state?.turn) throw new Error('NOT_YOUR_TURN');
  return applyLegalMove(state, from, to);
}
