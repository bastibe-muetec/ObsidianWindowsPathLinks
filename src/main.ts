import { Notice, Plugin } from "obsidian";
import { syntaxTree } from "@codemirror/language";
import { Prec, RangeSetBuilder } from "@codemirror/state";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";
import { promises as fs } from "fs";

// drive paths (C:\...) and UNC paths with at least a server and a share (\\server\share...)
const WIN_PATH = /^(?:[A-Za-z]:\\.*|\\\\[^\\\s]+\\[^\\]+.*)$/;
// a last segment with an extension is treated as a file, anything else as a folder
const FILE_PATH = /\.[A-Za-z0-9]{1,8}$/;
const TOOLTIP = "Ctrl+click to reveal in Explorer";

export default class WindowsPathsPlugin extends Plugin {

    async onload(): Promise<void> {
        // reading view
        this.registerMarkdownPostProcessor(el => {
            for (const code of Array.from(el.querySelectorAll<HTMLElement>("code"))) {
                if (code.parentElement?.tagName === "PRE")
                    continue;
                const path = parseWinPath(code.textContent ?? "");
                if (!path)
                    continue;
                code.addClasses(winPathClasses(path));
                code.dataset.winpath = path;
                code.title = TOOLTIP;
            }
        });

        // live preview and source mode
        // highest precedence puts the .winpath mark outside obsidian's .cm-inline-code span,
        // so the path stays a single element and gets a single icon
        this.registerEditorExtension(Prec.highest(winPathDecorations));

        // a single capturing listener handles all views, and runs before CodeMirror
        // so that ctrl+click doesn't move the cursor or add a second one
        this.registerDomEvent(document, "mousedown", e => {
            if (e.button !== 0 || !(e.ctrlKey || e.metaKey))
                return;
            const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-winpath]");
            if (!el?.dataset.winpath)
                return;
            e.preventDefault();
            e.stopPropagation();
            void revealInExplorer(el.dataset.winpath);
        }, { capture: true });
    }
}

export function parseWinPath(text: string): string | null {
    let path = text.trim();
    // explorer's "copy as path" wraps paths in quotes
    if (path.length >= 2 && path.startsWith("\"") && path.endsWith("\""))
        path = path.slice(1, -1);
    return WIN_PATH.test(path) ? path : null;
}

function winPathClasses(path: string): string[] {
    const kind = FILE_PATH.test(path) ? "file" : "folder";
    return ["winpath", path.startsWith("\\\\") ? `winpath-network-${kind}` : `winpath-${kind}`];
}

async function revealInExplorer(path: string): Promise<void> {
    // keep drive roots like C:\ intact, but drop trailing separators otherwise
    const target = /^[A-Za-z]:\\$/.test(path) ? path : path.replace(/\\+$/, "");
    try {
        await fs.access(target);
    } catch {
        new Notice(`Path not found or not reachable:\n${path}`);
        return;
    }
    require("electron").shell.showItemInFolder(target);
}

const winPathDecorations = ViewPlugin.fromClass(class {

    decorations: DecorationSet;

    constructor(view: EditorView) {
        this.decorations = buildDecorations(view);
    }

    update(update: ViewUpdate): void {
        if (update.docChanged || update.viewportChanged || syntaxTree(update.startState) !== syntaxTree(update.state))
            this.decorations = buildDecorations(update.view);
    }
}, {
    decorations: plugin => plugin.decorations,
});

function buildDecorations(view: EditorView): DecorationSet {
    const builder = new RangeSetBuilder<Decoration>();
    let lastEnd = -1;
    for (const { from, to } of view.visibleRanges) {
        syntaxTree(view.state).iterate({
            from, to,
            enter: node => {
                // obsidian's node names are underscore-separated token lists, like "formatting_formatting-code_inline-code"
                const tokens = node.name.split("_");
                if (!tokens.includes("inline-code") || tokens.some(t => t.startsWith("formatting")))
                    return;
                // nodes spanning two visible ranges would otherwise be added twice
                if (node.from < lastEnd)
                    return;
                const path = parseWinPath(view.state.sliceDoc(node.from, node.to));
                if (!path)
                    return;
                builder.add(node.from, node.to, Decoration.mark({
                    class: winPathClasses(path).join(" "),
                    attributes: { "data-winpath": path, title: TOOLTIP },
                }));
                lastEnd = node.to;
            },
        });
    }
    return builder.finish();
}
