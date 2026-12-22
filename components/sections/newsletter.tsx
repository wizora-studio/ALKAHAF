"use client";

import React, { useState } from "react";
import { Mail, Loader2, Sparkles } from "lucide-react";
import { toast } from "@/lib/lazy-toast";
import { subscribeNewsletter } from "@/app/actions/send-email";
import { useSiteCms } from "@/components/context/site-cms-context";
import { cmsText } from "@/lib/cms-sections";

interface NewsletterProps {
  dict?: any;
  lang: string;
}

export default function Newsletter({ dict }: NewsletterProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const g = useSiteCms();
  const baseDict = dict?.newsletter || {
    title: "Stay Updated",
    description:
      "Subscribe to our newsletter for the latest news, events, and educational tips.",
    placeholder: "Enter your email address",
    button: "Subscribe",
    success: "Successfully subscribed!",
    error: "Failed to subscribe. Please try again.",
  };
  const newsletterDict = {
    ...baseDict,
    badge: cmsText(g, "newsletter.badge", "Join Our Community"),
    title: cmsText(g, "newsletter.title", baseDict.title),
    description: cmsText(g, "newsletter.description", baseDict.description),
    button: cmsText(g, "newsletter.button", baseDict.button),
    privacyNote: cmsText(
      g,
      "newsletter.privacyNote",
      "* We respect your privacy. Unsubscribe at any time.",
    ),
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      const result = await subscribeNewsletter(formData);
      if (result.success) {
        toast.success(newsletterDict.success);
        (event.target as HTMLFormElement).reset();
      } else {
        toast.error(result.error || newsletterDict.error);
      }
    } catch {
      toast.error(newsletterDict.error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="py-16 sm:py-20 relative overflow-hidden bg-[#FCFBF8]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] border border-[#C69E4B]/65 p-8 md:p-12 lg:p-14 shadow-[0_24px_56px_rgba(11,54,42,0.24)] text-white">
          {/* Inner Hairline Gold Border */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[7px] rounded-[21px] border border-[#C69E4B]/24"
          />
          {/* Decorative Ambient Glows */}
          <div
            aria-hidden="true"
            className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-72 h-72 bg-[#C69E4B]/20 rounded-full blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/3 w-80 h-80 bg-[#25D366]/10 rounded-full blur-3xl pointer-events-none"
          />

          <div className="relative z-10 grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C69E4B]/16 border border-[#C69E4B]/45 text-[#E7C675] text-xs font-bold uppercase tracking-[0.14em]">
                <Sparkles className="w-3.5 h-3.5" />
                <span data-cms="global.newsletter.badge">{newsletterDict.badge}</span>
              </div>
              <h2
                data-cms="global.newsletter.title"
                className="text-3xl sm:text-4xl md:text-[42px] font-serif font-bold text-white leading-tight"
              >
                {newsletterDict.title}
              </h2>
              <p
                data-cms="global.newsletter.description"
                className="text-[#D9E5DF] text-base sm:text-lg max-w-lg leading-relaxed font-sans"
              >
                {newsletterDict.description}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row items-stretch gap-3 group"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  {newsletterDict.placeholder}
                </label>
                <div className="relative flex-1 min-w-0">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-4 flex items-center">
                    <Mail className="h-5 w-5 text-[#7D9089] group-focus-within:text-[#0B362A] transition-colors" />
                  </div>
                  <input
                    id="newsletter-email"
                    type="email"
                    name="email"
                    required
                    placeholder={newsletterDict.placeholder}
                    className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white border border-[#C69E4B]/40 text-[#0B362A] placeholder:text-[#7D9089] focus:outline-none focus:ring-2 focus:ring-[#E7C675]/60 focus:border-[#E7C675] transition-all shadow-sm text-sm sm:text-base"
                    aria-label={newsletterDict.placeholder}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto shrink-0 min-h-[52px] sm:h-14 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#E7C675] to-[#C69E4B] hover:from-[#F2D388] hover:to-[#D4AD58] text-[#07241B] font-bold transition-all duration-300 shadow-[0_6px_18px_rgba(198,158,75,0.3)] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
                  aria-label={
                    isSubmitting ? "Subscribing..." : newsletterDict.button
                  }
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>...</span>
                    </>
                  ) : (
                    <span data-cms="global.newsletter.button">{newsletterDict.button}</span>
                  )}
                </button>
              </form>
              <p data-cms="global.newsletter.privacyNote" className="text-[#C4D5CD] text-xs px-2">
                {newsletterDict.privacyNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
