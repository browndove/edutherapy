// Shapes returned by the EduTherapy API (edutherapy-api: app/schemas). Dates are ISO strings in UTC.

export type Role = "STUDENT" | "COUNSELLOR" | "ADMIN";
export type SessionType = "IN_PERSON" | "VIDEO" | "PHONE";

export type Person = { id: string; fullName: string; role: Role; subtitle: string };

export type Presence = { online: boolean; lastSeenAt: string | null };

export type ApiMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
};

export type ConversationSummary = {
  id: string;
  other: Person;
  lastMessage: ApiMessage | null;
  unread: number;
  updatedAt: string;
};

export type ConversationDetail = {
  id: string;
  studentId: string;
  counsellorId: string;
  other: Person;
  messages: ApiMessage[];
  firstUnreadId: string | null;
  unreadCount: number;
  nextSession: { id: string; startsAt: string; endsAt: string; sessionType: SessionType; meetingLink: string | null } | null;
  presence: Presence;
};

// Student-to-student chats
export type PeerChatSummary = {
  id: string;
  other: Person;
  lastMessage: ApiMessage | null;
  unread: number;
  updatedAt: string;
  blockedByMe: boolean;
};

export type IncomingRequest = { id: string; sender: Person; note: string; createdAt: string };

export type PeerInbox = { chats: PeerChatSummary[]; requests: IncomingRequest[] };

export type PeerChatDetail = {
  id: string;
  other: Person;
  messages: ApiMessage[];
  firstUnreadId: string | null;
  unreadCount: number;
  blockedByMe: boolean;
  canMessage: boolean;
  presence: Presence;
};

/** A reminder (edutherapy-api: app/schemas/reminder.py). */
export type Reminder = {
  id: string;
  title: string;
  note: string;
  dueAt: string;
  done: boolean;
  doneAt: string | null;
  shared: boolean;
  user: Person;
  createdBy: Person;
  /** On my own list (I'm the one it's for). */
  mine: boolean;
  /** I wrote it, so I can edit or delete it. */
  canEdit: boolean;
  createdAt: string;
};
