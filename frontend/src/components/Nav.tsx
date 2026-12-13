import { HealthBadge } from "./HealthBadge";
import type { HealthStatus } from "../lib/types";

const links = [
  { href: "#api", label: "API" },
  { href: "#explorer", label: "Explorer" },
  {
    href: "https://personaassets.humza.website",
    label: "Docs",
    external: true,
  },
];

export function Nav({ health }: { health: HealthStatus | null }) {
  return (
    <header className="nav">
      <div className="container nav__inner">
        <a className="nav__brand" href="#top">
          <span className="nav__mark" aria-hidden="true" />
          <span className="nav__name">P5 ASSETS</span>
        </a>
        <nav className="nav__links" aria-label="Primary">
          {links.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
              </a>
            ) : (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ),
          )}
        </nav>
        <HealthBadge health={health} compact />
      </div>
      <style>{`
        .nav {
          position: sticky;
          top: 0;
          z-index: 30;
          backdrop-filter: blur(10px);
          background: rgba(7, 7, 7, 0.72);
          border-bottom: 1px solid var(--p5-line);
        }
        .nav__inner {
          display: flex;
          align-items: center;
          gap: 1rem;
          min-height: 4.25rem;
        }
        .nav__brand {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          text-decoration: none;
          margin-right: auto;
        }
        .nav__mark {
          width: 1.15rem;
          height: 1.55rem;
          background: var(--p5-red);
          clip-path: polygon(50% 0, 100% 100%, 0 100%);
          box-shadow: 2px 2px 0 #000;
        }
        .nav__name {
          font-family: var(--font-display);
          font-size: 1.55rem;
          letter-spacing: 0.08em;
          line-height: 1;
        }
        .nav__links {
          display: none;
          gap: 1.25rem;
        }
        .nav__links a {
          text-decoration: none;
          font-family: var(--font-headline);
          font-size: 0.78rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          opacity: 0.78;
        }
        .nav__links a:hover {
          opacity: 1;
          color: var(--p5-red-hot);
        }
        @media (min-width: 760px) {
          .nav__links { display: flex; }
        }
      `}</style>
    </header>
  );
}
