<?php
// levels.php - Level selection screen
session_start();
$playerName = isset($_COOKIE['candy_player_name']) ? htmlspecialchars($_COOKIE['candy_player_name'], ENT_QUOTES, 'UTF-8') : '';
if (empty($playerName)) {
    header('Location: index.php');
    exit();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Candy Blast – Select Level</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="levels-body">

    <div class="bg-candies" aria-hidden="true">
        <span class="bg-candy bc1">🍭</span>
        <span class="bg-candy bc3">🍫</span>
        <span class="bg-candy bc5">🍬</span>
        <span class="bg-candy bc7">🍭</span>
    </div>

    <div class="page-wrapper">

        <!-- Page Header -->
        <header class="page-header">
            <a href="dashboard.php" class="btn-back">← Back</a>
            <h2 class="page-title">🗺️ Select Level</h2>
            <div class="header-coins">
                <span>🪙</span>
                <span id="headerCoins">0</span>
            </div>
        </header>

        <!-- Levels Grid -->
        <div class="levels-grid" id="levelsGrid">
            <!-- Level cards injected by JS -->
        </div>

    </div>

    <!-- Level Info Modal -->
    <div class="modal-overlay" id="levelInfoModal">
        <div class="modal-box">
            <button class="modal-close" onclick="closeLevelModal()">✕</button>
            <div class="level-modal-icon" id="modalLevelIcon">🍭</div>
            <h3 class="modal-title" id="modalLevelTitle">Level 1</h3>
            <div class="level-modal-stats">
                <div class="lm-stat">
                    <span class="lm-stat-label">Target Score</span>
                    <span class="lm-stat-value" id="modalTarget">300</span>
                </div>
                <div class="lm-stat">
                    <span class="lm-stat-label">Moves</span>
                    <span class="lm-stat-value" id="modalMoves">25</span>
                </div>
                <div class="lm-stat">
                    <span class="lm-stat-label">Your Best</span>
                    <span class="lm-stat-value" id="modalBest">-</span>
                </div>
                <div class="lm-stat">
                    <span class="lm-stat-label">Stars</span>
                    <span class="lm-stat-value" id="modalStars">☆☆☆</span>
                </div>
            </div>
            <button class="btn-play-level" id="modalPlayBtn" onclick="playSelectedLevel()">
                ▶ Play Level
            </button>
        </div>
    </div>

    <script src="js/script.js"></script>
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            initLevelsPage();
        });
    </script>
</body>
</html>
