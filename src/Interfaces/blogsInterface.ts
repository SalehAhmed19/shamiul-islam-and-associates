export type ContentStatus = "published" | "draft";

export interface Blog {
  _id?: string;
  id?: number;
  title: string;
  author: string;
  category: string;
  slug?: string;
  date: string;
  relatedVideoLink: string;
  content: string; // The HTML string from Tiptap
  image: { url: string; public_id: string } | null;
  /** Admin workflow (new): missing status on old posts = published. */
  status?: ContentStatus;
  /** Public view counter (new). */
  views?: number;
  createdAt?: string | undefined;
  updatedAt?: string | undefined;
}
