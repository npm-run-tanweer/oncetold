import { ClosingSection } from "@/features/landing/components/closing-section";
import { DashboardSection } from "@/features/landing/components/dashboard-section";
import { DevelopersSection } from "@/features/landing/components/developers-section";
import { OpeningSection } from "@/features/landing/components/opening-section";
import { QuestionsSection } from "@/features/landing/components/questions-section";
import { FeaturesSection } from "@/features/landing/components/features-section";
import { FactRouteSection } from "@/features/landing/components/fact-route-section";
import { TerminalSection } from "@/features/landing/components/terminal-section";
import { StepsSection } from "@/features/landing/components/steps-section";
import { WebsiteDescription } from "@/features/sharing/components/website-description";
import { createPageMetadata } from "@/features/sharing/helpers/create-page-metadata";
import { getApplication } from "@/server/get-application";

export const metadata = createPageMetadata("landing");

export default function LandingPage() {
  const { applicationUrl } = getApplication();
  return (
    <>
      <WebsiteDescription applicationUrl={applicationUrl} />
      <OpeningSection />
      <FactRouteSection />
      <TerminalSection />
      <StepsSection />
      <FeaturesSection />
      <DashboardSection />
      <DevelopersSection />
      <QuestionsSection />
      <ClosingSection />
    </>
  );
}
