import { RedemptionNote, RedemptionSteps, BeforeYouBuy } from "@/components/yc/RedemptionGuide";
import { PolicyShell } from "@/pages/PolicyPage";
import { LINKS } from "@/data/policies";

export default function GuidePage() {
  return (
    <PolicyShell testId="gift-card-guide-page" current={LINKS.guide} title="Your Gift Card. Your Savings. Here's How to Use It."
      intro="A simple step-by-step guide to buying and redeeming a gift card you find on YuktiCart.">
      <div className="mt-8 space-y-8">
        <RedemptionNote />
        <RedemptionSteps />
        <BeforeYouBuy />
      </div>
    </PolicyShell>
  );
}
