import type { ContentStatus } from "./blogsInterface";

export interface News {
  _id?: string;
  id?: number;
  title: string;
  author: string;
  slug?: string;
  date: string;
  content: string; // The HTML string from Tiptap
  image: { url: string; public_id: string } | null;
  /** Admin workflow (new): missing status on old posts = published. */
  status?: ContentStatus;
  /** Public view counter (new, if backend tracks news views too). */
  views?: number;
  createdAt?: string | undefined;
  updatedAt?: string | undefined;
}
