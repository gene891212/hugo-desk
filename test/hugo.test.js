const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  parsePageList, localPath, HugoPreviewResolver, externalServerChoices, runHugo,
  configuredHugoExecutable, HUGO_UNAVAILABLE
} = require('../src/hugo');
const { reportHugoError, INSTALL_URL } = require('../src/hugo-errors');

const root = path.resolve('example-site');
const csv = 'path,title,permalink\r\n' +
  'content/posts/中文/index.md,"Title, with a comma",https://example.org/blog/zh/%E4%B8%AD%E6%96%87/\r\n' +
  'content/posts/file.md,"A ""quoted""\nmultiline title",https://example.org/blog/custom/page.html\r\n';

test('CSV keeps commas, escaped quotes, newlines and actual Unicode permalinks', () => {
  const pages = parsePageList(csv, root);
  const key = filename => {
    const absolute = path.join(root, filename);
    return process.platform === 'win32' ? absolute.toLowerCase() : absolute;
  };
  assert.equal(pages.get(key('content/posts/中文/index.md')), '/blog/zh/%E4%B8%AD%E6%96%87/');
  assert.equal(pages.get(key('content/posts/file.md')), '/blog/custom/page.html');
  assert.equal(localPath('https://production.example/subdir/page.html?view=1#section'), '/subdir/page.html?view=1#section');
  assert.equal(localPath('/blog/中文/'), '/blog/%E4%B8%AD%E6%96%87/');
  assert.throws(() => localPath('javascript:alert(1)'), /unsupported/);
});

test('resolver shares its index, refreshes after invalidation and never guesses missing URLs', async () => {
  let calls = 0;
  const resolver = new HugoPreviewResolver(async args => {
    calls += 1;
    assert.ok(args.includes('development'));
    return args[0] === 'list' ? csv : '{"baseurl":"https://example.org/blog/"}';
  });
  const filename = path.join(root, 'content/posts/file.md');
  const results = await Promise.all([resolver.resolve(root, filename), resolver.resolve(root)]);
  assert.deepEqual(results, ['/blog/custom/page.html', '/blog/']);
  assert.equal(calls, 2);
  await assert.rejects(resolver.resolve(root, path.join(root, 'content/missing.md')), /did not report a page URL/);
  resolver.invalidate();
  await resolver.resolve(root, filename);
  assert.equal(calls, 4);
});

test('failed indexes can recover without reloading the extension', async () => {
  let failing = true;
  const resolver = new HugoPreviewResolver(async args => {
    if (failing) throw new Error('broken config');
    return args[0] === 'list' ? csv : '{}';
  });
  await assert.rejects(resolver.resolve(root), /broken config/);
  failing = false;
  assert.equal(await resolver.resolve(root), '/');
});

test('all platforms prioritize another port and never offer external process termination', () => {
  for (const platform of ['win32', 'darwin', 'linux']) {
    assert.deepEqual(externalServerChoices('Normal', platform), ['Use Another Port', 'Use Existing', 'Cancel']);
  }
});

test('missing Hugo fails immediately with installation guidance', async () => {
  const previousPath = process.env.PATH;
  process.env.PATH = '';
  try {
    await assert.rejects(runHugo(['version'], __dirname), error => error.code === HUGO_UNAVAILABLE
      && /not found on PATH\. Install Hugo, or set Hugo Desk: Hugo Path/.test(error.message));
  } finally {
    if (previousPath === undefined) delete process.env.PATH;
    else process.env.PATH = previousPath;
  }
});

test('a configured Hugo path that does not exist names the path and the setting', async () => {
  const missing = path.join(os.tmpdir(), 'hugo-desk-missing', 'hugo');
  await assert.rejects(runHugo(['version'], __dirname, { executable: missing }), error =>
    error.code === HUGO_UNAVAILABLE && error.message.includes(`"${missing}"`) && /Hugo Path setting/.test(error.message));
});

test('Hugo failures report stderr, and a slow command reports the timeout', async () => {
  const node = process.execPath;
  await assert.rejects(runHugo(['-e', 'console.error("  boom  "); process.exit(2)'], __dirname, { executable: node }),
    error => error.message === 'boom' && error.code === undefined);
  await assert.rejects(runHugo(['-e', 'setTimeout(() => {}, 10000)'], __dirname, { executable: node, timeout: 200 }),
    /took longer than 1 seconds/);
});

test('an unrunnable file is reported as unavailable on every platform', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hugo-desk-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  // Windows rejects batch wrappers without a shell; POSIX rejects files without +x.
  const wrapper = path.join(dir, process.platform === 'win32' ? 'hugo.cmd' : 'hugo');
  fs.writeFileSync(wrapper, process.platform === 'win32' ? '@echo off\r\n' : '#!/bin/sh\n', { mode: 0o644 });
  await assert.rejects(runHugo(['version'], __dirname, { executable: wrapper }), error =>
    error.code === HUGO_UNAVAILABLE && error.message.startsWith(`"${wrapper}" cannot be run`)
    && (process.platform !== 'win32' || /hugo\.exe/.test(error.message)));
});

test('the Hugo path setting defaults to PATH, trims and expands ~', () => {
  const host = value => ({ workspace: { getConfiguration: section => {
    assert.equal(section, 'blogExplorer');
    return { get: key => (key === 'hugoPath' ? value : undefined) };
  } } });
  assert.equal(configuredHugoExecutable(host(undefined)), 'hugo');
  assert.equal(configuredHugoExecutable(host('   ')), 'hugo');
  assert.equal(configuredHugoExecutable(host(42)), 'hugo');
  assert.equal(configuredHugoExecutable(host(' /opt/hugo/bin/hugo ')), '/opt/hugo/bin/hugo');
  assert.equal(configuredHugoExecutable(host('~/bin/hugo')), path.join(os.homedir(), 'bin/hugo'));
  assert.equal(configuredHugoExecutable(host('~user/hugo')), '~user/hugo');
});

test('Hugo errors log to Output and offer install, settings or Output actions', async () => {
  const calls = [];
  let choice;
  const host = {
    window: {
      showErrorMessage: (...args) => { calls.push(['error', ...args]); return Promise.resolve(choice); },
      showWarningMessage: (...args) => { calls.push(['warning', ...args]); return Promise.resolve(choice); }
    },
    env: { openExternal: async uri => calls.push(['open', uri]) },
    Uri: { parse: value => value },
    commands: { executeCommand: async (...args) => calls.push(['command', ...args]) }
  };
  const lines = [];
  const outputChannel = { appendLine: line => lines.push(line), show: () => calls.push(['output']) };
  const unavailable = Object.assign(new Error('Hugo was not found on PATH.'), { code: HUGO_UNAVAILABLE });

  choice = 'Install Hugo';
  await reportHugoError(host, unavailable, { outputChannel });
  choice = 'Set Hugo Path';
  await reportHugoError(host, unavailable, { outputChannel, severity: 'warning' });
  choice = 'Show Output';
  await reportHugoError(host, new Error('line 1\nline 2'), { outputChannel });
  choice = undefined;
  await reportHugoError(host, new Error('no channel'));

  assert.deepEqual(calls, [
    ['error', 'Hugo Desk: Hugo was not found on PATH.', 'Install Hugo', 'Set Hugo Path'],
    ['open', INSTALL_URL],
    ['warning', 'Hugo Desk: Hugo was not found on PATH.', 'Install Hugo', 'Set Hugo Path'],
    ['command', 'workbench.action.openSettings', 'blogExplorer.hugoPath'],
    ['error', 'Hugo Desk: line 1\nline 2', 'Show Output'],
    ['output'],
    ['error', 'Hugo Desk: no channel']
  ]);
  assert.deepEqual(lines, [
    'Hugo Desk: Hugo was not found on PATH.', 'Hugo Desk: Hugo was not found on PATH.', 'Hugo Desk: line 1\nline 2'
  ]);
});
