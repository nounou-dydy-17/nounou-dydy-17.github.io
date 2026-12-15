<?php
// Liste automatiquement les albums : chaque sous-dossier de "photos/" = un album.
// Nom de dossier conseillé : "2026-11-12 Zoo de la Palmyre" (date + titre).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache');
$base = __DIR__ . '/photos';
$albums = [];
foreach (glob($base . '/*', GLOB_ONLYDIR) as $dir) {
    $name = basename($dir);
    $files = [];
    foreach (scandir($dir) as $f) {
        if (preg_match('/\.(jpe?g|png|webp|gif)$/i', $f)) $files[] = $f;
    }
    if (!$files) continue;
    natcasesort($files);
    $date = ''; $title = $name;
    if (preg_match('/^(\d{4}(?:-\d{2}(?:-\d{2})?)?)[ _-]+(.+)$/', $name, $m)) { $date = $m[1]; $title = $m[2]; }
    $title = trim(str_replace('_', ' ', $title));
    $albums[] = [
        'title'  => $title,
        'date'   => $date,
        'folder' => 'photos/' . rawurlencode($name),
        'photos' => array_map('rawurlencode', array_values($files)),
    ];
}
// Albums sans date en premier (ordre alphabétique), puis les albums datés (récents d'abord)
usort($albums, function ($a, $b) {
    if (($a['date'] === '') !== ($b['date'] === '')) return $a['date'] === '' ? -1 : 1;
    if ($a['date'] === '') return strcasecmp($a['title'], $b['title']);
    return strcmp($b['date'], $a['date']) ?: strcmp($a['title'], $b['title']);
});
echo json_encode(['albums' => $albums], JSON_UNESCAPED_UNICODE);
