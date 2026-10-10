import WorkshopDetailsPage from "@/site-pages/events/workshops/WorkshopDetailsPage";

export function generateStaticParams() {
  return [{ workshopId: "1" }];
}

export default function Page() {
  return <WorkshopDetailsPage workshopId="1" />;
}