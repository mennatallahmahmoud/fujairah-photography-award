export type roundstatus = "upcoming" | "current";

export type Round = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  details: string;
  category: string;

  image: string;
  images: string[];

  date: string;
  time: string;

  location: string;

  status: roundstatus;

  registrationOpen: boolean;
  participation: string;
};

export const rounds: Round[] = [
  {
    id: "1",
    title: "Fujairah Photography Tour",
    subtitle: "Discover Fujairah Through the Lens",
    description:
      "A guided photography tour exploring the landscapes, architecture and cultural character of Fujairah through a photographic perspective.",
    details:
      "Participants will explore selected locations across Fujairah while learning how to observe, frame and capture the distinctive character of the emirate. The tour combines photography practice with cultural and visual exploration.",
    category: "Photography Tour",

    image: "/Menna/fujairah-photography-award/images/about-vision.jpg",

    images: [
      "/Menna/fujairah-photography-award/images/about-vision.jpg",
      "/Menna/fujairah-photography-award/images/events-2.jpg",
      "/Menna/fujairah-photography-award/images/events-3.jpg",
      "/Menna/fujairah-photography-award/images/event-registration.jpg",
    ],

    date: "20 APR 2026",
    time: "04:00 PM",

    location: "Fujairah, UAE",

    status: "upcoming",

    registrationOpen: true,
    participation: "Open to all",
  },

  {
    id: "2",
    title: "Heritage & Architecture Tour",
    subtitle: "Exploring Fujairah's Visual Heritage",
    description:
      "Discover the architectural and cultural heritage of Fujairah through a guided photography experience.",
    details:
      "This tour takes participants through selected heritage locations, offering opportunities to photograph traditional architecture, historical details and the relationship between Fujairah's past and present.",
    category: "Cultural Tour",

    image: "/Menna/fujairah-photography-award/images/events-2.jpg",

    images: [
      "/Menna/fujairah-photography-award/images/events-2.jpg",
      "/Menna/fujairah-photography-award/images/about-vision.jpg",
      "/Menna/fujairah-photography-award/images/event-registration.jpg",
      "/Menna/fujairah-photography-award/images/events-3.jpg",
    ],

    date: "18 MAY 2026",
    time: "05:00 PM",

    location: "Fujairah, UAE",

    status: "upcoming",

    registrationOpen: true,
    participation: "Open to all",
  },

  {
    id: "3",
    title: "Coastal Photography Tour",
    subtitle: "Light, Landscape & The Sea",
    description:
      "A coastal photography experience focused on landscapes, natural light and the visual character of Fujairah's coastline.",
    details:
      "Participants will explore the coastline during carefully selected lighting conditions, focusing on landscape composition, natural light and the relationship between the sea, mountains and surrounding environment.",
    category: "Photography Tour",

    image: "/Menna/fujairah-photography-award/images/events-3.jpg",

    images: [
      "/Menna/fujairah-photography-award/images/events-3.jpg",
      "/Menna/fujairah-photography-award/images/about-vision.jpg",
      "/Menna/fujairah-photography-award/images/events-2.jpg",
      "/Menna/fujairah-photography-award/images/event-registration.jpg",
    ],

    date: "07 JUN 2026",
    time: "05:30 PM",

    location: "Fujairah, UAE",

    status: "current",

    registrationOpen: true,
    participation: "Registered participants",
  },

  {
    id: "4",
    title: "Fujairah Night Photography Tour",
    subtitle: "Exploring the City After Dark",
    description:
      "Experience Fujairah after sunset and explore the creative possibilities of night photography.",
    details:
      "An evening photography tour focused on low-light techniques, artificial light, reflections and the atmosphere of Fujairah after dark. Participants will experiment with different approaches to capturing the city at night.",
    category: "Photography Tour",

    image: "/Menna/fujairah-photography-award/images/event-registration.jpg",

    images: [
      "/Menna/fujairah-photography-award/images/event-registration.jpg",
      "/Menna/fujairah-photography-award/images/about-vision.jpg",
      "/Menna/fujairah-photography-award/images/events-3.jpg",
      "/Menna/fujairah-photography-award/images/events-2.jpg",
    ],

    date: "21 JUN 2026",
    time: "07:00 PM",

    location: "Fujairah, UAE",

    status: "current",

    registrationOpen: true,
    participation: "Open to attendees",
  },
];

export function getTourById(roundId: string) {
  return rounds.find((round) => round.id === roundId);
}