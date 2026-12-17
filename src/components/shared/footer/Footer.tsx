import { useSettings } from "@/hooks/useSettings";
import { stripParagraphTags } from "@/lib/utils";
import { useGetFooterInfoQuery } from "@/redux/api";
import type { FooterCategory, FooterItem } from "@/types";
import { Link2, Mail, MapPin, Phone } from "lucide-react";
import type { IconType } from "react-icons";
import { FaLinkedinIn } from "react-icons/fa6";
import {
  SiFacebook,
  SiInstagram,
  SiTiktok,
  SiX,
  SiYoutube,
} from "react-icons/si";
import { Link } from "react-router";
import Logo from "../Logo";

const socialIcons: Record<string, IconType> = {
  facebook: SiFacebook,
  fb: SiFacebook,
  instagram: SiInstagram,
  linkedin: FaLinkedinIn,
  tiktok: SiTiktok,
  twitter: SiX,
  x: SiX,
  youtube: SiYoutube,
};

const stripHtml = (html?: string | null) => {
  if (!html) return "";

  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
};

const Footer = () => {
  const { data } = useGetFooterInfoQuery();
  const { settings } = useSettings();

  const categories: FooterCategory[] = data?.data?.categories ?? [];
  const orderedCategories = [...categories].sort((first, second) => {
    const order = (name: string) => {
      const normalizedName = name?.toLowerCase() ?? "";
      if (normalizedName.includes("consumer policy")) return 0;
      if (normalizedName.includes("information")) return 1;
      return 2;
    };

    return order(first.name) - order(second.name);
  });
  const addresses = [
    ...new Map(
      settings?.addresses.map((address) => [address.address, address]) ?? [],
    ).values(),
  ];
  const phones = [...new Set(settings?.phones.map(({ phone }) => phone) ?? [])];
  const emails = [...new Set(settings?.emails.map(({ email }) => email) ?? [])];

  return (
    <footer data-reveal="up" className="mt-16 rounded-t-2xl border-t border-border bg-secondary text-secondary-foreground shadow-[0_-2px_8px_rgba(43,36,32,0.04)] sm:mt-20">
      <div className="mx-auto w-full max-w-[85%] py-6 sm:py-7 lg:py-8">
        <div className="grid gap-6 pb-6 sm:pb-7 lg:grid-cols-[minmax(16rem,1fr)_minmax(0,1.35fr)] lg:gap-10">
          <div className="max-w-xl">
            <Logo />

            <p className="mt-3 max-w-lg font-serif text-lg leading-relaxed text-secondary-foreground sm:text-xl">
              {stripHtml(settings?.short_description)}
            </p>

            <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
              {addresses.map((address) => (
                <div
                  key={address.address}
                  className="flex min-w-0 items-start gap-3">
                  <MapPin
                    size={17}
                    className="mt-0.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {address.map_url ? (
                    <a
                      href={address.map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="leading-5 transition-colors hover:text-primary">
                      {stripParagraphTags(address.address)}
                    </a>
                  ) : (
                    <span className="leading-5">
                      {stripHtml(address.address)}
                    </span>
                  )}
                </div>
              ))}

              {phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone}`}
                  className="flex min-w-0 items-start gap-3 leading-5 transition-colors hover:text-primary">
                  <Phone
                    size={17}
                    className="mt-0.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="break-all">{phone}</span>
                </a>
              ))}

              {emails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="flex min-w-0 items-start gap-3 leading-5 transition-colors hover:text-primary">
                  <Mail
                    size={17}
                    className="mt-0.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="break-all">{email}</span>
                </a>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              {settings?.social_links.map((link) => {
                const platform = link.platform ?? "";
                const Icon = socialIcons[platform.toLowerCase()] ?? Link2;

                return (
                  <a
                    key={`${platform}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={platform || "Social link"}
                    title={platform || "Social link"}
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background/70 text-muted-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                    <Icon size={17} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-5 gap-y-6 sm:gap-x-6">
            {orderedCategories.map((category) => (
              <div key={category.id}>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  {category.name}
                </h3>

                <ul className="space-y-2.5">
                  {(Array.isArray(category.items) ? category.items : []).map((item: FooterItem) => (
                    <li key={item.id}>
                      <Link
                        to={`/footer/${item.slug}`}
                        className="text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{stripHtml(settings?.copyright_text)}</p>
          <p>{settings?.company_name}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
