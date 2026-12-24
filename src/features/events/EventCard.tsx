import { IEvent } from "@/types";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Clock, MapPin, User, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface EventCardProps {
  event: IEvent;
}

export function EventCard({ event }: EventCardProps) {
  const eventDate = new Date(event.date);

  return (
    <Card
      className={cn(
        "group h-full flex flex-col overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 relative border-gray-100"
      )}
    >
      {/* Glow Effect on Hover */}
      <div className="absolute inset-0 bg-linear-to-tr from-accent-400/0 via-primary-300/0 to-primary-500/0 group-hover:from-accent-400/5 group-hover:via-primary-300/5 group-hover:to-primary-500/10 transition-colors duration-500 pointer-events-none" />

      {/* Image Area */}
      <div className="relative w-full overflow-hidden bg-gray-100 h-56">
        {/* Placeholder for event cover. In real app, use next/image */}
        <div className="absolute inset-0 bg-[url('/images/gallery/pengajian.jpg')] bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105" />
        <div className="absolute inset-0 bg-linear-to-t from-gray-900/80 via-gray-900/20 to-transparent" />

        {/* Date Badge */}
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-2 text-center shadow-lg border border-gray-100 min-w-[3.5rem] transform transition-transform group-hover:scale-110">
          <p className="text-xs font-bold text-gray-500 uppercase">{format(eventDate, "MMM", { locale: id })}</p>
          <p className="text-xl font-bold text-primary-900 leading-none">{format(eventDate, "dd")}</p>
        </div>

        {/* Category Label */}
        <div className="absolute bottom-4 left-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-accent-500 text-white shadow-lg shadow-black/20">
            {event.category}
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6 flex-1 flex flex-col relative bg-white">
        <h3 className="font-serif font-bold text-gray-900 mb-4 group-hover:text-primary-800 transition-colors line-clamp-2 text-xl">
          {event.title}
        </h3>

        <div className="space-y-3 mb-6 flex-1">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-700">
              <User size={16} />
            </div>
            <span className="font-medium text-gray-900 line-clamp-1">{event.speaker}</span>
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-600">
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-500">
              <Clock size={16} />
            </div>
            <span>{event.timeInfo}</span>
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-600">
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-500">
              <MapPin size={16} />
            </div>
            <span className="line-clamp-1">{event.location}</span>
          </div>
        </div>

        {/* Card Footer */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
          <span className="text-sm font-semibold text-primary-800 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 flex items-center gap-2">
            Lihat Detail
          </span>
          <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-800 transition-colors ml-auto">
            <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </Card>
  );
}
