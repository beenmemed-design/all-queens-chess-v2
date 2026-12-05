import test from 'node:test';
import assert from 'node:assert/strict';
import { initialGameState, legalMoves, validatePlayerMove } from '../supabase/functions/_shared/game-rules.mjs';

test('creates the classic 5x5 starting position with six pieces per side', () => {
  const state = initialGameState();
  assert.equal(state.board.length, 25);
  assert.equal(state.board.filter((piece) => piece === 'A').length, 6);
  assert.equal(state.board.filter((piece) => piece === 'B').length, 6);
  assert.equal(state.turn, 'A');
});

test('generates queen-like moves and stops at occupied squares', () => {
  const state = initialGameState();
  assert.ok(legalMoves(state.board, 10).includes(11));
  assert.ok(!legalMoves(state.board, 10).includes(14));
});

test('accepts a legal move and advances the turn exactly once', () => {
  const next = validatePlayerMove(initialGameState(), 'A', 10, 11);
  assert.equal(next.board[10], null);
  assert.equal(next.board[11], 'A');
  assert.equal(next.turn, 'B');
  assert.equal(next.moves.length, 1);
  assert.equal(next.history.length, 1);
});

test('rejects a player who does not own the current turn', () => {
  assert.throws(() => validatePlayerMove(initialGameState(), 'B', 0, 5), /NOT_YOUR_TURN/);
});

test('rejects an occupied destination and a blocked or non-queen move', () => {
  const state = initialGameState();
  assert.throws(() => validatePlayerMove(state, 'A', 10, 14), /ILLEGAL_MOVE/);
  assert.throws(() => validatePlayerMove(state, 'A', 10, 0), /ILLEGAL_MOVE/);
});

test('rejects a move from an opponent piece', () => {
  assert.throws(() => validatePlayerMove(initialGameState(), 'A', 0, 1), /NOT_YOUR_PIECE/);
});

test('rejects moves after a completed game', () => {
  const state = initialGameState();
  state.winner = 'A';
  assert.throws(() => validatePlayerMove(state, 'A', 10, 11), /GAME_ALREADY_FINISHED/);
});

test('does not mutate the previously persisted state when applying a move', () => {
  const state = initialGameState();
  const before = JSON.stringify(state);
  validatePlayerMove(state, 'A', 10, 11);
  assert.equal(JSON.stringify(state), before);
});
