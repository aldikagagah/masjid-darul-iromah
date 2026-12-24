import { IArticle } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArticleCard } from "./ArticleCard";
import { Button } from "@/components/ui/Button";
import { BookOpen, MoveRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DragScroll } from "@/components/ui/DragScroll";

interface ArticlesSectionProps {
  articles: IArticle[];
}

export function ArticlesSection({ articles }: ArticlesSectionProps) {
  if (!articles || articles.length === 0) return null;

  return (
    <section id="articles" className="scroll-mt-20 bg-gray-50 py-24 dark:bg-[#111e1a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeading
              title="Artikel & Inspirasi Islami"
              subtitle="Siraman rohani peneduh hati berupa kumpulan tulisan dakwah dan hikmah."
              alignment="left"
              className="mb-0"
            />
            <Button variant="outline" className="hidden md:inline-flex shrink-0">
              <BookOpen className="mr-2" size={18} />
              Indeks Artikel
            </Button>
          </div>

          <div className="flex items-center gap-2 text-primary-600 mb-6 md:mb-8 mt-4 lg:hidden animate-pulse cursor-default">
            <MoveRight size={20} className="w-5 h-5" />
            <span className="text-sm font-medium">Geser untuk melihat konten</span>
          </div>
        </ScrollReveal>

        {/* Wrapper for horizontal scroll (swipe right) */}
        <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
          <DragScroll className="gap-4 md:gap-6 pb-8">
            {articles.map((article, index) => (
              <div
                key={article.id}
                className="w-[85vw] sm:w-87.5 lg:w-[calc(25%-1.125rem)] shrink-0 snap-start"
              >
                <ScrollReveal delay={index * 0.1} className="h-full">
                  <ArticleCard article={article} />
                </ScrollReveal>
              </div>
            ))}
          </DragScroll>
        </div>

        <ScrollReveal delay={0.4} className="mt-10 text-center md:hidden">
          <Button variant="outline" className="w-full">
            <BookOpen className="mr-2" size={18} />
            Indeks Artikel
          </Button>
        </ScrollReveal>
      </div>
    </section>
  );
}
