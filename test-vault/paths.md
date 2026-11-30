# Windows Paths

Ctrl+click any path to reveal it in Explorer.

## Recognized

- Drive root: `C:\`
- Folder: `C:\Windows\System32`
- Folder with trailing backslash: `C:\Windows\`
- File: `C:\Windows\notepad.exe`
- Spaces: `C:\Program Files\Common Files`
- Quoted ("Copy as path" from Explorer): `"C:\Windows\explorer.exe"`
- UNC share: `\\localhost\C$`
- UNC folder: `\\localhost\C$\Windows\System32`
- Non-existent (should show a notice): `C:\does\not\exist`
- Unreachable server (notice may take a while): `\\no-such-server\share\folder`

Inline in a sentence: the reports live in `\\localhost\C$\Users\Public\Documents` and get archived weekly.

Long path for wrapping: `\\localhost\C$\Users\Public\Documents\some\very\long\nested\folder\structure\that\should\break\on\characters\rather\than\words\report-final-v2.xlsx`

**Bold** and in a list item: **`C:\Windows`**

| Location | Path |
| -------- | ---- |
| System   | `C:\Windows\System32` |
| Share    | `\\localhost\C$\Users` |

> Quoted: `C:\Users\Public`

## Not recognized (should look like normal inline code)

- Regex: `\\d+`
- Bare server: `\\server`
- Unix path: `/usr/bin`
- Escape: `\n`
- Code: `let x = 1`

## Code block (never recognized)

```
C:\Windows\System32
```

## Without backticks (Obsidian collapses the leading backslash)

\\localhost\C$\Windows
