// Downloads each public repo and saves its text files to index.json. No token needed.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';

const KEEP = /\.(js|jsx|ts|tsx|py|md|html|css|json|toml|ya?ml)$/i;
const SKIP = /(^|\/)(node_modules|dist|build|\.git)(\/|$)|lock\.(json|ya?ml)$|(^|\/)\.env/;
const repos = JSON.parse(readFileSync('repos.json', 'utf8'));
const files = [];

for (const repo of repos) {
  const dir = mkdtempSync(join(tmpdir(), 'repo-'));
  execFileSync('git', ['clone', '--depth', '1', '-q', `https://github.com/${repo}`, dir]);
  const sha = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD']).toString().trim();
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const full = join(entry.parentPath, entry.name);
    const path = relative(dir, full).split(sep).join('/');
    if (!KEEP.test(path) || SKIP.test(path) || statSync(full).size > 3_000_000) continue;
    files.push({ repo, sha, path, text: readFileSync(full, 'utf8').replace(/base64,[^)<> ]{100,}/g, 'base64,') });
  }
}
writeFileSync('index.json', JSON.stringify(files));
console.log(`Indexed ${files.length} files from ${repos.length} repos`);
