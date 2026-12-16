import Link from "next/link";
import { nav, activeSocials } from "@/lib/site";
// import { organiser } from "@/lib/site";
import { footer } from "@/lib/content";
import { Logo } from "@/components/ui/Logo";
import { AssociationBadge } from "@/components/ui/AssociationBadge";
import {
  IconInstagram,
  IconLinkedIn,
  IconYouTube,
} from "@/components/ui/Icons";

const footerLinkClass =
  "font-display text-2xl font-bold leading-tight tracking-tight text-white/85 transition-colors hover:text-green md:text-3xl";

export function SiteFooter() {
  const socials = activeSocials();

  return (
    <footer className="relative overflow-hidden bg-void text-white">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />

      <div className="container-x relative z-10 grid gap-10 pb-8 pt-20 md:grid-cols-12 md:gap-8 md:pt-24">
        {/* Brand */}
        <div className="md:col-span-5">
          <Logo className="h-16 w-auto md:h-20" />

          <p className="mt-6 max-w-sm font-display text-2xl font-bold leading-tight tracking-tight md:text-3xl">
            {footer.tagline}
          </p>

          <AssociationBadge size="sm" className="mt-6" />
        </div>

        {/* Explore */}
        <nav
          aria-label="Footer navigation"
          className="md:col-span-3 md:col-start-7"
        >
          <h2 className="eyebrow text-white/60">Explore</h2>

          <ul className="mt-4 grid grid-cols-2 gap-x-5 gap-y-1 md:grid-cols-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={footerLinkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact and social links */}
        <div className="min-w-0 md:col-span-3">

          {/* Contact — temporarily hidden

          <h2 className="eyebrow text-white/60">Contact</h2>

          <a
            href={`mailto:${organiser.email}`}
            className={`${footerLinkClass} mt-4 inline-block break-all`}
          >
            {organiser.email}
          </a>

          */}

          {/* Social Links */}
          {socials.length > 0 && (
            <div>
              <h2 className="eyebrow text-white/60">Social Links</h2>

              <ul className="mt-4 flex items-center gap-5">
                {socials.map((social) => {
                  const label = social.label.toLowerCase();

                  const Icon = label.includes("instagram")
                    ? IconInstagram
                    : label.includes("linkedin")
                      ? IconLinkedIn
                      : label.includes("youtube")
                        ? IconYouTube
                        : null;

                  if (!Icon) return null;

                  return (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        title={social.label}
                        className="inline-flex size-10 items-center justify-center text-white/70 transition-colors hover:text-green"
                      >
                        <Icon className="size-5" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Copyright */}
      <div className="container-x relative z-10 border-t border-white/10 py-5 text-sm text-white/60">
        <p>{footer.copyright}</p>
      </div>
    </footer>
  );
}