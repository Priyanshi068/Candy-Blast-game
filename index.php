<?php
// index.php - Entry point, redirects to dashboard
session_start();

// Check if player has set their name
$playerName = isset($_COOKIE['candy_player_name']) ? $_COOKIE['candy_player_name'] : '';

if (empty($playerName) && isset($_POST['player_name']) && !empty(trim($_POST['player_name']))) {
    $playerName = htmlspecialchars(trim($_POST['player_name']), ENT_QUOTES, 'UTF-8');
    setcookie('candy_player_name', $playerName, time() + (86400 * 365), '/');
    header('Location: dashboard.php');
    exit();
}

if (!empty($playerName)) {
    header('Location: dashboard.php');
    exit();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Candy Blast – Enter Your Name</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="entry-body">

    <!-- Animated candy background -->
    <div class="bg-candies" aria-hidden="true">
        <span class="bg-candy bc1">🍭</span>
        <span class="bg-candy bc2">🍬</span>
        <span class="bg-candy bc3">🍫</span>
        <span class="bg-candy bc4">🍭</span>
        <span class="bg-candy bc5">🍬</span>
        <span class="bg-candy bc6">🍡</span>
        <span class="bg-candy bc7">🍭</span>
        <span class="bg-candy bc8">🍬</span>
    </div>

    <div class="entry-container">
        <div class="entry-card">
            <!-- Logo -->
            <div class="entry-logo">
                <div class="logo-icon">🍭</div>
                <h1 class="logo-title">CANDY BLAST</h1>
                <p class="logo-sub">Match 3 Puzzle Adventure</p>
            </div>

            <!-- Name form -->
            <form method="POST" action="index.php" class="name-form">
                <label for="player_name" class="form-label">Enter Your Name to Play</label>
                <input
                    type="text"
                    id="player_name"
                    name="player_name"
                    class="name-input"
                    placeholder="Your Name..."
                    maxlength="20"
                    required
                    autocomplete="off"
                >
                <button type="submit" class="btn-start">
                    <span>🚀 Start Playing!</span>
                </button>
            </form>

            <p class="entry-hint">Your progress will be saved automatically.</p>
        </div>
    </div>

</body>
</html>
