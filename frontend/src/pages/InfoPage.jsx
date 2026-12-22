import { useEffect } from "react";
import BackButton from "@/components/yc/BackButton";

export const INFO_PAGES = {
  "gift-cards": "Gift Cards",
  about: "About Us",
  "why-yukticart": "Why YuktiCart?",
  contact: "Contact Us",
  help: "Help Centre",
  faqs: "FAQs",
  "report-issue": "Report an Issue",
  feedback: "Feedback",
  "privacy-policy": "Privacy Policy",
  terms: "Terms & Conditions",
  "cookie-policy": "Cookie Policy",
  disclaimer: "Disclaimer",
};

export default function InfoPage({ title }) {
  useEffect(() => { window.scrollTo(0, 0); document.title = `${title} · YuktiCart`; }, [title]);
  return (
    <main data-testid="info-page" className="mx-auto min-h-[60vh] max-w-4xl px-5 pb-24 pt-32 sm:px-8">
      <BackButton />
      <h1 data-testid="info-page-title" className="mt-6 font-display text-4xl font-bold tracking-tight text-[#172536] sm:text-5xl">{title}</h1>
    </main>
  );
}
