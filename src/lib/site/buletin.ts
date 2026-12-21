/** Data Buletin Mahasiswa untuk website publik: edisi terbit + artikelnya. */
import { listEditions } from "@/lib/data/provider";
import type { ContentItem, Edition } from "@/lib/data/types";
import { isBuletinHmj, listPublishedNews } from "./content";

export type EditionWithArticles = Edition & {
  items: { item: ContentItem; author: string }[];
};

/** Edisi yang sudah terbit, terbaru dulu, hanya dengan artikel yang terbit. */
export async function publishedEditions(news?: ContentItem[]): Promise<EditionWithArticles[]> {
  const [editions, all] = await Promise.all([listEditions().catch(() => []), news ?? listPublishedNews()]);
  const byId = new Map(all.map((c) => [c.id, c]));
  return editions
    .filter((e) => e.status === "published")
    .map((e) => ({
      ...e,
      items: e.articles
        .map((a) => ({ item: byId.get(a.contentId), author: a.author }))
        .filter((x): x is { item: ContentItem; author: string } => Boolean(x.item)),
    }))
    .filter((e) => e.items.length > 0);
}

/** Peta id artikel → edisi & nama penulisnya, untuk halaman artikel dan kartu. */
export function editionIndex(editions: EditionWithArticles[]): Map<string, { edition: EditionWithArticles; author: string }> {
  const map = new Map<string, { edition: EditionWithArticles; author: string }>();
  for (const e of editions) for (const x of e.items) map.set(x.item.id, { edition: e, author: x.author });
  return map;
}

/** Artikel buletin yang tidak termasuk edisi mana pun (tulisan lepas). */
export function looseBuletin(news: ContentItem[], editions: EditionWithArticles[]): ContentItem[] {
  const inEdition = new Set(editions.flatMap((e) => e.items.map((x) => x.item.id)));
  return news.filter((n) => isBuletinHmj(n) && !inEdition.has(n.id));
}

export const cleanBuletinTitle = (t: string) => t.replace(/^\[(?:Buletin\s+Artikel\s+HMJ|Buletin\s+HMJ)\]\s*/i, "");
