const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { parse } = require('csv-parse/sync');

const HUGO_UNAVAILABLE = 'HUGO_UNAVAILABLE';

// Reads blogExplorer.hugoPath (user settings only). Empty means `hugo` on PATH;
// a leading ~ expands to the home directory, as it would in a shell.
function configuredHugoExecutable(vscode) {
  const value = vscode.workspace.getConfiguration('blogExplorer').get('hugoPath');
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) return 'hugo';
  return trimmed === '~' || /^~[\\/]/.test(trimmed) ? path.join(os.homedir(), trimmed.slice(1)) : trimmed;
}

function unavailableReason(code, executable) {
  const custom = executable !== 'hugo';
  if (code === 'ENOENT') {
    return custom
      ? `Hugo was not found at "${executable}". Check the Hugo Desk: Hugo Path setting.`
      : 'Hugo was not found on PATH. Install Hugo, or set Hugo Desk: Hugo Path to its full path. After installing, quit and reopen your editor.';
  }
  // POSIX: missing execute permission, or the path is a directory.
  if (code === 'EACCES') return `"${executable}" cannot be run. Check that it is the Hugo executable and has execute permission.`;
  // Windows refuses .cmd/.bat wrappers without a shell; Hugo Desk never adds one.
  if (code === 'EINVAL') return `"${executable}" cannot be run directly. Set Hugo Desk: Hugo Path to hugo.exe.`;
  return undefined;
}

function runHugo(args, projectRoot, { executable = 'hugo', timeout = 30000 } = {}) {
  return new Promise((resolve, reject) => {
    const fail = (error, stderr) => {
      const unavailable = unavailableReason(error.code, executable);
      const reason = unavailable
        || (error.killed
          ? `Hugo took longer than ${Math.ceil(timeout / 1000)} seconds. Check the project configuration and dependencies.`
          : stderr?.trim() || error.message);
      const failure = new Error(reason);
      if (unavailable) failure.code = HUGO_UNAVAILABLE;
      reject(failure);
    };
    try {
      execFile(executable, args, {
        cwd: projectRoot, windowsHide: true, timeout, maxBuffer: 16 * 1024 * 1024
      }, (error, stdout, stderr) => (error ? fail(error, stderr) : resolve(stdout)));
    } catch (error) {
      // Some Node versions throw EINVAL synchronously for Windows batch files.
      fail(error);
    }
  });
}

function fileKey(filename) {
  const normalized = path.resolve(filename);
  return process.platform === 'win32' ? normalized.toLowerCase() : normalized;
}

function localPath(permalink) {
  // Hugo also supports relative baseURL values such as '/' or '/blog/'.
  const url = new URL(permalink, 'http://localhost:1313/');
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Hugo returned an unsupported permalink.');
  // Preserve Hugo's encoding, subdirectory, language prefix and HTML suffix.
  // Only the origin is replaced by the local server when opening the preview.
  return url.pathname + url.search + url.hash;
}

function parsePageList(output, projectRoot) {
  const records = parse(output, { columns: true, bom: true, skip_empty_lines: true });
  const pages = new Map();
  for (const record of records) {
    if (!record.path || !record.permalink) continue;
    pages.set(fileKey(path.resolve(projectRoot, record.path)), localPath(record.permalink));
  }
  return pages;
}

class HugoPreviewResolver {
  constructor(run = runHugo) {
    this.run = run;
    this.snapshots = new Map();
  }

  invalidate() {
    this.snapshots.clear();
  }

  async snapshot(projectRoot) {
    const key = fileKey(projectRoot);
    if (!this.snapshots.has(key)) {
      const pending = Promise.all([
        this.run(['list', 'all', '--environment', 'development', '--renderToMemory', '--noBuildLock'], projectRoot),
        this.run(['config', '--environment', 'development', '--format', 'json'], projectRoot)
      ]).then(([csv, configText]) => {
        const config = JSON.parse(configText);
        return {
          pages: parsePageList(csv, projectRoot),
          home: localPath(config.baseurl || config.baseURL || 'http://localhost:1313/')
        };
      });
      this.snapshots.set(key, pending);
      pending.catch(() => {
        if (this.snapshots.get(key) === pending) this.snapshots.delete(key);
      });
    }
    return this.snapshots.get(key);
  }

  async resolve(projectRoot, filename) {
    const snapshot = await this.snapshot(projectRoot);
    if (!filename) return snapshot.home;
    const articlePath = snapshot.pages.get(fileKey(filename));
    if (!articlePath) {
      throw new Error(`Hugo did not report a page URL for "${path.basename(filename)}". Save the file and check its build settings, then refresh Content.`);
    }
    return articlePath;
  }
}

function externalServerChoices() {
  // Identical on Windows, macOS and Linux; never terminate an unrelated PID.
  return ['Use Another Port', 'Use Existing', 'Cancel'];
}

module.exports = {
  runHugo, configuredHugoExecutable, HUGO_UNAVAILABLE,
  parsePageList, localPath, HugoPreviewResolver, externalServerChoices
};
