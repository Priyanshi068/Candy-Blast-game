<?php
// save_score.php - Receives score data via POST and saves to JSON file
// No database required - uses a simple JSON file for storage

header('Content-Type: application/json');

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

// Get and validate input
$input = file_get_contents('php://input');
$data  = json_decode($input, true);

// Fallback to $_POST if JSON body not sent
if (!$data) {
    $data = $_POST;
}

$name  = isset($data['name'])  ? trim(strip_tags($data['name']))  : '';
$score = isset($data['score']) ? (int)$data['score']              : 0;
$level = isset($data['level']) ? (int)$data['level']              : 1;

// Basic validation
if (empty($name) || strlen($name) > 30) {
    echo json_encode(['success' => false, 'message' => 'Invalid player name']);
    exit();
}
if ($score < 0 || $score > 999999) {
    echo json_encode(['success' => false, 'message' => 'Invalid score']);
    exit();
}
if ($level < 1 || $level > 15) {
    echo json_encode(['success' => false, 'message' => 'Invalid level']);
    exit();
}

// Path to scores file
$scoresFile = __DIR__ . '/assets/scores.json';

// Load existing scores
$scores = [];
if (file_exists($scoresFile)) {
    $json    = file_get_contents($scoresFile);
    $decoded = json_decode($json, true);
    if (is_array($decoded)) {
        $scores = $decoded;
    }
}

// Check if player already has a score entry
$found = false;
foreach ($scores as &$entry) {
    if (strtolower($entry['name']) === strtolower($name)) {
        // Update if the new score is higher
        if ($score > (int)$entry['score']) {
            $entry['score'] = $score;
            $entry['level'] = $level;
            $entry['date']  = date('Y-m-d');
        }
        $found = true;
        break;
    }
}
unset($entry); // Break reference

// Add new entry if not found
if (!$found) {
    $scores[] = [
        'name'  => $name,
        'score' => $score,
        'level' => $level,
        'date'  => date('Y-m-d'),
    ];
}

// Sort by score descending
usort($scores, function($a, $b) {
    return $b['score'] - $a['score'];
});

// Keep only top 100 entries to prevent file bloat
$scores = array_slice($scores, 0, 100);

// Save back to file
$saved = file_put_contents($scoresFile, json_encode($scores, JSON_PRETTY_PRINT));

if ($saved !== false) {
    echo json_encode(['success' => true, 'message' => 'Score saved successfully']);
} else {
    // If file write fails (permissions), still return success for localStorage fallback
    echo json_encode(['success' => false, 'message' => 'Could not write score file. Check folder permissions.']);
}
?>
