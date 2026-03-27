/**
 * Broker configuration store.
 *
 * Persists Alpaca API keys and sync state to `.data/broker-config.json`.
 * Keys are stored locally — never committed. `.data/` is gitignored.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type BrokerConfig = {
  provider: "alpaca";
  apiKey: string;
  secretKey: string;
  paper: boolean;
  enabled: boolean;
  syncIntervalMs: number;
  lastSyncAt: string | null;
  lastSyncError: string | null;
};

const DEFAULT_CONFIG: BrokerConfig = {
  provider: "alpaca",
  apiKey: "",
  secretKey: "",
  paper: true,
  enabled: false,
  syncIntervalMs: 30_000,
  lastSyncAt: null,
  lastSyncError: null,
};

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "broker-config.json");

async function ensureStoreDir() {
  await mkdir(STORE_DIR, { recursive: true });
}

export async function loadBrokerConfig(): Promise<BrokerConfig> {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<BrokerConfig>;
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export async function saveBrokerConfig(
  update: Partial<BrokerConfig>
): Promise<BrokerConfig> {
  const current = await loadBrokerConfig();
  const next: BrokerConfig = { ...current, ...update };
  await ensureStoreDir();
  await writeFile(STORE_FILE, JSON.stringify(next, null, 2), "utf8");
  return next;
}
