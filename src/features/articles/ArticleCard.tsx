import { IArticle } from "@/types";
import { Card } from "@/components/ui/Card";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface ArticleCardProps {
  article: IArticle;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const publishedDate = new Date(article.publishedAt);

  return (
    <Link
      href={`/artikel/${article.slug}`}
      className="group block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4"
      aria-label={`Baca artikel ${article.title}`}
    >
      <Card className="relative flex h-full flex-col overflow-hidden border-gray-100 transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-2xl">

        <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary-500/0 to-accent-400/0 transition-colors duration-500 group-hover:from-primary-500/5 group-hover:to-accent-400/5" />

        <div className="relative h-48 w-full overflow-hidden bg-gray-100">
          <div className="absolute inset-0 bg-[url('/images/dummy-mosque-bg.png')] bg-cover bg-center transition-transform duration-700 ease-in-out group-hover:scale-105" />
          <div className="absolute inset-0 bg-primary-950/10 transition-colors duration-500 group-hover:bg-primary-950/0" />

          <div className="absolute left-4 top-4">
            <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-primary-900 shadow-md backdrop-blur-sm">
              {article.category}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col bg-white p-6">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium tracking-wide text-gray-500">
            <span>{format(publishedDate, "dd MMMM yyyy", { locale: id })}</span>
            <span>•</span>
            <span>By {article.author}</span>
          </div>

          <h3 className="mb-3 line-clamp-2 font-serif text-xl font-bold text-gray-900 transition-colors group-hover:text-primary-800">
            {article.title}
          </h3>

          <p className="mb-6 flex-1 text-sm leading-relaxed text-gray-600 line-clamp-3">
            {article.excerpt}
          </p>

          <div className="mt-auto border-t border-gray-100 pt-4">
            <span className="inline-flex items-center text-sm font-bold text-primary-800 group-hover:text-primary-900">
              Baca Selengkapnya
              <ArrowRight size={16} className="ml-1.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
