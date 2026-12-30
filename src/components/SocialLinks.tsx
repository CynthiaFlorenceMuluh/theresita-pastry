import { bakery, socialHref } from "../config/bakery";
import { IconFacebook, IconInstagram, IconMail, IconPhone, IconTikTok, IconWhatsApp } from "./Icons";

const socialIcons = {
  instagram: IconInstagram,
  facebook: IconFacebook,
  tiktok: IconTikTok,
} as const;

export function SocialLinks({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <div className={`social-icon-row ${tone === "dark" ? "on-dark" : ""}`}>
      {bakery.social.map((link) => {
        const Icon = socialIcons[link.id];
        return (
          <a
            key={link.id}
            className="social-icon-btn"
            href={socialHref(link)}
            rel="noreferrer"
            aria-label={`${link.label} ${link.displayName}`}
          >
            <Icon className="icon" />
          </a>
        );
      })}
      <a
        className="social-icon-btn"
        href={`https://wa.me/${bakery.whatsappDigits}`}
        aria-label={`WhatsApp ${bakery.phoneDisplay}`}
      >
        <IconWhatsApp className="icon" />
      </a>
      <a className="social-icon-btn" href={`tel:${bakery.phoneTel}`} aria-label={`Call ${bakery.phoneDisplay}`}>
        <IconPhone className="icon" />
      </a>
      <a className="social-icon-btn" href={`mailto:${bakery.email}`} aria-label={`Email ${bakery.email}`}>
        <IconMail className="icon" />
      </a>
    </div>
  );
}
