'use strict';

// Run with: node test/wiki-links.test.js
// The wiki's pages are the files in wiki/ (published to the GitHub wiki by
// .github/workflows/wiki.yml). Checks that:
// - every link between pages names a page that exists, and a heading (or
//   <a id>) on it that exists;
// - every link to a file in this repository (github.com/VK3TR/piro/blob or
//   tree, or raw.githubusercontent.com) names a file that exists;
// - every page is reachable from the sidebar, and Home and the sidebar exist.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const WIKI = path.join(ROOT, 'wiki');
const REPO_FILE = /^https:\/\/(?:github\.com\/VK3TR\/piro\/(?:blob|tree)\/main|raw\.githubusercontent\.com\/VK3TR\/piro\/main)\/([^#?]+)/;

// GitHub's heading anchors: lower case, punctuation dropped, spaces to hyphens.
const slug = (text) => text.trim().toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, '').replace(/ /g, '-');

/** The page's text with fenced code blocks blanked out. */
function prose(text) {
  let fence = false;
  return text
    .split('\n')
    .map((line) => {
      if (line.trimStart().startsWith('```')) {
        fence = !fence;
        return '';
      }
      return fence ? '' : line;
    })
    .join('\n');
}

const pages = new Map(); // page name -> { text, anchors }
for (const file of fs.readdirSync(WIKI).filter((f) => f.endsWith('.md'))) {
  const text = prose(fs.readFileSync(path.join(WIKI, file), 'utf8'));
  const anchors = new Set();
  const seen = new Map();
  for (const line of text.split('\n')) {
    const h = /^#{1,6} (.+?)\s*$/.exec(line);
    if (h) {
      const s = slug(h[1]);
      const n = seen.get(s) || 0;
      anchors.add(n ? `${s}-${n}` : s);
      seen.set(s, n + 1);
    }
    for (const m of line.matchAll(/<a id="([^"]+)"/g)) anchors.add(m[1]);
  }
  pages.set(file.slice(0, -3), { text, anchors });
}

function links(text) {
  return [...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
}

test('Home and the sidebar exist', () => {
  assert.ok(pages.has('Home'), 'wiki/Home.md');
  assert.ok(pages.has('_Sidebar'), 'wiki/_Sidebar.md');
});

test('links between pages name a page and a heading that exist', () => {
  const bad = [];
  for (const [name, { text }] of pages) {
    for (const target of links(text)) {
      if (/^[a-z]+:/i.test(target) || target.startsWith('//')) continue;
      const [page, anchor] = target.split('#');
      const dest = page || name;
      if (!pages.has(dest)) bad.push(`${name}: no page "${dest}" (${target})`);
      else if (anchor && !pages.get(dest).anchors.has(anchor)) bad.push(`${name}: no heading "#${anchor}" on ${dest}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('links to repository files name files that exist', () => {
  const bad = [];
  for (const [name, { text }] of pages) {
    for (const target of links(text)) {
      const m = REPO_FILE.exec(target);
      if (m && !fs.existsSync(path.join(ROOT, decodeURIComponent(m[1])))) bad.push(`${name}: ${m[1]}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('every page is in the sidebar', () => {
  const listed = new Set(links(pages.get('_Sidebar').text).map((t) => t.split('#')[0]));
  const missing = [...pages.keys()].filter((p) => !p.startsWith('_') && !listed.has(p));
  assert.deepEqual(missing, []);
});
