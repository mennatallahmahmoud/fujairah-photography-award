export type WorkshopStatus = "upcoming" | "current";

export type Workshop = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  details: string;
  category: string;

  image: string;
  images: string[];

  startDate: string;
  endDate: string;

  location: string;

  status: WorkshopStatus;

  registrationOpen: boolean;
  participation: string;
};

export const workshops: Workshop[] = [
  {
    id: "1",
    title: "Photography Fundamentals",
    subtitle: "Building a Strong Visual Foundation",
    description:
      "An introductory workshop designed to help participants understand the essential principles of photography and develop a stronger visual eye.",
    details:
      "A practical photography workshop covering camera fundamentals, exposure, composition and visual awareness. Participants will explore how technical decisions can shape the way a photograph communicates an idea.",
    category: "Photography Workshop",

    image: "/Menna/fujairah-photography-award/images/about-vision.jpg",

    images: [
      "/Menna/fujairah-photography-award/images/about-vision.jpg",
      "/Menna/fujairah-photography-award/images/events-2.jpg",
      "/Menna/fujairah-photography-award/images/events-3.jpg",
      "/Menna/fujairah-photography-award/images/event-registration.jpg",
    ],

    startDate: "18 APR 2026",
    endDate: "18 APR 2026",

    location: "Fujairah, UAE",

    status: "upcoming",

    registrationOpen: true,
    participation: "Open to all",
  },

  {
    id: "2",
    title: "Visual Storytelling",
    subtitle: "Finding Stories Through the Lens",
    description:
      "Explore the art of visual storytelling and learn how a sequence of photographs can communicate ideas, emotions and experiences.",
    details:
      "This workshop explores the relationship between photography and storytelling, guiding participants through visual sequencing, narrative structure and the creative decisions behind meaningful photographic series.",
    category: "Photography Workshop",

    image: "/Menna/fujairah-photography-award/images/events-2.jpg",

    images: [
      "/Menna/fujairah-photography-award/images/events-2.jpg",
      "/Menna/fujairah-photography-award/images/about-vision.jpg",
      "/Menna/fujairah-photography-award/images/event-registration.jpg",
      "/Menna/fujairah-photography-award/images/events-3.jpg",
    ],

    startDate: "12 MAY 2026",
    endDate: "12 MAY 2026",

    location: "Fujairah, UAE",

    status: "upcoming",

    registrationOpen: true,
    participation: "Open to all",
  },

  {
    id: "3",
    title: "Mastering Composition",
    subtitle: "Creating Stronger Photographic Frames",
    description:
      "A focused workshop exploring composition, balance, perspective and the visual elements that create a powerful photograph.",
    details:
      "Participants will explore practical approaches to composition, including framing, balance, visual hierarchy, perspective and the relationship between subjects and their surroundings.",
    category: "Photography Workshop",

    image: "/Menna/fujairah-photography-award/images/events-3.jpg",

    images: [
      "/Menna/fujairah-photography-award/images/events-3.jpg",
      "/Menna/fujairah-photography-award/images/about-vision.jpg",
      "/Menna/fujairah-photography-award/images/events-2.jpg",
      "/Menna/fujairah-photography-award/images/event-registration.jpg",
    ],

    startDate: "05 JUN 2026",
    endDate: "05 JUN 2026",

    location: "Fujairah, UAE",

    status: "current",

    registrationOpen: true,
    participation: "Registered participants",
  },

  {
    id: "4",
    title: "Photography & Light",
    subtitle: "Understanding Light as a Creative Tool",
    description:
      "Discover how natural and artificial light can transform an image and create a distinctive photographic atmosphere.",
    details:
      "An immersive workshop dedicated to understanding light, shadow, direction, contrast and colour. Participants will experiment with different lighting approaches and discover how light influences visual storytelling.",
    category: "Photography Workshop",

    image: "/Menna/fujairah-photography-award/images/event-registration.jpg",

    images: [
      "/Menna/fujairah-photography-award/images/event-registration.jpg",
      "/Menna/fujairah-photography-award/images/about-vision.jpg",
      "/Menna/fujairah-photography-award/images/events-3.jpg",
      "/Menna/fujairah-photography-award/images/events-2.jpg",
    ],

    startDate: "15 JUN 2026",
    endDate: "16 JUN 2026",

    location: "Fujairah, UAE",

    status: "current",

    registrationOpen: true,
    participation: "Open to attendees",
  },
];

export function getWorkshopById(workshopId: string) {
  return workshops.find((workshop) => workshop.id === workshopId);
}