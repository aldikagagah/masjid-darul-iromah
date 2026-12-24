import { getArticles } from "@/data/mockApi";
import { IArticle } from "@/types";

let articles: IArticle[] | null = null;

export async function getArticleStore(): Promise<IArticle[]> {
  if (!articles) articles = await getArticles();
  return articles;
}

export async function findArticle(slug: string): Promise<IArticle | undefined> {
  return (await getArticleStore()).find((article) => article.slug === slug);
}

export async function upsertArticle(article: IArticle): Promise<IArticle> {
  const store = await getArticleStore();
  const index = store.findIndex((item) => item.slug === article.slug);

  if (index >= 0) store[index] = article;
  else store.push(article);

  return article;
}
