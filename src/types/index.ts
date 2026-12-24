export interface IPrayerTime {
  date: string; // ISO Date string
  hijriDate: string; // e.g. "12 Rabiul Awal 1445 H"
  subuh: string;
  terbit: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export interface IEvent {
  id: string;
  title: string;
  date: string; // ISO String
  timeInfo: string;
  location: string;
  speaker: string;
  category: string;
  imageUrl?: string;
}

export interface IKasSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  lastUpdated: string; // ISO string
}

export interface ITransaction {
  id: string;
  description: string;
  type: "income" | "expense";
  amount: number;
  date: string; // ISO string
}

export interface IPlannedProject {
  id: string;
  title: string;
  description: string;
  budgetEstimated: number;
  budgetCollected: number;
  status: "planning" | "in-progress" | "completed";
  estimatedCompletion?: string;
}

export interface IArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  category: string;
  publishedAt: string; // ISO String
  references?: Array<{
    title: string;
    url: string;
  }>;
}

export interface IGalleryImage {
  id: string;
  url: string;
  alt: string;
  caption?: string;
}

export interface IAnnouncement {
  id: string;
  message: string;
  linkText?: string;
  linkUrl?: string;
  type: "info" | "warning" | "urgent";
}

export interface IMosqueProfile {
  name: string;
  address: string;
  contact: {
    phone: string;
    email: string;
    instagram: string;
  };
  vision: string;
  shortHistory: string;
}
