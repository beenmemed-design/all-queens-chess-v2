const { test, expect } = require('@playwright/test');

function immediateWinningMoves(board, side) {
  const windows = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col <= 1; col++) {
      windows.push(Array.from({ length: 4 }, (_, i) => row * 5 + col + i));
    }
  }
  for (let col = 0; col < 5; col++) {
    for (let row = 0; row <= 1; row++) {
      windows.push(Array.from({ length: 4 }, (_, i) => (row + i) * 5 + col));
    }
  }
  for (let row = 0; row <= 1; row++) {
    for (let col = 0; col <= 1; col++) {
      windows.push(Array.from({ length: 4 }, (_, i) => (row + i) * 5 + col + i));
    }
    for (let col = 3; col < 5; col++) {
      windows.push(Array.from({ length: 4 }, (_, i) => (row + i) * 5 + col - i));
    }
  }

  const directions = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [-1, -1], [1, -1], [-1, 1]
  ];
  const wins = [];
  for (let from = 0; from < 25; from++) {
    if (board[from] !== side) continue;
    const fromRow = Math.floor(from / 5);
    const fromCol = from % 5;
    for (const [rowStep, colStep] of directions) {
      let row = fromRow + rowStep;
      let col = fromCol + colStep;
      while (row >= 0 && row < 5 && col >= 0 && col < 5 && board[row * 5 + col] === null) {
        const next = board.slice();
        next[row * 5 + col] = next[from];
        next[from] = null;
        if (windows.some((window) => window.every((index) => next[index] === side))) {
          wins.push({ from, to: row * 5 + col });
        }
        row += rowStep;
        col += colStep;
      }
    }
  }
  return wins;
}


function hasImmediateWinningMove(board, side) {
  return immediateWinningMoves(board, side).length > 0;
}
function hasWinningLine(board, side) {
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      for (const [rowStep, colStep] of directions) {
        const line = [];
        for (let step = 0; step < 4; step++) {
          const nextRow = row + rowStep * step;
          const nextCol = col + colStep * step;
          if (nextRow < 0 || nextRow >= 5 || nextCol < 0 || nextCol >= 5) break;
          line.push(nextRow * 5 + nextCol);
        }
        if (line.length === 4 && line.every((index) => board[index] === side)) return true;
      }
    }
  }
  return false;
}
function makeAiSave(sequence) {
  const rows = ['BABAB', '.....', 'A...B', '.....', 'ABABA'];
  let board = rows.join('').split('').map((cell) => cell === '.' ? null : cell);
  let turn = 'A';
  const moves = [];
  const history = [];

  for (const [from, to] of sequence) {
    const piece = board[from];
    if (piece !== turn || board[to] !== null) {
      throw new Error(`Illegal fixture move: ${turn} ${from}->${to}`);
    }
    const fromRow = Math.floor(from / 5);
    const fromCol = from % 5;
    const toRow = Math.floor(to / 5);
    const toCol = to % 5;
    const rowDelta = toRow - fromRow;
    const colDelta = toCol - fromCol;
    if (rowDelta !== 0 && colDelta !== 0 && Math.abs(rowDelta) !== Math.abs(colDelta)) {
      throw new Error(`Non-queen fixture move: ${from}->${to}`);
    }
    const rowStep = Math.sign(rowDelta);
    const colStep = Math.sign(colDelta);
    let row = fromRow + rowStep;
    let col = fromCol + colStep;
    while (row !== toRow || col !== toCol) {
      if (board[row * 5 + col] !== null) throw new Error(`Blocked fixture move: ${from}->${to}`);
      row += rowStep;
      col += colStep;
    }

    history.push({
      board: board.slice(),
      turn,
      moves: moves.slice(),
      lastMove: moves.length ? { ...moves[moves.length - 1] } : null
    });
    board[to] = piece;
    board[from] = null;
    if (hasWinningLine(board, piece)) throw new Error('Fixture reaches a win before the AI response');
    moves.push({ n: moves.length + 1, p: piece, from, to });
    turn = turn === 'A' ? 'B' : 'A';
    const positionKey = board.map((cell) => cell || '.').join('') + ':' + turn;
    let repetitions = 1;
    for (const snapshot of history) {
      const snapshotKey = snapshot.board.map((cell) => cell || '.').join('') + ':' + snapshot.turn;
      if (snapshotKey === positionKey) repetitions++;
    }
    if (repetitions >= 3) throw new Error('Fixture reaches a third repetition before the AI response');
  }

  return {
    schemaVersion: 1,
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'ai',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn,
    history,
    moves,
    lastMove: moves.length ? { ...moves[moves.length - 1] } : null,
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('starts with a 5x5 board and twelve queens', async ({ page }) => {
  await expect(page.locator('#board .cell')).toHaveCount(25);
  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
});

test('does not render redundant starting-square markers', async ({ page }) => {
  const cells = page.locator('#board .cell');
  await expect(cells).toHaveCount(25);
  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#board .placement-marker')).toHaveCount(0);
  await expect(page.locator('#board [data-starting-side]')).toHaveCount(0);
  await expect(cells.nth(10)).toHaveAttribute('aria-label', 'A3: Yakut Kırmızı veziri');

  await cells.nth(10).click();
  await cells.nth(11).click();

  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#board .placement-marker')).toHaveCount(0);
  await expect(page.locator('#board [data-starting-side]')).toHaveCount(0);
  await expect(cells.nth(10)).toHaveAttribute('aria-label', 'A3: boş');
  await expect(cells.nth(11)).toHaveAttribute('aria-label', 'B3: Yakut Kırmızı veziri');
});

test('allows a legal queen move and blocks a destination occupied by another queen', async ({ page }) => {
  const cells = page.locator('#board .cell');
  await cells.nth(10).click();

  await expect(cells.nth(11)).toHaveClass(/target/);
  await expect(cells.nth(14)).not.toHaveClass(/target/);

  await cells.nth(11).click();
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#statusMain')).toContainText('Oniks Siyah');
});

test('slides the moved piece with FLIP without creating an extra board piece', async ({ page }) => {
  await page.evaluate(() => {
    const observations = {};

    observations.started = new Promise((resolve) => {
      const observeStart = (event) => {
        if (event.animationName !== 'pieceSlide') return;
        document.removeEventListener('animationstart', observeStart);
        const piece = event.target;
        const cell = piece.parentElement;
        resolve({
          animationName: event.animationName,
          duration: getComputedStyle(piece).animationDuration,
          pieceZIndex: getComputedStyle(piece).zIndex,
          cellZIndex: getComputedStyle(cell).zIndex,
          dx: piece.dataset.dx,
          dy: piece.dataset.dy,
          hasSlideClass: piece.classList.contains('slide'),
          hasMovingPieceClass: cell.classList.contains('moving-piece'),
          pieceCount: document.querySelectorAll('#board .piece').length
        });
      };
      document.addEventListener('animationstart', observeStart);
    });

    observations.ended = new Promise((resolve) => {
      const observeEnd = (event) => {
        if (event.animationName !== 'pieceSlide') return;
        document.removeEventListener('animationend', observeEnd);
        const piece = event.target;
        const cell = piece.parentElement;
        resolve({
          hasSlideClass: piece.classList.contains('slide'),
          hasMovingPieceClass: cell.classList.contains('moving-piece'),
          pieceCount: document.querySelectorAll('#board .piece').length
        });
      };
      document.addEventListener('animationend', observeEnd);
    });

    window.__pieceSlideObservations = observations;
  });

  const cells = page.locator('#board .cell');
  await cells.nth(10).click();
  await cells.nth(11).click();

  const started = await page.evaluate(() => window.__pieceSlideObservations.started);
  expect(started.animationName).toBe('pieceSlide');
  expect(started.duration).toBe('0.25s');
  expect(started.pieceZIndex).toBe('6');
  expect(started.cellZIndex).toBe('6');
  expect(started.dx).toBe('-1');
  expect(started.dy).toBe('0');
  expect(started.hasSlideClass).toBe(true);
  expect(started.hasMovingPieceClass).toBe(true);
  expect(started.pieceCount).toBe(12);

  const ended = await page.evaluate(() => window.__pieceSlideObservations.ended);
  expect(ended.hasSlideClass).toBe(false);
  expect(ended.hasMovingPieceClass).toBe(false);
  expect(ended.pieceCount).toBe(12);
});

test('does not animate restored moves when loading a saved game', async ({ page }) => {
  const cells = page.locator('#board .cell');
  await cells.nth(10).click();
  await cells.nth(11).click();

  await page.reload();

  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#board .piece.slide')).toHaveCount(0);
});

test('disables the FLIP slide when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const cells = page.locator('#board .cell');
  await cells.nth(10).click();
  await cells.nth(11).click();

  const movedPiece = cells.nth(11).locator('.piece');
  await expect(movedPiece).toHaveAttribute('data-dx', '-1');
  const animation = await movedPiece.evaluate((element) => getComputedStyle(element).animationName);
  expect(animation).toBe('none');
  await expect(page.locator('#board .piece')).toHaveCount(12);
});

test('renders ornate ruby and onyx queens with five jeweled crown points', async ({ page }) => {
  const pieces = await page.locator('#board .piece svg').evaluateAll((svgs) => svgs.map((svg) => ({
    viewBox: svg.getAttribute('viewBox'),
    side: svg.getAttribute('data-side'),
    crown: Boolean(svg.querySelector('[data-part="queen-crown"]')),
    crownTips: svg.querySelectorAll('[data-part="crown-tip"]').length,
    crownGem: Boolean(svg.querySelector('[data-part="crown-gem"]')),
    bodyGem: Boolean(svg.querySelector('[data-part="body-gem"]')),
    bodyFlourish: Boolean(svg.querySelector('[data-part="body-flourish"]')),
    bishopMitre: Boolean(svg.querySelector('[data-part="mitre"], [data-part="mitre-slit"]')),
    baseTiers: ['lower-base', 'upper-base'].every((part) => Boolean(svg.querySelector(`[data-part="${part}"]`))),
    bodyFill: svg.querySelector('[data-part="body"]')?.getAttribute('fill') ?? null
  })));

  expect(pieces).toHaveLength(12);
  expect(pieces.every((piece) => piece.viewBox === '0 0 100 100')).toBe(true);
  expect(pieces.every((piece) =>
    piece.crown && piece.crownGem && piece.bodyGem && piece.bodyFlourish &&
    !piece.bishopMitre && piece.baseTiers
  )).toBe(true);
  expect(pieces.every((piece) => piece.crownTips === 5)).toBe(true);
  expect(pieces.filter((piece) => piece.side === 'A')).toHaveLength(6);
  expect(pieces.filter((piece) => piece.side === 'B')).toHaveLength(6);
  expect(new Set(pieces.map((piece) => piece.bodyFill))).toEqual(new Set([
    'url(#qf-marble-A)',
    'url(#qf-marble-B)'
  ]));
});

test('keeps ruby-red and onyx-black queens on both board materials', async ({ page }) => {
  await expect(page.locator('#nameA')).toHaveText('Yakut Kırmızı');
  await expect(page.locator('#nameB')).toHaveText('Oniks Siyah');
  await page.locator('#matSeg [data-mat="wood"]').click();
  await expect(page.locator('#nameA')).toHaveText('Yakut Kırmızı');
  await expect(page.locator('#nameB')).toHaveText('Oniks Siyah');

  const fills = await page.locator('#board .piece svg [data-part="body"]').evaluateAll((bodies) =>
    [...new Set(bodies.map((body) => body.getAttribute('fill')))].sort()
  );
  expect(fills).toEqual(['url(#qf-wood-A)', 'url(#qf-wood-B)']);
});

test('uses organic board gradients rather than repeated stripe textures', async ({ page }) => {
  const textureStyles = await page.locator('head style').evaluate((style) => style.textContent);
  expect(textureStyles).not.toContain('repeating-linear-gradient');
  for (const selector of ['.cell.marble-light', '.cell.marble-dark', '.cell.wood-light', '.cell.wood-dark']) {
    expect(textureStyles).toContain(selector);
  }
  expect(textureStyles).toContain('inset 0 1px 0');
  expect(textureStyles).toContain('inset 0 -1px 0');
});

test('keeps the 390px mobile header and player cards free of collisions and overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const metrics = await page.evaluate(() => {
    const brand = document.querySelector('.brand').getBoundingClientRect();
    const actions = document.querySelector('.top-actions').getBoundingClientRect();
    const avatar = document.querySelector('.player-avatar').getBoundingClientRect();
    const playerCardA = document.querySelector('#cardA').getBoundingClientRect();
    const playerCardB = document.querySelector('#cardB').getBoundingClientRect();
    const playerSub = document.querySelector('.player-sub');
    const playerSubStyle = getComputedStyle(playerSub);
    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      brandBottom: brand.bottom,
      actionsTop: actions.top,
      avatarWidth: avatar.width,
      avatarHeight: avatar.height,
      playerCardsStacked: playerCardB.top >= playerCardA.bottom,
      playerSubFontSize: playerSubStyle.fontSize,
      playerSubWhiteSpace: playerSubStyle.whiteSpace,
      playerSubScrollWidth: playerSub.scrollWidth,
      playerSubClientWidth: playerSub.clientWidth,
      playerSubText: playerSub.innerText
    };
  });

  expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth);
  expect(metrics.actionsTop).toBeGreaterThanOrEqual(metrics.brandBottom);
  expect(metrics.avatarWidth).toBe(30);
  expect(metrics.avatarHeight).toBe(30);
  expect(metrics.playerCardsStacked).toBe(true);
  expect(metrics.playerSubFontSize).toBe('11px');
  expect(metrics.playerSubWhiteSpace).toBe('nowrap');
  expect(metrics.playerSubScrollWidth).toBeLessThanOrEqual(metrics.playerSubClientWidth);
  expect(metrics.playerSubText.replace(/\s+/g, ' ').trim()).toBe('6 vezir · Sıra Sende');
});


test('undo restores the previous board and move count', async ({ page }) => {
  const cells = page.locator('#board .cell');
  await cells.nth(10).click();
  await cells.nth(11).click();

  await page.locator('#undoBtn').click();

  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(cells.nth(10).locator('.piece')).toHaveCount(1);
  await expect(cells.nth(11).locator('.piece')).toHaveCount(0);
});

test('persists a move after a page reload', async ({ page }) => {
  const cells = page.locator('#board .cell');
  await cells.nth(10).click();
  await cells.nth(11).click();

  await page.reload();

  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#board .piece.slide')).toHaveCount(0);
  await expect(page.locator('#board .cell').nth(11).locator('.piece')).toHaveCount(1);
});

test('rejects a saved history containing an illegal queen move', async ({ page }) => {
  const initial = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    'A', null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const board = initial.slice();
  board[8] = board[10];
  board[10] = null;
  const move = { n: 1, p: 'A', from: 10, to: 8 };
  const state = {
    schemaVersion: 1,
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'pvp',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn: 'B',
    history: [{ board: initial, turn: 'A', moves: [], lastMove: null }],
    moves: [move],
    lastMove: move,
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(restored.moves).toHaveLength(0);
});

test('recovers to a new game when stored JSON is malformed', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('all_queens_chess_v1', '{broken-json'));
  await page.reload();

  await expect(page.locator('#board .cell')).toHaveCount(25);
  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
});

test('recognizes a four-queen diagonal win', async ({ page }) => {
  const sequence = [
    [22, 18], [0, 12], [1, 16], [21, 17], [16, 11],
    [23, 22], [10, 15], [14, 8], [3, 7], [8, 3],
    [11, 10], [22, 23], [7, 5]
  ];
  await page.evaluate((moves) => {
    for (const [from, to] of moves) {
      document.querySelectorAll('#board .cell')[from].click();
      document.querySelectorAll('#board .cell')[to].click();
    }
  }, sequence);

  await expect(page.locator('#statusMain')).toHaveText('Yakut Kırmızı kazandı');
  await expect(page.locator('#victoryModal')).toHaveClass(/show/);
  await expect(page.locator('#scoreCountA')).toHaveText('1');
  await expect(page.locator('#scoreCountB')).toHaveText('0');
  await expect(page.locator('#undoBtn')).toBeDisabled();
  await expect(page.locator('#moveCount')).toHaveText('13 hamle');

  await page.reload();
  await expect(page.locator('#scoreCountA')).toHaveText('1');
  await expect(page.locator('#scoreCountB')).toHaveText('0');
  await page.locator('#playAgainBtn').click();
  await expect(page.locator('#scoreCountA')).toHaveText('1');
});

test('declares a draw after the same board and side-to-move occur three times', async ({ page }) => {
  const initial = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    'A', null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const sequence = [
    ['A', 10, 11], ['B', 0, 5], ['A', 11, 10], ['B', 5, 0],
    ['A', 10, 11], ['B', 0, 5], ['A', 11, 10], ['B', 5, 0]
  ];
  let board = initial.slice();
  let turn = 'A';
  let lastMove = null;
  const moves = [];
  const history = [];

  for (const [player, from, to] of sequence) {
    history.push({ board: board.slice(), turn, lastMove, moves: moves.slice() });
    board[to] = board[from];
    board[from] = null;
    moves.push({ n: moves.length + 1, p: player, from, to });
    lastMove = { from, to, p: player };
    turn = player === 'A' ? 'B' : 'A';
  }

  const state = {
    schemaVersion: 1,
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'pvp',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn,
    history,
    moves,
    lastMove,
    winner: null,
    winLines: [],
    isDraw: true,
    drawReason: 'repetition'
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#statusMain')).toHaveText('Oyun berabere');
  await expect(page.locator('#statusNote')).toContainText('3 kez tekrarlandı');
  await expect(page.locator('#moveCount')).toHaveText('8 hamle');
  await expect(page.locator('#scoreCountA')).toHaveText('0');
  await expect(page.locator('#scoreCountB')).toHaveText('0');
});

test('restores the default local score note after score storage recovers', async ({ page }) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    let scoreWrites = 0;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'all_queens_chess_scores_v1') {
        scoreWrites += 1;
        if (scoreWrites === 3) {
          throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
        }
      }
      return originalSetItem.call(this, key, value);
    };
  });
  await page.goto('/');
  await expect(page.locator('#scoreStorageNote')).toHaveText('YEREL SERİ SKORU · BU TARAYICI');

  const sequence = [
    [22, 18], [0, 12], [1, 16], [21, 17], [16, 11],
    [23, 22], [10, 15], [14, 8], [3, 7], [8, 3],
    [11, 10], [22, 23], [7, 5]
  ];
  await page.evaluate((moves) => {
    for (const [from, to] of moves) {
      document.querySelectorAll('#board .cell')[from].click();
      document.querySelectorAll('#board .cell')[to].click();
    }
  }, sequence);

  await expect(page.locator('#scoreCountA')).toHaveText('1');
  await expect(page.locator('#scoreStorageNote')).toHaveText('Seri skoru bu tarayıcıya kaydedilemedi.');
  await page.locator('#resetBtn').click();
  await expect(page.locator('#resetBtn')).toHaveText('Sıfırlamayı Onayla');
  await page.locator('#resetBtn').click();
  await expect(page.locator('#scoreStorageNote')).toHaveText('YEREL SERİ SKORU · BU TARAYICI');
});

test('local series scores require confirmation before reset and remain reset after reload', async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem('all_queens_chess_scores_v1', JSON.stringify({
      version: 1,
      wins: { A: 4, B: 2 },
      activeGameId: 'active-score-reset-test',
      lastCreditedGameId: 'previous-game'
    }));
  });
  await page.reload();

  await expect(page.locator('#scoreCountA')).toHaveText('4');
  await expect(page.locator('#scoreCountB')).toHaveText('2');
  await page.locator('#scoreResetBtn').click();
  await expect(page.locator('#scoreResetModal')).toHaveClass(/show/);
  await page.locator('#cancelScoreResetBtn').click();
  await expect(page.locator('#scoreCountA')).toHaveText('4');
  await expect(page.locator('#scoreCountB')).toHaveText('2');

  await page.locator('#scoreResetBtn').click();
  await page.locator('#confirmScoreResetBtn').click();
  await expect(page.locator('#scoreCountA')).toHaveText('0');
  await expect(page.locator('#scoreCountB')).toHaveText('0');
  await page.reload();
  await expect(page.locator('#scoreCountA')).toHaveText('0');
  await expect(page.locator('#scoreCountB')).toHaveText('0');
});

test('valid six-versus-six positions cannot stalemate before a four-in-line win', () => {
  const wins = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const line = [];
        for (let step = 0; step < 4; step++) {
          const rr = r + dr * step;
          const cc = c + dc * step;
          if (rr < 0 || rr >= 5 || cc < 0 || cc >= 5) break;
          line.push(rr * 5 + cc);
        }
        if (line.length === 4) wins.push(line);
      }
    }
  }

  const combinations = [];
  const choose = (start, picked) => {
    if (picked.length === 6) {
      combinations.push(picked.slice());
      return;
    }
    for (let i = start; i <= 25 - (6 - picked.length); i++) {
      picked.push(i);
      choose(i + 1, picked);
      picked.pop();
    }
  };
  choose(0, []);

  let blockedLayouts = 0;
  for (const positions of combinations) {
    const black = new Set(positions);
    const neighbors = new Set();
    for (const index of black) {
      const row = Math.floor(index / 5);
      const col = index % 5;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const rr = row + dr;
          const cc = col + dc;
          if (rr < 0 || rr >= 5 || cc < 0 || cc >= 5) continue;
          const neighbor = rr * 5 + cc;
          if (!black.has(neighbor)) neighbors.add(neighbor);
        }
      }
    }

    if (neighbors.size > 6) continue;
    expect(neighbors.size).toBe(6);

    const board = Array(25).fill(null);
    for (const index of black) board[index] = 'B';
    for (const index of neighbors) board[index] = 'A';

    expect(wins.some((line) => line.every((index) => board[index] === 'A'))).toBe(true);
    blockedLayouts++;
  }

  expect(blockedLayouts).toBeGreaterThan(0);
});

test('rejects a save with an invalid queen count', async ({ page }) => {
  const board = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    null, null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const state = {
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'pvp',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn: 'A',
    history: [],
    moves: [],
    lastMove: null,
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#statusMain')).toContainText('Sıra Yakut Kırmızı');
});

test('rejects a saved winner that does not match the board', async ({ page }) => {
  const previousBoard = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    'A', null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const board = previousBoard.slice();
  board[11] = board[10];
  board[10] = null;
  const state = {
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'pvp',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn: 'A',
    history: [],
    moves: [],
    lastMove: null,
    winner: 'A',
    winLines: [[0, 1, 2, 3]],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#statusMain')).toContainText('Sıra Yakut Kırmızı');
});

test('reopens the victory dialog when a finished game is restored', async ({ page }) => {
  const sequence = [
    [22, 18], [0, 12], [1, 16], [21, 17], [16, 11],
    [23, 22], [10, 15], [14, 8], [3, 7], [8, 3],
    [11, 10], [22, 23], [7, 5]
  ];
  await page.evaluate((moves) => {
    for (const [from, to] of moves) {
      document.querySelectorAll('#board .cell')[from].click();
      document.querySelectorAll('#board .cell')[to].click();
    }
  }, sequence);
  await expect(page.locator('#statusMain')).toHaveText('Yakut Kırmızı kazandı');
  await page.reload();

  await expect(page.locator('#statusMain')).toHaveText('Yakut Kırmızı kazandı');
  await expect(page.locator('#victoryModal')).toHaveClass(/show/);
  await expect(page.locator('#winTitle')).toHaveText('Yakut Kırmızı Kazandı');
});
test('migrates a legacy save without a schema version', async ({ page }) => {
  const board = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    'A', null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const legacyState = {
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'pvp',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn: 'A',
    history: [],
    moves: [],
    lastMove: null,
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, legacyState);
  await page.reload();

  const migratedVersion = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem('all_queens_chess_v1')).schemaVersion;
  });
  expect(migratedVersion).toBe(2);
  await expect(page.locator('#board .piece')).toHaveCount(12);
});

test('rejects a save from an unsupported future schema version', async ({ page }) => {
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('all_queens_chess_v1'));
    saved.schemaVersion = 99;
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  });
  await page.reload();

  await expect(page.locator('#board .piece')).toHaveCount(12);
  const currentVersion = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem('all_queens_chess_v1')).schemaVersion;
  });
  expect(currentVersion).toBe(2);
});

test('shows a warning when browser storage rejects a save', async ({ page }) => {
  await page.evaluate(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
    };
  });

  const cells = page.locator('#board .cell');
  await cells.nth(10).click();
  await cells.nth(11).click();

  await expect(page.locator('#statusNote')).toContainText('Oyun kaydedilemedi');
});

test('rejects a saved AI position whose first snapshot is not the official opening', async ({ page }) => {
  const previousBoard = Array(25).fill(null);
  for (const index of [5, 7, 9, 12, 17, 23]) previousBoard[index] = 'A';
  for (const index of [0, 1, 2, 4, 10, 24]) previousBoard[index] = 'B';
  const board = previousBoard.slice();
  board[8] = board[7];
  board[7] = null;
  const state = {
    schemaVersion: 1,
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'ai',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn: 'B',
    history: [{ board: previousBoard, turn: 'A', moves: [], lastMove: null }],
    moves: [{ n: 1, p: 'A', from: 7, to: 8 }],
    lastMove: { from: 7, to: 8, p: 'A' },
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(restored.moves).toHaveLength(0);
});

test('rejects a saved defensive AI position with a fabricated first snapshot', async ({ page }) => {
  const previousBoard = Array(25).fill(null);
  for (const index of [0, 1, 2, 8, 17, 24]) previousBoard[index] = 'A';
  for (const index of [5, 7, 9, 16, 21, 22]) previousBoard[index] = 'B';
  const board = previousBoard.slice();
  board[13] = board[8];
  board[8] = null;
  const state = {
    schemaVersion: 1,
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'ai',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn: 'B',
    history: [{ board: previousBoard, turn: 'A', moves: [], lastMove: null }],
    moves: [{ n: 1, p: 'A', from: 8, to: 13 }],
    lastMove: { from: 8, to: 13, p: 'A' },
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(restored.moves).toHaveLength(0);
});

test('AI takes an immediate winning move from a legally replayed game', async ({ page }) => {
  const state = makeAiSave([
    [24, 6], [14, 18], [10, 12], [23, 19], [1, 7],
    [18, 13], [12, 16], [13, 9], [7, 15]
  ]);
  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#moveCount')).toHaveText('10 hamle', { timeout: 5_000 });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(saved.moves[9]).toMatchObject({ n: 10, p: 'B', from: 2, to: 14 });
  expect(saved.winner).toBe('B');
});

test('AI blocks a forced immediate win from a legally replayed game', async ({ page }) => {
  const state = makeAiSave([
    [10, 12], [0, 6], [20, 16], [6, 8], [3, 15], [23, 11],
    [12, 0], [11, 7], [22, 12], [14, 9], [1, 6]
  ]);
  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#moveCount')).toHaveText('12 hamle', { timeout: 5_000 });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(saved.moves[11]).toMatchObject({ n: 12, p: 'B', from: 8, to: 18 });
  expect(saved.winner).toBeNull();
});

test('AI completes a medium-difficulty opening response within five seconds', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Dedicated response-time baseline is measured on Chromium only.');
  const previousBoard = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    'A', null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const board = previousBoard.slice();
  board[11] = board[10];
  board[10] = null;
  const state = {
    schemaVersion: 1,
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'ai',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn: 'B',
    history: [{ board: previousBoard, turn: 'A', moves: [], lastMove: null }],
    moves: [{ n: 1, p: 'A', from: 10, to: 11 }],
    lastMove: { from: 10, to: 11, p: 'A' },
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  const startedAt = Date.now();
  await page.reload();
  await expect(page.locator('#moveCount')).toHaveText('2 hamle', { timeout: 5_000 });
  expect(Date.now() - startedAt).toBeLessThan(5_000);
  await expect(page.locator('#board .piece')).toHaveCount(12);

  const move = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')).moves[1]);
  expect(move.p).toBe('B');
  expect(board[move.from]).toBe('B');
  expect(board[move.to]).toBeNull();
  const fromRow = Math.floor(move.from / 5);
  const fromCol = move.from % 5;
  const toRow = Math.floor(move.to / 5);
  const toCol = move.to % 5;
  const rowDelta = toRow - fromRow;
  const colDelta = toCol - fromCol;
  expect(rowDelta === 0 || colDelta === 0 || Math.abs(rowDelta) === Math.abs(colDelta)).toBe(true);
  const rowStep = Math.sign(rowDelta);
  const colStep = Math.sign(colDelta);
  let row = fromRow + rowStep;
  let col = fromCol + colStep;
  while (row !== toRow || col !== toCol) {
    expect(board[row * 5 + col]).toBeNull();
    row += rowStep;
    col += colStep;
  }
});

test('supports arrow-key navigation between board cells', async ({ page }) => {
  const cells = page.locator('#board .cell');
  await expect(page.locator('#board .cell[aria-label]')).toHaveCount(25);
  await cells.nth(12).focus();
  await page.keyboard.press('ArrowRight');
  await expect(cells.nth(13)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(cells.nth(18)).toBeFocused();
});

test('fits a 320px mobile viewport without horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const metrics = await page.evaluate(() => ({
    viewportWidth: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth,
    boardWidth: document.querySelector('#board').getBoundingClientRect().width
  }));

  expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth);
  expect(metrics.boardWidth).toBeGreaterThanOrEqual(220);
});

test('rejects a save whose move list and history lengths disagree', async ({ page }) => {
  const board = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    'A', null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const state = {
    schemaVersion: 1,
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'pvp',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn: 'B',
    history: [],
    moves: [{ n: 1, p: 'A', from: 10, to: 11 }],
    lastMove: { from: 10, to: 11, p: 'A' },
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#board .piece')).toHaveCount(12);
  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
});

test('traps keyboard focus inside the victory dialog and closes on Escape', async ({ page }) => {
  const sequence = [
    [22, 18], [0, 12], [1, 16], [21, 17], [16, 11],
    [23, 22], [10, 15], [14, 8], [3, 7], [8, 3],
    [11, 10], [22, 23], [7, 5]
  ];
  await page.evaluate((moves) => {
    for (const [from, to] of moves) {
      document.querySelectorAll('#board .cell')[from].click();
      document.querySelectorAll('#board .cell')[to].click();
    }
  }, sequence);

  await expect(page.locator('#victoryModal')).toHaveClass(/show/);
  await expect(page.locator('#playAgainBtn')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#inspectBtn')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#playAgainBtn')).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(page.locator('#victoryModal')).not.toHaveClass(/show/);
  const backgroundIsInert = await page.locator('#appMain').evaluate((el) => el.inert);
  expect(backgroundIsInert).toBe(false);
});
test('easy, medium and hard AI levels each produce a legal response', async ({ page }) => {
  const previousBoard = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    'A', null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const board = previousBoard.slice();
  board[11] = board[10];
  board[10] = null;

  for (const [difficulty, timeout] of [['easy', 8_000], ['medium', 8_000], ['hard', 15_000]]) {
    const state = {
      schemaVersion: 1,
      uiDark: true,
      boardMat: 'marble',
      layoutMode: 'classic',
      gameMode: 'ai',
      difficulty,
      humanSide: 'A',
      soundOn: false,
      board,
      turn: 'B',
      history: [{ board: previousBoard, turn: 'A', moves: [], lastMove: null }],
      moves: [{ n: 1, p: 'A', from: 10, to: 11 }],
      lastMove: { from: 10, to: 11, p: 'A' },
      winner: null,
      winLines: [],
      isDraw: false,
      drawReason: null
    };

    await page.evaluate((saved) => {
      localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
    }, state);
    const startedAt = Date.now();
    await page.reload();
    await expect(page.locator('#moveCount')).toHaveText('2 hamle', { timeout });
    expect(Date.now() - startedAt).toBeLessThan(timeout);

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
    const move = saved.moves[1];
    expect(move.p).toBe('B');
    expect(board[move.from]).toBe('B');
    expect(board[move.to]).toBeNull();
    const fromRow = Math.floor(move.from / 5);
    const fromCol = move.from % 5;
    const toRow = Math.floor(move.to / 5);
    const toCol = move.to % 5;
    const rowDelta = toRow - fromRow;
    const colDelta = toCol - fromCol;
    expect(rowDelta === 0 || colDelta === 0 || Math.abs(rowDelta) === Math.abs(colDelta)).toBe(true);
    const rowStep = Math.sign(rowDelta);
    const colStep = Math.sign(colDelta);
    let row = fromRow + rowStep;
    let col = fromCol + colStep;
    while (row !== toRow || col !== toCol) {
      expect(board[row * 5 + col]).toBeNull();
      row += rowStep;
      col += colStep;
    }
  }
});

test('rejects a repetition-search fixture that does not start from the official layout', async ({ page }) => {
  const initial = Array(25).fill(null);
  for (const index of [0, 3, 8, 14, 19, 22]) initial[index] = 'B';
  for (const index of [1, 7, 11, 13, 16, 20]) initial[index] = 'A';

  const sequence = [
    [1, 2], [0, 12], [2, 1], [12, 24], [1, 2],
    [24, 12], [2, 1], [12, 24], [1, 2]
  ];
  let board = initial.slice();
  let turn = 'A';
  const moves = [];
  const history = [];

  for (const [from, to] of sequence) {
    history.push({
      board: board.slice(),
      turn,
      moves: moves.slice(),
      lastMove: moves.length ? { ...moves[moves.length - 1] } : null
    });
    const move = { n: moves.length + 1, p: turn, from, to };
    moves.push(move);
    board[to] = board[from];
    board[from] = null;
    turn = turn === 'A' ? 'B' : 'A';
  }

  const state = {
    schemaVersion: 1,
    uiDark: true,
    boardMat: 'marble',
    layoutMode: 'classic',
    gameMode: 'ai',
    difficulty: 'medium',
    humanSide: 'A',
    soundOn: false,
    board,
    turn,
    history,
    moves,
    lastMove: moves[moves.length - 1],
    winner: null,
    winLines: [],
    isDraw: false,
    drawReason: null
  };

  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();

  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  const restored = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(restored.moves).toHaveLength(0);
});

test('accepts a saved move history rooted in the official corner layout', async ({ page }) => {
  const initial = [
    'B', null, 'B', null, 'B',
    null, 'B', null, 'B', null,
    'B', null, null, null, 'A',
    null, 'A', null, 'A', null,
    'A', null, 'A', null, 'A'
  ];
  const board = initial.slice();
  board[13] = board[14];
  board[14] = null;
  const move = { n: 1, p: 'A', from: 14, to: 13 };
  const state = {
    schemaVersion: 1, uiDark: true, boardMat: 'marble',
    layoutMode: 'corner', gameMode: 'pvp', difficulty: 'medium',
    humanSide: 'A', soundOn: false, board, turn: 'B',
    history: [{ board: initial, turn: 'A', moves: [], lastMove: null }],
    moves: [move], lastMove: move, winner: null, winLines: [],
    isDraw: false, drawReason: null
  };
  await page.evaluate((saved) => localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved)), state);
  await page.reload();
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
  await expect(page.locator('#board .cell').nth(13).locator('.piece')).toHaveCount(1);
});

test('rejects a move history whose first snapshot was altered from its official layout', async ({ page }) => {
  const initial = [
    'B', 'A', 'B', 'A', 'B',
    null, null, null, null, null,
    'A', null, null, null, 'B',
    null, null, null, null, null,
    'A', 'B', 'A', 'B', 'A'
  ];
  const forged = initial.slice();
  forged[0] = null;
  forged[5] = 'B';
  const board = forged.slice();
  board[11] = board[10];
  board[10] = null;
  const move = { n: 1, p: 'A', from: 10, to: 11 };
  const state = {
    schemaVersion: 1, uiDark: true, boardMat: 'marble',
    layoutMode: 'classic', gameMode: 'pvp', difficulty: 'medium',
    humanSide: 'A', soundOn: false, board, turn: 'B',
    history: [{ board: forged, turn: 'A', moves: [], lastMove: null }],
    moves: [move], lastMove: move, winner: null, winLines: [],
    isDraw: false, drawReason: null
  };
  await page.evaluate((saved) => localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved)), state);
  await page.reload();
  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  await expect(page.locator('#board .piece')).toHaveCount(12);
});

test('migrates a legacy saved move from the official corner layout', async ({ page }) => {
  const initial = [
    'B', null, 'B', null, 'B',
    null, 'B', null, 'B', null,
    'B', null, null, null, 'A',
    null, 'A', null, 'A', null,
    'A', null, 'A', null, 'A'
  ];
  const board = initial.slice();
  board[13] = board[14];
  board[14] = null;
  const move = { n: 1, p: 'A', from: 14, to: 13 };
  const legacy = {
    uiDark: true, boardMat: 'marble', layoutMode: 'corner',
    gameMode: 'pvp', difficulty: 'medium', humanSide: 'A',
    soundOn: false, board, turn: 'B',
    history: [{ board: initial, turn: 'A', moves: [], lastMove: null }],
    moves: [move], lastMove: move, winner: null, winLines: [],
    isDraw: false, drawReason: null
  };
  await page.evaluate((saved) => localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved)), legacy);
  await page.reload();
  const migrated = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(migrated.schemaVersion).toBe(2);
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
});

test('AI production search skips measurement clock and stats', async ({ page }) => {
  await page.addInitScript(() => {
    const calls = [];
    const originalNow = performance.now.bind(performance);
    Object.defineProperty(performance, 'now', {
      configurable: true,
      value: () => {
        calls.push(new Error().stack || '');
        return originalNow();
      }
    });
    Object.defineProperty(window, '__AQC_PERFORMANCE_NOW_CALLS__', {
      configurable: true,
      get: () => calls.filter((stack) => stack.includes('bestMove')).length
    });
  });

  const state = makeAiSave([]);
  state.gameMode = 'ai';
  state.difficulty = 'medium';
  state.humanSide = 'B';
  await page.evaluate((saved) => {
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
  }, state);
  await page.reload();
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');

  const stats = await page.evaluate(() => ({
    performanceCalls: window.__AQC_PERFORMANCE_NOW_CALLS__,
    lastStats: window.__AQC_LAST_AI_STATS,
    activeMetrics: window.__AQC_ACTIVE_AI_METRICS__
  }));
  expect(stats.performanceCalls).toBe(0);
  expect(stats.lastStats).toBeUndefined();
  expect(stats.activeMetrics).toBeUndefined();
});

test('AI calibration baseline: seeded tactical outcomes and response times', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Calibration timing and seeded baseline are recorded on Chromium only.');
  test.setTimeout(120_000);

  await page.addInitScript(() => {
    window.__AQC_TEST_HOOKS__ = true;
    let seed = 0x4d4f4348;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
  });

  const cases = [
    {
      name: 'immediate-win',
      kind: 'immediate-win',
      sequence: [
        [24, 6], [14, 18], [10, 12], [23, 19], [1, 7],
        [18, 13], [12, 16], [13, 9], [7, 15]
      ],
      expected: { from: 2, to: 14 }
    },
    {
      name: 'mandatory-block',
      kind: 'forced-defense',
      sequence: [
        [10, 12], [0, 6], [20, 16], [6, 8], [3, 15], [23, 11],
        [12, 0], [11, 7], [22, 12], [14, 9], [1, 6]
      ],
      expected: { from: 8, to: 18 }
    },
    {
      name: 'immediate-win-alt-1',
      kind: 'immediate-win',
      sequence: [
        [3, 13], [4, 9], [13, 19], [21, 6], [1, 13], [6, 16],
        [22, 7], [16, 6], [7, 12], [9, 3], [12, 7]
      ],
      expected: { from: 6, to: 1 }
    },
    {
      name: 'immediate-win-alt-2',
      kind: 'immediate-win',
      sequence: [
        [3, 13], [4, 12], [1, 5], [21, 11], [20, 21], [2, 3],
        [10, 15], [12, 17], [15, 20], [14, 8], [22, 16], [0, 12],
        [16, 22], [12, 0], [20, 10], [8, 16], [5, 6]
      ],
      expected: { from: 0, to: 5 }
    },
    {
      name: 'mandatory-block-alt-1',
      kind: 'forced-defense',
      sequence: [
        [3, 13], [14, 19], [22, 14], [21, 17], [10, 6], [19, 18],
        [14, 19], [4, 3], [1, 5], [17, 11], [6, 7]
      ],
      expected: { from: 0, to: 1 }
    },
    {
      name: 'mandatory-block-alt-2',
      kind: 'forced-defense',
      sequence: [
        [3, 13], [4, 12], [1, 5], [21, 11], [20, 21], [2, 3],
        [10, 15], [12, 17], [15, 20], [14, 8], [22, 16], [0, 12],
        [16, 22], [12, 0], [20, 10], [8, 16], [5, 6], [3, 7],
        [24, 12], [7, 9], [21, 15], [16, 21], [13, 7], [9, 13],
        [7, 9], [0, 3], [6, 0]
      ],
      expected: { from: 3, to: 8 }
    }
  ];
  const results = [];

  for (const difficulty of ['easy', 'medium', 'hard']) {
    for (const scenario of cases) {
      const positionBeforeAi = makeAiSave(scenario.sequence).board.slice();
      const observed = [];
      for (let repeat = 0; repeat < 2; repeat++) {
        const state = makeAiSave(scenario.sequence);
        state.difficulty = difficulty;
        await page.evaluate((saved) => {
          localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
        }, state);

        const startedAt = Date.now();
        await page.reload();
        await expect(page.locator('#moveCount')).toHaveText(
          `${scenario.sequence.length + 1} hamle`,
          { timeout: difficulty === 'hard' ? 15_000 : 8_000 }
        );
        const elapsedMs = Date.now() - startedAt;
        const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
        const move = saved.moves[saved.moves.length - 1];
        const aiStats = await page.evaluate(() => window.__AQC_LAST_AI_STATS);

        expect(aiStats.difficulty).toBe(difficulty);
        expect(aiStats.positions).toBeGreaterThan(0);
        expect(aiStats.elapsedMs).toBeGreaterThanOrEqual(0);
        expect(move.p).toBe('B');
        expect(Number.isInteger(move.from) && Number.isInteger(move.to)).toBe(true);
        expect(move.from).toBeGreaterThanOrEqual(0);
        expect(move.from).toBeLessThan(25);
        expect(move.to).toBeGreaterThanOrEqual(0);
        expect(move.to).toBeLessThan(25);
        expect(positionBeforeAi[move.from]).toBe('B');
        expect(positionBeforeAi[move.to]).toBeNull();

        const fromRow = Math.floor(move.from / 5);
        const fromCol = move.from % 5;
        const toRow = Math.floor(move.to / 5);
        const toCol = move.to % 5;
        const rowDelta = toRow - fromRow;
        const colDelta = toCol - fromCol;
        expect(rowDelta === 0 || colDelta === 0 || Math.abs(rowDelta) === Math.abs(colDelta)).toBe(true);
        const rowStep = Math.sign(rowDelta);
        const colStep = Math.sign(colDelta);
        let row = fromRow + rowStep;
        let col = fromCol + colStep;
        while (row !== toRow || col !== toCol) {
          expect(positionBeforeAi[row * 5 + col]).toBeNull();
          row += rowStep;
          col += colStep;
        }

        observed.push({ from: move.from, to: move.to, elapsedMs, aiStats, winner: saved.winner, board: saved.board, isDraw: saved.isDraw, drawReason: saved.drawReason });
      }

      expect(observed[1].from).toBe(observed[0].from);
      expect(observed[1].to).toBe(observed[0].to);
      expect(observed[1].aiStats.positions).toBe(observed[0].aiStats.positions);
      const immediateThreatsAfterAi = immediateWinningMoves(observed[0].board, 'A');
      const success = scenario.kind === 'immediate-win'
        ? observed[0].winner === 'B'
        : observed[0].winner === 'B' || observed[0].isDraw ||
          (hasImmediateWinningMove(positionBeforeAi, 'A') && immediateThreatsAfterAi.length === 0);
      console.log('AI_CALIBRATION_CASE ' + JSON.stringify({
        difficulty,
        scenario: scenario.name,
        selectedMove: { from: observed[0].from, to: observed[0].to },
        tacticalSuccess: success,
        terminal: { winner: observed[0].winner, isDraw: observed[0].isDraw, drawReason: observed[0].drawReason },
        immediateThreatsAfterAi
      }));
      expect(success, `${difficulty}/${scenario.name} selected ${observed[0].from}->${observed[0].to}`).toBe(true);

      results.push({
        difficulty,
        scenario: scenario.name,
        referenceMove: scenario.expected,
        selectedMove: { from: observed[0].from, to: observed[0].to },
        tacticalSuccess: success,
        deterministic: true,
        elapsedMs: observed.map((item) => item.elapsedMs),
        calculation: observed.map((item) => ({
          searchMs: Number(item.aiStats.elapsedMs.toFixed(3)),
          evaluatedPositions: item.aiStats.positions
        }))
      });
    }
  }

  console.log('AI_CALIBRATION_BASELINE ' + JSON.stringify(results));
});


test('seeded AI self-play produces legal alternating moves', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Seeded self-play is recorded on Chromium only.');
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    let seed = 0x4d4f4348;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
  });

  const summaries = [];
  for (const difficulty of ['easy', 'medium', 'hard']) {
    let state = makeAiSave([]);
    state.gameMode = 'ai';
    state.difficulty = difficulty;
    const plies = [];
    const startedAt = Date.now();

    for (let ply = 0; ply < 12 && !state.winner && !state.isDraw; ply++) {
      const sideToMove = state.turn;
      state.humanSide = sideToMove === 'A' ? 'B' : 'A';
      await page.evaluate((saved) => {
        localStorage.setItem('all_queens_chess_v1', JSON.stringify(saved));
      }, state);
      await page.reload();
      await expect(page.locator('#moveCount')).toHaveText(
        `${state.moves.length + 1} hamle`,
        { timeout: 15_000 }
      );
      const next = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
      const move = next.moves[next.moves.length - 1];
      expect(move.p).toBe(sideToMove);
      expect(Number.isInteger(move.from) && Number.isInteger(move.to)).toBe(true);
      expect(state.board[move.from]).toBe(sideToMove);
      expect(state.board[move.to]).toBeNull();

      const fromRow = Math.floor(move.from / 5);
      const fromCol = move.from % 5;
      const toRow = Math.floor(move.to / 5);
      const toCol = move.to % 5;
      const rowDelta = toRow - fromRow;
      const colDelta = toCol - fromCol;
      expect(rowDelta === 0 || colDelta === 0 || Math.abs(rowDelta) === Math.abs(colDelta)).toBe(true);
      const rowStep = Math.sign(rowDelta);
      const colStep = Math.sign(colDelta);
      let row = fromRow + rowStep;
      let col = fromCol + colStep;
      while (row !== toRow || col !== toCol) {
        expect(state.board[row * 5 + col]).toBeNull();
        row += rowStep;
        col += colStep;
      }

      plies.push({ side: move.p, from: move.from, to: move.to });
      state = next;
    }

    expect(plies.length).toBeGreaterThan(0);
    expect(plies.every((move, index) => move.side === (index % 2 === 0 ? 'A' : 'B'))).toBe(true);
    const summary = {
      difficulty,
      plies: plies.length,
      outcome: state.winner ? `win-${state.winner}` : state.isDraw ? `draw-${state.drawReason}` : 'ongoing-at-cap',
      elapsedMs: Date.now() - startedAt,
      sequence: plies
    };
    console.log('AI_SELF_PLAY ' + JSON.stringify(summary));
    summaries.push(summary);
  }

  expect(summaries.map((item) => item.difficulty)).toEqual(['easy', 'medium', 'hard']);
});

test('AI difficulty round robin completes seeded games with seat swaps', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Seeded round-robin calibration is recorded on Chromium only.');
  test.setTimeout(600_000);
  page.setDefaultTimeout(600_000);

  await page.addInitScript(() => {
    window.__AQC_TEST_HOOKS__ = true;
  });
  await page.reload();
  expect(await page.evaluate(() => Boolean(window.__AQC_TEST_AI__))).toBe(true);

  const initialBoard = makeAiSave([]).board;
  const seeds = [0x4d4f4348, 0x1a2b3c4d];
  const pairings = [
    { name: 'easy-medium', A: 'easy', B: 'medium' },
    { name: 'easy-hard', A: 'easy', B: 'hard' },
    { name: 'medium-hard', A: 'medium', B: 'hard' }
  ];
  const maxPlies = 120;
  const games = await page.evaluate(({ initialBoard, seeds, pairings, maxPlies }) => {
    const engine = window.__AQC_TEST_AI__;
    const summaries = [];

    function playGame(seed, levels, pairing, swapped) {
      let randomState = seed >>> 0;
      Math.random = () => {
        randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
        return randomState / 0x100000000;
      };

      let board = initialBoard.slice();
      let turn = 'A';
      let pastPositions = [{ board: board.slice(), turn }];
      const plies = [];
      let winner = null;
      let drawReason = null;
      let searchMs = 0;
      let evaluatedPositions = 0;

      for (let ply = 0; ply < maxPlies && !winner && !drawReason; ply++) {
        const legalBefore = engine.legalMoves(board, turn);
        if (!legalBefore.length) {
          drawReason = 'stalemate';
          break;
        }

        const move = engine.bestMoveFor(board, turn, levels[turn], pastPositions);
        if (!move) {
          drawReason = 'unexpected-no-move';
          break;
        }
        if (!legalBefore.some((candidate) => candidate.from === move.from && candidate.to === move.to)) {
          throw new Error('AI produced an illegal move at ply ' + ply);
        }

        const side = turn;
        board[move.to] = board[move.from];
        board[move.from] = null;
        const stats = window.__AQC_LAST_AI_STATS;
        searchMs += stats ? stats.elapsedMs : 0;
        evaluatedPositions += stats ? stats.positions : 0;
        plies.push({
          side,
          difficulty: levels[side],
          from: move.from,
          to: move.to,
          board: board.map((cell) => cell || '.').join('')
        });

        if (engine.hasWin(board, side)) {
          winner = side;
          break;
        }

        turn = side === 'A' ? 'B' : 'A';
        pastPositions = pastPositions.concat([{ board: board.slice(), turn }]);
        const currentKey = engine.positionKey(board, turn);
        const repetitions = pastPositions.filter((position) =>
          engine.positionKey(position.board, position.turn) === currentKey
        ).length;
        if (repetitions >= 3) {
          drawReason = 'repetition';
          break;
        }
        if (!engine.legalMoves(board, turn).length) {
          drawReason = 'stalemate';
          break;
        }
      }

      return {
        pairing,
        seed,
        swapped,
        levels,
        winner,
        winnerDifficulty: winner ? levels[winner] : null,
        drawReason,
        completed: Boolean(winner || drawReason),
        plies: plies.length,
        searchMs: Number(searchMs.toFixed(3)),
        evaluatedPositions,
        sequence: plies
      };
    }

    for (const pairing of pairings) {
      for (const seed of seeds) {
        for (const swapped of [false, true]) {
          const levels = swapped
            ? { A: pairing.B, B: pairing.A }
            : { A: pairing.A, B: pairing.B };
          summaries.push(playGame(seed, levels, pairing.name, swapped));
        }
      }
    }
    return summaries;
  }, { initialBoard, seeds, pairings, maxPlies });

  expect(games).toHaveLength(12);
  for (const game of games) {
    expect(game.completed).toBe(true);
    expect(game.plies).toBeGreaterThan(0);
    expect(game.plies).toBeLessThanOrEqual(maxPlies);
    expect(game.sequence.every((move, index) =>
      move.side === (index % 2 === 0 ? 'A' : 'B')
    )).toBe(true);
    expect(game.sequence.every((move) => move.difficulty === game.levels[move.side])).toBe(true);
  }
  for (const pairing of pairings) {
    const sample = games.filter((game) => game.pairing === pairing.name);
    expect(sample).toHaveLength(4);
    expect(Array.from(new Set(sample.map((game) => game.seed)))).toHaveLength(2);
    expect(sample.filter((game) => game.swapped)).toHaveLength(2);
  }
  const scores = Object.fromEntries(pairings.map((pairing) => {
    const sample = games.filter((game) => game.pairing === pairing.name);
    return [pairing.name, {
      games: sample.length,
      wins: Object.fromEntries([pairing.A, pairing.B].map((difficulty) => [
        difficulty,
        sample.filter((game) => game.winnerDifficulty === difficulty).length
      ])),
      draws: sample.filter((game) => game.drawReason !== null).length
    }];
  }));
  const summary = games.map(({ pairing, seed, swapped, levels, winnerDifficulty, drawReason, plies, searchMs, evaluatedPositions }) => ({
    pairing, seed, swapped, levels, winnerDifficulty, drawReason, plies, searchMs, evaluatedPositions
  }));
  console.log('AI_ROUND_ROBIN ' + JSON.stringify({ scores, games: summary }));
});

test('upgrades an existing version-one local save and its undo history to the default 3+5 clock', async ({ page }) => {
  await page.addInitScript(() => {
    const now = Date.now();
    Object.defineProperty(Date, 'now', { configurable: true, value: () => now });
    window.__AQC_TEST_HOOKS__ = true;
  });
  await page.reload();
  await page.locator('#board .cell').nth(10).click();
  await page.locator('#board .cell').nth(11).click();
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
  const legacy = await page.evaluate(() => {
    const value = JSON.parse(localStorage.getItem('all_queens_chess_v1'));
    value.schemaVersion = 1;
    delete value.timeControlId;
    delete value.clockState;
    delete value.winReason;
    for (const snapshot of value.history) delete snapshot.clockState;
    localStorage.setItem('all_queens_chess_v1', JSON.stringify(value));
    return true;
  });
  expect(legacy).toBe(true);
  await page.reload();
  await expect(page.locator('#timeControlSelect')).toHaveValue('3+5');
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
  const upgraded = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(upgraded.schemaVersion).toBe(2);
  expect(upgraded.clockState.timeControlId).toBe('3+5');
  expect(upgraded.clockState.runningSide).toBe('B');
  expect(upgraded.history[0].clockState.timeControlId).toBe('3+5');
  expect(upgraded.history[0].clockState.runningSide).toBe('A');

  await page.locator('#undoBtn').click();
  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  const undone = await page.evaluate(() => window.__AQC_TEST_CLOCK__?.getState());
  expect(undone.runningSide).toBe('A');
});

test('shows both player clocks and offers the four chess time controls with 3+5 as default', async ({ page }) => {
  await page.addInitScript(() => {
    window.__AQC_TEST_HOOKS__ = true;
  });
  await page.reload();

  const readClockSeconds = async (selector) => {
    const text = await page.locator(selector).textContent();
    const match = /^([0-9]{2}):([0-9]{2})$/.exec((text || '').trim());
    expect(match, `Expected a formatted clock in ${selector}, received "${text}"`).not.toBeNull();
    return Number(match[1]) * 60 + Number(match[2]);
  };

  await expect(page.locator('#timeControlSelect')).toHaveValue('3+5');
  await expect(page.locator('#timeControlSelect option')).toHaveCount(4);
  const defaultClock = await page.evaluate(() => window.__AQC_TEST_CLOCK__.getState());
  expect(defaultClock).toMatchObject({
    timeControlId: '3+5',
    initialMs: 180000,
    incrementMs: 5000,
    remainingMs: { A: 180000, B: 180000 },
    status: 'running',
    runningSide: 'A'
  });
  expect(await readClockSeconds('#clockA')).toBeGreaterThan(0);
  expect(await readClockSeconds('#clockA')).toBeLessThanOrEqual(180);
  await expect(page.locator('#clockB')).toHaveText('03:00');

  await page.locator('#timeControlSelect').selectOption('1+2');
  const selectedClock = await page.evaluate(() => window.__AQC_TEST_CLOCK__.getState());
  expect(selectedClock).toMatchObject({
    timeControlId: '1+2',
    initialMs: 60000,
    incrementMs: 2000,
    remainingMs: { A: 60000, B: 60000 },
    status: 'running',
    runningSide: 'A'
  });
  expect(await readClockSeconds('#clockA')).toBeGreaterThan(0);
  expect(await readClockSeconds('#clockA')).toBeLessThanOrEqual(60);
  await expect(page.locator('#clockB')).toHaveText('01:00');

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(saved.timeControlId).toBe('1+2');
});

test('deducts the active player time, adds increment and starts the opponent clock after a legal move', async ({ page }) => {
  await page.addInitScript(() => {
    let now = Date.now();
    Object.defineProperty(Date, 'now', { configurable: true, value: () => now });
    window.__AQC_FAKE_TIME__ = {
      now: () => now,
      advance: (ms) => { now += ms; }
    };
    window.__AQC_TEST_HOOKS__ = true;
  });
  await page.reload();
  const startedAt = await page.evaluate(() => window.__AQC_FAKE_TIME__.now());
  await page.evaluate((now) => {
    window.__AQC_TEST_CLOCK__.setState({
      timeControlId: '1+2',
      initialMs: 60000,
      incrementMs: 2000,
      remainingMs: { A: 60000, B: 60000 },
      status: 'running',
      runningSide: 'A',
      turnStartedAt: now
    });
    window.__AQC_FAKE_TIME__.advance(10000);
  }, startedAt);

  await page.locator('#board .cell').nth(10).click();
  await page.locator('#board .cell').nth(11).click();

  const clock = await page.evaluate(() => window.__AQC_TEST_CLOCK__.getState());
  expect(clock.remainingMs.A).toBe(52000);
  expect(clock.remainingMs.B).toBe(60000);
  expect(clock.runningSide).toBe('B');
  expect(clock.status).toBe('running');
  await expect(page.locator('#clockA')).toHaveText('00:52');
  await expect(page.locator('#clockB')).toHaveText('01:00');

  await page.reload();
  const restored = await page.evaluate(() => window.__AQC_TEST_CLOCK__.getState());
  expect(restored.runningSide).toBe('B');
  expect(restored.remainingMs.A).toBe(52000);
  expect(restored.remainingMs.B).toBe(60000);
});

test('confirms a time-control change mid-game and restarts both clocks with the new preset', async ({ page }) => {
  await page.addInitScript(() => {
    const now = Date.now();
    Object.defineProperty(Date, 'now', { configurable: true, value: () => now });
  });
  await page.reload();
  await page.locator('#board .cell').nth(10).click();
  await page.locator('#board .cell').nth(11).click();
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');

  await page.locator('#timeControlSelect').selectOption('1+2');
  await expect(page.locator('#pendingBox')).toBeVisible();
  await expect(page.locator('#timeControlSelect')).toHaveValue('1+2');
  await page.locator('#pendingOkBtn').click();

  await expect(page.locator('#moveCount')).toHaveText('0 hamle');
  await expect(page.locator('#clockA')).toHaveText('01:00');
  await expect(page.locator('#clockB')).toHaveText('01:00');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(saved.timeControlId).toBe('1+2');
  expect(saved.clockState.runningSide).toBe('A');
});

test('AI turns use the same clock and receive the selected increment', async ({ page }) => {
  await page.addInitScript(() => {
    let now = Date.now();
    Object.defineProperty(Date, 'now', { configurable: true, value: () => now });
    window.__AQC_FAKE_TIME__ = {
      now: () => now,
      advance: (ms) => { now += ms; }
    };
    window.__AQC_TEST_HOOKS__ = true;
  });
  await page.reload();
  await page.locator('#modeSeg button[data-mode="ai"]').click();
  await page.locator('#sideSeg button[data-side="B"]').click();
  const startedAt = await page.evaluate(() => window.__AQC_FAKE_TIME__.now());
  await page.evaluate((now) => window.__AQC_FAKE_TIME__.advance(400), startedAt);
  await expect(page.locator('#moveCount')).toHaveText('1 hamle', { timeout: 5000 });

  const clock = await page.evaluate(() => window.__AQC_TEST_CLOCK__.getState());
  expect(clock.remainingMs.A).toBe(184600);
  expect(clock.runningSide).toBe('B');
  expect(clock.status).toBe('running');
});

test('ends a local game when the active player clock reaches zero', async ({ page }) => {
  await page.addInitScript(() => {
    let now = Date.now();
    Object.defineProperty(Date, 'now', { configurable: true, value: () => now });
    window.__AQC_FAKE_TIME__ = {
      now: () => now,
      advance: (ms) => { now += ms; }
    };
    window.__AQC_TEST_HOOKS__ = true;
  });
  await page.reload();
  const startedAt = await page.evaluate(() => window.__AQC_FAKE_TIME__.now());
  await page.evaluate((now) => {
    window.__AQC_TEST_CLOCK__.setState({
      timeControlId: '1+2',
      initialMs: 60000,
      incrementMs: 2000,
      remainingMs: { A: 1000, B: 60000 },
      status: 'running',
      runningSide: 'A',
      turnStartedAt: now
    });
    window.__AQC_FAKE_TIME__.advance(1001);
    window.__AQC_TEST_CLOCK__.tick();
  }, startedAt);

  await expect(page.locator('#victoryModal')).toHaveClass(/show/);
  await expect(page.locator('#winTitle')).toHaveText('Oniks Siyah Süreyle Kazandı');
  await expect(page.locator('#scoreCountB')).toHaveText('1');
  await expect(page.locator('#scoreCountA')).toHaveText('0');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('all_queens_chess_v1')));
  expect(saved.winner).toBe('B');
  expect(saved.winReason).toBe('timeout');
  expect(saved.clockState.status).toBe('finished');
  expect(saved.clockState.remainingMs.A).toBe(0);
});
