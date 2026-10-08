import NewsDetailsPage from "@/site-pages/news/news-details/NewsDetailsPage";
import { newsItems } from "@/site-pages/news/newsData";

type PageProps = {
  params: Promise<{
    newsId: string;
  }>;
};

export function generateStaticParams() {
  return newsItems.map((news) => ({
    newsId: news.id,
  }));
}

export default async function Page({
  params,
}: PageProps) {
  const { newsId } = await params;

  return (
    <NewsDetailsPage newsId={newsId} />
  );
}