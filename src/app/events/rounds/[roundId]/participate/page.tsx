import RoundParticipationPage from "@/site-pages/events/rounds/RoundParticipationPage";
import { rounds } from "@/site-pages/events/rounds/roundsData";

type PageProps = {
  params: Promise<{
    roundId: string;
  }>;
};

export function generateStaticParams() {
  return rounds.map((tour) => ({
    roundId: tour.id,
  }));
}

export default async function Page({
  params,
}: PageProps) {
  const { roundId } = await params;

  return (
    <RoundParticipationPage
      roundId={roundId}
    />
  );
}