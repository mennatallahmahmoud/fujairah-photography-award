
import { getNews } from "@/services/news";
import NewsDetailsPage from "@/site-pages/news/news-details/NewsDetailsPage";

export async function generateStaticParams() {
  const firstPage = await getNews("en", 1);

  const ids = firstPage.data.map((item) => String(item.id));

  for (
    let page = 2;
    page <= firstPage.meta.last_page;
    page++
  ) {
    const result = await getNews("en", page);

    ids.push(
      ...result.data.map((item) => String(item.id)),
    );
  }

  return ids.map((newsId) => ({ newsId }));
}

type PageProps = {
  params: Promise<{
    newsId: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { newsId } = await params;

  return <NewsDetailsPage newsId={newsId} />;
}
