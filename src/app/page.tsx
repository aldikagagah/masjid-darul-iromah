import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/features/hero/HeroSection";
import { PrayerSchedule } from "@/features/prayer-times/PrayerSchedule";
import { EventsSection } from "@/features/events/EventsSection";
import { KasSection } from "@/features/kas/KasSection";
import { AboutPreview } from "@/features/about/AboutPreview";
import { ArticlesSection } from "@/features/articles/ArticlesSection";
import { GalleryGrid } from "@/features/gallery/GalleryGrid";
import { AnnouncementBanner } from "@/features/announcements/AnnouncementBanner";

export const dynamic = "force-dynamic";

import {
} from "@/data/mockApi";
import { getArticles } from "@/data/articles";
import { getEvents } from "@/data/events";
import { getMosqueProfile } from "@/data/mosqueProfile";
import { getAnnouncements } from "@/data/announcements";
import { getKasSummary, getPlannedProjects, getTransactions } from "@/data/kas";
import { getGallery } from "@/data/gallery";
import { getPrayerTimes } from "@/data/prayerTimes";

export default async function Home() {
  // Server-Side Fetching (SSR)
  const [
    prayerTimes,
    events,
    kasSummary,
    kasTransactions,
    kasProjects,
    mosqueProfile,
    articles,
    gallery,
    announcements,
  ] = await Promise.all([
    getPrayerTimes(),
    getEvents(),
    getKasSummary(),
    getTransactions(),
    getPlannedProjects(),
    getMosqueProfile(),
    getArticles(),
    getGallery(),
    getAnnouncements(),
  ]);

  const activeAnnouncement = announcements.length > 0 ? announcements[0] : null;

  return (
    <>
      <Navbar />

      <main className="min-h-screen relative z-0">
        <HeroSection />

        <PrayerSchedule data={prayerTimes} />

        <EventsSection events={events} />

        <KasSection summary={kasSummary} transactions={kasTransactions} projects={kasProjects} />

        <AboutPreview profile={mosqueProfile} />

        <ArticlesSection articles={articles} />

        <GalleryGrid images={gallery} />
      </main>

      <Footer />

      <AnnouncementBanner announcement={activeAnnouncement} />
    </>
  );
}
