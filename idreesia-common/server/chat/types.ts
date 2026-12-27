// Rocket.Chat shapes (only the fields the ERP uses).

export type ChatDate = string | { $date: string | number } | Date;

export interface ChatAttachment {
  type?: string;
  title?: string;
  title_link?: string;
  description?: string;
  image_url?: string;
  image_type?: string;
  image_size?: number;
  audio_url?: string;
  audio_type?: string;
  audio_size?: number;
  video_url?: string;
  video_type?: string;
  video_size?: number;
}

export interface ChatMessage {
  _id: string;
  rid: string;
  msg?: string;
  ts: ChatDate;
  t?: string;
  alias?: string;
  token?: string;
  u?: { _id: string; username?: string; name?: string };
  file?: { _id: string; name?: string; type?: string };
  attachments?: ChatAttachment[];
  _updatedAt?: ChatDate;
  editedAt?: ChatDate;
  /** Thread parent id, on a thread reply. */
  tmid?: string;
  /** A thread reply also shown in the main list. */
  tshow?: boolean;
  /** On a thread parent: reply count and last reply time. */
  tcount?: number;
  tlm?: ChatDate;
  pinned?: boolean;
  /** Users who starred the message. */
  starred?: Array<{ _id: string }>;
  /** Reactions by shortcode (e.g. ':thumbsup:'). */
  reactions?: Record<string, { usernames?: string[] }>;
}
