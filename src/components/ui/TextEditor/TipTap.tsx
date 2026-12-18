import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { TableKit } from "@tiptap/extension-table";
import Youtube from "@tiptap/extension-youtube";
import { Placeholder, CharacterCount } from "@tiptap/extensions";
import toast from "react-hot-toast";
import ToolBar from "@/components/ui/TextEditor/Toolbar";
import { uploadToCloudinary } from "@/utils/uploadToCloudinary";

/*
 * Rich text editor (blog + news). Tiptap 3.
 * Features: bold/italic/underline/strike, H1-H3, lists, quote, link,
 * image upload (Cloudinary) + paste/drop image + image by direct
 * link (http/https URL, validated in Toolbar), table, alignment,
 * highlight, code, horizontal rule, YouTube embed, undo/redo,
 * Word/Google Docs paste cleanup, word count.
 * Extra packages needed (see CHANGES-Bangla.md yarn add line):
 * extension-image, extension-text-align, extension-highlight,
 * extension-table, extension-youtube, @tiptap/extensions.
 */

interface TipTapProps {
  description: string;
  onChange: (value: string) => void;
}

/** Strip Word/Google Docs junk: mso styles, classes, font tags, o:p. */
function cleanPastedHtml(html: string): string {
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc
      .querySelectorAll("style, meta, link, title, o\\:p")
      .forEach((n) => n.remove());
    doc.body.querySelectorAll("*").forEach((el) => {
      el.removeAttribute("class");
      el.removeAttribute("lang");
      const style = el.getAttribute("style");
      if (style) {
        // Keep only text-align; drop fonts/colors/sizes from Word/Docs.
        const align = /text-align\s*:\s*(left|center|right|justify)/i.exec(
          style,
        );
        if (align) el.setAttribute("style", `text-align: ${align[1]}`);
        else el.removeAttribute("style");
      }
      if (el.tagName === "FONT") el.replaceWith(...Array.from(el.childNodes));
    });
    return doc.body.innerHTML;
  } catch {
    return html;
  }
}

export default function TipTap({ description, onChange }: TipTapProps) {
  const [, setTick] = useState(0);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            class: "text-[#b3261e] underline",
            rel: "noopener noreferrer",
          },
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: { class: "rounded-xl max-w-full h-auto my-4" },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: false }),
      TableKit.configure({ table: { resizable: false } }),
      Youtube.configure({ nocookie: true, width: 640, height: 360 }),
      Placeholder.configure({ placeholder: "এখানে বিস্তারিত লিখুন…" }),
      CharacterCount,
    ],
    content: description,
    editorProps: {
      attributes: {
        class:
          "min-h-[420px] bg-white p-5 sm:p-6 outline-none prose max-w-none " +
          "[font-family:'Anek_Bangla','Hind_Siliguri',sans-serif] leading-[1.8] text-[17px] " +
          "[&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-[#eae2d0] [&_td]:p-2 " +
          "[&_th]:border [&_th]:border-[#eae2d0] [&_th]:bg-[#fbf6e9] [&_th]:p-2 " +
          "[&_iframe]:max-w-full [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:rounded-xl " +
          "[&_mark]:bg-[#f7e3ae] [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)] " +
          "[&_.is-editor-empty:first-child]:before:text-[#a3abbc] [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:pointer-events-none",
      },
      transformPastedHTML: cleanPastedHtml,
      handlePaste: (_view, event) => {
        const file = Array.from(event.clipboardData?.files ?? []).find((f) =>
          f.type.startsWith("image/"),
        );
        if (file) {
          event.preventDefault();
          void insertImageFile(file);
          return true;
        }
        return false;
      },
      handleDrop: (_view, event) => {
        const file = Array.from(event.dataTransfer?.files ?? []).find((f) =>
          f.type.startsWith("image/"),
        );
        if (file) {
          event.preventDefault();
          void insertImageFile(file);
          return true;
        }
        return false;
      },
    },
    onUpdate({ editor }) {
      onChange(editor.getHTML());
      setTick((t) => t + 1);
    },
    onSelectionUpdate() {
      setTick((t) => t + 1);
    },
  });

  const insertImageFile = async (file: File) => {
    if (!editor) return;
    const toastId = toast.loading("ছবি আপলোড হচ্ছে…");
    try {
      const uploaded = await uploadToCloudinary(file);
      editor.chain().focus().setImage({ src: uploaded.url }).run();
      toast.success("ছবি যোগ হয়েছে।", { id: toastId });
    } catch {
      toast.error("ছবি আপলোড হয়নি। আবার চেষ্টা করুন।", { id: toastId });
    }
  };

  /* External content updates (loading from API) — only when truly different,
     and never while the user is typing in the editor. */
  useEffect(() => {
    if (editor && !editor.isFocused && description !== editor.getHTML()) {
      editor.commands.setContent(description, { emitUpdate: false });
    }
  }, [description, editor]);

  if (!editor) return null;

  const words = editor.storage.characterCount?.words?.() ?? 0;
  const chars = editor.storage.characterCount?.characters?.() ?? 0;
  const minutes = Math.max(1, Math.round(words / 150));

  return (
    <div className="flex flex-col">
      <ToolBar editor={editor} onInsertImageFile={insertImageFile} />
      <EditorContent editor={editor} />
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-[#eae2d0] bg-[#fdfaf3] px-5 py-2.5 text-[13px] font-semibold leading-[1.6] text-[#8a93a6]">
        <span>শব্দ: {words}</span>
        <span>অক্ষর: {chars}</span>
        <span>পড়তে লাগবে প্রায় {minutes} মিনিট</span>
        <span className="hidden ml-auto sm:inline">
          ছবি টেনে ছাড়লে, paste করলে বা লিংক দিলেও যোগ হবে
        </span>
      </div>
    </div>
  );
}
