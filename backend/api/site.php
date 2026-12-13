<?php
// GET /api/site.php -> the owner's text changes and the public tracking ids
require __DIR__ . '/lib.php';
out(['content' => (object)read('site'), 'tags' => publicTags()]);
