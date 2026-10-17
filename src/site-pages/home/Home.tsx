import Hero from "@/site-pages/home/Hero/Hero";
import CinematicPageSlider from "@/components/page-slider/CinematicPageSlider";
import LeadershipMessages from "@/site-pages/home/LeadershipMessages/LeadershipMessages";
import Jury from "@/site-pages/home/Jury/Jury";
import AwardTimeline from "@/site-pages/home/AwardTimeline/AwardTimeline";
import AwardCategories from "@/site-pages/home/AwardCategories/AwardCategories";
import Statistics from "@/site-pages/home/Statistics/Statistics";
import UpcomingEvents from "./UpcomingEvents/UpcomingEvents";
import NewsSection from "./News/News";

export default function HomePage() {
  return (
    <main>
      <CinematicPageSlider>
        <Hero />
        <LeadershipMessages />
        <AwardTimeline />
        <AwardCategories />
        <Jury />
        <UpcomingEvents />
        <NewsSection />
        <Statistics />
      </CinematicPageSlider>
    </main>
  );
}