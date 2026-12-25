import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { FactJourney } from "@/features/how-it-works/components/fact-journey";
import { FirstImportSection } from "@/features/how-it-works/components/first-import-section";
import { HabitSection } from "@/features/how-it-works/components/habit-section";
import { KeptFactsSection } from "@/features/how-it-works/components/kept-facts-section";
import { howItWorksTexts } from "@/features/how-it-works/content/how-it-works";
import { NextPage } from "@/features/website-frame/components/next-page";
import { PageOpening } from "@/features/website-frame/components/page-opening";

export const metadata = createPageMetadata("howItWorks");

export default function Page() {
  return (
    <>
      <PageOpening
        pageKey="howItWorks"
        {...howItWorksTexts}
      />
      <FactJourney />
      <KeptFactsSection />
      <HabitSection />
      <FirstImportSection />
      <NextPage pageKey="howItWorks" />
    </>
  );
}
