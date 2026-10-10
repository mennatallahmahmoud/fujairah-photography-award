import WorkshopParticipationPage from "@/site-pages/events/workshops/WorkshopParticipationPage";
import { workshops } from "@/site-pages/events/workshops/workshopsData";

type PageProps = {
  params: Promise<{
    workshopId: string;
  }>;
};

export function generateStaticParams() {
  return workshops.map((workshop) => ({
    workshopId: workshop.id,
  }));
}

export default async function Page({
  params,
}: PageProps) {
  const { workshopId } = await params;

  return (
    <WorkshopParticipationPage
      workshopId={workshopId}
    />
  );
}

