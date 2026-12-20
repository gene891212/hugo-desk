# Hugo Desk

**English** · [繁體中文](README.zh-TW.md)

**Write, organize, and preview Hugo content in your editor.**

Browse articles without the rest of your site's source files, keep bundle assets
together, and preview your writing in place.

[![Check](https://github.com/gene891212/hugo-desk/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/gene891212/hugo-desk/actions/workflows/ci.yml)
[![VS Code Marketplace](https://img.shields.io/badge/VS%20Code%20Marketplace-Hugo%20Desk-007ACC)](https://marketplace.visualstudio.com/items?itemName=gene891212.hugo-desk)
[![Open VSX version](https://img.shields.io/open-vsx/v/gene891212/hugo-desk?label=Open%20VSX)](https://open-vsx.org/extension/gene891212/hugo-desk)
[![Open VSX downloads](https://img.shields.io/open-vsx/dt/gene891212/hugo-desk?label=downloads)](https://open-vsx.org/extension/gene891212/hugo-desk)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE.txt)

![Start Hugo Server, then switch articles while the local preview follows](media/demo.gif)

The preview follows each article you open. The demo uses
[Even's exampleSite](https://github.com/olOwOlo/hugo-theme-even/tree/master/exampleSite).

![Expand a page bundle and browse three original illustrations while the preview stays open](media/assets.gif)

Keep images beside your article and browse them while the preview stays open.

[Still screenshot](media/screenshot.png) · [Sample credits](media/ATTRIBUTION.md)

## Get started

1. Install [Hugo](https://gohugo.io/installation/), and Git for the Changes view.
2. Install `gene891212.hugo-desk` from Extensions, or a VSIX with
   **Extensions → … → Install from VSIX…**.
3. Open your Hugo project folder and trust the workspace.
4. Select **Hugo Desk** in the Activity Bar.
5. In **Server**, click **Start Hugo Server** or **Start Hugo Server with Drafts**.

Requires VS Code 1.90 or later.

## Features

- **Content:** Browse `content/`, search titles and paths, and filter by Draft,
  Scheduled, Published, recently modified, or section.
- **Page bundles:** Assets next to `index.md` are grouped under **Images** or
  **Assets**.
- **New articles:** **New File** runs `hugo new` with your archetypes.
  **New Post Folder** creates a bundle with `index.md`.
- **File operations:** Rename, copy, cut, paste, drag to move, and delete to the
  system Trash. Moves never overwrite.
- **Preview:** Follows the active article without taking focus. URLs come from
  Hugo, so permalinks, languages, and Unicode paths match your site.
- **Changes:** Pending Git changes grouped by article, with recent commits.

Status icons read local front matter: **Draft** first, then **Scheduled** for a
future `publishDate` or `date`, otherwise **Published**. They do not confirm
deployment.

### Server

- **Use another port:** If the preferred port is busy, **Use Another Port** starts
  Hugo on a free one. **Use Existing** previews the service already running there,
  shown as **External (mode unknown)**.
- **While running:** Click the URL to open the site in a browser. Use the button
  next to **Stop Hugo Server** to switch between normal and drafts mode.
- **Stopping:** Hugo Desk only stops the server it started.
- **Reloading the editor:** A running server reconnects, and the preview resumes
  following. Nothing starts a server automatically.

## Settings

| Setting | Default | Behavior |
| --- | --- | --- |
| `blogExplorer.hugoPath` | empty | Full path to Hugo; empty uses `hugo` on PATH. User settings only. |
| `blogExplorer.serverPort` | `1313` | Preferred port for new server sessions. |
| `blogExplorer.disableFastRender` | `false` | Rebuild the whole site on every change. |
| `blogExplorer.previewLocation` | `beside` | Open the preview beside the editor, or `active` for the current group. |
| `blogExplorer.followActiveEditor` | `true` | Follow the active article while the preview is open. |
| `blogExplorer.newFileTemplate` | `true` | Use `hugo new` for `.md` files; `false` creates empty files. |

Stop and start Hugo Server to apply server setting changes. With Content
focused, F2 renames, Delete deletes, and Ctrl/Cmd+C/X/V copy, cut, and paste.

## Troubleshooting

- **Hugo not found:** Use **Set Hugo Path** in the error, or set
  `blogExplorer.hugoPath`.
  - macOS: after installing Hugo, quit the editor with Cmd+Q and reopen it.
  - Windows: point to `hugo.exe`, not a `hugo.cmd` wrapper.
  - Linux with a Flatpak editor: put Hugo in your home folder and point to it.
- **Build errors:** Check the Hugo terminal. Full error text is in
  **Output → Hugo Desk**.
- **Project not detected:** The first workspace folder needs a root `hugo.*` or
  `config.*` file and a `content/` folder. Config directories, nested roots,
  custom content mounts, and multiple sites are not supported yet.
- **Unsupported workspaces:** Browser-only VS Code and virtual filesystems do not
  work. Remote hosts are untested.

Tested on Windows, macOS, and Linux in
[CI](https://github.com/gene891212/hugo-desk/actions/workflows/ci.yml).
Visual checks on macOS and Linux are still pending.

[Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Release preparation](RELEASING.md)

MIT licensed. See [LICENSE.txt](LICENSE.txt).
