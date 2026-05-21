export type InviteMode = "static" | "animated" | "story" | "video";

export type EventTheme =
  | "wedding"
  | "baptism"
  | "graduation"
  | "birthday"
  | "anniversary"
  | "business";

export type PreviewDevice = "mobile" | "desktop";

export type MediaPlacement =
  | "hero"
  | "background"
  | "gallery"
  | "location"
  | "story"
  | "footer";

export type SectionKey =
  | "program"
  | "location"
  | "rsvp"
  | "iban"
  | "dressCode"
  | "hotel"
  | "gallery"
  | "video"
  | "music"
  | "finalMessage"
  | "businessAgenda";

export type ProgramItem = {
  id: string;
  time: string;
  title: string;
  detail: string;
};

export type MediaAsset = {
  id: string;
  type: "image" | "video" | "audio" | "embed";
  label: string;
  src: string;
  placement: MediaPlacement;
};

export type RsvpEntry = {
  id: string;
  name: string;
  email: string;
  attending: "yes" | "no";
  guests: number;
  note: string;
  createdAt: string;
};

export type InvitationDraft = {
  title: string;
  subtitle: string;
  hostNames: string;
  eventDate: string;
  eventTime: string;
  city: string;
  venueName: string;
  venueAddress: string;
  finalMessage: string;
  theme: EventTheme;
  mode: InviteMode;
  graphic: "floral" | "minimal" | "editorial" | "celebration" | "corporate";
  sections: Record<SectionKey, boolean>;
  program: ProgramItem[];
  iban: string;
  giftList: string;
  dressCode: string;
  hotel: string;
  businessAgenda: string;
  media: MediaAsset[];
  rsvps: RsvpEntry[];
};

export type ThemeConfig = {
  name: string;
  accent: string;
  accentSoft: string;
  ink: string;
  paper: string;
  surface: string;
  deep: string;
  muted: string;
};

export const themeConfigs: Record<EventTheme, ThemeConfig> = {
  wedding: {
    name: "Matrimonio",
    accent: "#b88a4a",
    accentSoft: "#f1e4d0",
    ink: "#24180f",
    paper: "#fbf8f3",
    surface: "#f2ebe0",
    deep: "#17110c",
    muted: "#76634d"
  },
  baptism: {
    name: "Battesimo",
    accent: "#4d94ba",
    accentSoft: "#d9edf6",
    ink: "#0d2a3a",
    paper: "#f3f9fc",
    surface: "#e2f0f7",
    deep: "#082130",
    muted: "#517487"
  },
  graduation: {
    name: "Laurea",
    accent: "#9f2f38",
    accentSoft: "#f4d7d9",
    ink: "#27090d",
    paper: "#fff7f5",
    surface: "#f7e7e5",
    deep: "#1a0507",
    muted: "#8b5357"
  },
  birthday: {
    name: "Compleanno",
    accent: "#d0692f",
    accentSoft: "#f9dfca",
    ink: "#2a1307",
    paper: "#fff8f1",
    surface: "#faeadc",
    deep: "#1d0c04",
    muted: "#8c6047"
  },
  anniversary: {
    name: "Anniversario",
    accent: "#b73f67",
    accentSoft: "#f4d4df",
    ink: "#2a0715",
    paper: "#fff6f8",
    surface: "#f9e4eb",
    deep: "#1c050e",
    muted: "#8e5368"
  },
  business: {
    name: "Business",
    accent: "#2f6f73",
    accentSoft: "#d7e9e8",
    ink: "#0d2022",
    paper: "#f6faf9",
    surface: "#e5f0ee",
    deep: "#071719",
    muted: "#526b6d"
  }
};

export const defaultDraft: InvitationDraft = {
  title: "Sofia & Marco",
  subtitle: "Vi invitano a condividere un giorno speciale",
  hostNames: "Sofia & Marco",
  eventDate: "12 Luglio 2026",
  eventTime: "16:00",
  city: "Firenze",
  venueName: "Villa Medicea di Lilliano",
  venueAddress: "Via di Lilliano 8, Firenze",
  finalMessage: "La vostra presenza sara il regalo piu bello.",
  theme: "wedding",
  mode: "animated",
  graphic: "floral",
  sections: {
    program: true,
    location: true,
    rsvp: true,
    iban: true,
    dressCode: true,
    hotel: true,
    gallery: true,
    video: true,
    music: true,
    finalMessage: true,
    businessAgenda: false
  },
  program: [
    { id: "p1", time: "15:30", title: "Accoglienza", detail: "Giardino della villa" },
    { id: "p2", time: "16:00", title: "Cerimonia", detail: "Salone delle feste" },
    { id: "p3", time: "17:30", title: "Aperitivo", detail: "Terrazza panoramica" },
    { id: "p4", time: "20:00", title: "Cena", detail: "Limonaia" }
  ],
  iban: "IT00 A000 0000 0000 0000 0000 000",
  giftList: "Lista nozze disponibile su richiesta",
  dressCode: "Elegante, colori naturali",
  hotel: "Hotel consigliato: Firenze Hills Resort, navetta su prenotazione",
  businessAgenda: "Welcome coffee, keynote, workshop, networking cocktail",
  media: [
    {
      id: "m1",
      type: "image",
      label: "Hero",
      src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=80",
      placement: "hero"
    },
    {
      id: "m2",
      type: "image",
      label: "Location",
      src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
      placement: "location"
    }
  ],
  rsvps: []
};

export const sectionLabels: Record<SectionKey, string> = {
  program: "Programma",
  location: "Location",
  rsvp: "RSVP",
  iban: "IBAN / lista nozze",
  dressCode: "Dress code",
  hotel: "Hotel",
  gallery: "Galleria",
  video: "Video",
  music: "Musica",
  finalMessage: "Messaggio finale",
  businessAgenda: "Agenda business"
};
