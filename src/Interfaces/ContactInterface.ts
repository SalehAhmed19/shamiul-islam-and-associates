/** Mirrors backend ContactMessage model (redesign package). */
export type ContactStatus = "new" | "read" | "replied" | "archived";

export interface ContactMessage {
  _id: string;
  name: string;
  phone: string;
  email: string;
  /** Optional "area of practice" from the contact form. */
  service?: string;
  subject: string;
  message: string;
  status: ContactStatus;
  emailNotified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
