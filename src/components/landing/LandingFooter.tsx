import { Link } from "react-router";
import { COMPANY_ADDRESS, COMPANY_NAME, COMPANY_NUMBER, CONTACT_EMAIL } from "../../lib/legal";
import { WHATSAPP_DISPLAY, whatsappUrl } from "./contact";
import Logo from "./Logo";
import { useCtaLinks } from "./useCtaLinks";

// The section links lead back to the landing page, so they also work from the privacy, terms and data deletion pages.
const home = import.meta.env.BASE_URL;

const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/146879496/" },
  { label: "YouTube", href: "https://www.youtube.com/@MindraOfficial-t5v" },
  { label: "TikTok", href: "https://www.tiktok.com/@mindraofficial1" },
  { label: "Instagram", href: "https://www.instagram.com/mindraofficial/" },
  { label: "X", href: "https://x.com/MindraOfficials" },
];

export default function LandingFooter() {
  const { signedIn, startTo, loginTo } = useCtaLinks();
  const columns = [
    {
      title: "Product",
      links: [
        { label: "How it works", href: `${home}#how` },
        { label: "Features", href: `${home}#features` },
        { label: "What's live", href: `${home}#roadmap` },
        { label: "Pricing", href: `${home}#pricing` },
        { label: "FAQ", href: `${home}#faq` },
      ],
    },
    {
      title: "Solutions",
      links: [
        { label: "For churches", to: "/churches" },
        { label: "For businesses", to: "/businesses" },
        { label: "For creators", to: "/creators" },
        { label: "For agencies", to: "/agencies" },
      ],
    },
    {
      title: "Account",
      links: signedIn
        ? [{ label: "Open your workspace", to: startTo }]
        : [
            { label: "Start free", to: startTo },
            { label: "Log in", to: loginTo },
          ],
    },
    {
      title: "Support",
      links: [
        { label: "Chat on WhatsApp", href: whatsappUrl("Hi Mindra, I'd like help getting started with Mindra."), external: true },
        { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", to: "/privacy" },
        { label: "Terms of Service", to: "/terms" },
        { label: "Data Deletion", to: "/data-deletion" },
      ],
    },
  ];

  return (
    <footer className="bg-[#0B0D1C] px-6 pt-10 pb-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <Logo onDark />
            <p className="mt-6 text-3xl leading-tight font-medium text-balance">
              Create, repurpose
              <br />
              <span className="text-white/45">and publish.</span>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/55">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-12">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-[15px] font-semibold">{column.title}</p>
                <ul className="mt-3 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {"to" in link ? (
                        <Link
                          to={link.to}
                          onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
                          className="text-[15px] text-white/60 transition-colors hover:text-white"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          target={"external" in link && link.external ? "_blank" : undefined}
                          rel={"external" in link && link.external ? "noopener noreferrer" : undefined}
                          className="text-[15px] text-white/60 transition-colors hover:text-white"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-16 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} {COMPANY_NAME} ({COMPANY_NUMBER}). Mindra is a product of {COMPANY_NAME}.
          </span>
          <span>
            {COMPANY_ADDRESS} · {WHATSAPP_DISPLAY} · {CONTACT_EMAIL}
          </span>
        </div>
      </div>
    </footer>
  );
}
