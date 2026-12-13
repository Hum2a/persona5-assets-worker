import { HealthBadge } from "./HealthBadge";
import type { HealthStatus } from "../lib/types";

export function Hero({ health }: { health: HealthStatus | null }) {
  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__brand">PERSONA 5 ASSETS API</p>
          <h1 className="hero__title">
            <span>TAKE YOUR</span>
            <span className="hero__title-accent">HEART</span>
          </h1>
          <p className="hero__lead">
            Licence-gated art and models from a private R2 vault — served by a
            Cloudflare Worker with bearer auth, range requests, and rate limits.
          </p>
          <div className="hero__cta">
            <a className="slash-btn" href="#explorer">
              <span>Open explorer</span>
            </a>
            <a
              className="slash-btn ghost"
              href="https://personaassets.humza.website"
              target="_blank"
              rel="noreferrer"
            >
              <span>Read the docs</span>
            </a>
          </div>
          <div className="hero__status">
            <HealthBadge health={health} />
          </div>
        </div>

        <aside className="calling-card" aria-label="Calling card">
          <div className="calling-card__inner">
            <p className="calling-card__eyebrow">Sir Phantom Thief</p>
            <h2>
              We are the
              <br />
              <em>Assets API</em>
            </h2>
            <p>
              Send <code>Authorization: Bearer &lt;LICENCE_KEY&gt;</code> to
              unlock <code>/v1/manifest</code> and <code>/v1/file/&lt;key&gt;</code>.
              Nothing is public. Nothing is free to scrape.
            </p>
            <div className="calling-card__stamp">P5A</div>
          </div>
        </aside>
      </div>

      <style>{`
        .hero {
          min-height: min(92vh, 860px);
          display: grid;
          align-items: center;
          padding: clamp(2.5rem, 6vw, 4.5rem) 0 3rem;
        }
        .hero__grid {
          display: grid;
          gap: 2.5rem;
          align-items: center;
        }
        .hero__brand {
          margin: 0 0 0.85rem;
          font-family: var(--font-display);
          font-size: clamp(2rem, 6vw, 3.4rem);
          letter-spacing: 0.08em;
          line-height: 0.9;
          color: var(--p5-red);
          animation: slash-in 700ms var(--ease-slash) both, glitch-flicker 5s 1.2s ease-in-out infinite;
        }
        .hero__title {
          margin: 0;
          display: grid;
          gap: 0.15rem;
          font-family: var(--font-headline);
          font-size: clamp(2.8rem, 10vw, 6.2rem);
          line-height: 0.86;
          letter-spacing: 0.01em;
          text-transform: uppercase;
          animation: rise-in 800ms 120ms var(--ease-out) both;
        }
        .hero__title-accent {
          color: var(--p5-white);
          background: var(--p5-red);
          display: inline-block;
          width: fit-content;
          padding: 0.08em 0.18em 0.02em;
          transform: skewX(-10deg);
          box-shadow: 8px 8px 0 #000;
        }
        .hero__lead {
          margin: 1.2rem 0 0;
          max-width: 34rem;
          color: rgba(247, 244, 239, 0.78);
          font-size: 1.12rem;
          line-height: 1.45;
          animation: rise-in 800ms 220ms var(--ease-out) both;
        }
        .hero__cta {
          display: flex;
          flex-wrap: wrap;
          gap: 0.85rem;
          margin-top: 1.6rem;
          animation: rise-in 800ms 320ms var(--ease-out) both;
        }
        .hero__status {
          margin-top: 1.4rem;
          animation: rise-in 800ms 420ms var(--ease-out) both;
        }
        .calling-card {
          justify-self: center;
          width: min(100%, 380px);
          background: var(--p5-red);
          padding: 0.7rem;
          clip-path: var(--jagged);
          box-shadow: 16px 18px 0 #000;
          animation: calling-card-in 900ms 280ms var(--ease-out) both;
        }
        @keyframes calling-card-in {
          from {
            opacity: 0;
            transform: translateY(28px) rotate(-2deg);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(-2deg);
          }
        }
        .calling-card__inner {
          position: relative;
          background: var(--p5-card);
          color: var(--p5-black);
          padding: 1.5rem 1.35rem 1.7rem;
          clip-path: polygon(0 4%, 100% 0, 98% 100%, 2% 96%);
          min-height: 280px;
        }
        .calling-card__eyebrow {
          margin: 0 0 0.6rem;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--p5-red-deep);
        }
        .calling-card h2 {
          margin: 0 0 0.9rem;
          font-family: "Georgia", "Times New Roman", serif;
          font-size: 1.85rem;
          line-height: 1.15;
          font-weight: 700;
        }
        .calling-card h2 em {
          font-style: italic;
          color: var(--p5-red);
        }
        .calling-card p {
          margin: 0;
          font-family: "Georgia", "Times New Roman", serif;
          font-size: 0.98rem;
          line-height: 1.45;
        }
        .calling-card code {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          background: rgba(230, 0, 18, 0.1);
          padding: 0.05em 0.25em;
        }
        .calling-card__stamp {
          position: absolute;
          right: 0.9rem;
          bottom: 0.7rem;
          font-family: var(--font-display);
          font-size: 2rem;
          letter-spacing: 0.08em;
          color: rgba(230, 0, 18, 0.35);
          transform: rotate(-12deg);
        }
        @media (min-width: 920px) {
          .hero__grid {
            grid-template-columns: 1.15fr 0.85fr;
            gap: 3rem;
          }
          .calling-card {
            justify-self: end;
          }
          @keyframes calling-card-in {
            from {
              opacity: 0;
              transform: translateY(28px) rotate(-3deg);
            }
            to {
              opacity: 1;
              transform: translateY(0.5rem) rotate(-3deg);
            }
          }
        }
      `}</style>
    </section>
  );
}
