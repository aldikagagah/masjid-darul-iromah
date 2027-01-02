import { IEvent } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EventCard } from "./EventCard";
import { Button } from "@/components/ui/Button";
import { CalendarDays } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface EventsSectionProps {
  events: IEvent[];
}

export function EventsSection({ events }: EventsSectionProps) {
  if (!events || events.length === 0) return null;

  return (
    <section id="events" className="relative scroll-mt-20 bg-white py-24 dark:bg-[#0d1815]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <SectionHeading
            title="Kajian & Agenda Masjid"
            subtitle="Tingkatkan kapasitas keilmuan dan keimanan melalui majelis ilmu yang diadakan di Masjid Darul Iqomah."
            alignment="left"
            className="mb-0"
          />
          <Button variant="outline" className="hidden md:inline-flex shrink-0">
            <CalendarDays className="mr-2" size={18} />
            Lihat Semua Jadwal
          </Button>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event, index) => (
            <ScrollReveal
              key={event.id}
              delay={index * 0.15}
              direction="up"
            >
              <EventCard event={event} />
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delay={0.3} className="mt-10 text-center md:hidden">
          <Button variant="outline" className="w-full">
            <CalendarDays className="mr-2" size={18} />
            Lihat Semua Jadwal
          </Button>
        </ScrollReveal>
      </div>
    </section>
  );
}
