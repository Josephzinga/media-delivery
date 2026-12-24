"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Check,
  Code2,
  Eraser,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

interface RichTextEditorProps {
  value: string | Record<string, unknown> | null | undefined;
  onChange: (value: string | Record<string, unknown>) => void;
  /** `html` pour l'onglet À propos, `json` pour un document Tiptap structuré. */
  mode?: "html" | "json";
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function RichTextEditor({
  value,
  onChange,
  mode = "html",
}: RichTextEditorProps) {
  const modeRef = useRef(mode);
  const [wordCount, setWordCount] = useState(0);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: { openOnClick: false, autolink: true },
      }),
    ],
    content: value ?? "",
    // Indispensable sur Next.js pour éviter les erreurs SSR / hydratation
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[180px] w-full bg-background p-4 text-sm leading-relaxed text-foreground outline-none [&>*:first-child]:mt-0 [&>h2]:mt-5 [&>h2]:text-lg [&>h2]:font-bold [&>h3]:mt-4 [&>h3]:text-base [&>h3]:font-semibold [&>p]:mb-3 [&>ul]:mb-3 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:mb-3 [&>ol]:list-decimal [&>ol]:pl-5 [&>blockquote]:mb-3 [&>blockquote]:border-l-2 [&>blockquote]:border-border [&>blockquote]:pl-4 [&>pre]:mb-3 [&>pre]:bg-muted [&>pre]:p-3 [&>a]:text-primary [&>a]:underline",
      },
    },
    onCreate: ({ editor }) => setWordCount(countWords(editor.getText())),
    onUpdate: ({ editor }) => {
      const text = editor.getText();
      setWordCount(countWords(text));
      onChange(modeRef.current === "json" ? editor.getJSON() : editor.getHTML());
    },
  });

  // Synchronise le contenu quand la valeur vient de l'extérieur (reset, chargement…).
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (!editor) return;
    const same =
      mode === "json"
        ? JSON.stringify(value ?? null) === JSON.stringify(editor.getJSON())
        : (value ?? "") === editor.getHTML();
    if (same) return;
    editor.commands.setContent(value ?? "", { emitUpdate: false });
  }, [editor, value, mode]);

  if (!editor) return null;

  const tools = [
    {
      label: "Titre 2",
      icon: Heading2,
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: editor.isActive("heading", { level: 2 }),
    },
    {
      label: "Titre 3",
      icon: Heading3,
      run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      active: editor.isActive("heading", { level: 3 }),
    },
    {
      label: "Gras",
      icon: Bold,
      run: () => editor.chain().focus().toggleBold().run(),
      active: editor.isActive("bold"),
    },
    {
      label: "Italique",
      icon: Italic,
      run: () => editor.chain().focus().toggleItalic().run(),
      active: editor.isActive("italic"),
    },
    {
      label: "Barré",
      icon: Strikethrough,
      run: () => editor.chain().focus().toggleStrike().run(),
      active: editor.isActive("strike"),
    },
    {
      label: "Code en ligne",
      icon: Code2,
      run: () => editor.chain().focus().toggleCode().run(),
      active: editor.isActive("code"),
    },
    {
      label: "Liste à puces",
      icon: List,
      run: () => editor.chain().focus().toggleBulletList().run(),
      active: editor.isActive("bulletList"),
    },
    {
      label: "Liste numérotée",
      icon: ListOrdered,
      run: () => editor.chain().focus().toggleOrderedList().run(),
      active: editor.isActive("orderedList"),
    },
    {
      label: "Citation",
      icon: Quote,
      run: () => editor.chain().focus().toggleBlockquote().run(),
      active: editor.isActive("blockquote"),
    },
    {
      label: "Ligne horizontale",
      icon: Minus,
      run: () => editor.chain().focus().setHorizontalRule().run(),
      active: false,
    },
  ];

  function openLinkInput() {
    const current = editor;
    if (!current) return;
    const href = current.getAttributes("link").href as string | undefined;
    setLinkUrl(href ?? "https://");
    setLinkOpen(true);
  }

  function applyLink() {
    const current = editor;
    if (!current) return;
    const href = linkUrl.trim();
    if (!href) {
      current.chain().focus().unsetLink().run();
    } else {
      current
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href })
        .run();
    }
    setLinkOpen(false);
  }

  return (
    <div className="w-full border border-input">
      <div className="flex flex-wrap items-center gap-1 bg-muted/40 p-2">
        {tools.map((tool, index) => (
          <span key={tool.label} className="flex items-center gap-1">
            {index === 2 || index === 6 || index === 10 ? (
              <Separator orientation="vertical" className="h-5" />
            ) : null}
            <Button
              type="button"
              size="icon-sm"
              variant={tool.active ? "secondary" : "ghost"}
              aria-label={tool.label}
              aria-pressed={tool.active}
              onClick={tool.run}
            >
              <tool.icon aria-hidden="true" />
            </Button>
          </span>
        ))}

        <Separator orientation="vertical" className="h-5" />
        <Button
          type="button"
          size="icon-sm"
          variant={linkOpen ? "secondary" : "ghost"}
          aria-label="Ajouter un lien"
          aria-pressed={linkOpen}
          onClick={openLinkInput}
        >
          <Link2 aria-hidden="true" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Annuler"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 aria-hidden="true" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Rétablir"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 aria-hidden="true" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Effacer la mise en forme"
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
        >
          <Eraser aria-hidden="true" />
        </Button>
      </div>

      {linkOpen ? (
        <div className="flex items-center gap-2 border-t border-border bg-muted/40 p-2">
          <label htmlFor="rich-text-link" className="sr-only">
            URL du lien
          </label>
          <Input
            id="rich-text-link"
            autoFocus
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
              if (event.key === "Escape") setLinkOpen(false);
            }}
            placeholder="https://exemple.com"
            className="h-8 max-w-sm"
          />
          <Button type="button" size="sm" onClick={applyLink}>
            <Check />
            Appliquer
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setLinkOpen(false)}
          >
            <X />
            Annuler
          </Button>
        </div>
      ) : null}

      <EditorContent editor={editor} />

      <div className="flex justify-end border-t border-border px-3 py-2">
        <p className="text-muted-foreground text-xs" role="status" aria-live="polite">
          {wordCount} mot{wordCount > 1 ? "s" : ""}
        </p>
      </div>
    </div>
  );
}
