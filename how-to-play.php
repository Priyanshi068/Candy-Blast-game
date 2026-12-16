<?php
// how-to-play.php - Instructions page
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
    <title>Candy Blast – How to Play</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="howto-body">

    <div class="bg-candies" aria-hidden="true">
        <span class="bg-candy bc1">🍭</span>
        <span class="bg-candy bc5">🍬</span>
        <span class="bg-candy bc9">🍫</span>
    </div>

    <div class="page-wrapper">

        <header class="page-header">
            <a href="dashboard.php" class="btn-back">← Back</a>
            <h2 class="page-title">❓ How to Play</h2>
            <div></div>
        </header>

        <!-- INTRO -->
        <div class="htp-intro">
            <div class="htp-logo">🍭</div>
            <p>Match colorful candies to score points and complete each level!</p>
        </div>

        <!-- STEP CARDS -->
        <div class="htp-cards">

            <div class="htp-card">
                <div class="htp-card-num">1</div>
                <div class="htp-card-icon">👆</div>
                <h3>Swap Candies</h3>
                <p>Click or tap a candy, then click an adjacent candy to swap them. You can swap up, down, left, or right.</p>
                <div class="htp-demo swap-demo">
                    <div class="demo-candy dc-red">🍎</div>
                    <div class="demo-arrow">⇄</div>
                    <div class="demo-candy dc-blue">💙</div>
                </div>
            </div>

            <div class="htp-card">
                <div class="htp-card-num">2</div>
                <div class="htp-card-icon">🎯</div>
                <h3>Match 3 or More</h3>
                <p>Line up 3 or more identical candies in a row or column. They disappear and you earn points!</p>
                <div class="htp-demo match-demo">
                    <div class="demo-candy dc-red">🍎</div>
                    <div class="demo-candy dc-red">🍎</div>
                    <div class="demo-candy dc-red">🍎</div>
                    <span class="demo-badge">+30</span>
                </div>
            </div>

            <div class="htp-card">
                <div class="htp-card-num">3</div>
                <div class="htp-card-icon">📊</div>
                <h3>Scoring System</h3>
                <table class="htp-table">
                    <tr><td>Match 3</td><td class="score-col">+30 pts</td></tr>
                    <tr><td>Match 4</td><td class="score-col">+60 pts</td></tr>
                    <tr><td>Match 5</td><td class="score-col">+100 pts</td></tr>
                    <tr><td>Match 6+</td><td class="score-col">+150 pts</td></tr>
                    <tr><td>Combo Bonus</td><td class="score-col">×1.5×</td></tr>
                </table>
            </div>

            <div class="htp-card">
                <div class="htp-card-num">4</div>
                <div class="htp-card-icon">⚡</div>
                <h3>Special Candies</h3>
                <div class="special-list">
                    <div class="special-item">
                        <span class="special-candy striped-candy-h">🍬</span>
                        <div>
                            <strong>Striped Candy (Match 4)</strong>
                            <p>Clears an entire row or column when activated.</p>
                        </div>
                    </div>
                    <div class="special-item">
                        <span class="special-candy color-bomb-candy">💣</span>
                        <div>
                            <strong>Color Bomb (Match 5)</strong>
                            <p>Removes ALL candies of one color from the board.</p>
                        </div>
                    </div>
                    <div class="special-item">
                        <span class="special-candy wrapped-candy">🎁</span>
                        <div>
                            <strong>Wrapped Candy (L or T shape)</strong>
                            <p>Explodes and clears all surrounding candies.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="htp-card">
                <div class="htp-card-num">5</div>
                <div class="htp-card-icon">🔧</div>
                <h3>Boosters</h3>
                <div class="special-list">
                    <div class="special-item">
                        <span class="special-candy">🔨</span>
                        <div>
                            <strong>Hammer</strong>
                            <p>Tap to remove any single candy from the board.</p>
                        </div>
                    </div>
                    <div class="special-item">
                        <span class="special-candy">🔀</span>
                        <div>
                            <strong>Shuffle</strong>
                            <p>Randomly rearranges all candies on the board.</p>
                        </div>
                    </div>
                    <div class="special-item">
                        <span class="special-candy">⚡</span>
                        <div>
                            <strong>Extra Moves</strong>
                            <p>Adds 5 extra moves to the current level.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="htp-card">
                <div class="htp-card-num">6</div>
                <div class="htp-card-icon">⭐</div>
                <h3>Stars &amp; Completion</h3>
                <div class="stars-guide">
                    <div class="sg-row"><span>⭐</span><span>Reach the target score</span></div>
                    <div class="sg-row"><span>⭐⭐</span><span>Score 50% above target</span></div>
                    <div class="sg-row"><span>⭐⭐⭐</span><span>Score double the target</span></div>
                </div>
                <p class="htp-note">Earn coins by completing levels. Use coins to unlock boosters!</p>
            </div>

        </div><!-- end htp-cards -->

        <div class="htp-footer">
            <a href="game.php" class="btn-play-now">🍭 Start Playing!</a>
        </div>

    </div><!-- end page-wrapper -->

    <script src="js/script.js"></script>
</body>
</html>
