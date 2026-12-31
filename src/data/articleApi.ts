import { apiFetch } from "@/lib/api";
import { IArticle } from "@/types";

const isArticle = (value: unknown): value is IArticle => {
  if (typeof value !== "object" || value === null) return false;
  const article = value as Record<string, unknown>;
  return (
    typeof article.id === "string" &&
    typeof article.title === "string" &&
    typeof article.slug === "string" &&
    typeof article.excerpt === "string" &&
    typeof article.content === "string" &&
    typeof article.author === "string" &&
    typeof article.category === "string" &&
    typeof article.publishedAt === "string"
  );
};

export async function getArticlesFromApi(): Promise<IArticle[]> {
  const articles = await apiFetch<unknown[]>("articles");
  if (!Array.isArray(articles) || !articles.every(isArticle)) {
    throw new Error("Respons artikel backend tidak sesuai contract");
  }
  return articles;
}

export async function getArticleBySlugFromApi(slug: string): Promise<IArticle> {
  const article = await apiFetch<unknown>(`articles/${encodeURIComponent(slug)}`);
  if (!isArticle(article)) {
    throw new Error("Respons detail artikel backend tidak sesuai contract");
  }
  return article;
}

