"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AboutSection } from "@/components/site-sections";
import { ContactSection } from "@/components/public/public-sections";
import { PublicPageShell } from "@/components/public/public-page-shell";
import { usePublicStudio } from "@/hooks/use-public-studio";

const frequentlyAskedQuestions = [
  {
    question: "Where can I see Sam Studio's work?",
    answer: "Browse the portfolio for published stories, or use the calendar to explore them by date."
  },
  {
    question: "How do I find photographs from a particular date?",
    answer: "Open the calendar and select a marked date. Published event details and photographs appear for that day."
  },
  {
    question: "How can I ask about photography for my event?",
    answer: "Use the contact form to send the studio your event date and a few details about what you have in mind."
  },
  {
    question: "Does a date without a gallery mean it is unavailable?",
    answer: "No. The calendar is a record of published stories, not a live availability calendar. Contact the studio to ask about a date."
  }
];

export function AboutPage() {
  const { settings } = usePublicStudio();

  return (
    <PublicPageShell settings={settings}>
      <AboutSection introduction={settings.introduction} />
      <div className="about-page-cta section-wrap">
        <Link className="text-link" href="/contact">Tell us your story <ArrowRight size={15} /></Link>
      </div>
    </PublicPageShell>
  );
}

export function ContactPage() {
  const { settings } = usePublicStudio();

  return (
    <PublicPageShell settings={settings}>
      <ContactSection settings={settings} showCaptureAnimation />
    </PublicPageShell>
  );
}

export function FaqPage() {
  const { settings } = usePublicStudio();

  return (
    <PublicPageShell settings={settings}>
      <section className="faq-page section-wrap">
        <p className="section-kicker mono"><span>SAM STUDIO</span> / FAQ</p>
        <h1>A few things<br /><em>you might wonder.</em></h1>
        <p className="faq-page-intro">A little help finding your way around the studio and its stories.</p>
        <div className="faq-list">
          {frequentlyAskedQuestions.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
        <Link className="text-link faq-contact-link" href="/contact">
          Still have a question? Contact the studio <ArrowRight size={15} />
        </Link>
      </section>
    </PublicPageShell>
  );
}
