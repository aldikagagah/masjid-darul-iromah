import { NextRequest, NextResponse } from "next/server";
import { findArticle } from "@/lib/articleStore";

interface ArticleRouteParams {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: NextRequest, { params }: ArticleRouteParams) {
  const { slug } = await params;
  const article = await findArticle(slug);

  if (!article) {
    return NextResponse.json({ error: "Artikel tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ data: article });
}
