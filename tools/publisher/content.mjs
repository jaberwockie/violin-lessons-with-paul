import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

let matter;
let remark;
let parse;

export async function loadDependencies(repo) {
  const require = createRequire(path.join(repo, 'package.json'));
  matter = require('gray-matter');
  ({ remark } = await import(pathToFileURL(require.resolve('remark')).href));
  ({ parse } = require('next/dist/compiled/babel/parser'));
}

const json = (value) => JSON.stringify(value, null, 2) + '\n';
const marker = '// Posts added with Website Publisher';

// Obsidian sometimes contains a space between the label and URL when a link is
// typed by hand. Only repair that common typo in ordinary Markdown text.
function repairSpacedLinks(source) {
  const replacements = [];
  function visit(node) {
    if (node.type === 'text' && node.position) {
      const { start, end } = node.position;
      const raw = source.slice(start.offset, end.offset);
      const repaired = raw.replace(/(?<!\\)\[([^\]\r\n]+)\][ \t]+\((https?:\/\/[^\s)]+)\)/g, '[$1]($2)');
      if (raw !== repaired) replacements.push([start.offset, end.offset, repaired]);
    } else if (!['code', 'inlineCode', 'link', 'linkReference', 'html'].includes(node.type)) {
      node.children?.forEach(visit);
    }
  }
  visit(remark().parse(source));
  for (const [start, end, content] of replacements.reverse()) {
    source = source.slice(0, start) + content + source.slice(end);
  }
  return source;
}

async function readJSON(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

export function readNote(text, name) {
  const { data, content } = matter(text.replace(/^\uFEFF/, ''));
  const heading = content.match(/^\s*# (.+)\r?\n/);
  const title = String(data.title || heading?.[1] || name.replace(/\.md$/i, '')).trim();
  const slug = String(data.slug || name.replace(/\.md$/i, '').toLowerCase()
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || today);
  return { title, slug, date, tag: String(data.tag || 'Technique'),
    excerpt: String(data.excerpt || ''), cover: String(data.cover || ''),
    coverAlt: String(data.coverAlt || ''),
    content: repairSpacedLinks(heading?.[1] === title ? content.slice(heading[0].length).trim() : content.trim()) };
}

function initializer(source, name) {
  const program = parse(source, { sourceType: 'module', plugins: ['jsx'] }).program;
  return program.body
    .flatMap((node) => node.declarations || (node.declaration?.declarations || []))
    .find((node) => node.id.name === name)?.init;
}

function literal(value) {
  if (value?.type === 'StringLiteral') return value.value;
  if (value?.type === 'TemplateLiteral' && !value.expressions.length) return value.quasis[0].value.cooked;
  throw new Error('This post uses a layout the publisher cannot edit.');
}

function fields(node) {
  if (node?.type !== 'ObjectExpression') throw new Error('Could not read the post fields.');
  return Object.fromEntries(node.properties.map(({ key, value }) => [key.name ?? key.value, literal(value)]));
}

async function blogIndex(repo) {
  const blog = path.join(repo, 'src/app/blog');
  const file = path.join(blog, 'page.js');
  const source = await fs.readFile(file, 'utf8');
  const items = initializer(source, 'POSTS')?.elements;
  if (!items) throw new Error('Could not read the blog list.');
  const legacy = items.filter((item) => item.type === 'ObjectExpression').map((node) => ({ node, ...fields(node) }));
  const listFile = path.join(blog, 'publisher-posts.json');
  const added = await readJSON(listFile, []);
  return { blog, file, source, legacy, listFile, added };
}

export async function listPosts(repo) {
  const { added, legacy } = await blogIndex(repo);
  return [...added, ...legacy].map(({ slug, title }) => ({ slug, title }));
}

function coverTag(source) {
  return source.match(/<img\s+src="([^"]+)"\s+alt="([^"]*)"\s+className="([^"]*)"\s*\/>/);
}

async function readPostPage(blog, slug) {
  const folder = path.join(blog, slug);
  const saved = await readJSON(path.join(folder, 'post.json'), null);
  if (saved) return { post: saved };
  const source = await fs.readFile(path.join(folder, 'page.js'), 'utf8');
  const node = initializer(source, 'post');
  const cover = coverTag(source);
  return { post: { ...fields(node), cover: cover?.[1] || '', coverAlt: cover?.[2] || '', images: [] },
    source, node, cover };
}

export async function loadPost(repo, slug) {
  const { blog, added, legacy } = await blogIndex(repo);
  const listing = [...added, ...legacy].find((entry) => entry.slug === slug);
  if (!listing) throw new Error('Choose an existing post from the list.');
  const { post } = await readPostPage(blog, slug);
  return { ...post, slug, listingExcerpt: listing.excerpt };
}

export async function preparePost(repo, post, uploads, editSlug) {
  const { slug, title, date, tag, excerpt, cover, coverAlt } = post;
  if (!(editSlug ? /^[a-z0-9]+(?:[-'][a-z0-9]+)*$/i : /^[a-z0-9]+(?:-[a-z0-9]+)*$/).test(slug) ||
      slug.length > 90 || (editSlug && editSlug !== slug)) {
    throw new Error('Use a URL name of up to 90 lowercase letters, numbers and hyphens.');
  }
  const dateValue = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+dateValue) ||
      dateValue.toISOString().slice(0, 10) !== date) throw new Error('Enter a date in YYYY-MM-DD format.');
  if (![title, tag, excerpt, post.content].every((field) => typeof field === 'string' && field.trim())) {
    throw new Error('Fill in the title, tag and excerpt, and include text in the note.');
  }

  const { blog, file: index, source: indexSource, legacy, listFile, added } = await blogIndex(repo);
  const folder = path.join(blog, slug);
  const page = path.join(folder, 'page.js');
  const dataFile = path.join(folder, 'post.json');
  const legacyListing = legacy.find((entry) => entry.slug === slug);
  const publishedListing = legacyListing || added.find((entry) => entry.slug === slug);
  if (editSlug && !publishedListing) throw new Error('This post is no longer in the blog list.');
  if (!editSlug && legacyListing) throw new Error('Choose this article under Published posts to edit it.');
  const oldPage = publishedListing ? await readPostPage(blog, slug) : null;
  const oldPost = oldPage?.post;
  if (!oldPage && await fs.stat(page).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  })) throw new Error('That URL belongs to an existing post. Choose a different URL name.');

  const images = new Map();
  const files = new Map();
  function imageURL(reference) {
    if (/^https?:\/\//i.test(reference)) return reference;
    if (/^\/(?!\/)/.test(reference)) {
      if (oldPost?.images?.some((entry) => entry.url === reference)) {
        const entry = oldPost.images.find((entry) => entry.url === reference);
        if (uploads.some((upload) => upload.name === entry.name)) return imageURL(entry.name);
        images.set(entry.name, entry.url);
      }
      return reference;
    }
    const name = path.win32.basename(decodeURIComponent(reference));
    if (!images.has(name)) {
      const file = uploads.find((upload) => upload.name === name);
      if (!file) {
        const previous = oldPost?.images?.find((entry) => entry.name === name);
        if (!previous) throw new Error('Select the referenced image “' + name + '” and try again.');
        images.set(name, previous.url);
      } else {
        if (uploads.filter((upload) => upload.name === name).length > 1) {
          throw new Error('Rename the duplicate image files named “' + name + '”.');
        }
        const extension = path.extname(name).toLowerCase();
        if (!['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif'].includes(extension)) {
          throw new Error('Select a PNG, JPEG, WebP, GIF or AVIF image.');
        }
        const bytes = Buffer.from(file.data, 'base64');
        if (!bytes.length || bytes.length > 2 * 1024 * 1024) throw new Error('Each image must be under 2 MB. Resize or compress it first.');
        const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 20);
        const url = '/posts/' + slug + '/' + hash + extension;
        images.set(name, url);
        files.set(path.join(repo, 'public', url.slice(1)), bytes);
      }
    }
    return images.get(name);
  }

  const parser = remark();
  const tree = parser.parse(repairSpacedLinks(post.content));
  const definitions = new Map(tree.children.filter((node) => node.type === 'definition')
    .map((node) => [node.identifier, node.url]));
  function convert(node) {
    if (node.type === 'code' || node.type === 'inlineCode') return node;
    if (node.type === 'image') node.url = imageURL(node.url);
    if (node.type === 'imageReference') {
      return { type: 'image', alt: node.alt, url: imageURL(definitions.get(node.identifier)) };
    }
    if (node.type === 'text' && node.value.includes('![[')) {
      const pieces = node.value.split(/(!\[\[[^\]\n]+\]\])/g);
      return pieces.filter(Boolean).map((piece) => {
        if (!piece.startsWith('![[') || !piece.endsWith(']]')) return { type: 'text', value: piece };
        const [reference, alt] = piece.slice(3, -2).split('|');
        return { type: 'image', alt: alt && !/^\d+(?:x\d+)?$/.test(alt) ? alt : path.win32.basename(reference),
          url: imageURL(reference) };
      });
    }
    if (node.children) node.children = node.children.flatMap(convert);
    return node;
  }
  const markdown = parser.stringify(convert(tree));
  const unplaced = uploads.filter((file) => !file.recovered && file.name !== cover && !images.has(file.name));
  const replacement = !post.coverSelected && unplaced.length === 1 ? unplaced.pop().name : '';
  const coverURL = replacement || cover ? imageURL(replacement || cover) : '';
  if (!post.coverSelected && unplaced.length) throw new Error('Use “Choose or replace cover image” for the cover, or insert these images in the article: ' +
    unplaced.map((file) => file.name).join(', '));
  const alt = (replacement ? '' : coverAlt) || Array.from(images).find(([, url]) => url === coverURL)?.[0] || '';
  files.set(dataFile, json({ title, date, tag, excerpt, content: markdown, cover: coverURL, coverAlt: alt,
    images: Array.from(images, ([name, url]) => ({ name, url })) }));

  // Make article hyperlinks visually recognizable in the preview and live page.
  const stylesFile = path.join(repo, 'src/app/globals.css');
  const styles = await fs.readFile(stylesFile, 'utf8');
  if (!/\.prose\s+a\s*\{/.test(styles)) {
    files.set(stylesFile, styles.trimEnd() + '\n\n.prose a {\n  color: #185c3a;\n  text-decoration: underline;\n  text-underline-offset: 3px;\n}\n\n.prose a:hover {\n  color: #27b56e;\n}\n');
  }

  if (!oldPost || oldPage.source) {
    const template = oldPage?.source || await fs.readFile(path.join(blog, 'astral-travelling-technique/page.js'), 'utf8');
    const start = template.indexOf('const post =');
    // The original template may itself have been converted by an earlier edit.
    const end = start === -1 ? -1 : initializer(template, 'post')?.end;
    const originalCover = coverTag(template);
    const source = end > 0
      ? (template.slice(0, start) + 'import post from "./post.json"' + template.slice(end))
        .replace('year: "numeric",', 'timeZone: "UTC",\n    year: "numeric",')
        .replace(originalCover?.[0] || '(no original cover)', () =>
          '{post.cover && <img src={post.cover} alt={post.coverAlt} className="' + originalCover[3] + '" />}')
      : template;
    if (!source.includes('import post from "./post.json"') || !source.includes('post.cover')) {
      throw new Error('The article layout has changed. The publisher template needs updating.');
    }
    files.set(page, source);
  }
  const listing = { slug, title, date, tag, excerpt: post.listingExcerpt?.trim() || excerpt };
  // An older article can have a different date, title or tag on its listing.
  for (const key of ['title', 'date', 'tag']) {
    if (editSlug && listing[key] === oldPost[key]) listing[key] = publishedListing[key];
  }
  if (legacyListing) {
    const { start, end } = legacyListing.node;
    files.set(index, indexSource.slice(0, start) + json(listing).trimEnd() + indexSource.slice(end));
  } else {
    const next = [...added.filter((entry) => entry.slug !== slug), listing]
      .sort((a, b) => b.date.localeCompare(a.date));
    files.set(listFile, json(next));
    if (!indexSource.includes(marker)) {
      if (!indexSource.includes('const POSTS = [')) throw new Error('The blog index layout has changed.');
      files.set(index, indexSource.replace('const POSTS = [',
        'import publisherPosts from "./publisher-posts.json";\n' + marker + '\n\nconst POSTS = [\n  ...publisherPosts,'));
    }
  }

  const pathName = '/blog/' + slug;
  return { files, pathName, message: (oldPost ? 'Update post: ' : 'Publish post: ') + title };
}

export async function resumePost(repo, draft) {
  const slug = draft.pathName.slice('/blog/'.length);
  const post = await loadPost(repo, slug);
  const uploads = [];
  const staged = new Set(draft.paths.map((file) => file.split(path.sep).join('/')));
  for (const { name, url } of post.images) {
    const relative = 'public' + url;
    if (!staged.has(relative)) continue;
    const data = await fs.readFile(path.join(repo, relative));
    uploads.push({ name, data: data.toString('base64') });
    post.content = post.content.replaceAll(url, encodeURIComponent(name));
    if (post.cover === url) post.cover = name;
  }
  return { post, uploads };
}

export const homeFields = [
  ['eyebrow', 'Opening label', 'Hero Section', 'p', 0],
  ['headline', 'Main heading', 'Hero Section', 'h1', 0],
  ['intro', 'Introduction', 'Hero Section', 'p', 1],
  ['audience', 'Who the lessons are for', "Who It's For", 'p', 0],
  ['learning', 'What students will learn', "What You'll Learn", 'p', 0],
  ['lessonDetails', 'Online lesson details', 'Online Setup', 'p', 0],
  ['bio', 'About me (Markdown)', 'About Section'],
  ['offer', 'Free trial text', 'CTA Banner', 'p', 0],
  ['booking', 'WhatsApp or booking URL'],
  ['email', 'Contact email'],
];

async function homepage(repo) {
  const sourceFile = path.join(repo, 'src/app/page.js');
  const dataFile = path.join(repo, 'src/app/home-content.json');
  const saved = await readJSON(dataFile, null);
  if (saved) return { sourceFile, dataFile, current: saved };

  let source = (await fs.readFile(sourceFile, 'utf8')).replace(/\r\n/g, '\n');
  const current = {};
  for (const [key, , section, tag, index] of homeFields) {
    if (!tag) continue;
    const start = source.indexOf('{/* ' + section + ' */}');
    const end = source.indexOf('{/*', start + 3);
    const scope = source.slice(start, end);
    const match = [...scope.matchAll(new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)</' + tag + '>', 'g'))][index];
    if (start === -1 || !match) throw new Error('Could not find the homepage field “' + key + '”.');
    current[key] = match[1].trim().replace(/<br\s*\/>/g, '\n');
    const updated = match[0].replace(match[1], key === 'headline'
      ? '{home.headline.split("\\n").map((line, index) => <span key={index}>{index > 0 && <br />}{line}</span>)}'
      : '{home.' + key + '}');
    const position = start + match.index;
    source = source.slice(0, position) + updated + source.slice(position + match[0].length);
  }
  const bio = /(<div className="text-lg leading-relaxed space-y-6 text-gray-700">)([\s\S]*?)(<\/div>)/;
  const paragraphs = source.match(bio)?.[2];
  const email = source.match(/href="mailto:([^"]+)"/)?.[1];
  const booking = source.match(/href="(https:\/\/wa\.me\/[^"]+)"/)?.[1];
  if (!paragraphs || !booking || !email) throw new Error('Could not find the homepage bio or contact links.');
  current.bio = [...paragraphs.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, paragraph]) =>
    paragraph.replace(/<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, url, label) => '[' + label.trim() + '](' + url + ')')
      .replace(/\{" "\}\s*/g, ' ').replace(/\s+/g, ' ').trim()).join('\n\n');
  current.email = email;
  current.booking = booking;
  source = source.replace('import { useState } from "react";',
    'import { useState } from "react";\nimport ReactMarkdown from "react-markdown";\nimport home from "./home-content.json";')
    .replace(bio, '$1\n              <ReactMarkdown components={{\n' +
      '                p: ({ node, children }) => <p className={node.position?.start.line === 1 ? "text-lg text-[#4a4642] mb-6 max-w-2xl mx-auto" : undefined}>{children}</p>,\n' +
      '                a: (props) => <a href={props.href} target="_blank" rel="noopener noreferrer" className="text-[#c6a75e] underline hover:opacity-80">{props.children}</a>,\n' +
      '              }}>{home.bio}</ReactMarkdown>\n            $3')
    .replaceAll('href="' + booking + '"', 'href={home.booking}')
    .replace('href="mailto:' + email + '"', 'href={`mailto:${home.email}`}')
    .replace('>\n            ' + email, '>\n            {home.email}');
  return { sourceFile, dataFile, current, source };
}

export async function loadHome(repo) {
  const values = (await homepage(repo)).current;
  return { ...values, bio: repairSpacedLinks(values.bio) };
}

export async function prepareHome(repo, input) {
  const { dataFile, sourceFile, source, current } = await homepage(repo);
  const values = Object.fromEntries(homeFields.map(([key, label]) => {
    const value = input[key]?.trim();
    if (!value) throw new Error('Fill in “' + label + '”.');
    return [key, key === 'bio' ? repairSpacedLinks(value) : value];
  }));
  if (!/^https:\/\/[^\s]+$/i.test(values.booking)) throw new Error('Enter a booking link starting with https://.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) throw new Error('Enter a valid contact email.');
  if (homeFields.every(([key]) => values[key] === current[key])) throw new Error('Make a homepage edit before previewing.');
  const files = new Map([[dataFile, json(values)]]);
  if (source) files.set(sourceFile, source);
  return { files, pathName: '/', message: 'Update homepage content' };
}
