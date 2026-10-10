import RoundDetailsPage from "@/site-pages/events/rounds/RoundDetailsPage";

export function generateStaticParams() {
  return [{ roundId: "1" }];
}

export default function Page() {
  return <RoundDetailsPage roundId="1" />;
}