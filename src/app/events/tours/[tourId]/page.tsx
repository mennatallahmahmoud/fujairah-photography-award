import TourDetailsPage from "@/site-pages/events/rounds/TourDetailsPage";
import { rounds } from "@/site-pages/events/rounds/roundsData";

type PageProps = {
  params: Promise<{
    tourId: string;
  }>;
};

export function generateStaticParams() {
  return rounds.map((tour) => ({
    tourId: tour.id,
  }));
}

export default async function Page({
  params,
}: PageProps) {
  const { tourId } = await params;

  return <TourDetailsPage tourId={tourId} />;
}