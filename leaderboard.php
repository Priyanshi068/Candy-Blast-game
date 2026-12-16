<?php
// leaderboard.php – Shows top 10 scores
// Scores are stored in a simple JSON file (no database needed)
session_start();

$playerName = isset($_COOKIE['candy_player_name']) ? htmlspecialchars($_COOKIE['candy_player_name'], ENT_QUOTES, 'UTF-8') : '';
if (empty($playerName)) {
    header('Location: index.php');
    exit();
}

// Load scores from JSON file
$scoresFile = __DIR__ . '/assets/scores.json';
$scores = [];
if (file_exists($scoresFile)) {
    $json = file_get_contents($scoresFile);
    $decoded = json_decode($json, true);
    if (is_array($decoded)) {
        $scores = $decoded;
    }
}

// Sort by score descending and take top 10
usort($scores, function($a, $b) {
    return $b['score'] - $a['score'];
});
$top10 = array_slice($scores, 0, 10);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Candy Blast – Leaderboard</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="leaderboard-body">

    <div class="bg-candies" aria-hidden="true">
        <span class="bg-candy bc2">🍬</span>
        <span class="bg-candy bc4">🍭</span>
        <span class="bg-candy bc6">🍡</span>
        <span class="bg-candy bc8">🍬</span>
    </div>

    <div class="page-wrapper">

        <header class="page-header">
            <a href="dashboard.php" class="btn-back">← Back</a>
            <h2 class="page-title">🏅 Leaderboard</h2>
            <div></div>
        </header>

        <div class="leaderboard-card">
            <div class="lb-header-row">
                <span class="lb-col-rank">Rank</span>
                <span class="lb-col-name">Player</span>
                <span class="lb-col-level">Level</span>
                <span class="lb-col-score">Score</span>
            </div>

            <?php if (empty($top10)): ?>
                <!-- Show localStorage scores if no server scores yet -->
                <div class="lb-empty" id="lbEmpty">
                    <p>No scores yet. Be the first to play!</p>
                </div>
            <?php else: ?>
                <?php foreach ($top10 as $index => $entry): ?>
                    <?php
                        $rank = $index + 1;
                        $name = htmlspecialchars($entry['name'] ?? 'Unknown', ENT_QUOTES, 'UTF-8');
                        $score = (int)($entry['score'] ?? 0);
                        $level = (int)($entry['level'] ?? 1);
                        $isCurrentPlayer = (strtolower($name) === strtolower($playerName));
                        $rankClass = $rank === 1 ? 'gold' : ($rank === 2 ? 'silver' : ($rank === 3 ? 'bronze' : ''));
                        $rowClass = $isCurrentPlayer ? 'lb-row lb-current-player' : 'lb-row';
                    ?>
                    <div class="<?= $rowClass ?>">
                        <span class="lb-col-rank lb-rank-<?= $rankClass ?>">
                            <?php if ($rank === 1) echo '🥇';
                                  elseif ($rank === 2) echo '🥈';
                                  elseif ($rank === 3) echo '🥉';
                                  else echo "#$rank"; ?>
                        </span>
                        <span class="lb-col-name"><?= $name ?><?= $isCurrentPlayer ? ' <span class="you-badge">YOU</span>' : '' ?></span>
                        <span class="lb-col-level">Lvl <?= $level ?></span>
                        <span class="lb-col-score"><?= number_format($score) ?></span>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>

            <!-- JS will inject localStorage scores below if PHP list is empty -->
            <div id="lbLocalRows"></div>
        </div>

        <div class="lb-info">
            <p>Scores are saved from your device and browser. Play more to climb the board!</p>
        </div>

    </div>

    <script src="js/script.js"></script>
    <script>
        const PHP_PLAYER_NAME = <?= json_encode($playerName) ?>;
        const PHP_HAS_SERVER_SCORES = <?= json_encode(!empty($top10)) ?>;
        document.addEventListener('DOMContentLoaded', () => {
            initLeaderboard(PHP_PLAYER_NAME, PHP_HAS_SERVER_SCORES);
        });
    </script>
</body>
</html>
