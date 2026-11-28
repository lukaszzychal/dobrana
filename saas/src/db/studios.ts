// All studio and bouquet SQL in one place. Every tenant-owned query takes studioId and filters by it,
// so one studio can never read or change another studio's rows (covered by isolation tests).
import type { BouquetInput } from "../domain/bouquet";
import type { Step } from "../domain/onboarding";
import type { Plan } from "../domain/plans";

export type StudioRow = { id: string; public_id: string; name: string; plan: Plan; weights: string; onboarding: string; expires_at: string; stripe_customer_id: string | null; subscription_status: string | null; trial_ends_at: string | null };
export type BouquetRow = {
  id: string; name: string; price: number; description: string; image: string; catalog_id: string | null;
  who: string; occasions: string; moods: string; hidden: number; position: number;
};
export type Bouquet = Omit<BouquetRow, "who" | "occasions" | "moods" | "hidden"> & { who: string[]; occasions: string[]; moods: string[]; hidden: boolean };

const toBouquet = (r: BouquetRow): Bouquet => ({ ...r, who: JSON.parse(r.who), occasions: JSON.parse(r.occasions), moods: JSON.parse(r.moods), hidden: r.hidden === 1 });
const INSERT_BOUQUET = "INSERT INTO bouquets (id, studio_id, name, price, description, image, who, occasions, moods, hidden, position, updated_at, catalog_id) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 0, ?10, ?11, ?12)";
const bindBouquet = (db: D1Database, id: string, studioId: string, b: BouquetInput, position: number, at: string, catalogId: string | null = null) =>
  db.prepare(INSERT_BOUQUET).bind(id, studioId, b.name, b.price, b.description, b.image, JSON.stringify(b.who), JSON.stringify(b.occasions), JSON.stringify(b.moods), position, at, catalogId);

export const studios = {
  async create(db: D1Database, s: { id: string; publicId: string; keyHash: string; name: string; weights: string; createdAt: string; expiresAt: string }, seed: { id: string; input: BouquetInput; catalogId: string }[]) {
    await db.batch([
      db.prepare("INSERT INTO studios (id, public_id, key_hash, name, weights, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)").bind(s.id, s.publicId, s.keyHash, s.name, s.weights, s.createdAt, s.expiresAt),
      ...seed.map((b, i) => bindBouquet(db, b.id, s.id, b.input, i, s.createdAt, b.catalogId)),
    ]);
  },
  /** Active studio for a key hash; expired studios do not authenticate. */
  byKeyHash: (db: D1Database, keyHash: string, now: string) =>
    db.prepare("SELECT id, public_id, name, plan, weights, onboarding, expires_at, stripe_customer_id, subscription_status, trial_ends_at FROM studios WHERE key_hash = ?1 AND expires_at > ?2").bind(keyHash, now).first<StudioRow>(),
  /** Active studio by its public widget id (expired studios are not served). */
  byPublicId: (db: D1Database, publicId: string, now: string) =>
    db.prepare("SELECT id, public_id, name, plan, weights, onboarding, expires_at, stripe_customer_id, subscription_status, trial_ends_at FROM studios WHERE public_id = ?1 AND expires_at > ?2").bind(publicId, now).first<StudioRow>(),
  byId: (db: D1Database, id: string) =>
    db.prepare("SELECT id, public_id, name, plan, weights, onboarding, expires_at, stripe_customer_id, subscription_status, trial_ends_at FROM studios WHERE id = ?1").bind(id).first<StudioRow>(),
  setWeights: (db: D1Database, id: string, weights: string) =>
    db.prepare("UPDATE studios SET weights = ?2, onboarding = json_set(onboarding, '$.weights', json('true')) WHERE id = ?1").bind(id, weights).run(),
  /** Marks a launch-checklist step as done (idempotent). */
  markStep: (db: D1Database, id: string, step: Step) =>
    db.prepare("UPDATE studios SET onboarding = json_set(onboarding, ?2, json('true')) WHERE id = ?1").bind(id, `$.${step}`).run(),
  /** Applies a Stripe subscription state; plan follows the status. Returns false for unknown studios. */
  async applySubscription(db: D1Database, studioId: string, sub: { customerId: string; subscriptionId: string; status: string; plan: Plan; trialEndsAt: string | null }): Promise<boolean> {
    const r = await db.prepare("UPDATE studios SET stripe_customer_id = ?2, stripe_subscription_id = ?3, subscription_status = ?4, plan = ?5, trial_ends_at = ?6, onboarding = json_set(onboarding, '$.plan', json('true')) WHERE id = ?1")
      .bind(studioId, sub.customerId, sub.subscriptionId, sub.status, sub.plan, sub.trialEndsAt).run();
    return r.meta.changes === 1;
  },
  /** Expired studios that still have a Stripe subscription (cancelled before deletion). */
  expiredWithSubscription: async (db: D1Database, now: string) =>
    (await db.prepare("SELECT stripe_subscription_id AS id FROM studios WHERE expires_at <= ?1 AND stripe_subscription_id IS NOT NULL AND COALESCE(subscription_status, '') NOT IN ('canceled', 'incomplete_expired')").bind(now).all<{ id: string }>()).results.map((r) => r.id),
  /** Deletes expired demo studios with their bouquets; returns how many studios were removed. */
  async deleteExpired(db: D1Database, now: string): Promise<number> {
    const expired = "SELECT id FROM studios WHERE expires_at <= ?1";
    const [, , , del] = await db.batch([
      db.prepare(`DELETE FROM bouquets WHERE studio_id IN (${expired})`).bind(now),
      db.prepare(`DELETE FROM stats_daily WHERE studio_id IN (${expired})`).bind(now),
      db.prepare(`DELETE FROM stats_wins WHERE studio_id IN (${expired})`).bind(now),
      db.prepare("DELETE FROM studios WHERE expires_at <= ?1").bind(now),
    ]);
    return del?.meta.changes ?? 0;
  },
};

export const bouquets = {
  list: async (db: D1Database, studioId: string) =>
    (await db.prepare("SELECT id, name, price, description, image, who, occasions, moods, hidden, position, catalog_id FROM bouquets WHERE studio_id = ?1 ORDER BY position").bind(studioId).all<BouquetRow>()).results.map(toBouquet),
  count: async (db: D1Database, studioId: string) =>
    (await db.prepare("SELECT COUNT(*) AS n FROM bouquets WHERE studio_id = ?1").bind(studioId).first<number>("n")) ?? 0,
  async insert(db: D1Database, studioId: string, id: string, b: BouquetInput, at: string) {
    const pos = (await db.prepare("SELECT COALESCE(MAX(position), -1) + 1 AS p FROM bouquets WHERE studio_id = ?1").bind(studioId).first<number>("p")) ?? 0;
    await bindBouquet(db, id, studioId, b, pos, at).run();
  },
  catalogIdOf: (db: D1Database, studioId: string, id: string) =>
    db.prepare("SELECT catalog_id FROM bouquets WHERE id = ?1 AND studio_id = ?2").bind(id, studioId).first<string | null>("catalog_id"),
  async update(db: D1Database, studioId: string, id: string, b: BouquetInput, at: string, catalogId: string | null): Promise<boolean> {
    const r = await db.prepare("UPDATE bouquets SET name = ?3, price = ?4, description = ?5, image = ?6, who = ?7, occasions = ?8, moods = ?9, updated_at = ?10, catalog_id = ?11 WHERE id = ?1 AND studio_id = ?2")
      .bind(id, studioId, b.name, b.price, b.description, b.image, JSON.stringify(b.who), JSON.stringify(b.occasions), JSON.stringify(b.moods), at, catalogId).run();
    return r.meta.changes === 1;
  },
  async setHidden(db: D1Database, studioId: string, id: string, hidden: boolean, at: string): Promise<boolean> {
    const r = await db.prepare("UPDATE bouquets SET hidden = ?3, updated_at = ?4 WHERE id = ?1 AND studio_id = ?2").bind(id, studioId, hidden ? 1 : 0, at).run();
    return r.meta.changes === 1;
  },
  async remove(db: D1Database, studioId: string, id: string): Promise<boolean> {
    const r = await db.prepare("DELETE FROM bouquets WHERE id = ?1 AND studio_id = ?2").bind(id, studioId).run();
    return r.meta.changes === 1;
  },
};

export const webhookEvents = {
  seen: async (db: D1Database, id: string) => (await db.prepare("SELECT 1 AS ok FROM webhook_events WHERE id = ?1").bind(id).first("ok")) !== null,
  record: (db: D1Database, id: string, type: string, at: string) =>
    db.prepare("INSERT OR IGNORE INTO webhook_events (id, type, received_at) VALUES (?1, ?2, ?3)").bind(id, type, at).run(),
};

export const stats = {
  /** Counts an event for today; a finish also counts a win for the bouquet (one UPSERT each). */
  async record(db: D1Database, studioId: string, day: string, e: { type: "start" } | { type: "finish"; bouquet: string }) {
    const col = e.type === "start" ? "starts" : "finishes";
    const writes = [db.prepare(`INSERT INTO stats_daily (studio_id, day, ${col}) VALUES (?1, ?2, 1) ON CONFLICT (studio_id, day) DO UPDATE SET ${col} = ${col} + 1`).bind(studioId, day)];
    if (e.type === "finish") writes.push(db.prepare("INSERT INTO stats_wins (studio_id, day, bouquet, wins) VALUES (?1, ?2, ?3, 1) ON CONFLICT (studio_id, day, bouquet) DO UPDATE SET wins = wins + 1").bind(studioId, day, e.bouquet));
    await db.batch(writes);
  },
  totals: async (db: D1Database, studioId: string, since: string) =>
    (await db.prepare("SELECT COALESCE(SUM(starts), 0) AS starts, COALESCE(SUM(finishes), 0) AS finishes FROM stats_daily WHERE studio_id = ?1 AND day >= ?2").bind(studioId, since).first<{ starts: number; finishes: number }>()) ?? { starts: 0, finishes: 0 },
  wins: async (db: D1Database, studioId: string, since: string) =>
    (await db.prepare("SELECT bouquet, SUM(wins) AS wins FROM stats_wins WHERE studio_id = ?1 AND day >= ?2 GROUP BY bouquet ORDER BY wins DESC, bouquet LIMIT 5").bind(studioId, since).all<{ bouquet: string; wins: number }>()).results,
};
