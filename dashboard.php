<?php
// dashboard.php - Main home dashboard
session_start();

// Redirect to entry if no name set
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
    <title>Candy Blast – Dashboard</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="dashboard-body">

    <!-- Animated background candies -->
    <div class="bg-candies" aria-hidden="true">
        <span class="bg-candy bc1">🍭</span>
        <span class="bg-candy bc2">🍬</span>
        <span class="bg-candy bc3">🍫</span>
        <span class="bg-candy bc4">🍭</span>
        <span class="bg-candy bc5">🍬</span>
        <span class="bg-candy bc6">🍡</span>
        <span class="bg-candy bc7">🍭</span>
        <span class="bg-candy bc8">🍬</span>
        <span class="bg-candy bc9">🍫</span>
        <span class="bg-candy bc10">🍭</span>
    </div>

    <div class="dashboard-wrapper">

        <!-- TOP HEADER: logo + settings -->
        <header class="dash-header">
            <div class="dash-logo">
                <span class="dash-logo-icon">🍭</span>
                <span class="dash-logo-text">CANDY BLAST</span>
            </div>
            <button class="btn-icon" onclick="openSettings()" title="Settings">⚙️</button>
        </header>

        <!-- PLAYER PROFILE CARD -->
        <section class="profile-card" id="profileCard">
            <div class="profile-avatar" id="profileAvatar">🐱</div>
            <div class="profile-info">
                <h2 class="profile-name" id="profileName"><?= $playerName ?></h2>
                <span class="profile-level-badge" id="profileLevelBadge">Level 1</span>
            </div>
            <button class="btn-avatar-change" onclick="changeAvatar()" title="Change Avatar">✏️</button>
        </section>

        <!-- STATS ROW -->
        <section class="stats-row">
            <div class="stat-card">
                <div class="stat-icon">⭐</div>
                <div class="stat-value" id="statStars">0</div>
                <div class="stat-label">Stars</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🏆</div>
                <div class="stat-value" id="statScore">0</div>
                <div class="stat-label">Best Score</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🪙</div>
                <div class="stat-value" id="statCoins">0</div>
                <div class="stat-label">Coins</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">✅</div>
                <div class="stat-value" id="statLevels">0</div>
                <div class="stat-label">Completed</div>
            </div>
        </section>

        <!-- MAIN ACTION BUTTONS -->
        <section class="main-actions">
            <a href="game.php" class="btn-play">
                <span class="btn-play-icon">▶</span>
                <span>PLAY NOW</span>
            </a>
            <div class="action-row">
                <a href="levels.php" class="btn-action btn-levels">
                    <span>🗺️</span><span>Select Level</span>
                </a>
                <a href="leaderboard.php" class="btn-action btn-leaderboard">
                    <span>🏅</span><span>Leaderboard</span>
                </a>
            </div>
            <div class="action-row">
                <a href="how-to-play.php" class="btn-action btn-howto">
                    <span>❓</span><span>How to Play</span>
                </a>
                <button class="btn-action btn-settings" onclick="openSettings()">
                    <span>⚙️</span><span>Settings</span>
                </button>
            </div>
        </section>

        <!-- CONTINUE LEVEL BANNER -->
        <section class="continue-banner" id="continueBanner">
            <div class="continue-info">
                <span class="continue-label">Continue where you left off</span>
                <span class="continue-level" id="continueLevel">Level 1</span>
            </div>
            <a href="game.php" class="btn-continue">Continue ▶</a>
        </section>

    </div><!-- end dashboard-wrapper -->

    <!-- ===== SETTINGS MODAL ===== -->
    <div class="modal-overlay" id="settingsModal">
        <div class="modal-box">
            <button class="modal-close" onclick="closeSettings()">✕</button>
            <h3 class="modal-title">⚙️ Settings</h3>

            <div class="setting-row">
                <span class="setting-label">🔊 Sound Effects</span>
                <label class="toggle-switch">
                    <input type="checkbox" id="soundToggle" checked>
                    <span class="toggle-slider"></span>
                </label>
            </div>

            <div class="setting-row">
                <span class="setting-label">🎵 Music</span>
                <label class="toggle-switch">
                    <input type="checkbox" id="musicToggle" checked>
                    <span class="toggle-slider"></span>
                </label>
            </div>

            <div class="setting-row">
                <span class="setting-label">📳 Vibration</span>
                <label class="toggle-switch">
                    <input type="checkbox" id="vibrationToggle" checked>
                    <span class="toggle-slider"></span>
                </label>
            </div>

            <div class="setting-row">
                <span class="setting-label">Change Name</span>
                <button class="btn-sm" onclick="changeName()">Edit</button>
            </div>

            <button class="btn-danger" onclick="resetProgress()">🗑️ Reset All Progress</button>
        </div>
    </div>

    <!-- ===== AVATAR PICKER MODAL ===== -->
    <div class="modal-overlay" id="avatarModal">
        <div class="modal-box">
            <button class="modal-close" onclick="closeAvatarModal()">✕</button>
            <h3 class="modal-title">Choose Your Avatar</h3>
            <div class="avatar-grid" id="avatarGrid"></div>
        </div>
    </div>

    <script src="js/script.js"></script>
    <script>
        // Pass PHP player name to JS
        const PHP_PLAYER_NAME = <?= json_encode($playerName) ?>;
        // Initialize dashboard on load
        document.addEventListener('DOMContentLoaded', () => {
            initDashboard(PHP_PLAYER_NAME);
        });
    </script>
</body>
</html>
