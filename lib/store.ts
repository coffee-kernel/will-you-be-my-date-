import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

export type DateResponse = {
  id: string;
  dateType: string;
  cuisine: string;
  dessert: string;
  date: string;
  time?: string;
  note?: string;
  submittedAt: string;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "responses.json");
const KV_LIST_KEY = "date-responses";

/**
 * If Vercel KV env vars are present (auto-injected once you connect a KV
 * database from the Vercel dashboard's Storage tab), we persist there.
 * Otherwise we fall back to a local JSON file — great for local dev, but
 * note that on Vercel's serverless filesystem this fallback does NOT
 * persist across deployments/cold starts. Connect KV for real persistence.
 */
async function getKv() {
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) {
    return null;
  }
  try {
    const { kv } = await import("@vercel/kv");
    return kv;
  } catch {
    return null;
  }
}

async function readLocalFile(): Promise<DateResponse[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as DateResponse[];
  } catch {
    return [];
  }
}

async function writeLocalFile(items: DateResponse[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
}

export async function saveResponse(
  data: Omit<DateResponse, "id" | "submittedAt">
): Promise<DateResponse> {
  const entry: DateResponse = {
    id: randomUUID(),
    submittedAt: new Date().toISOString(),
    ...data,
  };

  const kv = await getKv();
  if (kv) {
    await kv.lpush(KV_LIST_KEY, JSON.stringify(entry));
    return entry;
  }

  const items = await readLocalFile();
  items.unshift(entry);
  await writeLocalFile(items);
  return entry;
}

export async function listResponses(): Promise<DateResponse[]> {
  const kv = await getKv();
  if (kv) {
    const raw = await kv.lrange<string>(KV_LIST_KEY, 0, -1);
    return raw.map((r) => JSON.parse(r) as DateResponse);
  }
  return readLocalFile();
}
