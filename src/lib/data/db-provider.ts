/**
 * Neon Postgres data provider via Drizzle.
 *
 * Used when `DATABASE_URL` is set and the schema has been pushed +
 * seeded (`pnpm db:push && pnpm db:seed`). Function signatures must
 * stay aligned with `mock-provider.ts` so the dispatcher in
 * `provider.ts` can swap them seamlessly.
 */

import { canonicalMemberEmail, isSuperAdminEmail } from "@/lib/auth/admins";
import { and, asc, desc, eq, ilike, inArray, or, sql as drizzleSql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import * as fixtures from "./mock-provider";
import type {
  Badge,
  BrandingConfig,
  CaptionTemplate,
  CaptionVersion,
  CaptionVersionSource,
  ContentComment,
  ContentDraft,
  ContentItem,
  ContentStatus,
  Division,
  Event,
  ID,
  MediaAsset,
  Member,
  NotificationItem,
  Quest,
  Rubric,
  WeeklyDigest,
  XPLog,
} from "./types";
import { defaultBrandingConfig, GUEST_ID, PENDING_PREFIX, type PendingMember } from "./types";

function client() {
  if (!db) throw new Error("DATABASE_URL not configured");
  return db;
}

// Cast helper: Drizzle row → domain type. The schema columns map 1-to-1 to
// the TS interfaces, so a structural cast is safe.
function row<T>(x: unknown): T {
  return x as T;
}

/* ------------------------------------------------------------------ */
/* Divisions                                                           */
/* ------------------------------------------------------------------ */

export async function listDivisions(): Promise<Division[]> {
  try {
    const rows = await client().select().from(schema.divisions);
    return rows.map((r) => row<Division>(r));
  } catch {
    return fixtures.listDivisions();
  }
}

export async function getDivision(id: ID): Promise<Division | null> {
  try {
    const rows = await client()
      .select()
      .from(schema.divisions)
      .where(eq(schema.divisions.id, id))
      .limit(1);
    return rows[0] ? row<Division>(rows[0]) : null;
  } catch {
    return fixtures.getDivision(id);
  }
}

/* ------------------------------------------------------------------ */
/* Members                                                             */
/* ------------------------------------------------------------------ */

export async function listMembers(opts?: {
  divisionId?: ID;
  role?: Member["role"];
  search?: string;
}): Promise<Member[]> {
  try {
    const filters = [];
    if (opts?.divisionId) {
      filters.push(eq(schema.members.divisionId, opts.divisionId));
    }
    if (opts?.role) {
      filters.push(eq(schema.members.role, opts.role));
    }
    if (opts?.search) {
      const q = `%${opts.search}%`;
      filters.push(
        or(
          ilike(schema.members.name, q),
          ilike(schema.members.email, q),
          ilike(schema.members.position, q),
        )!,
      );
    }
    const query = client().select().from(schema.members);
    const rows = await (filters.length
      ? query.where(and(...filters))
      : query);
    return rows.map((r) => row<Member>(r));
  } catch {
    return fixtures.listMembers(opts);
  }
}

export async function getMember(id: ID): Promise<Member | null> {
  try {
    const rows = await client()
      .select()
      .from(schema.members)
      .where(eq(schema.members.id, id))
      .limit(1);
    return rows[0] ? row<Member>(rows[0]) : null;
  } catch {
    return fixtures.getMember(id);
  }
}

/**
 * Resolve the currently signed-in Google user into a roster `Member` row.
 *
 * Lookup order:
 *   1. By `members.userId` (fastest — set once the link is established).
 *   2. By `members.email` (matches when a roster entry was seeded with the
 *      same address the person uses to log in).
 *   3. By case-insensitive `members.name` (one-shot reconciliation step:
 *      when a person logs in for the first time with a personal Gmail that
 *      differs from the institutional address we seeded, we use the name
 *      from the OAuth profile to find the existing roster entry, then link
 *      `userId` + overwrite `email` so subsequent requests use the fast
 *      path).
 *
 * If nothing matches we **do not** fall back to a hard-coded seed member —
 * that's how Ridwan briefly appeared as Aditya. Instead we synthesise a
 * non-persistent ghost member from the OAuth claims so headers/profile
 * surfaces still render the right name and avatar; the admin can promote
 * the ghost to a real roster entry through the members UI.
 */
/**
 * Penyesuaian roster sekali jalan (Oktober 2026): Ridwan Alamsyah menjadi
 * admin, Aditya Novrizal Ramdhani dan Rizwan Ardiansyah dihapus. Konten
 * mereka dipindahkan ke Ridwan. Ditandai di siteSettings agar tidak
 * mengulang dan tidak menimpa perubahan role setelahnya.
 */
const ROSTER_FLAG = "roster_2026_11_v2";
let rosterReady: Promise<void> | null = null;
function ensureRosterUpdate(): Promise<void> {
  rosterReady ??= (async () => {
    if (await getSiteSetting(ROSTER_FLAG)) return;
    const admin = "mbr-ridwan";
    await client()
      .update(schema.members)
      .set({
        email: "1239220061@student.uinsgd.ac.id",
        role: "admin",
        position: "Admin Humas",
      })
      .where(eq(schema.members.id, admin));
    await client()
      .update(schema.members)
      .set({
        email: "1239220048@student.uinsgd.ac.id",
        role: "anggota",
      })
      .where(eq(schema.members.id, "mbr-alya"));
    await client()
      .update(schema.divisions)
      .set({ leadId: admin })
      .where(eq(schema.divisions.leadId, "mbr-aditya"));
    for (const id of ["mbr-aditya", "mbr-rizwan"]) {
      await deleteMember(id, admin);
    }
    await setSiteSetting(ROSTER_FLAG, { at: new Date().toISOString() });
  })().catch((err) => {
    rosterReady = null;
    console.error("[roster] gagal menyesuaikan anggota", err);
  });
  return rosterReady;
}

export async function getCurrentMember(): Promise<Member> {
  await ensureRosterUpdate();
  try {
    const { auth } = await import("@/auth");
    const session = await auth();
    if (!session?.user) return guestMember();

    const userId = (session.user as { id?: string }).id ?? undefined;
    const email = session.user.email ?? undefined;
    const name = session.user.name ?? undefined;
    const image = session.user.image ?? undefined;
    const normEmail = (email || "").toLowerCase().trim();

    // 0. Ridwan & Alya instant identification (Super Admin & Penulis)
    if (isSuperAdminEmail(normEmail)) {
      try {
        const rows = await client()
          .select()
          .from(schema.members)
          .where(eq(schema.members.id, "mbr-ridwan"))
          .limit(1);
        if (rows[0]) {
          if (userId && rows[0].userId !== userId) {
            await client()
              .update(schema.members)
              .set({ userId, email: "1239220061@student.uinsgd.ac.id", role: "admin" })
              .where(eq(schema.members.id, "mbr-ridwan"));
          }
          return row<Member>({
            ...rows[0],
            userId: userId ?? rows[0].userId,
            email: "1239220061@student.uinsgd.ac.id",
            role: "admin",
          });
        }
      } catch (e) {
        console.error("Gagal query mbr-ridwan", e);
      }
      return {
        id: "mbr-ridwan",
        name: name ?? "Ridwan Alamsyah",
        initials: "RA",
        email: "1239220061@student.uinsgd.ac.id",
        role: "admin",
        divisionId: "div-redaksi",
        position: "Admin Humas",
        bio: "Administrator Utama Humas Jurusan Ekonomi Syariah.",
        avatarUrl: image ?? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
        joinedAt: "2024-01-01",
        xp: 1500,
        streak: 14,
        badges: ["bdg-perintis", "bdg-top-writer", "bdg-fast-responder"],
        angkatan: 2022,
        nimSuffix: "0061",
        avatarEmoji: "⚡",
        accentHue: 175,
      } as unknown as Member;
    }

    if (normEmail === "1239220048@student.uinsgd.ac.id" || normEmail.includes("1239220048")) {
      try {
        const rows = await client()
          .select()
          .from(schema.members)
          .where(eq(schema.members.id, "mbr-alya"))
          .limit(1);
        if (rows[0]) {
          if (userId && rows[0].userId !== userId) {
            await client()
              .update(schema.members)
              .set({ userId, email: "1239220048@student.uinsgd.ac.id" })
              .where(eq(schema.members.id, "mbr-alya"));
          }
          return row<Member>({
            ...rows[0],
            userId: userId ?? rows[0].userId,
            email: "1239220048@student.uinsgd.ac.id",
          });
        }
      } catch (e) {
        console.error("Gagal query mbr-alya", e);
      }
      return {
        id: "mbr-alya",
        name: name ?? "Alya Nurul Fatimah",
        initials: "AN",
        email: "1239220048@student.uinsgd.ac.id",
        role: "anggota",
        divisionId: "div-redaksi",
        position: "Penulis & Kontributor",
        bio: "Mahasiswa Ekonomi Syariah & Penulis Berita.",
        avatarUrl: image ?? "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
        joinedAt: "2024-01-01",
        xp: 850,
        streak: 7,
        badges: ["bdg-top-writer"],
        angkatan: 2022,
        nimSuffix: "0048",
        avatarEmoji: "✍️",
        accentHue: 200,
      } as unknown as Member;
    }

    // 1. userId match — fast path, no writes needed.
    if (userId) {
      const rows = await client()
        .select()
        .from(schema.members)
        .where(eq(schema.members.userId, userId))
        .limit(1);
      if (rows[0]) return row<Member>(rows[0]);
    }

    // 2. email match — link userId on the way out so step 1 catches it next request.
    if (normEmail) {
      const rows = await client()
        .select()
        .from(schema.members)
        .where(ilike(schema.members.email, normEmail))
        .limit(1);
      if (rows[0]) {
        if (userId && !rows[0].userId) {
          await client()
            .update(schema.members)
            .set({ userId })
            .where(eq(schema.members.id, rows[0].id));
          return row<Member>({ ...rows[0], userId });
        }
        return row<Member>(rows[0]);
      }
    }

    // Belum terdaftar — catat sebagai pendaftar baru yang menunggu
    // persetujuan admin. Tidak ada pencocokan otomatis berdasarkan nama
    // agar akun orang lain tidak bisa "mengklaim" data anggota.
    if (email) {
      await addPendingMember({
        userId,
        email,
        name: name ?? email,
        image: image ?? undefined,
        at: new Date().toISOString(),
      }).catch(() => undefined);
    }
    return {
      id: `${PENDING_PREFIX}${email ?? "anon"}`,
      userId: userId ?? null,
      name: name ?? email ?? "Pengguna baru",
      initials: initialsFromName(name ?? email ?? "?"),
      email: email ?? "",
      role: "monitoring",
      divisionId: "",
      position: "Menunggu persetujuan admin",
      joinedAt: new Date().toISOString().slice(0, 10),
      bio: null,
      xp: 0,
      streak: 0,
      badges: [],
      angkatan: new Date().getFullYear(),
      nimSuffix: "",
      avatarEmoji: "",
      avatarUrl: image ?? null,
      accentHue: 180,
    } as unknown as Member;
  } catch {
    // Saat build (tanpa request) pakai data contoh; saat runtime jangan
    // pernah memberi akses admin bila terjadi galat.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      return fixtures.getCurrentMember();
    }
    return guestMember();
  }
}

/** Pengguna yang belum masuk (hanya untuk halaman publik). */
function guestMember(): Member {
  return {
    id: GUEST_ID,
    userId: null,
    name: "Tamu",
    initials: "T",
    email: "",
    role: "monitoring",
    divisionId: "",
    position: "Belum masuk",
    joinedAt: new Date().toISOString().slice(0, 10),
    bio: null,
    xp: 0,
    streak: 0,
    badges: [],
    angkatan: new Date().getFullYear(),
    nimSuffix: "",
    avatarEmoji: "",
    accentHue: 180,
  } as unknown as Member;
}

/* ------------------------------------------------------------------ */
/* Pendaftar baru (menunggu persetujuan admin)                         */
/* ------------------------------------------------------------------ */

const PENDING_KEY = "pending_members";

export async function listPendingMembers(): Promise<PendingMember[]> {
  try {
    const v = await getSiteSetting(PENDING_KEY);
    return Array.isArray(v) ? (v as PendingMember[]) : [];
  } catch {
    return [];
  }
}

export async function addPendingMember(p: PendingMember): Promise<void> {
  const list = await listPendingMembers();
  const email = p.email.toLowerCase();
  if (list.some((x) => x.email.toLowerCase() === email)) return;
  await setSiteSetting(PENDING_KEY, [...list, { ...p, email }]);
}

export async function removePendingMember(email: string): Promise<void> {
  const list = await listPendingMembers();
  await setSiteSetting(
    PENDING_KEY,
    list.filter((x) => x.email.toLowerCase() !== email.toLowerCase()),
  );
}

export async function confirmPendingMember(
  email: string,
  role: Member["role"] = "anggota",
  position?: string,
): Promise<Member | null> {
  const pending = await listPendingMembers();
  const target = pending.find((p) => p.email.toLowerCase() === email.toLowerCase());
  if (!target) return null;
  // Divisi diambil dari database (id "div-humas-eksyar" belum tentu ada → gagal FK).
  const divisions = await listDivisions();
  const divisionId =
    divisions.find((d) => d.id === "div-humas-eksyar")?.id ?? divisions[0]?.id ?? "div-humas-eksyar";
  const newMember = await createMember({
    name: target.name || email.split("@")[0],
    email: target.email,
    role: role || "anggota",
    divisionId,
    position: position || "Anggota Eksyar",
    angkatan: new Date().getFullYear(),
    nimSuffix: "0000",
    avatarEmoji: "",
  });
  if (target.userId) {
    await updateMember(newMember.id, {
      userId: target.userId,
      avatarUrl: target.image ?? null,
    });
  }
  await removePendingMember(email);
  return newMember;
}

function initialsFromName(name: string): string {
  const parts = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "");
  const out = parts.join("");
  return out || name.slice(0, 2).toUpperCase();
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

export async function listContents(opts?: {
  status?: ContentStatus | ContentStatus[];
  divisionId?: ID;
  authorId?: ID;
  rubric?: string;
  search?: string;
}): Promise<ContentItem[]> {
  try {
    const filters = [];
    if (opts?.status) {
      const set = Array.isArray(opts.status) ? opts.status : [opts.status];
      filters.push(inArray(schema.contents.status, set));
    }
    if (opts?.divisionId) {
      filters.push(eq(schema.contents.divisionId, opts.divisionId));
    }
    if (opts?.authorId) {
      filters.push(eq(schema.contents.authorId, opts.authorId));
    }
    if (opts?.rubric) {
      filters.push(eq(schema.contents.rubric, opts.rubric));
    }
    if (opts?.search) {
      const q = `%${opts.search}%`;
      filters.push(
        or(ilike(schema.contents.title, q), ilike(schema.contents.caption, q))!,
      );
    }
    const query = client()
      .select()
      .from(schema.contents)
      .orderBy(desc(schema.contents.updatedAt));
    const [rows, seedRows] = await Promise.all([
      filters.length ? query.where(and(...filters)) : query,
      fixtures.listContents(opts),
    ]);
    const seedByIdOrSlug = new Map<string, ContentItem>();
    for (const s of seedRows) {
      seedByIdOrSlug.set(s.id, s);
      seedByIdOrSlug.set(s.slug, s);
    }
    const dbItems = rows.map((r) =>
      withSeed(
        row<ContentItem>(r),
        seedByIdOrSlug.get(String(r.id)) ?? seedByIdOrSlug.get(String(r.slug)),
      ),
    );
    const seen = new Set(dbItems.flatMap((c) => [c.id, c.slug]));
    for (const s of seedRows) {
      if (!seen.has(s.id) && !seen.has(s.slug)) {
        dbItems.push(s);
        seen.add(s.id);
        seen.add(s.slug);
      }
    }
    return dbItems;
  } catch {
    return fixtures.listContents(opts);
  }
}

/**
 * Lengkapi baris DB dengan data arsip (fixtures): foto bila kosong, dan isi
 * artikel versi panjang bila yang tersimpan masih versi ringkas lama
 * (belum pernah ditulis ulang di CMS).
 */
function withSeed(item: ContentItem, seed: ContentItem | null | undefined): ContentItem {
  if (!seed) return item;
  let out = item;
  if ((!out.mediaIds || out.mediaIds.length === 0) && seed.mediaIds?.length) {
    out = { ...out, mediaIds: seed.mediaIds };
  }
  const dbLen = out.body?.trim().length ?? 0;
  const seedLen = seed.body?.trim().length ?? 0;
  if (seedLen > 0 && seedLen > dbLen * 2) out = { ...out, body: seed.body };
  return out;
}

export async function getContent(id: ID): Promise<ContentItem | null> {
  try {
    const rows = await client()
      .select()
      .from(schema.contents)
      .where(eq(schema.contents.id, id))
      .limit(1);
    if (rows[0]) {
      return withSeed(row<ContentItem>(rows[0]), await fixtures.getContent(id));
    }
    return fixtures.getContent(id);
  } catch {
    return fixtures.getContent(id);
  }
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export async function listMedia(opts?: {
  tag?: string;
  search?: string;
  aspect?: MediaAsset["aspect"];
}): Promise<MediaAsset[]> {
  try {
    const filters = [];
    if (opts?.tag) {
      filters.push(drizzleSql`${schema.media.tags} ? ${opts.tag}`);
    }
    if (opts?.aspect) {
      filters.push(eq(schema.media.aspect, opts.aspect));
    }
    if (opts?.search) {
      filters.push(ilike(schema.media.alt, `%${opts.search}%`));
    }
    const query = client()
      .select()
      .from(schema.media)
      .orderBy(desc(schema.media.uploadedAt));
    const [rows, seedMedia] = await Promise.all([
      filters.length ? query.where(and(...filters)) : query,
      fixtures.listMedia(opts),
    ]);
    const seedById = new Map(seedMedia.map((m) => [m.id, m]));
    const dbMedia = rows.map((r, idx) => {
      const m = row<MediaAsset>(r);
      if (m.url.includes("images.unsplash.com") && seedMedia.length > 0) {
        const replacement = seedById.get(m.id) ?? seedMedia[idx % seedMedia.length];
        return {
          ...m,
          url: replacement.url,
          alt: m.alt.includes("kampus") || m.alt.includes("pembicara") || m.alt.includes("business camp") ? replacement.alt : m.alt,
        };
      }
      return m;
    });
    const seen = new Set(dbMedia.map((m) => m.id));
    for (const s of seedMedia) {
      if (!seen.has(s.id)) {
        dbMedia.push(s);
        seen.add(s.id);
      }
    }
    return dbMedia;
  } catch {
    return fixtures.listMedia(opts);
  }
}

/** Simpan aset media baru (mis. foto hasil impor Instagram). */
export async function createMedia(input: Omit<MediaAsset, "id" | "uploadedAt"> & { id?: ID }): Promise<MediaAsset> {
  const asset: MediaAsset = {
    ...input,
    id: input.id ?? `med-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    uploadedAt: new Date().toISOString(),
  };
  await client().insert(schema.media).values(asset).onConflictDoNothing();
  return asset;
}

export async function getMedia(id: ID): Promise<MediaAsset | null> {
  try {
    const rows = await client()
      .select()
      .from(schema.media)
      .where(eq(schema.media.id, id))
      .limit(1);
    if (rows[0]) {
      const m = row<MediaAsset>(rows[0]);
      if (m.url.includes("images.unsplash.com")) {
        const seedMatch = await fixtures.getMedia(id);
        const allSeed = await fixtures.listMedia();
        const fallback = seedMatch ?? allSeed[0];
        if (fallback) return { ...m, url: fallback.url };
      }
      return m;
    }
    return fixtures.getMedia(id);
  } catch {
    return fixtures.getMedia(id);
  }
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

export async function listEvents(opts?: {
  divisionId?: ID;
  fromDate?: string;
  toDate?: string;
  category?: Event["category"];
}): Promise<Event[]> {
  try {
    const filters = [];
    if (opts?.divisionId) {
      filters.push(eq(schema.events.divisionId, opts.divisionId));
    }
    if (opts?.fromDate) {
      filters.push(drizzleSql`${schema.events.startsAt} >= ${opts.fromDate}`);
    }
    if (opts?.toDate) {
      filters.push(drizzleSql`${schema.events.startsAt} <= ${opts.toDate}`);
    }
    if (opts?.category) {
      filters.push(eq(schema.events.category, opts.category));
    }
    const query = client()
      .select()
      .from(schema.events)
      .orderBy(asc(schema.events.startsAt));
    const [rows, seedEvents] = await Promise.all([
      filters.length ? query.where(and(...filters)) : query,
      fixtures.listEvents(opts),
    ]);
    const dbEvents = rows.map((r) => row<Event>(r));
    // Kegiatan bawaan yang dihapus tim lewat CMS tidak ditampilkan lagi.
    const hidden = new Set(await hiddenEventIds());
    const seen = new Set([...dbEvents.flatMap((e) => [e.id, e.slug]), ...hidden]);
    for (const s of seedEvents) {
      if (!seen.has(s.id) && !seen.has(s.slug)) {
        dbEvents.push(s);
        seen.add(s.id);
        seen.add(s.slug);
      }
    }
    return dbEvents.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  } catch {
    return fixtures.listEvents(opts);
  }
}

const HIDDEN_EVENTS_KEY = "hidden_event_ids";

async function hiddenEventIds(): Promise<string[]> {
  const v = await getSiteSetting(HIDDEN_EVENTS_KEY).catch(() => null);
  return Array.isArray(v) ? (v as string[]) : [];
}

export type EventInput = Pick<Event, "title" | "description" | "location" | "isOnline" | "startsAt" | "endsAt" | "category">;

/** Tambah kegiatan baru dari CMS. */
export async function createEvent(input: EventInput, coordinatorId: ID, divisionId: ID): Promise<Event> {
  const id = `evt-${slugify(input.title).slice(0, 40) || "kegiatan"}-${Date.now().toString(36).slice(-5)}`;
  const inserted = await client()
    .insert(schema.events)
    .values({ id, slug: id, divisionId, coordinatorId, rsvpIds: [], checkedInIds: [], contentIds: [], ...input })
    .returning();
  return row<Event>(inserted[0]);
}

/**
 * Ubah kegiatan. Kegiatan bawaan (belum ada di database) disalin dulu ke
 * database dengan id yang sama, sehingga versi baru menggantikannya.
 */
export async function updateEvent(id: ID, patch: Partial<EventInput>): Promise<Event | null> {
  const current = await getEvent(id);
  if (!current) return null;
  const next = { ...current, ...patch };
  const values = {
    title: next.title, slug: next.slug, description: next.description ?? "", divisionId: next.divisionId,
    location: next.location, isOnline: next.isOnline, startsAt: next.startsAt, endsAt: next.endsAt,
    category: next.category, capacity: next.capacity ?? null, rsvpIds: next.rsvpIds ?? [],
    checkedInIds: (next as { checkedInIds?: string[] }).checkedInIds ?? [], coverMediaId: next.coverMediaId ?? null,
    coordinatorId: next.coordinatorId, contentIds: next.contentIds ?? [],
  };
  const saved = await client()
    .insert(schema.events)
    .values({ id, ...values })
    .onConflictDoUpdate({ target: schema.events.id, set: values })
    .returning();
  return row<Event>(saved[0]);
}

/** Hapus kegiatan; kegiatan bawaan disembunyikan supaya tidak muncul lagi. */
export async function deleteEvent(id: ID): Promise<void> {
  await client().delete(schema.events).where(eq(schema.events.id, id));
  if (await fixtures.getEvent(id)) {
    const hidden = await hiddenEventIds();
    if (!hidden.includes(id)) await setSiteSetting(HIDDEN_EVENTS_KEY, [...hidden, id]);
  }
}

export async function getEvent(id: ID): Promise<Event | null> {
  try {
    const rows = await client()
      .select()
      .from(schema.events)
      .where(eq(schema.events.id, id))
      .limit(1);
    if (rows[0]) return row<Event>(rows[0]);
    if ((await hiddenEventIds()).includes(id)) return null;
    return fixtures.getEvent(id);
  } catch {
    return fixtures.getEvent(id);
  }
}

/* ------------------------------------------------------------------ */
/* Badges + Quests                                                     */
/* ------------------------------------------------------------------ */

export async function listBadges(): Promise<Badge[]> {
  try {
    const tierOrder = drizzleSql`CASE ${schema.badges.tier}
      WHEN 'legendary' THEN 0
      WHEN 'platinum' THEN 1
      WHEN 'gold' THEN 2
      WHEN 'silver' THEN 3
      WHEN 'bronze' THEN 4
      ELSE 5 END`;
    const rows = await client()
      .select()
      .from(schema.badges)
      .orderBy(tierOrder);
    return rows.map((r) => row<Badge>(r));
  } catch {
    return fixtures.listBadges();
  }
}

export async function getBadge(id: ID): Promise<Badge | null> {
  try {
    const rows = await client()
      .select()
      .from(schema.badges)
      .where(eq(schema.badges.id, id))
      .limit(1);
    return rows[0] ? row<Badge>(rows[0]) : null;
  } catch {
    return fixtures.getBadge(id);
  }
}

export async function listQuests(): Promise<Quest[]> {
  try {
    const rows = await client().select().from(schema.quests);
    return rows.map((r) => row<Quest>(r));
  } catch {
    return fixtures.listQuests();
  }
}

/* ------------------------------------------------------------------ */
/* Notifications + XP                                                  */
/* ------------------------------------------------------------------ */

export async function listNotifications(
  memberId: ID,
): Promise<NotificationItem[]> {
  try {
    const rows = await client()
      .select()
      .from(schema.notifications)
      .where(eq(schema.notifications.memberId, memberId))
      .orderBy(desc(schema.notifications.at));
    return rows.map((r) => row<NotificationItem>(r));
  } catch {
    return fixtures.listNotifications(memberId);
  }
}

export async function getWeeklyDigest(): Promise<WeeklyDigest> {
  try {
    const rows = await client()
      .select()
      .from(schema.weeklyDigests)
      .orderBy(desc(schema.weeklyDigests.generatedAt))
      .limit(1);
    if (rows[0]) return row<WeeklyDigest>(rows[0]);
    return fixtures.getWeeklyDigest();
  } catch {
    return fixtures.getWeeklyDigest();
  }
}

export async function listXPLogs(memberId: ID): Promise<XPLog[]> {
  try {
    const rows = await client()
      .select()
      .from(schema.xpLogs)
      .where(eq(schema.xpLogs.memberId, memberId))
      .orderBy(desc(schema.xpLogs.at));
    return rows.map((r) => row<XPLog>(r));
  } catch {
    return fixtures.listXPLogs(memberId);
  }
}

/* ------------------------------------------------------------------ */
/* Caption templates + Leaderboards                                    */
/* ------------------------------------------------------------------ */

export async function listCaptionTemplates(): Promise<CaptionTemplate[]> {
  try {
    const rows = await client().select().from(schema.captionTemplates);
    return rows.map((r) => row<CaptionTemplate>(r));
  } catch {
    return fixtures.listCaptionTemplates();
  }
}

export async function listLeaderboard(): Promise<Member[]> {
  try {
    const rows = await client()
      .select()
      .from(schema.members)
      .orderBy(desc(schema.members.xp));
    return rows.map((r) => row<Member>(r));
  } catch {
    return fixtures.listLeaderboard();
  }
}

export async function listDivisionLeaderboard(): Promise<
  Array<{
    division: Division;
    totalXP: number;
    postCount: number;
    engagementRate: number;
  }>
> {
  const [divs, mbrs, posts] = await Promise.all([
    listDivisions(),
    listMembers(),
    listContents({ status: "published" }),
  ]);
  const map = new Map<
    ID,
    { totalXP: number; postCount: number; eng: number; engN: number }
  >();
  for (const m of mbrs) {
    const cur =
      map.get(m.divisionId) ??
      { totalXP: 0, postCount: 0, eng: 0, engN: 0 };
    cur.totalXP += m.xp;
    map.set(m.divisionId, cur);
  }
  for (const c of posts) {
    const cur = map.get(c.divisionId);
    if (!cur) continue;
    cur.postCount += 1;
    if (c.metrics) {
      cur.eng += c.metrics.engagementRate;
      cur.engN += 1;
    }
  }
  return divs
    .map((d) => {
      const v = map.get(d.id) ?? { totalXP: 0, postCount: 0, eng: 0, engN: 0 };
      return {
        division: d,
        totalXP: v.totalXP,
        postCount: v.postCount,
        engagementRate: v.engN > 0 ? v.eng / v.engN : 0,
      };
    })
    .sort((a, b) => b.totalXP - a.totalXP);
}

/* ------------------------------------------------------------------ */
/* Caption versions                                                    */
/* ------------------------------------------------------------------ */

export async function listCaptionVersions(
  contentId: ID,
): Promise<CaptionVersion[]> {
  const rows = await client()
    .select()
    .from(schema.captionVersions)
    .where(eq(schema.captionVersions.contentId, contentId))
    .orderBy(desc(schema.captionVersions.createdAt));
  return rows.map((r) => row<CaptionVersion>(r));
}

export async function createCaptionVersion(input: {
  contentId: ID;
  caption: string;
  hashtags?: string;
  captionStyle?: string | null;
  source?: CaptionVersionSource;
  note?: string;
  authorId?: ID | null;
}): Promise<CaptionVersion> {
  const id = `cvr-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const createdAt = new Date().toISOString();
  const insertRow = {
    id,
    contentId: input.contentId,
    caption: input.caption,
    hashtags: input.hashtags ?? "",
    captionStyle: input.captionStyle ?? null,
    source: input.source ?? "manual",
    note: input.note ?? "",
    authorId: input.authorId ?? null,
    createdAt,
  };
  await client().insert(schema.captionVersions).values(insertRow);
  return row<CaptionVersion>(insertRow);
}

export async function restoreCaptionVersion(versionId: ID): Promise<{
  content: ContentItem;
  version: CaptionVersion;
} | null> {
  const verRows = await client()
    .select()
    .from(schema.captionVersions)
    .where(eq(schema.captionVersions.id, versionId))
    .limit(1);
  const ver = verRows[0];
  if (!ver) return null;

  const updatedAt = new Date().toISOString();
  await client()
    .update(schema.contents)
    .set({
      caption: ver.caption,
      hashtags: ver.hashtags,
      captionStyle: ver.captionStyle ?? null,
      updatedAt,
    })
    .where(eq(schema.contents.id, ver.contentId));

  const updated = await client()
    .select()
    .from(schema.contents)
    .where(eq(schema.contents.id, ver.contentId))
    .limit(1);
  if (!updated[0]) return null;

  await createCaptionVersion({
    contentId: ver.contentId,
    caption: ver.caption,
    hashtags: ver.hashtags,
    captionStyle: ver.captionStyle,
    source: "restore",
    note: `Restored from version ${versionId}`,
    authorId: ver.authorId,
  });

  return {
    content: row<ContentItem>(updated[0]),
    version: row<CaptionVersion>(ver),
  };
}

/* ------------------------------------------------------------------ */
/* Mutations                                                           */
/* ------------------------------------------------------------------ */

export interface ContentInput {
  title: string;
  rubric: ContentItem["rubric"];
  status?: ContentStatus;
  divisionId: ID;
  authorId: ID;
  body?: string;
  caption?: string;
  hashtags?: string;
  channels?: ContentItem["channels"];
  mediaIds?: ID[];
  scheduledFor?: string | null;
  captionStyle?: ContentItem["captionStyle"] | null;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export async function createContent(input: ContentInput): Promise<ContentItem> {
  const now = new Date().toISOString();
  const id = `cnt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const slug = slugify(input.title) || id;
  const inserted = await client()
    .insert(schema.contents)
    .values({
      id,
      title: input.title,
      slug,
      rubric: input.rubric,
      status: input.status ?? "draft",
      divisionId: input.divisionId,
      authorId: input.authorId,
      body: input.body ?? "",
      caption: input.caption ?? "",
      hashtags: input.hashtags ?? "",
      channels: input.channels ?? ["instagram"],
      mediaIds: input.mediaIds ?? [],
      scheduledFor: input.scheduledFor ?? null,
      publishedAt: null,
      approvers: [],
      waitingOn: [],
      metrics: null,
      captionStyle: input.captionStyle ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return row<ContentItem>(inserted[0]);
}

export interface ContentUpdate {
  title?: string;
  rubric?: ContentItem["rubric"];
  status?: ContentStatus;
  body?: string;
  caption?: string;
  hashtags?: string;
  channels?: ContentItem["channels"];
  mediaIds?: ID[];
  scheduledFor?: string | null;
  publishedAt?: string | null;
  captionStyle?: ContentItem["captionStyle"] | null;
}

export async function updateContent(
  id: ID,
  patch: ContentUpdate,
): Promise<ContentItem | null> {
  const set: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) set[k] = v;
  }
  if (patch.title !== undefined) set.slug = slugify(patch.title) || id;
  const updated = await client()
    .update(schema.contents)
    .set(set)
    .where(eq(schema.contents.id, id))
    .returning();
  return updated[0] ? row<ContentItem>(updated[0]) : null;
}

export async function deleteContent(id: ID): Promise<boolean> {
  const deleted = await client()
    .delete(schema.contents)
    .where(eq(schema.contents.id, id))
    .returning({ id: schema.contents.id });
  return deleted.length > 0;
}

export interface MemberInput {
  name: string;
  email: string;
  role?: Member["role"];
  divisionId: ID;
  position?: string;
  bio?: string;
  angkatan: number;
  nimSuffix: string;
  avatarEmoji?: string;
  accentHue?: number;
}

export async function createMember(input: MemberInput): Promise<Member> {
  // Akhiran acak supaya dua anggota bernama sama tidak bentrok id-nya.
  const id = `mbr-${slugify(input.name) || "anggota"}-${Date.now().toString(36).slice(-5)}`;
  const initials = input.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  const inserted = await client()
    .insert(schema.members)
    .values({
      id,
      name: input.name,
      initials,
      email: input.email,
      role: input.role ?? "anggota",
      divisionId: input.divisionId,
      position: input.position ?? "Anggota",
      joinedAt: new Date().toISOString(),
      bio: input.bio ?? null,
      xp: 0,
      streak: 0,
      badges: [],
      angkatan: input.angkatan,
      nimSuffix: input.nimSuffix,
      avatarEmoji: input.avatarEmoji ?? "👤",
      accentHue: input.accentHue ?? 180,
    })
    .returning();
  return row<Member>(inserted[0]);
}

export interface MemberUpdate {
  name?: string;
  email?: string;
  role?: Member["role"];
  divisionId?: ID;
  position?: string;
  bio?: string | null;
  angkatan?: number;
  nimSuffix?: string;
  avatarEmoji?: string;
  accentHue?: number;
  avatarUrl?: string | null;
  xp?: number;
  streak?: number;
  userId?: string | null;
}

export async function updateMember(
  id: ID,
  patch: MemberUpdate,
): Promise<Member | null> {
  const set: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) set[k] = v;
  }
  if (patch.name !== undefined) {
    set.initials = patch.name
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");
  }
  const updated = await client()
    .update(schema.members)
    .set(set)
    .where(eq(schema.members.id, id))
    .returning();
  return updated[0] ? row<Member>(updated[0]) : null;
}

export async function deleteMember(id: ID, reassignTo?: ID): Promise<boolean> {
  // Konten milik anggota yang dihapus dipindahkan ke admin yang menghapus,
  // karena kolom authorId di tabel contents wajib diisi.
  if (reassignTo && reassignTo !== id) {
    await client()
      .update(schema.contents)
      .set({ authorId: reassignTo })
      .where(eq(schema.contents.authorId, id));
    await client()
      .update(schema.media)
      .set({ uploaderId: reassignTo })
      .where(eq(schema.media.uploaderId, id));
    await client()
      .update(schema.events)
      .set({ coordinatorId: reassignTo })
      .where(eq(schema.events.coordinatorId, id));
  }
  const deleted = await client()
    .delete(schema.members)
    .where(eq(schema.members.id, id))
    .returning({ id: schema.members.id });
  return deleted.length > 0;
}

/**
 * Cari anggota dari email sesi. Tidak peka huruf besar/kecil, dan alias email
 * admin dipetakan ke akun admin (dulu alias Gmail ditolak di semua API).
 */
export async function findMemberByEmail(email: string): Promise<Member | null> {
  const target = canonicalMemberEmail(email);
  if (!target) return null;
  const rows = await client()
    .select()
    .from(schema.members)
    .where(drizzleSql`lower(${schema.members.email}) = ${target}`)
    .limit(1);
  let found = rows[0] ? row<Member>(rows[0]) : null;
  if (!found && isSuperAdminEmail(email)) {
    const byId = await client().select().from(schema.members).where(eq(schema.members.id, "mbr-ridwan")).limit(1);
    found = byId[0] ? row<Member>(byId[0]) : null;
  }
  if (found && isSuperAdminEmail(email)) found = { ...found, role: "admin" };
  return found;
}

/* ------------------------------------------------------------------ */
/* Holidays / calendar dates                                           */
/* ------------------------------------------------------------------ */

import type { Holiday } from "@/lib/fixtures/holidays";

export async function listHolidays(opts?: {
  from?: Date;
  to?: Date;
  kind?: Holiday["kind"][];
}): Promise<Holiday[]> {
  try {
    const conditions = [];
    if (opts?.from) {
      conditions.push(
        drizzleSql`${schema.holidays.date} >= ${opts.from.toISOString().slice(0, 10)}`,
      );
    }
    if (opts?.to) {
      conditions.push(
        drizzleSql`${schema.holidays.date} <= ${opts.to.toISOString().slice(0, 10)}`,
      );
    }
    if (opts?.kind && opts.kind.length > 0) {
      conditions.push(inArray(schema.holidays.kind, opts.kind));
    }

    const rows = await client()
      .select()
      .from(schema.holidays)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(asc(schema.holidays.date));

    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      date: r.date,
      kind: r.kind as Holiday["kind"],
      description: r.description,
      hijriahLabel: r.hijriahLabel ?? undefined,
      emoji: r.emoji ?? undefined,
    }));
  } catch {
    return fixtures.listHolidays(opts);
  }
}

/* ------------------------------------------------------------------ */
/* Site settings / bio config                                          */
/* ------------------------------------------------------------------ */

import { type BioConfig, defaultBioConfig } from "@/lib/fixtures/bio";

export async function getBioConfig(): Promise<BioConfig> {
  try {
    const rows = await client()
      .select()
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.key, "bio"))
      .limit(1);
    if (!rows[0] || !rows[0].value || typeof rows[0].value !== "object") {
      return defaultBioConfig;
    }
    const stored = rows[0].value as Partial<BioConfig>;
    const storedLinks = Array.isArray(stored.links) ? stored.links : [];
    const seenIds = new Set(storedLinks.map((l) => l.id));
    const mergedLinks = [
      ...storedLinks,
      ...defaultBioConfig.links.filter((l) => !seenIds.has(l.id)),
    ];
    const storedMag = Array.isArray(stored.magazineIssues)
      ? stored.magazineIssues
      : [];
    return {
      ...defaultBioConfig,
      ...stored,
      links: mergedLinks,
      magazineIssues:
        storedMag.length > 0 ? storedMag : defaultBioConfig.magazineIssues,
    };
  } catch {
    return defaultBioConfig;
  }
}

export async function setBioConfig(value: BioConfig): Promise<BioConfig> {
  const now = new Date().toISOString();
  await client()
    .insert(schema.siteSettings)
    .values({ key: "bio", value, updatedAt: now })
    .onConflictDoUpdate({
      target: schema.siteSettings.key,
      set: { value, updatedAt: now },
    });
  return value;
}

export async function getBrandingConfig(): Promise<BrandingConfig> {
  try {
    const rows = await client()
      .select()
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.key, "branding"))
      .limit(1);
    if (!rows[0]) return defaultBrandingConfig;
    return { ...defaultBrandingConfig, ...(rows[0].value as Partial<BrandingConfig>) };
  } catch {
    return defaultBrandingConfig;
  }
}

export async function setBrandingConfig(value: BrandingConfig): Promise<BrandingConfig> {
  const now = new Date().toISOString();
  await client()
    .insert(schema.siteSettings)
    .values({ key: "branding", value, updatedAt: now })
    .onConflictDoUpdate({
      target: schema.siteSettings.key,
      set: { value, updatedAt: now },
    });
  return value;
}

/**
 * Konten website publik prodi (/prodi). Disimpan apa adanya; validasi &
 * penggabungan dengan data awal dilakukan di `lib/site/get-site.ts`.
 */
export async function getWebsiteContent(): Promise<unknown> {
  try {
    const rows = await client()
      .select()
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.key, "website"))
      .limit(1);
    return rows[0]?.value ?? null;
  } catch {
    return null;
  }
}

export async function setWebsiteContent(value: Record<string, unknown>): Promise<Record<string, unknown>> {
  const now = new Date().toISOString();
  await client()
    .insert(schema.siteSettings)
    .values({ key: "website", value, updatedAt: now })
    .onConflictDoUpdate({
      target: schema.siteSettings.key,
      set: { value, updatedAt: now },
    });
  return value;
}

/* ------------------------------------------------------------------ */
/* Rubrics                                                             */
/* ------------------------------------------------------------------ */

function toRubric(r: typeof schema.rubrics.$inferSelect): Rubric {
  return {
    id: r.id,
    slug: r.slug,
    label: r.label,
    description: r.description,
    emoji: r.emoji,
    isActive: r.isActive,
    sortOrder: r.sortOrder,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export async function listRubrics({
  includeInactive = false,
}: { includeInactive?: boolean } = {}): Promise<Rubric[]> {
  try {
    const [rows, seedRubrics] = await Promise.all([
      includeInactive
        ? client().select().from(schema.rubrics).orderBy(asc(schema.rubrics.sortOrder))
        : client()
            .select()
            .from(schema.rubrics)
            .where(eq(schema.rubrics.isActive, true))
            .orderBy(asc(schema.rubrics.sortOrder)),
      fixtures.listRubrics({ includeInactive }),
    ]);
    const dbRubrics = rows.map(toRubric);
    const seen = new Set(dbRubrics.flatMap((r) => [r.id, r.slug]));
    for (const s of seedRubrics) {
      if (!seen.has(s.id) && !seen.has(s.slug)) {
        dbRubrics.push(s);
        seen.add(s.id);
        seen.add(s.slug);
      }
    }
    return dbRubrics.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch {
    return fixtures.listRubrics({ includeInactive });
  }
}

export async function getRubric(idOrSlug: ID): Promise<Rubric | null> {
  try {
    const rows = await client()
      .select()
      .from(schema.rubrics)
      .where(or(eq(schema.rubrics.id, idOrSlug), eq(schema.rubrics.slug, idOrSlug)))
      .limit(1);
    if (rows[0]) return toRubric(rows[0]);
    return fixtures.getRubric(idOrSlug);
  } catch {
    return fixtures.getRubric(idOrSlug);
  }
}

export interface RubricInput {
  slug: string;
  label: string;
  description?: string;
  emoji?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export async function createRubric(input: RubricInput): Promise<Rubric> {
  const now = new Date().toISOString();
  const id = `rub-${input.slug.replace(/[^a-z0-9-]+/gi, "-").toLowerCase()}-${Date.now().toString(36)}`;
  const inserted = await client()
    .insert(schema.rubrics)
    .values({
      id,
      slug: input.slug,
      label: input.label,
      description: input.description ?? "",
      emoji: input.emoji ?? null,
      sortOrder: input.sortOrder ?? 99,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return toRubric(inserted[0]);
}

export interface RubricUpdate {
  slug?: string;
  label?: string;
  description?: string;
  emoji?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export async function updateRubric(id: ID, patch: RubricUpdate): Promise<Rubric | null> {
  const set: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) set[k] = v;
  }
  const updated = await client()
    .update(schema.rubrics)
    .set(set)
    .where(eq(schema.rubrics.id, id))
    .returning();
  return updated[0] ? toRubric(updated[0]) : null;
}

export async function deleteRubric(id: ID): Promise<boolean> {
  const deleted = await client()
    .delete(schema.rubrics)
    .where(eq(schema.rubrics.id, id))
    .returning({ id: schema.rubrics.id });
  return deleted.length > 0;
}

/* ------------------------------------------------------------------ */
/* Content comments (Tier 2)                                          */
/* ------------------------------------------------------------------ */

export async function listContentComments(
  contentId: ID,
): Promise<ContentComment[]> {
  const rows = await client()
    .select()
    .from(schema.contentComments)
    .where(eq(schema.contentComments.contentId, contentId))
    .orderBy(asc(schema.contentComments.createdAt));
  return rows.map((r) => row<ContentComment>(r));
}

export async function createContentComment(input: {
  contentId: ID;
  authorId: ID;
  body: string;
}): Promise<ContentComment> {
  const now = new Date().toISOString();
  const newRow = {
    id: `cmt-${crypto.randomUUID().slice(0, 8)}`,
    contentId: input.contentId,
    authorId: input.authorId,
    body: input.body,
    resolvedAt: null,
    createdAt: now,
  };
  const inserted = await client()
    .insert(schema.contentComments)
    .values(newRow)
    .returning();
  return row<ContentComment>(inserted[0]);
}

export async function updateContentComment(
  id: ID,
  patch: Partial<Pick<ContentComment, "body" | "resolvedAt">>,
): Promise<ContentComment | null> {
  const set: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) set[k] = v;
  }
  if (Object.keys(set).length === 0) {
    const rows = await client()
      .select()
      .from(schema.contentComments)
      .where(eq(schema.contentComments.id, id))
      .limit(1);
    return rows[0] ? row<ContentComment>(rows[0]) : null;
  }
  const updated = await client()
    .update(schema.contentComments)
    .set(set)
    .where(eq(schema.contentComments.id, id))
    .returning();
  return updated[0] ? row<ContentComment>(updated[0]) : null;
}

export async function deleteContentComment(id: ID): Promise<boolean> {
  const deleted = await client()
    .delete(schema.contentComments)
    .where(eq(schema.contentComments.id, id))
    .returning({ id: schema.contentComments.id });
  return deleted.length > 0;
}

/* ------------------------------------------------------------------ */
/* Content autosave drafts (Tier 2)                                   */
/* ------------------------------------------------------------------ */

export async function getContentDraft(
  contentId: ID,
): Promise<ContentDraft | null> {
  const rows = await client()
    .select()
    .from(schema.contentDrafts)
    .where(eq(schema.contentDrafts.contentId, contentId))
    .limit(1);
  return rows[0] ? row<ContentDraft>(rows[0]) : null;
}

export async function saveContentDraft(input: {
  contentId: ID;
  body: string;
  caption: string;
  hashtags: string;
  authorId: ID | null;
}): Promise<ContentDraft> {
  const now = new Date().toISOString();
  const values = {
    contentId: input.contentId,
    body: input.body,
    caption: input.caption,
    hashtags: input.hashtags,
    authorId: input.authorId,
    savedAt: now,
  };
  const inserted = await client()
    .insert(schema.contentDrafts)
    .values(values)
    .onConflictDoUpdate({
      target: schema.contentDrafts.contentId,
      set: {
        body: values.body,
        caption: values.caption,
        hashtags: values.hashtags,
        authorId: values.authorId,
        savedAt: values.savedAt,
      },
    })
    .returning();
  return row<ContentDraft>(inserted[0]);
}

export async function clearContentDraft(contentId: ID): Promise<boolean> {
  const deleted = await client()
    .delete(schema.contentDrafts)
    .where(eq(schema.contentDrafts.contentId, contentId))
    .returning({ contentId: schema.contentDrafts.contentId });
  return deleted.length > 0;
}

/* ------------------------------------------------------------------ */
/* Pengaturan generik (siteSettings)                                   */
/* ------------------------------------------------------------------ */

export async function getSiteSetting(key: string): Promise<unknown> {
  try {
    const rows = await client().select().from(schema.siteSettings).where(eq(schema.siteSettings.key, key)).limit(1);
    return rows[0]?.value ?? null;
  } catch {
    return fixtures.getSiteSetting(key);
  }
}

export async function setSiteSetting<T>(key: string, value: T): Promise<T> {
  const now = new Date().toISOString();
  await client()
    .insert(schema.siteSettings)
    .values({ key, value, updatedAt: now })
    .onConflictDoUpdate({ target: schema.siteSettings.key, set: { value, updatedAt: now } });
  return value;
}

/* ------------------------------------------------------------------ */
/* Formulir publik & statistik kunjungan                               */
/* ------------------------------------------------------------------ */

/**
 * Buat tabel formulir & kunjungan bila belum ada, agar fitur jalan tanpa
 * menunggu `pnpm db:push` (struktur sama dengan schema.ts).
 */
let tablesReady: Promise<void> | null = null;
function ensureFormTables(): Promise<void> {
  tablesReady ??= (async () => {
    await client().execute(drizzleSql`CREATE TABLE IF NOT EXISTS "submissions" (
      "id" text PRIMARY KEY NOT NULL,
      "type" text NOT NULL,
      "status" text DEFAULT 'baru' NOT NULL,
      "data" jsonb NOT NULL,
      "note" text DEFAULT '' NOT NULL,
      "published" boolean DEFAULT false NOT NULL,
      "refId" text,
      "createdAt" text NOT NULL,
      "updatedAt" text NOT NULL
    )`);
    await client().execute(drizzleSql`CREATE TABLE IF NOT EXISTS "pageViews" (
      "path" text NOT NULL,
      "day" text NOT NULL,
      "count" integer DEFAULT 0 NOT NULL,
      CONSTRAINT "pageViews_path_day_pk" PRIMARY KEY("path","day")
    )`);
  })().catch((err) => {
    tablesReady = null;
    throw err;
  });
  return tablesReady;
}

type SubmissionFilter = { type?: string; status?: string; refId?: string; published?: boolean; limit?: number };
type SubmissionPatch = Partial<Pick<import("./types").Submission, "status" | "note" | "published" | "data">>;

export async function createSubmission(input: {
  type: string;
  data: Record<string, unknown>;
  refId?: string | null;
}): Promise<import("./types").Submission> {
  await ensureFormTables();
  const now = new Date().toISOString();
  const row = {
    id: `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    type: input.type,
    status: "baru" as const,
    data: input.data,
    note: "",
    published: false,
    refId: input.refId ?? null,
    createdAt: now,
    updatedAt: now,
  };
  await client().insert(schema.submissions).values(row);
  return row;
}

export async function listSubmissions(f: SubmissionFilter = {}): Promise<import("./types").Submission[]> {
  try {
    await ensureFormTables();
    const where = [];
    if (f.type) where.push(eq(schema.submissions.type, f.type));
    if (f.status) where.push(eq(schema.submissions.status, f.status));
    if (f.refId) where.push(eq(schema.submissions.refId, f.refId));
    if (f.published !== undefined) where.push(eq(schema.submissions.published, f.published));
    const rows = await client()
      .select()
      .from(schema.submissions)
      .where(where.length ? and(...where) : undefined)
      .orderBy(desc(schema.submissions.createdAt))
      .limit(f.limit ?? 2000);
    return rows.map((r) => row<import("./types").Submission>(r));
  } catch {
    return fixtures.listSubmissions(f);
  }
}

export async function updateSubmission(id: ID, patch: SubmissionPatch): Promise<import("./types").Submission | null> {
  await ensureFormTables();
  const rows = await client()
    .update(schema.submissions)
    .set({ ...patch, updatedAt: new Date().toISOString() })
    .where(eq(schema.submissions.id, id))
    .returning();
  return rows[0] ? row<import("./types").Submission>(rows[0]) : null;
}

export async function deleteSubmission(id: ID): Promise<void> {
  await ensureFormTables();
  await client().delete(schema.submissions).where(eq(schema.submissions.id, id));
}

export async function recordPageView(path: string, day: string): Promise<void> {
  await ensureFormTables();
  await client()
    .insert(schema.pageViews)
    .values({ path, day, count: 1 })
    .onConflictDoUpdate({
      target: [schema.pageViews.path, schema.pageViews.day],
      set: { count: drizzleSql`${schema.pageViews.count} + 1` },
    });
}

export async function listPageViews(sinceDay: string): Promise<import("./types").PageViewRow[]> {
  try {
    await ensureFormTables();
    return await client()
      .select()
      .from(schema.pageViews)
      .where(drizzleSql`${schema.pageViews.day} >= ${sinceDay}`);
  } catch {
    return fixtures.listPageViews(sinceDay);
  }
}

/* ------------------------------------------------------------------ */
/* Edisi Buletin Mahasiswa                                             */
/* ------------------------------------------------------------------ */

let editionsReady: Promise<void> | null = null;
/** Buat tabel edisi bila belum ada (struktur sama dengan schema.ts). */
function ensureEditionsTable(): Promise<void> {
  editionsReady ??= client()
    .execute(drizzleSql`CREATE TABLE IF NOT EXISTS "editions" (
      "id" text PRIMARY KEY NOT NULL,
      "number" integer NOT NULL,
      "slug" text NOT NULL,
      "title" text NOT NULL,
      "description" text DEFAULT '' NOT NULL,
      "coverMediaId" text,
      "status" text DEFAULT 'draft' NOT NULL,
      "articles" jsonb DEFAULT '[]'::jsonb NOT NULL,
      "createdBy" text NOT NULL,
      "publishedAt" text,
      "createdAt" text NOT NULL,
      "updatedAt" text NOT NULL
    )`)
    .then(() => undefined)
    .catch((err) => {
      editionsReady = null;
      throw err;
    });
  return editionsReady;
}

export async function listEditions(): Promise<import("./types").Edition[]> {
  try {
    await ensureEditionsTable();
    const rows = await client().select().from(schema.editions).orderBy(desc(schema.editions.number));
    return rows.map((r) => row<import("./types").Edition>(r));
  } catch (err) {
    console.error("[editions] gagal membaca", err);
    return [];
  }
}

export async function getEdition(idOrSlug: string): Promise<import("./types").Edition | null> {
  await ensureEditionsTable();
  const rows = await client()
    .select()
    .from(schema.editions)
    .where(or(eq(schema.editions.id, idOrSlug), eq(schema.editions.slug, idOrSlug)))
    .limit(1);
  return rows[0] ? row<import("./types").Edition>(rows[0]) : null;
}

export async function createEdition(input: import("./types").EditionInput): Promise<import("./types").Edition> {
  await ensureEditionsTable();
  const now = new Date().toISOString();
  const rows = await client()
    .insert(schema.editions)
    .values({
      id: `edn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      number: input.number,
      slug: fixtures.editionSlug(input.number),
      title: input.title,
      description: input.description,
      coverMediaId: input.coverMediaId ?? null,
      status: input.status ?? "draft",
      articles: input.articles,
      createdBy: input.createdBy,
      publishedAt: input.status === "published" ? now : null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return row<import("./types").Edition>(rows[0]);
}

export async function updateEdition(id: string, patch: import("./types").EditionPatch): Promise<import("./types").Edition | null> {
  await ensureEditionsTable();
  const set: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  for (const [k, v] of Object.entries(patch)) if (v !== undefined) set[k] = v;
  if (patch.number !== undefined) set.slug = fixtures.editionSlug(patch.number);
  const rows = await client().update(schema.editions).set(set).where(eq(schema.editions.id, id)).returning();
  return rows[0] ? row<import("./types").Edition>(rows[0]) : null;
}
