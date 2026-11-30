# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Watch mode: recompile on changes, copies artifacts to test-vault
npm run build    # Production build: type-check + minified bundle
```

There is no automated test suite. Manual testing uses the included `test-vault/` Obsidian vault: run `npm run dev`, open the vault in Obsidian, and check `paths.md` in both Reading view and Live Preview.

## Architecture

This is an **Obsidian plugin** (`src/main.ts`). Windows paths are written as inline code (`` `\\server\share` ``, `` `C:\foo` ``), which keeps backslashes literal. The plugin recognizes inline code matching `WIN_PATH`, gives it the `winpath` class and a `data-winpath` attribute, and reveals the path in Explorer on Ctrl+click.

- **Reading view**: a markdown post-processor tags `<code>` elements that aren't inside `<pre>`.
- **Live Preview / source mode**: a CodeMirror 6 `ViewPlugin` adds mark decorations to `inline-code` syntax nodes. Obsidian's node names are underscore-separated token lists, like `formatting_formatting-code_inline-code`.
- **Clicks**: one capturing `mousedown` listener on `document` handles every view. It runs before CodeMirror, so Ctrl+click doesn't move the cursor or add a multi-cursor.
- **Reveal**: checks that the path exists with `fs.access`, which is async so unreachable UNC servers don't block, then calls Electron's `shell.showItemInFolder`. Desktop only (`isDesktopOnly: true`).

**Styling** (`styles.css`): the `--winpath-font` and `--winpath-color` variables can be overridden in a CSS snippet. In Live Preview, the `.winpath` mark and Obsidian's `.cm-inline-code` span can nest either way, so the selectors cover both.

**Build**: esbuild bundles `src/main.ts` → `main.js` (CommonJS), then copies `manifest.json`, `main.js` and `styles.css` to `test-vault/.obsidian/plugins/windows-paths/`. External modules (obsidian, electron, CodeMirror, Node builtins) are not bundled.
