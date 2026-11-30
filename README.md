# Windows Paths

An Obsidian plugin for Windows and network (UNC) paths.

Write paths as inline code:

```markdown
The reports are in `\\fileserver\team\reports\2026` and the template is `C:\Templates\report.docx`.
```

Backticks keep the backslashes intact (plain Markdown turns `\\` into `\`). The plugin then:

- shows paths like links: link colour, your normal text font, no code box,
- puts an icon in front of each path: a folder or a file (a last part with an extension, like `report.xlsx`, counts as a file), with a small network badge on UNC paths,
- wraps long paths at any character instead of at word boundaries,
- reveals the file or folder in Explorer on **Ctrl+click**, in Reading view, Live Preview and source mode.

The plugin recognizes drive paths (`C:\...`) and UNC paths with at least a server and a share (`\\server\share...`). It also accepts paths in double quotes, as produced by Explorer's "Copy as path". Other inline code is left alone.

## Customizing

Override the font or colours in a [CSS snippet](https://help.obsidian.md/snippets):

```css
body {
    --winpath-font: "Cascadia Mono";
    --winpath-color: var(--color-blue);
    --winpath-color-hover: var(--color-purple);
}
```

Hide the icons:

```css
.winpath::before { display: none; }
```

Each path also gets one of the classes `winpath-folder`, `winpath-file`, `winpath-network-folder` or `winpath-network-file`, for styling by kind.

## Development

```bash
npm install
npm run dev     # watch mode, copies the build into test-vault/
npm run build   # production build
```

Open `test-vault/` in Obsidian and enable the plugin to try it.
