export type NewsItem = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  date: string;
  content: string[];
};

export const newsItems: NewsItem[] = [
  {
    id: "1",
    title: "Fujairah Photography Award Announces Season 07",
    excerpt:
      "The Fujairah Photography Award returns for its seventh season, celebrating powerful visual stories from photographers around the world.",
    image: "/Menna/fujairah-photography-award/images/event-registration.jpg",
    category: "Award",
    date: "2026-01-15",
    content: [
      "The Fujairah Photography Award announces the launch of its seventh season, continuing its mission to celebrate photography and visual storytelling.",
      "Season 07 invites photographers from the UAE and around the world to share their unique perspectives and capture moments that inspire, connect, and create lasting impressions.",
      "The award continues to provide a platform for emerging and established photographers while highlighting the beauty, culture, and identity of Fujairah.",
    ],
  },
  {
    id: "2",
    title: "Fujairah Photography Award Opens New Season",
    excerpt:
      "Photographers are invited to participate in a new season of creativity, storytelling, and visual expression.",
    image: "/Menna/fujairah-photography-award/images/1715348939.jpg",
    category: "Announcements",
    date: "2026-02-10",
    content: [
      "A new chapter begins as the Fujairah Photography Award opens its latest season to photographers passionate about visual storytelling.",
      "Participants are encouraged to explore new perspectives and create images that communicate powerful ideas through composition, light, and emotion.",
      "The competition welcomes photographers from different backgrounds and experiences, creating a diverse visual dialogue through photography.",
    ],
  },
  {
    id: "3",
    title: "Discover Fujairah Through the Lens",
    excerpt:
      "Explore the landscapes, culture, and identity of Fujairah through the eyes of photographers.",
    image: "/Menna/fujairah-photography-award/images/1715349048.jpg",
    category: "Photography",
    date: "2026-03-05",
    content: [
      "Photography offers a unique way to discover Fujairah and its distinctive landscapes, heritage, and cultural identity.",
      "Through the lens, photographers capture details and moments that tell stories about the emirate and its people.",
      "The Fujairah Photography Award continues to encourage photographers to explore these stories and present them from fresh and creative perspectives.",
    ],
  },
  {
    id: "4",
    title: "Celebrating Photography and Creative Expression",
    excerpt:
      "The Fujairah Photography Award continues to bring together photographers and creative minds through the power of imagery.",
    image: "/Menna/fujairah-photography-award/images/1717513736.jpg",
    category: "Community",
    date: "2026-04-20",
    content: [
      "Photography has the ability to connect people, preserve memories, and communicate ideas without the need for words.",
      "The Fujairah Photography Award celebrates this power by creating opportunities for photographers to showcase their creative vision.",
      "Through each season, the award continues to build a community that values creativity, diversity, and meaningful visual storytelling.",
    ],
  },
];

export function getNewsById(
  id: string,
): NewsItem | undefined {
  return newsItems.find((news) => news.id === id);
}