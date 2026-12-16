/* =====================================================
   CANDY BLAST – Main JavaScript
   script.js
   ===================================================== */

// =====================================================
// SECTION 1: GAME CONFIGURATION
// =====================================================

// All 15 level definitions
const LEVELS = [
    { level: 1,  target: 300,  moves: 25, stars: [300,  450,  600]  },
    { level: 2,  target: 500,  moves: 25, stars: [500,  750,  1000] },
    { level: 3,  target: 700,  moves: 25, stars: [700,  1050, 1400] },
    { level: 4,  target: 900,  moves: 25, stars: [900,  1350, 1800] },
    { level: 5,  target: 1200, moves: 25, stars: [1200, 1800, 2400] },
    { level: 6,  target: 1500, moves: 23, stars: [1500, 2250, 3000] },
    { level: 7,  target: 1800, moves: 23, stars: [1800, 2700, 3600] },
    { level: 8,  target: 2100, moves: 22, stars: [2100, 3150, 4200] },
    { level: 9,  target: 2500, moves: 22, stars: [2500, 3750, 5000] },
    { level: 10, target: 2800, moves: 20, stars: [2800, 4200, 5600] },
    { level: 11, target: 3200, moves: 20, stars: [3200, 4800, 6400] },
    { level: 12, target: 3600, moves: 20, stars: [3600, 5400, 7200] },
    { level: 13, target: 4000, moves: 18, stars: [4000, 6000, 8000] },
    { level: 14, target: 4500, moves: 18, stars: [4500, 6750, 9000] },
    { level: 15, target: 5000, moves: 18, stars: [5000, 7500,10000] },
];

// 6 candy types with emoji icons
const CANDY_TYPES = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
const CANDY_ICONS = {
    red:    '🍎',
    blue:   '💎',
    green:  '🍏',
    yellow: '🌟',
    purple: '🔮',
    orange: '🍊',
};

const GRID_SIZE   = 7; // 7×7 board
const MATCH_SCORE = { 3: 30, 4: 60, 5: 100, 6: 150 };

// Scoring: 30 / 60 / 100 / 150 for 3/4/5/6+
function getMatchScore(count) {
    if (count >= 6) return MATCH_SCORE[6];
    return MATCH_SCORE[count] || 150;
}

// =====================================================
// SECTION 2: LOCAL STORAGE HELPERS
// =====================================================

const LS_KEY = 'candyBlast_v1';

/** Load full game state from localStorage */
function loadGameData() {
    try {
        const raw = localStorage.getItem(LS_KEY);
        if (!raw) return getDefaultData();
        return Object.assign(getDefaultData(), JSON.parse(raw));
    } catch(e) {
        return getDefaultData();
    }
}

/** Default fresh state */
function getDefaultData() {
    return {
        playerName:     '',
        avatar:         '🐱',
        currentLevel:   1,
        totalScore:     0,
        totalStars:     0,
        totalCoins:     0,
        completedLevels:{},   // { "1": { stars: 2, bestScore: 450 }, ... }
        unlockedLevels: [1],
        soundOn:        true,
        musicOn:        true,
        vibrationOn:    true,
        leaderboard:    [],   // [{name, score, level, date}]
        boosters: { hammer: 3, shuffle: 3, extraMoves: 3 },
    };
}

/** Save full game state */
function saveGameData(data) {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
}

// =====================================================
// SECTION 3: DASHBOARD
// =====================================================

function initDashboard(phpName) {
    const data = loadGameData();

    // Persist the PHP-set player name
    if (phpName && !data.playerName) {
        data.playerName = phpName;
        saveGameData(data);
    }

    // Update stats display
    document.getElementById('profileName').textContent  = data.playerName || phpName;
    document.getElementById('profileAvatar').textContent = data.avatar || '🐱';
    document.getElementById('statStars').textContent   = data.totalStars;
    document.getElementById('statScore').textContent   = formatScore(data.totalScore);
    document.getElementById('statCoins').textContent   = data.totalCoins;
    document.getElementById('statLevels').textContent  = Object.keys(data.completedLevels).length;

    const curLevel = data.currentLevel || 1;
    document.getElementById('profileLevelBadge').textContent = 'Level ' + curLevel;
    document.getElementById('continueLevel').textContent = 'Level ' + curLevel;

    // Settings toggles
    const soundToggle     = document.getElementById('soundToggle');
    const musicToggle     = document.getElementById('musicToggle');
    const vibrationToggle = document.getElementById('vibrationToggle');
    if (soundToggle)     soundToggle.checked     = data.soundOn !== false;
    if (musicToggle)     musicToggle.checked     = data.musicOn !== false;
    if (vibrationToggle) vibrationToggle.checked = data.vibrationOn !== false;

    // Save settings on toggle
    soundToggle && soundToggle.addEventListener('change', () => {
        const d = loadGameData(); d.soundOn = soundToggle.checked; saveGameData(d);
    });
    musicToggle && musicToggle.addEventListener('change', () => {
        const d = loadGameData(); d.musicOn = musicToggle.checked; saveGameData(d);
    });
    vibrationToggle && vibrationToggle.addEventListener('change', () => {
        const d = loadGameData(); d.vibrationOn = vibrationToggle.checked; saveGameData(d);
    });

    // Build avatar picker
    buildAvatarGrid();
}

/** Format large numbers: 12345 → 12.3K */
function formatScore(n) {
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return String(n);
}

// -- Modals --
function openSettings()  { document.getElementById('settingsModal').classList.add('active'); }
function closeSettings() { document.getElementById('settingsModal').classList.remove('active'); }

function changeAvatar() {
    document.getElementById('avatarModal').classList.add('active');
    document.getElementById('settingsModal').classList.remove('active');
}
function closeAvatarModal() { document.getElementById('avatarModal').classList.remove('active'); }

const AVATAR_OPTIONS = ['🐱','🐶','🦊','🐻','🐼','🦁','🐸','🐷','🦋','🦄',
                        '🐺','🐨','🐯','🦝','🐙','🦀','🌸','🍭','🚀','⭐'];

function buildAvatarGrid() {
    const grid = document.getElementById('avatarGrid');
    if (!grid) return;
    const data = loadGameData();
    grid.innerHTML = '';
    AVATAR_OPTIONS.forEach(av => {
        const btn = document.createElement('button');
        btn.className = 'avatar-option' + (data.avatar === av ? ' selected' : '');
        btn.textContent = av;
        btn.onclick = () => {
            const d = loadGameData(); d.avatar = av; saveGameData(d);
            document.getElementById('profileAvatar').textContent = av;
            closeAvatarModal();
        };
        grid.appendChild(btn);
    });
}

function changeName() {
    const newName = prompt('Enter your new name:', loadGameData().playerName || '');
    if (newName && newName.trim()) {
        const d = loadGameData();
        d.playerName = newName.trim().substring(0, 20);
        saveGameData(d);
        const el = document.getElementById('profileName');
        if (el) el.textContent = d.playerName;
        // Update cookie
        document.cookie = 'candy_player_name=' + encodeURIComponent(d.playerName) + '; max-age=31536000; path=/';
        closeSettings();
    }
}

function resetProgress() {
    if (confirm('Are you sure? This will delete ALL your progress and cannot be undone.')) {
        localStorage.removeItem(LS_KEY);
        document.cookie = 'candy_player_name=; max-age=0; path=/';
        window.location.href = 'index.php';
    }
}

// =====================================================
// SECTION 4: LEVELS PAGE
// =====================================================

let selectedLevelNum = 1;

function initLevelsPage() {
    const data = loadGameData();
    const grid = document.getElementById('levelsGrid');
    if (!grid) return;

    // Update header coin count
    const hc = document.getElementById('headerCoins');
    if (hc) hc.textContent = data.totalCoins;

    grid.innerHTML = '';

    LEVELS.forEach(lvl => {
        const num       = lvl.level;
        const isUnlocked = data.unlockedLevels.includes(num) || num === 1;
        const completed  = data.completedLevels[num];
        const stars      = completed ? completed.stars : 0;
        const isCurrent  = num === data.currentLevel;

        const card = document.createElement('div');
        let cls = 'level-card';
        if (!isUnlocked) cls += ' locked';
        else if (completed) cls += ' completed';
        else cls += ' unlocked';
        if (isCurrent) cls += ' current-level';
        card.className = cls;

        // Stars display
        let starStr = '';
        for (let i = 1; i <= 3; i++) starStr += (i <= stars ? '⭐' : '☆');

        if (!isUnlocked) {
            card.innerHTML = `
                <div class="level-num">${num}</div>
                <div class="level-lock">🔒</div>
                <div class="level-target">Locked</div>`;
        } else {
            card.innerHTML = `
                <div class="level-num">${num}</div>
                <div class="level-stars">${starStr}</div>
                <div class="level-target">${lvl.target} pts</div>`;
            card.onclick = () => openLevelModal(num);
        }

        grid.appendChild(card);
    });
}

function openLevelModal(num) {
    selectedLevelNum = num;
    const data = loadGameData();
    const lvl  = LEVELS[num - 1];
    const completed = data.completedLevels[num];
    let stars = completed ? completed.stars : 0;
    let starStr = '';
    for (let i = 1; i <= 3; i++) starStr += (i <= stars ? '⭐' : '☆');

    document.getElementById('modalLevelTitle').textContent  = 'Level ' + num;
    document.getElementById('modalTarget').textContent      = lvl.target;
    document.getElementById('modalMoves').textContent       = lvl.moves;
    document.getElementById('modalBest').textContent        = completed ? completed.bestScore : '-';
    document.getElementById('modalStars').textContent       = starStr;
    document.getElementById('modalLevelIcon').textContent   = num <= 5 ? '🍬' : num <= 10 ? '🍭' : '🍡';

    document.getElementById('levelInfoModal').classList.add('active');
}

function closeLevelModal() { document.getElementById('levelInfoModal').classList.remove('active'); }

function playSelectedLevel() {
    // Works for both .html and .php versions
    const isHtml = window.location.href.includes('.html') || !window.location.href.includes('.php');
    const page   = isHtml ? 'game.html' : 'game.php';
    window.location.href = page + '?level=' + selectedLevelNum;
}

// =====================================================
// SECTION 5: GAME BOARD – STATE
// =====================================================

// Game state object (populated by initGame)
let G = {};

function initGame(levelNum) {
    const data = loadGameData();
    const lvl  = LEVELS[levelNum - 1] || LEVELS[0];

    // Check if this level is unlocked
    if (!data.unlockedLevels.includes(levelNum) && levelNum !== 1) {
        alert('This level is locked! Complete previous levels first.');
        window.location.href = 'levels.php';
        return;
    }

    G = {
        levelNum:       levelNum,
        levelConfig:    lvl,
        score:          0,
        moves:          lvl.moves,
        target:         lvl.target,
        isRunning:      true,
        isPaused:       false,
        selectedCell:   null,       // { row, col }
        board:          [],         // 7×7 array of candy objects
        isAnimating:    false,      // prevent clicks during animation
        comboCount:     0,
        activeBooster:  null,       // 'hammer' | 'shuffle' | 'extraMoves' | null
        soundOn:        data.soundOn !== false,
        boosters:       Object.assign({hammer:3,shuffle:3,extraMoves:3}, data.boosters || {}),
    };

    // Update HUD
    document.getElementById('hudLevel').textContent  = levelNum;
    document.getElementById('hudTarget').textContent = lvl.target;
    updateHUD();

    // Build the board
    buildBoard();
    renderBoard();
    updateProgress();

    // Set up touch/mouse listeners
    setupBoardInteraction();
}

// =====================================================
// SECTION 6: BOARD CREATION & RENDERING
// =====================================================

/** Create a candy object */
function makeCandy(type, special) {
    return { type: type || randomCandyType(), special: special || null };
}

/** Pick a random candy type */
function randomCandyType() {
    return CANDY_TYPES[Math.floor(Math.random() * CANDY_TYPES.length)];
}

/** Build the initial 7×7 board with no starting matches */
function buildBoard() {
    G.board = [];
    for (let r = 0; r < GRID_SIZE; r++) {
        G.board[r] = [];
        for (let c = 0; c < GRID_SIZE; c++) {
            let type;
            // Keep trying until we don't create a match-3
            let attempts = 0;
            do {
                type = randomCandyType();
                attempts++;
            } while (attempts < 20 && wouldCreateMatch(G.board, r, c, type));
            G.board[r][c] = makeCandy(type);
        }
    }
}

/** Check if placing `type` at (r,c) would immediately create a match */
function wouldCreateMatch(board, r, c, type) {
    // Check horizontal (look left 2)
    if (c >= 2 && board[r][c-1] && board[r][c-2] &&
        board[r][c-1].type === type && board[r][c-2].type === type) return true;
    // Check vertical (look up 2)
    if (r >= 2 && board[r-1] && board[r-2] &&
        board[r-1][c] && board[r-2][c] &&
        board[r-1][c].type === type && board[r-2][c].type === type) return true;
    return false;
}

/** Render the full board into the DOM */
function renderBoard() {
    const boardEl = document.getElementById('gameBoard');
    if (!boardEl) return;
    boardEl.innerHTML = '';

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            boardEl.appendChild(createCellElement(r, c));
        }
    }
}

/** Create one cell element */
function createCellElement(r, c) {
    const candy = G.board[r][c];
    const cell  = document.createElement('div');
    cell.className = 'candy-cell candy-' + candy.type;
    cell.dataset.row = r;
    cell.dataset.col = c;

    // Add special class
    if (candy.special) cell.classList.add('special-' + candy.special);

    // Inner emoji
    const inner = document.createElement('span');
    inner.className = 'candy-inner';
    inner.textContent = candy.special === 'colorbomb' ? '💣'
                      : candy.special === 'wrapped'   ? '🎁'
                      : CANDY_ICONS[candy.type];
    cell.appendChild(inner);

    return cell;
}

/** Re-render a single cell without full re-render */
function updateCellElement(r, c) {
    const boardEl = document.getElementById('gameBoard');
    if (!boardEl) return;
    const index = r * GRID_SIZE + c;
    const cells = boardEl.children;
    if (cells[index]) {
        const newCell = createCellElement(r, c);
        boardEl.replaceChild(newCell, cells[index]);
    }
}

// =====================================================
// SECTION 7: BOARD INTERACTION (clicks & touch)
// =====================================================

function setupBoardInteraction() {
    const boardEl = document.getElementById('gameBoard');
    if (!boardEl) return;

    boardEl.addEventListener('click', handleBoardClick);

    // Touch swipe support
    let touchStartX = 0, touchStartY = 0, touchCell = null;

    boardEl.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        const cell = e.target.closest('.candy-cell');
        if (cell) touchCell = { row: +cell.dataset.row, col: +cell.dataset.col };
    }, { passive: true });

    boardEl.addEventListener('touchend', (e) => {
        if (!touchCell) return;
        const touch = e.changedTouches[0];
        const dx = touch.clientX - touchStartX;
        const dy = touch.clientY - touchStartY;
        const absDx = Math.abs(dx), absDy = Math.abs(dy);
        const minSwipe = 25;

        if (absDx < minSwipe && absDy < minSwipe) {
            // Treat as tap
            handleCellSelect(touchCell.row, touchCell.col);
        } else {
            // Swipe direction
            let targetRow = touchCell.row, targetCol = touchCell.col;
            if (absDx > absDy) targetCol += (dx > 0 ? 1 : -1);
            else                targetRow += (dy > 0 ? 1 : -1);
            // Bounds check
            if (targetRow >= 0 && targetRow < GRID_SIZE && targetCol >= 0 && targetCol < GRID_SIZE) {
                handleSwap(touchCell.row, touchCell.col, targetRow, targetCol);
            }
        }
        touchCell = null;
    }, { passive: true });
}

function handleBoardClick(e) {
    const cell = e.target.closest('.candy-cell');
    if (!cell) return;
    handleCellSelect(+cell.dataset.row, +cell.dataset.col);
}

function handleCellSelect(r, c) {
    if (!G.isRunning || G.isPaused || G.isAnimating) return;
    if (!G.board[r] || !G.board[r][c]) return;

    // --- Booster: Hammer ---
    if (G.activeBooster === 'hammer') {
        activateHammer(r, c);
        return;
    }

    if (!G.selectedCell) {
        // Select this cell
        G.selectedCell = { row: r, col: c };
        highlightCell(r, c, true);
    } else {
        const sr = G.selectedCell.row, sc = G.selectedCell.col;

        if (sr === r && sc === c) {
            // Deselect
            highlightCell(sr, sc, false);
            G.selectedCell = null;
        } else if (isAdjacent(sr, sc, r, c)) {
            // Swap
            highlightCell(sr, sc, false);
            handleSwap(sr, sc, r, c);
            G.selectedCell = null;
        } else {
            // Switch selection
            highlightCell(sr, sc, false);
            G.selectedCell = { row: r, col: c };
            highlightCell(r, c, true);
        }
    }
}

function handleSwap(r1, c1, r2, c2) {
    if (!G.isRunning || G.isPaused || G.isAnimating) return;

    swapCandies(r1, c1, r2, c2);
    const matches = findAllMatches();

    if (matches.length > 0) {
        G.moves--;
        updateHUD();
        G.isAnimating = true;
        G.comboCount  = 0;
        processMatches(matches, () => {
            G.isAnimating = false;
            checkGameEnd();
        });
    } else {
        // Invalid swap — animate back
        animateInvalid(r1, c1, r2, c2);
        swapCandies(r1, c1, r2, c2); // Revert immediately
    }
}

function swapCandies(r1, c1, r2, c2) {
    const tmp = G.board[r1][c1];
    G.board[r1][c1] = G.board[r2][c2];
    G.board[r2][c2] = tmp;
    updateCellElement(r1, c1);
    updateCellElement(r2, c2);
}

function isAdjacent(r1, c1, r2, c2) {
    return (Math.abs(r1 - r2) === 1 && c1 === c2) ||
           (Math.abs(c1 - c2) === 1 && r1 === r2);
}

function highlightCell(r, c, on) {
    const boardEl = document.getElementById('gameBoard');
    if (!boardEl) return;
    const cell = boardEl.children[r * GRID_SIZE + c];
    if (cell) cell.classList.toggle('selected', on);
}

function animateInvalid(r1, c1, r2, c2) {
    const boardEl = document.getElementById('gameBoard');
    if (!boardEl) return;
    [[r1,c1],[r2,c2]].forEach(([r,c]) => {
        const cell = boardEl.children[r * GRID_SIZE + c];
        if (cell) {
            cell.classList.add('invalid-swap');
            setTimeout(() => cell.classList.remove('invalid-swap'), 400);
        }
    });
    playSound('invalid');
}

// =====================================================
// SECTION 8: MATCH DETECTION
// =====================================================

/** Find all matches on the board, returns array of match groups */
function findAllMatches() {
    const matchGroups = [];
    const usedCells   = new Set(); // Track cells already in an L/T group

    // --- Collect raw horizontal runs (len >= 3) ---
    const hRuns = [];
    for (let r = 0; r < GRID_SIZE; r++) {
        let c = 0;
        while (c < GRID_SIZE) {
            const type = G.board[r][c].type;
            if (!type) { c++; continue; }
            let len = 1;
            while (c + len < GRID_SIZE && G.board[r][c + len].type === type) len++;
            if (len >= 3) hRuns.push({ r, c, len, type, dir: 'h' });
            c += len;
        }
    }

    // --- Collect raw vertical runs (len >= 3) ---
    const vRuns = [];
    for (let c = 0; c < GRID_SIZE; c++) {
        let r = 0;
        while (r < GRID_SIZE) {
            const type = G.board[r][c].type;
            if (!type) { r++; continue; }
            let len = 1;
            while (r + len < GRID_SIZE && G.board[r + len][c].type === type) len++;
            if (len >= 3) vRuns.push({ r, c, len, type, dir: 'v' });
            r += len;
        }
    }

    // --- Detect L/T shapes: one h-run and one v-run sharing a cell of same type ---
    for (const h of hRuns) {
        for (const v of vRuns) {
            if (h.type !== v.type) continue;
            // Find shared cell
            const sharedR = v.r <= h.r && h.r < v.r + v.len ? h.r : -1;
            const sharedC = h.c <= v.c && v.c < h.c + h.len ? v.c : -1;
            if (sharedR === -1 || sharedC === -1) continue;

            // Build combined group (deduplicated)
            const cellSet = new Map();
            for (let i = 0; i < h.len; i++) {
                const key = h.r + ',' + (h.c + i);
                cellSet.set(key, { r: h.r, c: h.c + i });
            }
            for (let i = 0; i < v.len; i++) {
                const key = (v.r + i) + ',' + v.c;
                cellSet.set(key, { r: v.r + i, c: v.c });
            }

            const cells = Array.from(cellSet.values());
            const group = { cells, dir: 'lt', len: cells.length, type: h.type };
            group.sharedCell = { r: sharedR, c: sharedC };

            // Mark cells so we don't re-add them as plain runs
            cells.forEach(({r, c}) => usedCells.add(r + ',' + c));
            matchGroups.push(group);
        }
    }

    // --- Add plain h-runs (cells not already in L/T) ---
    hRuns.forEach(run => {
        const cells = [];
        for (let i = 0; i < run.len; i++) {
            const key = run.r + ',' + (run.c + i);
            if (!usedCells.has(key)) cells.push({ r: run.r, c: run.c + i });
        }
        if (cells.length >= 3) matchGroups.push({ cells, dir: 'h', len: cells.length });
        else if (cells.length > 0 && cells.length < 3 && run.len >= 3) {
            // Partial run after L/T removal — still count if 3+
            const allCells = [];
            for (let i = 0; i < run.len; i++) allCells.push({ r: run.r, c: run.c + i });
            if (!matchGroups.some(g => g.dir === 'lt' && g.cells.some(({r,c}) => r === run.r && c >= run.c && c < run.c + run.len))) {
                matchGroups.push({ cells: allCells, dir: 'h', len: allCells.length });
            }
        }
    });

    // --- Add plain v-runs (cells not already in L/T) ---
    vRuns.forEach(run => {
        const cells = [];
        for (let i = 0; i < run.len; i++) {
            const key = (run.r + i) + ',' + run.c;
            if (!usedCells.has(key)) cells.push({ r: run.r + i, c: run.c });
        }
        if (cells.length >= 3) matchGroups.push({ cells, dir: 'v', len: cells.length });
        else if (cells.length > 0 && cells.length < 3 && run.len >= 3) {
            const allCells = [];
            for (let i = 0; i < run.len; i++) allCells.push({ r: run.r + i, c: run.c });
            if (!matchGroups.some(g => g.dir === 'lt' && g.cells.some(({r,c}) => c === run.c && r >= run.r && r < run.r + run.len))) {
                matchGroups.push({ cells: allCells, dir: 'v', len: allCells.length });
            }
        }
    });

    // Remove duplicate cell groups (safety dedupe)
    return matchGroups.filter(g => g.cells && g.cells.length >= 3);
}

// =====================================================
// SECTION 9: MATCH PROCESSING (clear → fall → refill → chain)
// =====================================================

/** Main match processing pipeline */
function processMatches(matchGroups, onComplete) {
    if (!matchGroups || matchGroups.length === 0) {
        onComplete();
        return;
    }

    G.comboCount++;

    // Calculate score for this round
    let roundScore = 0;
    const allMatchedCells = new Set();

    matchGroups.forEach(group => {
        const len   = group.cells.length;
        const pts   = getMatchScore(len);
        roundScore += pts;
        group.cells.forEach(({r, c}) => {
            allMatchedCells.add(r + ',' + c);

            // Trigger special candy effects BEFORE clearing
            const candy = G.board[r][c];
            if (candy && candy.special) {
                if (candy.special === 'striped-h' || candy.special === 'striped-v') {
                    activateStriped(r, c);
                } else if (candy.special === 'colorbomb') {
                    // Pick a color to destroy from an adjacent candy type
                    const adjType = findAdjacentType(r, c) || randomCandyType();
                    activateColorBomb(r, c, adjType);
                } else if (candy.special === 'wrapped') {
                    activateWrapped(r, c);
                }
            }
        });

        // Show score popup at center of match
        const midCell = group.cells[Math.floor(group.cells.length / 2)];
        showScorePopup(midCell.r, midCell.c, pts);

        // Create special candies from new matches
        createSpecialCandy(group);
    });

    // Combo bonus
    if (G.comboCount > 1) {
        roundScore = Math.floor(roundScore * 1.5);
        const anyCell = matchGroups[0].cells[0];
        showScorePopup(anyCell.r, anyCell.c, 'COMBO!', true);
    }

    G.score += roundScore;
    updateHUD();
    updateProgress();

    // Animate matched cells out
    playSound('match');
    const cellsArr = Array.from(allMatchedCells).map(key => {
        const [r, c] = key.split(',').map(Number);
        return { r, c };
    });

    animateClear(cellsArr, () => {
        // Clear matched cells from board
        cellsArr.forEach(({r, c}) => {
            G.board[r][c] = { type: null, special: null };
        });

        // Drop candies down to fill gaps
        dropCandies();

        // Refill with new candies
        refillBoard();

        // Re-render
        renderBoard();

        // Check for chain matches (cascades)
        setTimeout(() => {
            const newMatches = findAllMatches();
            if (newMatches.length > 0) {
                processMatches(newMatches, onComplete);
            } else {
                G.comboCount = 0;
                onComplete();
            }
        }, 400);
    });
}

/** Animate the matched cells popping */
function animateClear(cells, callback) {
    const boardEl = document.getElementById('gameBoard');
    if (!boardEl) { callback(); return; }
    let done = 0;
    const total = cells.length;

    cells.forEach(({r, c}) => {
        const idx  = r * GRID_SIZE + c;
        const cell = boardEl.children[idx];
        if (cell) {
            cell.classList.add('matching');
            setTimeout(() => {
                done++;
                if (done === total) callback();
            }, 400);
        } else {
            done++;
            if (done === total) callback();
        }
    });
}

/** Drop existing candies downward to fill null gaps */
function dropCandies() {
    for (let c = 0; c < GRID_SIZE; c++) {
        // Collect non-null candies from bottom to top
        let writeRow = GRID_SIZE - 1;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
            if (G.board[r][c].type !== null) {
                G.board[writeRow][c] = G.board[r][c];
                if (writeRow !== r) G.board[r][c] = { type: null, special: null };
                writeRow--;
            }
        }
        // Fill top rows with null
        for (let r = writeRow; r >= 0; r--) {
            G.board[r][c] = { type: null, special: null };
        }
    }
}

/** Fill null slots with new random candies */
function refillBoard() {
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            if (G.board[r][c].type === null) {
                G.board[r][c] = makeCandy();
            }
        }
    }
}

// =====================================================
// SECTION 10: SPECIAL CANDIES
// =====================================================

/** Check a match group and decide if a special candy should be created */
function createSpecialCandy(group) {
    const { cells, dir, len } = group;

    // L/T shape → Wrapped candy at the shared/pivot cell
    if (dir === 'lt') {
        const pivot = group.sharedCell || cells[Math.floor(cells.length / 2)];
        const type  = G.board[pivot.r] && G.board[pivot.r][pivot.c]
                    ? G.board[pivot.r][pivot.c].type || 'purple'
                    : 'purple';
        G.board[pivot.r][pivot.c] = { type, special: 'wrapped' };
        showSpecialHint('🎁 Wrapped Candy Created!');
        return;
    }

    if (len < 4) return; // No special for plain 3-match

    // Find the "swap position" (approximate center for placement)
    const midIdx = Math.floor(cells.length / 2);
    const { r, c } = cells[midIdx];

    if (len >= 5) {
        // Color Bomb — use the type of the matched candy
        const type = cells[0] ? (G.board[cells[0].r] && G.board[cells[0].r][cells[0].c]
                                ? G.board[cells[0].r][cells[0].c].type || 'red' : 'red') : 'red';
        G.board[r][c] = { type, special: 'colorbomb' };
        showSpecialHint('💣 Color Bomb Created! Match it to blast!');
    } else if (len === 4) {
        // Striped Candy: horizontal match → striped-h (clears row); vertical → striped-v (clears col)
        const type = cells[0] ? (G.board[cells[0].r] && G.board[cells[0].r][cells[0].c]
                                ? G.board[cells[0].r][cells[0].c].type || 'red' : 'red') : 'red';
        G.board[r][c] = { type, special: dir === 'h' ? 'striped-h' : 'striped-v' };
        showSpecialHint('⚡ Striped Candy Created!');
    }
}

/** Find a candy type adjacent to (r,c) for color bomb targeting */
function findAdjacentType(r, c) {
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
    for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
            const t = G.board[nr][nc].type;
            if (t) return t;
        }
    }
    return null;
}

/** Activate a striped candy at (r,c) */
function activateStriped(r, c) {
    const candy = G.board[r][c];
    const clearedCells = [];

    if (candy.special === 'striped-h') {
        // Clear entire row
        for (let col = 0; col < GRID_SIZE; col++) {
            if (col !== c) clearedCells.push({ r, c: col });
        }
    } else {
        // Clear entire column
        for (let row = 0; row < GRID_SIZE; row++) {
            if (row !== r) clearedCells.push({ r: row, c });
        }
    }

    // Animate and clear
    const boardEl = document.getElementById('gameBoard');
    clearedCells.forEach(({r: cr, c: cc}) => {
        G.board[cr][cc] = { type: null, special: null };
        const cell = boardEl.children[cr * GRID_SIZE + cc];
        if (cell) cell.classList.add('exploding');
    });
    G.score += clearedCells.length * 10;
    updateHUD();
    playSound('special');
    showSpecialHint('⚡ Striped Candy!');
}

/** Activate a color bomb at (r,c) — removes all candies of target type */
function activateColorBomb(r, c, targetType) {
    const clearedCells = [];
    const type = targetType || G.board[r][c].type || randomCandyType();

    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (G.board[row][col].type === type) {
                clearedCells.push({ r: row, c: col });
            }
        }
    }

    const boardEl = document.getElementById('gameBoard');
    clearedCells.forEach(({r: cr, c: cc}) => {
        G.board[cr][cc] = { type: null, special: null };
        const cell = boardEl.children[cr * GRID_SIZE + cc];
        if (cell) cell.classList.add('exploding');
    });
    G.score += clearedCells.length * 15;
    updateHUD();
    playSound('special');
    showSpecialHint('💣 Color Bomb! All ' + type + ' removed!');
}

/** Activate a wrapped candy — clears 3×3 area */
function activateWrapped(r, c) {
    const boardEl = document.getElementById('gameBoard');
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
                G.board[nr][nc] = { type: null, special: null };
                const cell = boardEl.children[nr * GRID_SIZE + nc];
                if (cell) cell.classList.add('exploding');
            }
        }
    }
    G.score += 9 * 10;
    updateHUD();
    playSound('special');
    showSpecialHint('🎁 Wrapped Candy! 3×3 Explosion!');
}

// =====================================================
// SECTION 11: BOOSTERS
// =====================================================

function activateBooster(type) {
    if (!G.isRunning || G.isPaused) return;
    if (G.boosters[type] <= 0) {
        showSpecialHint('No ' + type + ' left!');
        return;
    }

    // Toggle off if same booster clicked again
    if (G.activeBooster === type) {
        G.activeBooster = null;
        clearBoosterHighlights();
        return;
    }

    G.activeBooster = type;
    clearBoosterHighlights();

    if (type === 'hammer') {
        // Waiting for cell click (handled in handleCellSelect)
        document.getElementById('hammerBtn').classList.add('active-booster');
        showSpecialHint('🔨 Tap a candy to remove it!');
    } else if (type === 'shuffle') {
        // Execute immediately
        executeShuffle();
    } else if (type === 'extraMoves') {
        // Execute immediately
        executeExtraMoves();
    }
}

function clearBoosterHighlights() {
    ['hammerBtn','shuffleBtn','extraMovesBtn'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('active-booster');
    });
}

function activateHammer(r, c) {
    // Remove clicked candy
    G.board[r][c] = { type: null, special: null };
    G.boosters.hammer--;
    updateBoosterCounts();
    G.activeBooster = null;
    clearBoosterHighlights();

    playSound('hammer');
    G.score += 10;

    // Drop & refill
    setTimeout(() => {
        dropCandies();
        refillBoard();
        renderBoard();

        // Check for new matches
        const matches = findAllMatches();
        if (matches.length > 0) {
            G.isAnimating = true;
            processMatches(matches, () => { G.isAnimating = false; checkGameEnd(); });
        }
    }, 200);

    updateHUD();
    saveBoosterData();
}

function executeShuffle() {
    G.boosters.shuffle--;
    updateBoosterCounts();
    G.activeBooster = null;
    playSound('shuffle');
    showSpecialHint('🔀 Board Shuffled!');

    // Collect all types and re-shuffle
    const types = [];
    for (let r = 0; r < GRID_SIZE; r++)
        for (let c = 0; c < GRID_SIZE; c++)
            if (G.board[r][c].type) types.push(G.board[r][c].type);

    // Fisher-Yates shuffle
    for (let i = types.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [types[i], types[j]] = [types[j], types[i]];
    }

    let idx = 0;
    for (let r = 0; r < GRID_SIZE; r++)
        for (let c = 0; c < GRID_SIZE; c++)
            if (G.board[r][c].type) G.board[r][c] = { type: types[idx++], special: null };

    renderBoard();
    saveBoosterData();
}

function executeExtraMoves() {
    G.boosters.extraMoves--;
    G.moves += 5;
    updateBoosterCounts();
    G.activeBooster = null;
    updateHUD();
    playSound('extraMoves');
    showSpecialHint('⚡ +5 Moves Added!');
    saveBoosterData();
}

function updateBoosterCounts() {
    const b = G.boosters;
    const hc = document.getElementById('hammerCount');
    const sc = document.getElementById('shuffleCount');
    const ec = document.getElementById('extraMovesCount');
    if (hc) hc.textContent = b.hammer;
    if (sc) sc.textContent = b.shuffle;
    if (ec) ec.textContent = b.extraMoves;

    // Disable buttons with 0 uses
    const hb = document.getElementById('hammerBtn');
    const sb = document.getElementById('shuffleBtn');
    const eb = document.getElementById('extraMovesBtn');
    if (hb) hb.disabled = b.hammer <= 0;
    if (sb) sb.disabled = b.shuffle <= 0;
    if (eb) eb.disabled = b.extraMoves <= 0;
}

function saveBoosterData() {
    const data = loadGameData();
    data.boosters = G.boosters;
    saveGameData(data);
}

// =====================================================
// SECTION 12: HUD, PROGRESS, SCORE
// =====================================================

function updateHUD() {
    const scoreEl = document.getElementById('hudScore');
    const movesEl = document.getElementById('hudMoves');
    if (scoreEl) {
        // Animate score counter up
        animateCounter(scoreEl, +scoreEl.dataset.val || 0, G.score);
        scoreEl.dataset.val = G.score;
    }
    if (movesEl) movesEl.textContent = G.moves;

    // Flash low moves warning
    if (G.moves <= 5 && movesEl) {
        movesEl.style.color = '#FF4757';
    } else if (movesEl) {
        movesEl.style.color = '';
    }
}

function animateCounter(el, from, to) {
    const diff = to - from;
    if (diff <= 0) { el.textContent = to; return; }
    const steps = 15, duration = 500;
    const step = diff / steps;
    let current = from, count = 0;
    const timer = setInterval(() => {
        count++;
        current += step;
        el.textContent = Math.round(Math.min(current, to));
        if (count >= steps) { el.textContent = to; clearInterval(timer); }
    }, duration / steps);
}

function updateProgress() {
    const fill = document.getElementById('progressFill');
    const stars = document.getElementById('progressStars');
    if (!fill) return;

    const pct = Math.min(100, (G.score / G.target) * 100);
    fill.style.width = pct + '%';

    if (stars) {
        const thresholds = G.levelConfig.stars;
        let starStr = '';
        for (let i = 0; i < 3; i++) starStr += (G.score >= thresholds[i] ? '⭐' : '☆');
        stars.textContent = starStr;
    }
}

/** Show floating +pts popup over a cell */
function showScorePopup(r, c, pts, isCombo) {
    const boardEl = document.getElementById('gameBoard');
    if (!boardEl) return;
    const cell = boardEl.children[r * GRID_SIZE + c];
    if (!cell) return;

    const rect = cell.getBoundingClientRect();
    const popup = document.createElement('div');
    popup.className = 'score-popup' + (isCombo ? ' combo' : '');
    popup.textContent = isCombo ? pts : '+' + pts;
    popup.style.left = (rect.left + rect.width / 2) + 'px';
    popup.style.top  = (rect.top + window.scrollY) + 'px';
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 1300);
}

/** Show a temporary hint toast */
function showSpecialHint(msg) {
    const hint = document.getElementById('specialHint');
    if (!hint) return;
    hint.textContent = msg;
    hint.classList.add('show');
    clearTimeout(hint._timer);
    hint._timer = setTimeout(() => hint.classList.remove('show'), 2200);
}

// =====================================================
// SECTION 13: GAME END CONDITIONS
// =====================================================

function checkGameEnd() {
    if (!G.isRunning) return;

    // Victory check
    if (G.score >= G.target) {
        G.isRunning = false;
        setTimeout(() => showVictory(), 500);
        return;
    }

    // No moves left
    if (G.moves <= 0) {
        G.isRunning = false;
        setTimeout(() => showGameOver(), 500);
    }
}

function showVictory() {
    const thresholds = G.levelConfig.stars;
    let stars = 1;
    if (G.score >= thresholds[2]) stars = 3;
    else if (G.score >= thresholds[1]) stars = 2;

    const coins = stars * 10 + Math.floor(G.score / 50);

    // Save progress
    saveProgress(stars, coins);

    // Fill modal
    let starStr = '';
    for (let i = 1; i <= 3; i++) starStr += (i <= stars ? '⭐' : '☆');

    document.getElementById('victoryStars').textContent  = starStr;
    document.getElementById('victoryScore').textContent  = G.score;
    document.getElementById('victoryTarget').textContent = G.target;
    document.getElementById('victoryCoins').textContent  = coins;

    // Next level button
    const nextBtn = document.getElementById('nextLevelBtn');
    if (nextBtn) nextBtn.style.display = G.levelNum < 15 ? 'block' : 'none';

    // Confetti
    launchConfetti();
    playSound('victory');

    // Coin burst animation
    spawnCoinBurst(coins);

    document.getElementById('victoryModal').classList.add('active');
}

function showGameOver() {
    document.getElementById('gameoverScore').textContent  = G.score;
    document.getElementById('gameoverTarget').textContent = G.target;
    playSound('gameover');
    document.getElementById('gameOverModal').classList.add('active');
}

function saveProgress(stars, coins) {
    const data = loadGameData();
    const lv = G.levelNum;

    // Update completed levels
    if (!data.completedLevels[lv] || data.completedLevels[lv].stars < stars) {
        data.completedLevels[lv] = { stars, bestScore: G.score };
    } else if (G.score > data.completedLevels[lv].bestScore) {
        data.completedLevels[lv].bestScore = G.score;
    }

    // Unlock next level
    const nextLv = lv + 1;
    if (nextLv <= 15 && !data.unlockedLevels.includes(nextLv)) {
        data.unlockedLevels.push(nextLv);
    }

    // Update totals
    data.totalScore  = Math.max(data.totalScore || 0, G.score);
    data.totalCoins  = (data.totalCoins || 0) + coins;
    data.totalStars  = Object.values(data.completedLevels).reduce((s, v) => s + (v.stars || 0), 0);
    data.currentLevel = nextLv <= 15 ? nextLv : lv;

    // Update leaderboard
    data.leaderboard = data.leaderboard || [];
    const existing = data.leaderboard.find(e => e.name === data.playerName);
    if (existing) {
        if (G.score > existing.score) {
            existing.score = G.score; existing.level = lv;
        }
    } else {
        data.leaderboard.push({ name: data.playerName, score: G.score, level: lv, date: new Date().toISOString().split('T')[0] });
    }
    data.leaderboard.sort((a, b) => b.score - a.score);
    data.leaderboard = data.leaderboard.slice(0, 20);

    saveGameData(data);

    // Also send to PHP server (best-effort)
    sendScoreToServer(data.playerName, G.score, lv);
}

function sendScoreToServer(name, score, level) {
    // Non-blocking fetch to save_score.php
    fetch('save_score.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, score, level }),
    }).catch(() => {}); // Ignore errors silently
}

function goNextLevel() {
    const isHtml = window.location.href.includes('.html') || !window.location.href.includes('.php');
    const ext    = isHtml ? '.html' : '.php';
    if (G.levelNum < 15) {
        window.location.href = 'game' + ext + '?level=' + (G.levelNum + 1);
    } else {
        window.location.href = 'dashboard' + ext;
    }
}

function goHome() {
    const isHtml = window.location.href.includes('.html') || !window.location.href.includes('.php');
    window.location.href = isHtml ? 'dashboard.html' : 'dashboard.php';
}

// =====================================================
// SECTION 14: GAME CONTROLS (Pause / Restart / Sound)
// =====================================================

function pauseGame() {
    if (!G.isRunning) return;
    G.isPaused = !G.isPaused;
    const btn = document.getElementById('pauseBtn');
    if (G.isPaused) {
        document.getElementById('pauseModal').classList.add('active');
        if (btn) btn.textContent = '▶️';
    }
}

function resumeGame() {
    G.isPaused = false;
    document.getElementById('pauseModal').classList.remove('active');
    const btn = document.getElementById('pauseBtn');
    if (btn) btn.textContent = '⏸️';
}

function restartGame() {
    // Close all modals
    ['pauseModal','victoryModal','gameOverModal'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('active');
    });
    // INITIAL_LEVEL is set by game.php; fall back to G.levelNum or 1
    const lvl = (G && G.levelNum) || (typeof INITIAL_LEVEL !== 'undefined' ? INITIAL_LEVEL : 1);
    initGame(lvl);
}

function toggleSound() {
    G.soundOn = !G.soundOn;
    const btn = document.getElementById('soundBtn');
    if (btn) btn.textContent = G.soundOn ? '🔊' : '🔇';
    const data = loadGameData();
    data.soundOn = G.soundOn;
    saveGameData(data);
}

// =====================================================
// SECTION 15: SOUND (using Web Audio API — no files needed)
// =====================================================

let audioCtx = null;

function getAudioCtx() {
    if (!audioCtx) {
        try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
        catch(e) {}
    }
    return audioCtx;
}

/** Play a simple beep/tone as game sound */
function playSound(type) {
    if (!G.soundOn) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    // Resume if suspended (browser autoplay policy)
    if (ctx.state === 'suspended') ctx.resume();

    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    // Different tone patterns per sound type
    const sounds = {
        match:      { freq: [523, 659, 784], dur: 0.08, vol: 0.15, wave: 'sine' },
        invalid:    { freq: [200, 180],       dur: 0.1,  vol: 0.1,  wave: 'square' },
        special:    { freq: [880, 1047, 1319],dur: 0.1,  vol: 0.2,  wave: 'sine' },
        victory:    { freq: [523, 659, 784, 1047], dur: 0.12, vol: 0.2, wave: 'sine' },
        gameover:   { freq: [300, 250, 200], dur: 0.15, vol: 0.15, wave: 'sawtooth' },
        hammer:     { freq: [150, 100],       dur: 0.1,  vol: 0.15, wave: 'square' },
        shuffle:    { freq: [400, 500, 400], dur: 0.08, vol: 0.12, wave: 'sine' },
        extraMoves: { freq: [600, 800, 1000], dur: 0.08, vol: 0.15, wave: 'sine' },
    };

    const s = sounds[type] || sounds.match;
    osc.type = s.wave;
    gain.gain.setValueAtTime(s.vol, ctx.currentTime);

    s.freq.forEach((f, i) => {
        osc.frequency.setValueAtTime(f, ctx.currentTime + i * s.dur);
    });

    const totalDur = s.freq.length * s.dur + 0.05;
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + totalDur);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + totalDur);
}

// =====================================================
// SECTION 16: ANIMATIONS (Confetti, Coins)
// =====================================================

function launchConfetti() {
    const area = document.getElementById('confettiArea');
    if (!area) return;
    area.innerHTML = '';

    const colors = ['#FF4757','#2F86FF','#2ED573','#FFC312','#A55EEA','#FF6B35'];
    for (let i = 0; i < 50; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = Math.random() * 100 + '%';
        piece.style.top  = '-10px';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.width  = (5 + Math.random() * 8) + 'px';
        piece.style.height = (5 + Math.random() * 8) + 'px';
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.animationDuration = (0.8 + Math.random() * 1.5) + 's';
        piece.style.animationDelay    = (Math.random() * 0.5) + 's';
        area.appendChild(piece);
    }
}

function spawnCoinBurst(count) {
    const displayCount = Math.min(count, 12);
    for (let i = 0; i < displayCount; i++) {
        setTimeout(() => {
            const coin = document.createElement('div');
            coin.className = 'coin-burst';
            coin.textContent = '🪙';
            const angle = (Math.random() * 360) * Math.PI / 180;
            const dist  = 60 + Math.random() * 100;
            coin.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
            coin.style.setProperty('--ty', Math.sin(angle) * dist + 'px');
            coin.style.left = '50%';
            coin.style.top  = '40%';
            document.body.appendChild(coin);
            setTimeout(() => coin.remove(), 1000);
        }, i * 60);
    }
}

// =====================================================
// SECTION 17: LEADERBOARD PAGE
// =====================================================

function initLeaderboard(phpPlayerName, hasServerScores) {
    // Update coin header
    const data = loadGameData();
    const hc = document.getElementById('headerCoins');
    if (hc) hc.textContent = data.totalCoins || 0;

    // If no server scores, show localStorage leaderboard
    if (!hasServerScores) {
        renderLocalLeaderboard(phpPlayerName, data);
    }
}

function renderLocalLeaderboard(currentPlayer, data) {
    // Works for both leaderboard.html (lbRows) and leaderboard.php (lbLocalRows)
    const container = document.getElementById('lbRows') || document.getElementById('lbLocalRows');
    if (!container) return;

    const lb = (data.leaderboard || []).slice(0, 10);
    if (lb.length === 0) {
        const empty = document.getElementById('lbEmpty');
        if (empty) empty.style.display = 'block';
        return;
    }

    const empty = document.getElementById('lbEmpty');
    if (empty) empty.style.display = 'none';

    lb.forEach((entry, index) => {
        const rank  = index + 1;
        const isCur = entry.name.toLowerCase() === (currentPlayer || '').toLowerCase();
        const row   = document.createElement('div');
        row.className = 'lb-row' + (isCur ? ' lb-current-player' : '');

        let rankDisplay = '#' + rank;
        if (rank === 1) rankDisplay = '🥇';
        else if (rank === 2) rankDisplay = '🥈';
        else if (rank === 3) rankDisplay = '🥉';

        row.innerHTML = `
            <span class="lb-col-rank">${rankDisplay}</span>
            <span class="lb-col-name">${escapeHtml(entry.name)}${isCur ? ' <span class="you-badge">YOU</span>' : ''}</span>
            <span class="lb-col-level">Lvl ${entry.level || 1}</span>
            <span class="lb-col-score">${Number(entry.score || 0).toLocaleString()}</span>`;
        container.appendChild(row);
    });
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// =====================================================
// SECTION 18: UTILITY
// =====================================================

/** Close any open modal when clicking the overlay background */
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        // Don't close game-critical modals
        const id = e.target.id;
        if (id === 'victoryModal' || id === 'gameOverModal' || id === 'pauseModal') return;
        e.target.classList.remove('active');
        // Reset booster if closing level modal
        if (id === 'levelInfoModal') selectedLevelNum = 1;
    }
});

/** Keyboard shortcuts in game */
document.addEventListener('keydown', function(e) {
    if (typeof G === 'undefined' || !G.isRunning) return;
    if (e.key === 'Escape') {
        const vm = document.getElementById('victoryModal');
        const gm = document.getElementById('gameOverModal');
        if (!vm.classList.contains('active') && !gm.classList.contains('active')) {
            pauseGame();
        }
    }
});

// =====================================================
// END OF script.js
// =====================================================
