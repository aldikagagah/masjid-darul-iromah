import { NextRequest, NextResponse } from "next/server";
import { getArticleStore, upsertArticle } from "@/lib/articleStore";
import { IArticle } from "@/types";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const plainTextToParagraphHtml = (value: string) =>
  value
    .split(/\n\s*\n/)
    .map((paragraph) => `<p>${escapeHtml(paragraph.trim()).replace(/\n/g, "<br />")}</p>`)
    .join("");

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const isAuthorized = (request: NextRequest) => {
  const token = process.env.ARTICLES_ADMIN_TOKEN;
  if (!token) return null;

  const authorization = request.headers.get("authorization");
  return authorization === `Bearer ${token}`;
};

export async function GET() {
  return NextResponse.json({ data: await getArticleStore() });
}

export async function POST(request: NextRequest) {
  if (!process.env.ARTICLES_ADMIN_TOKEN) {
    return NextResponse.json(
      { error: "ARTICLES_ADMIN_TOKEN belum dikonfigurasi" },
      { status: 503 }
    );
  }

  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON tidak valid" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const requestedSlug = typeof body.slug === "string" ? body.slug : title;
  const slug = slugify(requestedSlug);

  if (!title || !excerpt || !content || !author || !category || !slug) {
    return NextResponse.json(
      { error: "title, slug, excerpt, content, author, dan category wajib diisi" },
      { status: 400 }
    );
  }

  const store = await getArticleStore();
  if (store.some((article) => article.slug === slug)) {
    return NextResponse.json({ error: "Slug sudah digunakan" }, { status: 409 });
  }

  const references = Array.isArray(body.references)
    ? body.references
        .filter(
          (item): item is { title: string; url: string } =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as { title?: unknown }).title === "string" &&
            typeof (item as { url?: unknown }).url === "string"
        )
        .map((item) => ({
          title: item.title.trim(),
          url: item.url.trim(),
        }))
        .filter((item) => item.title && /^https?:\/\//i.test(item.url))
    : undefined;

  const article: IArticle = {
    id: `ART-${Date.now()}`,
    title,
    slug,
    excerpt,
    content: plainTextToParagraphHtml(content),
    author,
    category,
    publishedAt:
      typeof body.publishedAt === "string" && body.publishedAt
        ? body.publishedAt
        : new Date().toISOString(),
    references,
  };

  await upsertArticle(article);
  return NextResponse.json({ data: article }, { status: 201 });
}
