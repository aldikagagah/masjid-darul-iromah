import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getArticles } from "@/data/mockApi";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = (await getArticles()).find((item) => item.slug === slug);

  if (!article) return {};

  return {
    title: `${article.title} | Masjid Darul Iqomah`,
    description: article.excerpt,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = (await getArticles()).find((item) => item.slug === slug);

  if (!article) notFound();

  const publishedDate = new Date(article.publishedAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#f7f8f5] pb-20 pt-32">
        <article className="mx-auto max-w-3xl px-4 sm:px-6">
          <Link
            href="/#articles"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary-800 hover:text-primary-900"
          >
            <ArrowLeft size={17} />
            Kembali ke artikel
          </Link>

          <header className="mt-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">
              {article.category}
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-primary-900 sm:text-5xl">
              {article.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-gray-600">{article.excerpt}</p>
            <div className="mt-6 flex flex-wrap gap-x-3 gap-y-1 border-y border-gray-200 py-4 text-sm text-gray-500">
              <span>{publishedDate}</span>
              <span aria-hidden="true">•</span>
              <span>{article.author}</span>
            </div>
          </header>

          <div
            className="article-content mt-10 text-[17px] leading-8 text-gray-700 [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-primary-900 [&_p]:mb-5 [&_em]:text-gray-500"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {article.references && article.references.length > 0 && (
            <aside className="mt-12 rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-primary-900">Referensi</h2>
              <ul className="mt-4 space-y-3">
                {article.references.map((reference) => (
                  <li key={reference.url}>
                    <a
                      href={reference.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-start gap-2 text-sm font-semibold text-primary-800 hover:text-primary-900"
                    >
                      <ExternalLink size={16} className="mt-0.5 shrink-0" />
                      {reference.title}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
