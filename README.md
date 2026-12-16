# 🍭 Candy Blast – Match 3 Puzzle Game

A complete, colorful Match-3 puzzle game built with HTML, CSS, JavaScript and PHP.
Created as a college IWT (Internet and Web Technologies) project.

---

## 📁 Project Structure

```
Candy-Blast/
├── index.php          → Entry page (player name setup)
├── dashboard.php      → Home dashboard
├── game.php           → Main game board
├── levels.php         → Level selection (15 levels)
├── leaderboard.php    → Top 10 scores
├── how-to-play.php    → Instructions page
├── save_score.php     → PHP score saving endpoint
│
├── css/
│   └── style.css      → All styles
│
├── js/
│   └── script.js      → All game logic
│
└── assets/
    ├── scores.json    → Server-side score storage (no DB)
    ├── images/        → (empty, uses CSS/emoji graphics)
    ├── sounds/        → (empty, uses Web Audio API)
    └── icons/         → (empty, uses emoji icons)
```

---

## 🚀 How to Run (XAMPP)

1. Copy the `Candy-Blast` folder into your XAMPP `htdocs` directory.
   Example: `C:\xampp\htdocs\Candy-Blast`

2. Start Apache in XAMPP Control Panel.

3. Open your browser and go to:
   `http://localhost/Candy-Blast/`

4. Enter your name and start playing!

---

## ⚙️ Requirements

- XAMPP (or any PHP 7.4+ server)
- Modern browser (Chrome, Firefox, Edge, Safari)
- No database required
- No external libraries (uses Google Fonts CDN only)

---

## 🎮 Features

| Feature               | Details                                      |
|-----------------------|----------------------------------------------|
| Levels                | 15 playable levels with increasing difficulty |
| Grid                  | 7×7 candy board                              |
| Candy Types           | 6 (Red, Blue, Green, Yellow, Purple, Orange) |
| Matching              | 3+ in a row or column                        |
| Special Candies       | Striped, Color Bomb, Wrapped                 |
| Boosters              | Hammer, Shuffle, Extra Moves                 |
| Score System          | +30/60/100/150 with combo multipliers        |
| Floating Scores       | Animated +pts popups                         |
| Star Rating           | 1–3 stars per level                          |
| Progress Saving       | localStorage (client) + JSON file (server)   |
| Leaderboard           | Top 10, highlighted current player           |
| Sounds                | Web Audio API (no sound files needed)        |
| Responsive            | Works on mobile and desktop                  |

---

## 🗒️ Notes for Submission

- **No MySQL or database** is used anywhere.
- Player progress is stored in **browser localStorage**.
- Scores are also saved to **assets/scores.json** via PHP.
- The `assets/` folder must be **writable** by the web server
  for PHP score-saving to work. If not writable, localStorage
  scores still work normally.
- All game sounds are generated with the **Web Audio API**
  (no audio files required).
