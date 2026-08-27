#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const POSTS_DIR = path.join(ROOT, 'posts');
const OUT_FILE = path.join(ROOT, 'index.html');

function loadPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs.readdirSync(POSTS_DIR, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => {
      const metaPath = path.join(POSTS_DIR, entry.name, 'meta.json');
      if (!fs.existsSync(metaPath)) return null;
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      return { ...meta, dir: entry.name };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function renderPostCard(post) {
  return `      <li class="post-card">
        <a class="post-card-title" href="/posts/${post.dir}/">${escapeHtml(post.title)}</a>
        <div class="post-card-meta">${escapeHtml(post.date)}</div>
        <p class="post-card-desc">${escapeHtml(post.description || '')}</p>
      </li>`;
}

function render(posts) {
  const cards = posts.map(renderPostCard).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Coder Life Upgraded</title>
  <link rel="stylesheet" href="/assets/site.css">
</head>
<body>
  <header class="site-header">
    <a class="site-title" href="/">Coder Life Upgraded</a>
    <nav class="site-nav">
      <a href="/">Posts</a>
      <a href="/questions/">Questions</a>
    </nav>
  </header>

  <main class="container">
    <ul class="post-list">
${cards}
    </ul>
  </main>

  <footer class="site-footer">
    <p>Built by <a href="https://github.com/samaranand">samaranand</a>.</p>
  </footer>
</body>
</html>
`;
}

function main() {
  const posts = loadPosts();
  fs.writeFileSync(OUT_FILE, render(posts));
  console.log(`Wrote ${OUT_FILE} with ${posts.length} post(s).`);
}

main();
