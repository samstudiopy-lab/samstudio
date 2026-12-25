"use client";

import { ArrowUpRight } from "lucide-react";
import VitraPricing, {
  DEFAULT_PLANS,
  type VitraBilling,
  type VitraPlan
} from "@/components/ui/vitra-glass-pricing";

interface CommissionSectionProps {
  onSelectPackage: (packageLabel: string) => void;
}

export function CommissionSection({ onSelectPackage }: CommissionSectionProps) {
  const handleSelectPlan = (plan: VitraPlan, billing: VitraBilling) => {
    const amount = billing === "yearly" ? plan.yearly : plan.monthly;
    const formatted = `₹${amount.toLocaleString("en-IN")}`;
    onSelectPackage(`${plan.name} (${formatted})`);
  };

  return (
    <section
      id="commissions"
      aria-label="Commission packages"
      className="border-t border-hairline bg-surface/40"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="grid grid-cols-1 gap-6 border-b border-hairline pb-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              06 / COMMISSIONS &amp; AVAILABILITY
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-editorial text-ink sm:text-5xl">
              Reserve Your Date in Pondicherry
            </h2>
          </div>
          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:text-right">
            <p className="max-w-measure text-sm leading-relaxed text-muted">
              Based in White Town, Puducherry — accepting 2026–2027 commissions
              across Pondicherry, Auroville, Chennai, and South India.
            </p>
            <button
              type="button"
              onClick={() => onSelectPackage("General Studio Inquiry")}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink transition-opacity hover:opacity-90"
            >
              Inquire for Dates
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-8">
          <VitraPricing
            plans={DEFAULT_PLANS}
            defaultYearly={false}
            tilt={11}
            water
            currency="₹"
            ctaLabel="Get Started"
            onSelect={handleSelectPlan}
          />
        </div>
      </div>
    </section>
  );
}
