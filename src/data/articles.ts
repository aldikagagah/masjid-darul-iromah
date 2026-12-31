import sanitizeHtml from "sanitize-html";
import { getArticles as getMockArticles } from "@/data/mockApi";
import { getArticleBySlugFromApi, getArticlesFromApi } from "@/data/articleApi";
import { getApiBaseUrl } from "@/lib/api";
import { IArticle } from "@/types";

const sanitizeArticle = (article: IArticle): IArticle => ({
  ...article,
  content: sanitizeHtml(article.content, {
    allowedTags: [
      "h2",
      "h3",
      "p",
      "br",
      "strong",
      "em",
      "ul",
      "ol",
      "li",
      "blockquote",
      "a",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto"],
  }),
});

export async function getArticles(): Promise<IArticle[]> {
  if (!getApiBaseUrl()) return getMockArticles();

  const articles = await getArticlesFromApi();
  return articles.map(sanitizeArticle);
}

export async function getArticleBySlug(slug: string): Promise<IArticle | null> {
  if (!getApiBaseUrl()) {
    const article = (await getMockArticles()).find((item) => item.slug === slug);
    return article ? sanitizeArticle(article) : null;
  }

  try {
    return sanitizeArticle(await getArticleBySlugFromApi(slug));
  } catch (error) {
    if (error instanceof Error && "status" in error && error.status === 404) {
      return null;
    }
    throw error;
  }
}

