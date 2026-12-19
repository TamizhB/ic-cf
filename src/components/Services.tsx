import Link from "next/link";
import { t, type Lang } from "@/lib/i18n";
import { IconExternal } from "./icons";

const SERVICES: { key: string; href: string; external?: boolean }[] = [
  { key: "services.wedding", href: "/?type=wedding#gallery" },
  { key: "services.web", href: "/?type=web-invitation#gallery" },
  { key: "services.video", href: "/?type=video-invitation#gallery" },
  { key: "services.manjal", href: "/?type=other#gallery" },
  { key: "services.housewarming", href: "/?type=housewarming#gallery" },
  { key: "services.earpiercing", href: "/?type=earring#gallery" },
  { key: "services.birthday", href: "/?type=birthday#gallery" },
  { key: "services.reception", href: "/?type=engagement#gallery" },
  { key: "services.custom", href: "/contact" },
  { key: "services.thamboolam", href: "/?type=thamboolam#gallery" },
  { key: "services.printing", href: "/?type=printing#gallery" },
];

function ServiceIcon({ name }: { name: string }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "services.wedding":
      return (
        <svg {...common}>
          <path d="M12 21s-7-4.35-9.33-8.36C.96 9.67 2.1 6.5 4.94 4.92A5.4 5.4 0 0 1 12 6.6a5.4 5.4 0 0 1 7.06-1.68c2.84 1.58 3.98 4.75 2.27 7.72C19 16.65 12 21 12 21Z" />
        </svg>
      );
    case "services.web":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.5 2.5 4 5.2 4 8.5s-1.5 6-4 8.5c-2.5-2.5-4-5.2-4-8.5s1.5-6 4-8.5Z" />
        </svg>
      );
    case "services.video":
      return (
        <svg {...common}>
          <rect x="3" y="6.5" width="12.5" height="11" rx="2.2" />
          <path d="m15.5 10 5-2.5v9l-5-2.5z" />
        </svg>
      );
    case "services.manjal":
      return (
        <svg {...common}>
          <path d="M12 3c2.5 2.2 4 4.8 4 7.2A4 4 0 1 1 8 10.2C8 7.8 9.5 5.2 12 3Z" />
          <path d="M7 14.5c1.2 1.8 3 2.8 5 2.8s3.8-1 5-2.8" />
          <path d="M9 20h6" />
        </svg>
      );
    case "services.housewarming":
      return (
        <svg {...common}>
          <path d="M4 10.5 12 4l8 6.5" />
          <path d="M6.5 9.8V20h11V9.8" />
          <path d="M10 20v-5h4v5" />
        </svg>
      );
    case "services.earpiercing":
      return (
        <svg {...common}>
          <path d="M12 3a5 5 0 0 0-5 5c0 2.2 1.2 3.6 2.4 4.8.8.8 1.6 1.7 1.6 3.2a1.5 1.5 0 0 0 3 0" />
          <circle cx="14.5" cy="18" r="2" />
        </svg>
      );
    case "services.birthday":
      return (
        <svg {...common}>
          <path d="M4 14.5h16v3.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3.5Z" />
          <path d="M6 14.5c0-3 2.7-5 6-5s6 2 6 5" />
          <path d="M12 9.5V6.5" />
          <path d="M12 4.5c.8.8 1.2 1.4 1.2 2 0 .7-.5 1.2-1.2 1.2s-1.2-.5-1.2-1.2c0-.6.4-1.2 1.2-2Z" />
        </svg>
      );
    case "services.reception":
      return (
        <svg {...common}>
          <path d="M8 7a2 2 0 1 0 0 .01" />
          <path d="M16 7a2 2 0 1 0 0 .01" />
          <path d="M7 20v-2.5c0-2 1.2-3.2 3-3.6" />
          <path d="M17 20v-2.5c0-2-1.2-3.2-3-3.6" />
          <path d="m10 12 2 2 2-2" />
        </svg>
      );
    case "services.custom":
      return (
        <svg {...common}>
          <path d="m12 3 1.8 3.7L18 8l-3 2.9.7 4.1-3.7-2-3.7 2 .7-4.1L6 8l4.2-1.3L12 3Z" />
          <path d="M5 19h14" />
        </svg>
      );
    case "services.thamboolam":
      return (
        <svg {...common}>
          <path d="M6 8.5h12l-1 10.5H7L6 8.5Z" />
          <path d="M9 8.5c0-2 1.3-3.5 3-3.5s3 1.5 3 3.5" />
          <path d="M9.5 12h5" />
        </svg>
      );
    case "services.printing":
      return (
        <svg {...common}>
          <path d="M7 8V4h10v4" />
          <rect x="5" y="8" width="14" height="8" rx="2" />
          <path d="M7 16h10v4H7z" />
          <path d="M9 12h.01" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

export default function Services({ lang }: { lang: Lang }) {
  return (
    <section className="mt-10 sm:mt-14" aria-labelledby="services-title">
      <div className="text-center">
        <p className="kicker">{t(lang, "nav.collection")}</p>
        <h2 id="services-title" className="section-title mt-1.5">
          {t(lang, "services.title")}
        </h2>
        <p className="lead mx-auto mt-2 max-w-xl">{t(lang, "services.subtitle")}</p>
        <div className="ornament mt-4 justify-center">
          <span className="diamond" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {SERVICES.map((service) => (
          <Link key={service.key} href={service.href} className="service-card group">
            <span className="service-icon" aria-hidden="true">
              <ServiceIcon name={service.key} />
            </span>
            <span className="mt-2 block font-display text-[1.02rem] font-semibold leading-snug text-maroon sm:text-lg">
              {t(lang, service.key)}
            </span>
            {service.key === "services.printing" && (
              <IconExternal size={13} className="mt-1.5 text-gold" />
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
