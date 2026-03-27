import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { mockSessions, type MockSession } from "@/lib/mock-data";

type StoredSession = Omit<MockSession, "date" | "createdAt"> & {
  date: string;
  createdAt: string;
};

type SessionFilter = {
  userId: string;
  startDate?: string | null;
  endDate?: string | null;
  sessionId?: string | null;
};

type CreateSessionInput = {
  userId: string;
  transcript: string;
  extractedData?: MockSession["extractedData"];
  summary?: string;
  conclusions?: string[];
  dailyGoals?: MockSession["dailyGoals"];
  markdownDebrief?: string;
  overallEmotion?: string;
  totalPnl?: number;
};

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "sessions.json");

function toStoredSession(session: MockSession): StoredSession {
  return {
    ...session,
    date: session.date.toISOString(),
    createdAt: session.createdAt.toISOString(),
  };
}

function toMockSession(session: StoredSession): MockSession {
  return {
    ...session,
    date: new Date(session.date),
    createdAt: new Date(session.createdAt),
  };
}

async function ensureStoreDir() {
  await mkdir(STORE_DIR, { recursive: true });
}

async function readStoredSessions(): Promise<MockSession[]> {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoredSession[];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map(toMockSession);
  } catch {
    return [];
  }
}

async function writeStoredSessions(sessions: MockSession[]) {
  await ensureStoreDir();
  await writeFile(
    STORE_FILE,
    JSON.stringify(sessions.map(toStoredSession), null, 2),
    "utf8"
  );
}

function mergeSessions(stored: MockSession[]) {
  const byId = new Map<string, MockSession>();
  for (const session of [...stored, ...mockSessions]) {
    byId.set(session.id, session);
  }
  return [...byId.values()].sort(
    (left, right) => right.createdAt.getTime() - left.createdAt.getTime()
  );
}

export async function listFallbackSessions(filter: SessionFilter) {
  const { userId, startDate, endDate, sessionId } = filter;
  const stored = await readStoredSessions();
  const combined = mergeSessions(stored).filter((session) => {
    if (session.userId !== userId) return false;
    if (sessionId) return session.id === sessionId;
    if (startDate && session.date < new Date(startDate)) return false;
    if (endDate && session.date > new Date(endDate)) return false;
    return true;
  });

  if (sessionId) {
    return combined[0] ?? null;
  }

  const sessionsByDate: Record<string, MockSession[]> = {};
  for (const session of combined) {
    const dateKey = session.date.toISOString().split("T")[0];
    if (!sessionsByDate[dateKey]) {
      sessionsByDate[dateKey] = [];
    }
    sessionsByDate[dateKey].push(session);
  }

  return Object.entries(sessionsByDate).map(([date, sessions]) => ({
    date,
    sessions,
  }));
}

export async function createFallbackSession(input: CreateSessionInput): Promise<MockSession> {
  const now = new Date();
  const dateOnly = new Date(now);
  dateOnly.setHours(0, 0, 0, 0);

  const session: MockSession = {
    id: `session_${crypto.randomUUID()}`,
    userId: input.userId,
    date: dateOnly,
    transcript: input.transcript,
    extractedData: input.extractedData ?? {},
    summary: input.summary ?? "Journal entry saved.",
    conclusions: input.conclusions ?? [],
    dailyGoals: input.dailyGoals,
    markdownDebrief: input.markdownDebrief,
    overallEmotion: input.overallEmotion,
    totalPnl: input.totalPnl,
    createdAt: now,
  };

  const stored = await readStoredSessions();
  stored.unshift(session);
  await writeStoredSessions(stored);
  return session;
}