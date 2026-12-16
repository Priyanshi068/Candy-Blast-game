<?php
// game.php - Main game page
session_start();
$playerName = isset($_COOKIE['candy_player_name']) ? htmlspecialchars($_COOKIE['candy_player_name'], ENT_QUOTES, 'UTF-8') : '';
if (empty($playerName)) {
    header('Location: index.php');
    exit();
}
// Level can be passed via GET parameter
$level = isset($_GET['level']) ? (int)$_GET['level'] : 1;
$level = max(1, min(15, $level)); // Clamp between 1 and 15
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Candy Blast – Level <?= $level ?></title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="game-body">

    <!-- ===== GAME HUD ===== -->
    <header class="game-hud">
        <div class="hud-left">
            <button class="hud-btn" onclick="goHome()" title="Home">🏠</button>
            <button class="hud-btn" onclick="pauseGame()" id="pauseBtn" title="Pause">⏸️</button>
        </div>

        <div class="hud-center">
            <div class="hud-stat">
                <div class="hud-label">Level</div>
                <div class="hud-value" id="hudLevel"><?= $level ?></div>
            </div>
            <div class="hud-stat">
                <div class="hud-label">Score</div>
                <div class="hud-value" id="hudScore">0</div>
            </div>
            <div class="hud-stat">
                <div class="hud-label">Target</div>
                <div class="hud-value" id="hudTarget">300</div>
            </div>
            <div class="hud-stat">
                <div class="hud-label">Moves</div>
                <div class="hud-value" id="hudMoves">25</div>
            </div>
        </div>

        <div class="hud-right">
            <button class="hud-btn" onclick="restartGame()" title="Restart">🔄</button>
            <button class="hud-btn" onclick="toggleSound()" id="soundBtn" title="Sound">🔊</button>
        </div>
    </header>

    <!-- PROGRESS BAR -->
    <div class="progress-bar-wrapper">
        <div class="progress-bar-track">
            <div class="progress-bar-fill" id="progressFill" style="width:0%"></div>
            <span class="progress-stars" id="progressStars">☆☆☆</span>
        </div>
    </div>

    <!-- ===== GAME AREA ===== -->
    <main class="game-area">

        <!-- BOOSTERS BAR -->
        <div class="boosters-bar">
            <button class="booster-btn" id="hammerBtn" onclick="activateBooster('hammer')" title="Hammer: Remove 1 candy">
                <span class="booster-icon">🔨</span>
                <span class="booster-label">Hammer</span>
                <span class="booster-count" id="hammerCount">3</span>
            </button>
            <button class="booster-btn" id="shuffleBtn" onclick="activateBooster('shuffle')" title="Shuffle: Rearrange board">
                <span class="booster-icon">🔀</span>
                <span class="booster-label">Shuffle</span>
                <span class="booster-count" id="shuffleCount">3</span>
            </button>
            <button class="booster-btn" id="extraMovesBtn" onclick="activateBooster('extraMoves')" title="Extra Moves: +5 moves">
                <span class="booster-icon">⚡</span>
                <span class="booster-label">+5 Moves</span>
                <span class="booster-count" id="extraMovesCount">3</span>
            </button>
        </div>

        <!-- CANDY GRID -->
        <div class="board-container">
            <div class="game-board" id="gameBoard">
                <!-- 7×7 cells injected by JS -->
            </div>
        </div>

    </main>

    <!-- ===== PAUSE MODAL ===== -->
    <div class="modal-overlay" id="pauseModal">
        <div class="modal-box modal-pause">
            <h3 class="modal-title">⏸️ Game Paused</h3>
            <button class="btn-modal-action" onclick="resumeGame()">▶ Resume</button>
            <button class="btn-modal-action" onclick="restartGame()">🔄 Restart</button>
            <a href="levels.php" class="btn-modal-action">🗺️ Levels</a>
            <a href="dashboard.php" class="btn-modal-action btn-secondary">🏠 Home</a>
        </div>
    </div>

    <!-- ===== VICTORY MODAL ===== -->
    <div class="modal-overlay" id="victoryModal">
        <div class="modal-box modal-victory">
            <div class="victory-confetti" id="confettiArea"></div>
            <div class="victory-title">🎉 Level Complete!</div>
            <div class="victory-stars" id="victoryStars">⭐⭐⭐</div>
            <div class="victory-stats">
                <div class="vs-row"><span>Final Score</span><strong id="victoryScore">0</strong></div>
                <div class="vs-row"><span>Target</span><strong id="victoryTarget">300</strong></div>
                <div class="vs-row coins-row"><span>🪙 Coins Earned</span><strong id="victoryCoins">0</strong></div>
            </div>
            <div class="victory-btns">
                <button class="btn-modal-action btn-gold" id="nextLevelBtn" onclick="goNextLevel()">Next Level ▶</button>
                <button class="btn-modal-action" onclick="restartGame()">🔄 Replay</button>
                <a href="dashboard.php" class="btn-modal-action btn-secondary">🏠 Home</a>
            </div>
        </div>
    </div>

    <!-- ===== GAME OVER MODAL ===== -->
    <div class="modal-overlay" id="gameOverModal">
        <div class="modal-box modal-gameover">
            <div class="gameover-title">💔 Game Over</div>
            <p class="gameover-msg">You ran out of moves!</p>
            <div class="vs-row"><span>Your Score</span><strong id="gameoverScore">0</strong></div>
            <div class="vs-row"><span>Target Was</span><strong id="gameoverTarget">300</strong></div>
            <div class="gameover-btns">
                <button class="btn-modal-action btn-gold" onclick="restartGame()">🔄 Try Again</button>
                <a href="levels.php" class="btn-modal-action">🗺️ Levels</a>
                <a href="dashboard.php" class="btn-modal-action btn-secondary">🏠 Home</a>
            </div>
        </div>
    </div>

    <!-- ===== SPECIAL CANDY HINT ===== -->
    <div class="special-hint" id="specialHint"></div>

    <script src="js/script.js"></script>
    <script>
        // Pass level number from PHP to JavaScript
        const INITIAL_LEVEL = <?= $level ?>;
        document.addEventListener('DOMContentLoaded', () => {
            initGame(INITIAL_LEVEL);
        });
    </script>
</body>
</html>
