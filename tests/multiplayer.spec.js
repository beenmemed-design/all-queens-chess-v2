const { test, expect } = require('@playwright/test');

test('shows online room controls while preserving the local starting game', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#board .cell')).toHaveCount(25);
  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#onlineCreateBtn')).toBeVisible();
  await expect(page.locator('#onlineJoinBtn')).toBeVisible();
  await expect(page.locator('#onlineCopyBtn')).toBeHidden();
  await expect(page.locator('#onlineLeaveBtn')).toBeHidden();
  await expect(page.locator('#onlineUrl')).toHaveAttribute('type', 'url');
  await expect(page.locator('#onlineAnonKey')).toHaveAttribute('type', 'password');
  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  await expect(page.locator('#timeControlSelect')).toHaveValue('3+5');
  await expect(page.locator('#timeControlSelect option')).toHaveCount(4);
  await expect(page.locator('#clockA')).toHaveText('03:00');
  await expect(page.locator('#clockB')).toHaveText('03:00');
});

test('validates online setup fields before making a network request', async ({ page }) => {
  await page.goto('/');
  await page.locator('#onlineName').fill('Mo');
  await page.locator('#onlineCreateBtn').click();
  await expect(page.locator('#onlineMessage')).toContainText('Geçerli Supabase Project URL');
  await expect(page.locator('#board .piece')).toHaveCount(12);
});

test('shared server rules create the expected initial position', async () => {
  const { initialGameState } = await import('../supabase/functions/_shared/game-rules.mjs');
  const state = initialGameState();
  expect(state.board).toHaveLength(25);
  expect(state.board.filter((piece) => piece === 'A')).toHaveLength(6);
  expect(state.board.filter((piece) => piece === 'B')).toHaveLength(6);
  expect(state.turn).toBe('A');
});

test('server rules accept a legal move and advance the turn', async () => {
  const { initialGameState, validatePlayerMove } = await import('../supabase/functions/_shared/game-rules.mjs');
  const next = validatePlayerMove(initialGameState(), 'A', 10, 11);
  expect(next.board[10]).toBeNull();
  expect(next.board[11]).toBe('A');
  expect(next.turn).toBe('B');
  expect(next.moves).toHaveLength(1);
  expect(next.history).toHaveLength(1);
});

test('server rules reject the wrong player and opponent pieces', async () => {
  const { initialGameState, validatePlayerMove } = await import('../supabase/functions/_shared/game-rules.mjs');
  expect(() => validatePlayerMove(initialGameState(), 'B', 10, 11)).toThrow('NOT_YOUR_TURN');
  expect(() => validatePlayerMove(initialGameState(), 'A', 0, 1)).toThrow('NOT_YOUR_PIECE');
});

test('server rules reject occupied, blocked and non-queen destinations', async () => {
  const { initialGameState, validatePlayerMove } = await import('../supabase/functions/_shared/game-rules.mjs');
  const state = initialGameState();
  expect(() => validatePlayerMove(state, 'A', 10, 14)).toThrow('ILLEGAL_MOVE');
  expect(() => validatePlayerMove(state, 'A', 10, 0)).toThrow('ILLEGAL_MOVE');
  expect(() => validatePlayerMove(state, 'A', 10, 7)).toThrow('ILLEGAL_MOVE');
});

test('server rules reject moves after a finished game', async () => {
  const { initialGameState, validatePlayerMove } = await import('../supabase/functions/_shared/game-rules.mjs');
  const state = initialGameState();
  state.winner = 'A';
  expect(() => validatePlayerMove(state, 'A', 10, 11)).toThrow('GAME_ALREADY_FINISHED');
});

test('server rules do not mutate the persisted input state', async () => {
  const { initialGameState, validatePlayerMove } = await import('../supabase/functions/_shared/game-rules.mjs');
  const state = initialGameState();
  const before = JSON.stringify(state);
  validatePlayerMove(state, 'A', 10, 11);
  expect(JSON.stringify(state)).toBe(before);
});
