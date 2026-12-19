import { createServer } from 'node:http';
import { createServer as createTCPServer } from 'node:net';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { homeFields, listPosts, loadDependencies, loadHome, loadPost, prepareHome, preparePost, readNote, resumePost } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const remote = 'https://github.com/jaberwockie/violin-lessons-with-paul.git';
const root = process.env.VIOLIN_PUBLISHER_DATA || path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'ViolinWebsitePublisher');
const repo = path.join(root, 'site');
const gitInfo = ['-C', repo];
const secret = randomBytes(24).toString('hex');
const draftFile = path.join(root, 'preview.json');
let busy = false;
let draft;
let preview;
let previewPort;

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: options.cwd || repo, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    for (const stream of [child.stdout, child.stderr]) stream.on('data', (data) => {
      if (options.log) process.stdout.write(data);
      output = (output + data).slice(-16000);
    });
    child.on('error', reject);
    child.on('close', (code) => code === 0 ? resolve(output.trim())
      : reject(new Error(output.trim() || command + ' exited with code ' + code)));
  });
}

const git = (...args) => run('git', [...gitInfo, ...args]);
const status = () => git('status', '--porcelain');

async function setup() {
  await fs.mkdir(root, { recursive: true });
  if (!await fs.stat(path.join(repo, '.git')).catch(() => null)) {
    await run('git', ['clone', '--branch', 'main', '--single-branch', remote, repo], { cwd: root, log: true });
  }
  if (await git('remote', 'get-url', 'origin') !== remote || await git('branch', '--show-current') !== 'main') {
    throw new Error('The publisher’s private site copy has an unexpected remote or branch.');
  }
  if (!await status()) await git('pull', '--ff-only', 'origin', 'main');
  await installDependencies();
  await loadDependencies(repo);
  const saved = await fs.readFile(draftFile, 'utf8').catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return 'null';
  });
  if (await status()) {
    draft = JSON.parse(saved);
    if (!draft) throw new Error('The publisher’s private site copy contains an unfinished change. Review ' + repo);
  }
}

async function installDependencies() {
  const lock = await fs.readFile(path.join(repo, 'package-lock.json'), 'utf8');
  const marker = path.join(repo, 'node_modules', '.publisher-lock');
  if (await fs.readFile(marker, 'utf8').catch(() => null) === lock) return;
  if (process.platform === 'win32') {
    await run('cmd.exe', ['/d', '/c', 'npm.cmd ci --no-audit --no-fund'], { log: true });
  } else {
    await run('npm', ['ci', '--no-audit', '--no-fund'], { log: true });
  }
  await fs.writeFile(marker, lock);
}

function freePort() {
  return new Promise((resolve, reject) => {
    const tcp = createTCPServer();
    tcp.on('error', reject);
    tcp.listen(0, '127.0.0.1', () => {
      const { port } = tcp.address();
      tcp.close(() => resolve(port));
    });
  });
}

async function previewURL(pathName) {
  if (!preview) {
    previewPort = await freePort();
    const next = path.join(repo, 'node_modules/next/dist/bin/next');
    const child = spawn(process.execPath, [next, 'dev', '-H', '127.0.0.1', '-p', String(previewPort)],
      { cwd: repo, stdio: 'inherit', windowsHide: true });
    preview = child;
    child.on('error', (error) => { console.error(error); });
    child.on('close', () => { if (preview === child) preview = undefined; });
    for (let attempt = 0; attempt < 80; attempt++) {
      if (!preview) throw new Error('The preview server stopped. Check the publisher window for details.');
      try { await fetch('http://127.0.0.1:' + previewPort, { signal: AbortSignal.timeout(1500) }); break; }
      catch { await new Promise((resolve) => setTimeout(resolve, 250)); }
    }
  }
  const url = 'http://127.0.0.1:' + previewPort + pathName;
  const rendered = await fetch(url, { signal: AbortSignal.timeout(60000), cache: 'no-store' });
  await rendered.text();
  if (!rendered.ok) throw new Error('The site preview returned HTTP ' + rendered.status + '. See the publisher window for details.');
  return url;
}

async function applyDraft({ files, pathName, message, editSlug }) {
  const paths = Array.from(files.keys(), (file) => path.relative(repo, file));
  draft = { paths, pathName, message, editSlug, ready: false };
  await fs.writeFile(draftFile, JSON.stringify(draft));
  for (const [file, content] of files) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, content);
  }
  await git('add', '--', ...paths);
  if (!await status()) {
    await clearDraft();
    throw new Error('This matches the published version.');
  }
  await previewURL(pathName);
  draft.ready = true;
  await fs.writeFile(draftFile, JSON.stringify(draft));
}

async function clearDraft() {
  await fs.rm(draftFile, { force: true });
  draft = undefined;
}

async function discard() {
  await stopPreview();
  for (const file of draft.paths) {
    const location = path.resolve(repo, file);
    if (!location.startsWith(repo + path.sep)) throw new Error('Unexpected file in the preview.');
    if (!await fs.stat(location).catch(() => null)) continue;
    await git('add', '--', file);
    await git('restore', '--source=HEAD', '--staged', '--worktree', '--', file);
  }
  await clearDraft();
}

async function replacePreview(prepare) {
  const previous = draft;
  const files = new Map(await Promise.all(previous.paths.map(async (relative) => {
    const file = path.join(repo, relative);
    return [file, await fs.readFile(file)];
  })));
  await discard();
  try {
    await applyDraft(await prepare());
  } catch (error) {
    if (draft) await discard();
    await applyDraft({ ...previous, files });
    throw error;
  }
}

async function publish({ name, email }) {
  if (!draft?.ready) throw new Error('Generate a working preview first.');
  if (!name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter your GitHub author name and email.');
  await git('fetch', 'origin', 'main');
  const head = await git('rev-parse', 'HEAD');
  if (head !== await git('rev-parse', 'origin/main')) {
    throw new Error('The live branch changed since this preview. Discard it and prepare a fresh preview.');
  }
  // Next 16 gives development and production builds separate output directories.
  await run(process.execPath, [path.join(repo, 'node_modules/next/dist/bin/next'), 'build'], { log: true });
  const tree = await git('write-tree');
  const commit = await git('-c', 'user.name=' + name.trim(), '-c', 'user.email=' + email,
    'commit-tree', tree, '-p', head, '-m', draft.message);
  try {
    await git('push', 'origin', commit + ':refs/heads/main');
  } catch (error) {
    const latest = await git('ls-remote', 'origin', 'refs/heads/main').catch(() => '');
    if (!latest.startsWith(commit + '\t')) throw error;
  }
  const { pathName } = draft;
  await git('reset', '--soft', commit);
  await clearDraft();
  return { commit, pathName };
}

async function state() {
  const author = (await git('log', '-1', '--format=%an%n%ae')).split(/\r?\n/);
  return { draft, homeFields, author, preview: draft?.ready ? await previewURL(draft.pathName) : null };
}

async function refresh() {
  if (draft || await status()) throw new Error('Publish or discard the current preview first.');
  await git('pull', '--ff-only', 'origin', 'main');
  await installDependencies();
}

async function payload(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 45 * 1024 * 1024) {
      request.resume();
      throw new Error('Choose fewer or smaller images. The total limit is about 30 MB.');
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

const endpoints = {
  '/state': state,
  '/home': async () => {
    await refresh();
    return { values: await loadHome(repo), revision: await git('rev-parse', 'HEAD') };
  },
  '/note': async ({ text, name }) => readNote(text, name),
  '/posts': async () => { await refresh(); return listPosts(repo); },
  '/post': async ({ slug }) => {
    await refresh();
    return { post: await loadPost(repo, slug), revision: await git('rev-parse', 'HEAD') };
  },
  '/resume-post': async () => {
    if (!draft?.ready || !draft.pathName.startsWith('/blog/')) throw new Error('There is no post preview to edit.');
    const result = await resumePost(repo, draft);
    const revision = await git('rev-parse', 'HEAD');
    const exists = await git('cat-file', '-e', 'HEAD:src/app/blog/' + result.post.slug + '/page.js')
      .then(() => true, () => false);
    return { ...result, revision, editSlug: exists ? result.post.slug : undefined };
  },
  '/resume-home': async () => {
    if (!draft?.ready || draft.pathName !== '/') throw new Error('There is no homepage preview to edit.');
    return { values: await loadHome(repo), revision: await git('rev-parse', 'HEAD') };
  },
  '/preview-home': async ({ values, revision, fromPreview }) => {
    if (fromPreview) {
      if (!draft?.ready || draft.pathName !== '/') throw new Error('Return to the homepage preview before editing it.');
      if (typeof revision !== 'string' || revision !== await git('rev-parse', 'HEAD')) {
        throw new Error('The site changed while you were editing. Return to the saved preview and reopen it.');
      }
      await replacePreview(() => prepareHome(repo, values));
      return state();
    }
    await refresh();
    if (revision !== await git('rev-parse', 'HEAD')) {
      throw new Error('The site changed while you were editing. Copy your edits, then reopen the Homepage form.');
    }
    await applyDraft(await prepareHome(repo, values));
    return state();
  },
  '/preview-post': async ({ post, uploads, editSlug, revision, fromPreview }) => {
    if (fromPreview) {
      if (!draft?.ready || draft.pathName !== '/blog/' + post.slug) {
        throw new Error('Return to the original preview before editing it.');
      }
      await replacePreview(async () => ({ ...await preparePost(repo, post, uploads, editSlug), editSlug }));
      return state();
    }
    await refresh();
    if (editSlug && revision !== await git('rev-parse', 'HEAD')) {
      throw new Error('The site changed while you were editing. Copy your edits, then reopen the post from Published posts.');
    }
    await applyDraft({ ...await preparePost(repo, post, uploads, editSlug), editSlug });
    return state();
  },
  '/discard': async () => { if (draft) await discard(); return state(); },
  '/publish': publish,
  '/close': async () => { setTimeout(() => stop(), 150); return {}; },
};

async function stopPreview() {
  if (!preview) return;
  const child = preview;
  const closed = new Promise((resolve) => child.once('close', resolve));
  if (process.platform === 'win32') {
    await run('taskkill.exe', ['/PID', String(child.pid), '/T', '/F']).catch(() => child.kill());
  } else {
    child.kill();
  }
  await closed;
}

async function stop() {
  await stopPreview();
  server.closeAllConnections();
  server.close(() => process.exit());
}

const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  const origin = 'http://127.0.0.1:' + server.address().port;
  if (request.headers.host !== new URL(origin).host) { response.writeHead(403).end(); return; }
  if (request.method === 'GET' && request.url === '/?session=' + secret) {
    const html = await fs.readFile(path.join(here, 'window.html'), 'utf8');
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-src http://127.0.0.1:*; frame-ancestors 'none'");
    response.end(html);
    return;
  }
  const handler = Object.hasOwn(endpoints, request.url) && endpoints[request.url];
  if (!handler || request.method !== 'POST' || request.headers.origin !== origin ||
      request.headers['x-publisher-session'] !== secret) { response.writeHead(403).end(); return; }
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (busy) { response.writeHead(409).end(JSON.stringify({ error: 'Another action is still running.' })); return; }
  busy = true;
  try {
    response.end(JSON.stringify(await handler(await payload(request))));
  } catch (error) {
    response.writeHead(400).end(JSON.stringify({ error: error.message, draft }));
  } finally {
    busy = false;
  }
});

// A fixed loopback port also prevents two windows from editing the same site copy.
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? 'Website Publisher is already open. Use the open window.' : error);
  process.exitCode = 1;
});
server.listen(Number(process.env.VIOLIN_PUBLISHER_PORT || 37651), '127.0.0.1', async () => {
  try { await setup(); }
  catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    server.close();
    return;
  }
  const url = 'http://127.0.0.1:' + server.address().port + '/?session=' + secret;
  console.log('Website Publisher is ready. Keep this window open.\n' + url);
  if (process.platform === 'win32' && !process.env.VIOLIN_PUBLISHER_NO_BROWSER) {
    spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  }
});
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
