import { useRef, type ReactNode } from "react";
import type { Editor } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Eraser,
  Heading1,
  Heading2,
  Heading3,
  Globe,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Underline,
  Undo2,
  Youtube,
} from "lucide-react";
import toast from "react-hot-toast";

/*
 * Editor toolbar — Bangla tooltips, wraps on mobile, sticky while scrolling.
 * All commands come from extensions registered in TipTap.tsx.
 */

type Props = {
  editor: Editor | null;
  onInsertImageFile: (file: File) => Promise<void>;
};

function Btn({
  title,
  active,
  disabled,
  onClick,
  children,
}: {
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-1.5 transition disabled:opacity-35 ${
        active
          ? "bg-[#dbb671] text-[#0b1220]"
          : "text-[#3c465c] hover:bg-[#f3ead2]"
      } [&_svg]:h-[18px] [&_svg]:w-[18px]`}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-6 w-px shrink-0 bg-[#eae2d0]" />;

export default function ToolBar({ editor, onInsertImageFile }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  if (!editor) return null;
  const c = () => editor.chain().focus();

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt(
      "লিংকের ঠিকানা দিন (https://…)",
      prev ?? "https://",
    );
    if (url === null) return;
    if (!url.trim()) {
      c().extendMarkRange("link").unsetLink().run();
      return;
    }
    c().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const setImageByLink = () => {
    const raw = window.prompt(
      "ছবির সরাসরি লিংক দিন (https://…/photo.jpg)\nওয়েবপেজের লিংক নয়, ছবির নিজের ঠিকানা দিতে হবে।",
      "https://",
    );
    if (raw === null) return;
    let url: URL;
    try {
      url = new URL(raw.trim());
    } catch {
      toast.error("সঠিক ছবির লিংক দিন।");
      return;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      toast.error("শুধু http:// বা https:// দিয়ে শুরু ছবির লিংক দেওয়া যাবে।");
      return;
    }
    if (url.protocol === "http:") {
      toast("খেয়াল করুন: http লিংকের ছবি https ওয়েবসাইটে নাও দেখাতে পারে।", {
        icon: "⚠️",
      });
    }
    const fileName = decodeURIComponent(url.pathname.split("/").pop() ?? "")
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[-_]+/g, " ")
      .trim();
    const altInput = window.prompt(
      "ছবির বর্ণনা (alt text) — ফাঁকা রাখলে ফাইলের নাম থেকে নেওয়া হবে",
      fileName,
    );
    if (altInput === null) return;
    const alt = altInput.trim() || fileName;

    // Probe the URL first so a dead/hotlink-blocked link is caught here,
    // not after publishing. The admin can still insert it if they insist.
    const probe = new window.Image();
    const toastId = toast.loading("ছবির লিংক যাচাই হচ্ছে…");
    const timer = window.setTimeout(() => {
      probe.onload = probe.onerror = null;
      toast.dismiss(toastId);
      if (
        window.confirm("ছবিটা লোড হতে সময় নিচ্ছে। তবুও এই লিংকের ছবি বসাবেন?")
      ) {
        c().setImage({ src: url.href, alt }).run();
      }
    }, 8000);
    probe.onload = () => {
      window.clearTimeout(timer);
      toast.success("লিংকের ছবি যোগ হয়েছে।", { id: toastId });
      c().setImage({ src: url.href, alt }).run();
    };
    probe.onerror = () => {
      window.clearTimeout(timer);
      toast.dismiss(toastId);
      if (
        window.confirm(
          "এই লিংক থেকে ছবি লোড হচ্ছে না (লিংক ভুল হতে পারে, বা ওই সাইট বাইরে থেকে ছবি দেখাতে দেয় না)। তবুও বসাবেন?",
        )
      ) {
        c().setImage({ src: url.href, alt }).run();
      }
    };
    probe.src = url.href;
  };

  const setYoutube = () => {
    const url = window.prompt("YouTube ভিডিওর লিংক দিন");
    if (!url) return;
    if (!editor.commands.setYoutubeVideo({ src: url.trim() })) {
      toast.error("সঠিক YouTube লিংক দিন।");
    }
  };

  const inTable = editor.isActive("table");

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-[#eae2d0] bg-[#fdfaf3] px-2.5 py-2">
      <Btn
        title="সাধারণ লেখা"
        active={editor.isActive("paragraph")}
        onClick={() => c().setParagraph().run()}
      >
        <Pilcrow />
      </Btn>
      <Btn
        title="বড় শিরোনাম (H1)"
        active={editor.isActive("heading", { level: 1 })}
        onClick={() => c().toggleHeading({ level: 1 }).run()}
      >
        <Heading1 />
      </Btn>
      <Btn
        title="মাঝারি শিরোনাম (H2)"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => c().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 />
      </Btn>
      <Btn
        title="ছোট শিরোনাম (H3)"
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => c().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 />
      </Btn>
      <Sep />
      <Btn
        title="বোল্ড"
        active={editor.isActive("bold")}
        onClick={() => c().toggleBold().run()}
      >
        <Bold />
      </Btn>
      <Btn
        title="ইটালিক"
        active={editor.isActive("italic")}
        onClick={() => c().toggleItalic().run()}
      >
        <Italic />
      </Btn>
      <Btn
        title="আন্ডারলাইন"
        active={editor.isActive("underline")}
        onClick={() => c().toggleUnderline().run()}
      >
        <Underline />
      </Btn>
      <Btn
        title="কাটা দাগ"
        active={editor.isActive("strike")}
        onClick={() => c().toggleStrike().run()}
      >
        <Strikethrough />
      </Btn>
      <Btn
        title="হাইলাইট"
        active={editor.isActive("highlight")}
        onClick={() => c().toggleHighlight().run()}
      >
        <Highlighter />
      </Btn>
      <Btn
        title="কোড"
        active={editor.isActive("code")}
        onClick={() => c().toggleCode().run()}
      >
        <Code />
      </Btn>
      <Sep />
      <Btn
        title="বুলেট তালিকা"
        active={editor.isActive("bulletList")}
        onClick={() => c().toggleBulletList().run()}
      >
        <List />
      </Btn>
      <Btn
        title="নম্বর তালিকা"
        active={editor.isActive("orderedList")}
        onClick={() => c().toggleOrderedList().run()}
      >
        <ListOrdered />
      </Btn>
      <Btn
        title="উদ্ধৃতি"
        active={editor.isActive("blockquote")}
        onClick={() => c().toggleBlockquote().run()}
      >
        <Quote />
      </Btn>
      <Btn title="বিভাজক রেখা" onClick={() => c().setHorizontalRule().run()}>
        <Minus />
      </Btn>
      <Sep />
      <Btn
        title="বামে সাজান"
        active={editor.isActive({ textAlign: "left" })}
        onClick={() => c().setTextAlign("left").run()}
      >
        <AlignLeft />
      </Btn>
      <Btn
        title="মাঝে সাজান"
        active={editor.isActive({ textAlign: "center" })}
        onClick={() => c().setTextAlign("center").run()}
      >
        <AlignCenter />
      </Btn>
      <Btn
        title="ডানে সাজান"
        active={editor.isActive({ textAlign: "right" })}
        onClick={() => c().setTextAlign("right").run()}
      >
        <AlignRight />
      </Btn>
      <Btn
        title="দুই পাশ সমান"
        active={editor.isActive({ textAlign: "justify" })}
        onClick={() => c().setTextAlign("justify").run()}
      >
        <AlignJustify />
      </Btn>
      <Sep />
      <Btn
        title="লিংক যোগ করুন"
        active={editor.isActive("link")}
        onClick={setLink}
      >
        <Link2 />
      </Btn>
      <Btn
        title="লিংক সরান"
        disabled={!editor.isActive("link")}
        onClick={() => c().unsetLink().run()}
      >
        <Link2Off />
      </Btn>
      <Btn
        title="লেখার ভেতরে ছবি আপলোড করুন"
        onClick={() => fileRef.current?.click()}
      >
        <ImagePlus />
      </Btn>
      <Btn title="লিংক দিয়ে ছবি যোগ করুন" onClick={setImageByLink}>
        <Globe />
      </Btn>
      <Btn title="YouTube ভিডিও বসান" onClick={setYoutube}>
        <Youtube />
      </Btn>
      <Btn
        title="টেবিল যোগ করুন (৩×৩)"
        active={inTable}
        onClick={() =>
          c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        }
      >
        <TableIcon />
      </Btn>
      {inTable && (
        <>
          <Btn title="সারি যোগ" onClick={() => c().addRowAfter().run()}>
            <span className="text-xs font-bold">+সারি</span>
          </Btn>
          <Btn title="কলাম যোগ" onClick={() => c().addColumnAfter().run()}>
            <span className="text-xs font-bold">+কলাম</span>
          </Btn>
          <Btn title="সারি মুছুন" onClick={() => c().deleteRow().run()}>
            <span className="text-xs font-bold">−সারি</span>
          </Btn>
          <Btn title="কলাম মুছুন" onClick={() => c().deleteColumn().run()}>
            <span className="text-xs font-bold">−কলাম</span>
          </Btn>
          <Btn title="টেবিল মুছুন" onClick={() => c().deleteTable().run()}>
            <span className="text-xs font-bold text-[#b3261e]">
              টেবিল মুছুন
            </span>
          </Btn>
        </>
      )}
      <Sep />
      <Btn
        title="ফরম্যাট মুছুন"
        onClick={() => c().unsetAllMarks().clearNodes().run()}
      >
        <Eraser />
      </Btn>
      <Btn
        title="আগের অবস্থা (Undo)"
        disabled={!editor.can().undo()}
        onClick={() => c().undo().run()}
      >
        <Undo2 />
      </Btn>
      <Btn
        title="আবার করুন (Redo)"
        disabled={!editor.can().redo()}
        onClick={() => c().redo().run()}
      >
        <Redo2 />
      </Btn>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void onInsertImageFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
// fix
