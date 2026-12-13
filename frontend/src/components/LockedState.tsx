import { MOCK_LICENCE_KEY } from "../lib/mock";

export function LockedState({
  onUseMock,
}: {
  onUseMock: () => void;
}) {
  return (
    <div className="locked">
      <div className="locked__badge">LOCKED</div>
      <h3>Enter a licence key to open the vault</h3>
      <p>
        Keys stay in <code>localStorage</code> on this device and are only sent
        to this Worker as <code>Authorization: Bearer …</code>. Assets are never
        made public.
      </p>
      <button type="button" className="slash-btn ghost" onClick={onUseMock}>
        <span>Local mock only ({MOCK_LICENCE_KEY})</span>
      </button>
      <p className="locked__hint">
        Mock unlocks placeholder SVG tiles in the browser. It never authenticates
        against R2 and is not a real licence key.
      </p>
      <style>{`
        .locked {
          position: relative;
          padding: 2.4rem 1.4rem;
          text-align: center;
          background:
            repeating-linear-gradient(
              -28deg,
              rgba(230, 0, 18, 0.08) 0 12px,
              transparent 12px 24px
            ),
            #101010;
          border: 2px solid rgba(230, 0, 18, 0.45);
          clip-path: var(--slash-tight);
        }
        .locked__badge {
          display: inline-block;
          margin-bottom: 0.9rem;
          padding: 0.35rem 0.8rem;
          background: var(--p5-red);
          color: white;
          font-family: var(--font-display);
          letter-spacing: 0.12em;
          font-size: 1.2rem;
          transform: skewX(-10deg);
          box-shadow: 4px 4px 0 #000;
        }
        .locked h3 {
          margin: 0 0 0.55rem;
          font-family: var(--font-headline);
          font-size: clamp(1.4rem, 4vw, 2rem);
          text-transform: uppercase;
        }
        .locked p {
          margin: 0 auto 1.2rem;
          max-width: 36rem;
          color: var(--p5-muted);
          line-height: 1.45;
        }
        .locked code {
          font-family: var(--font-mono);
          font-size: 0.82em;
          color: var(--p5-white);
        }
        .locked__hint {
          margin: 1rem auto 0;
          max-width: 32rem;
          color: var(--p5-muted);
          font-size: 0.8rem;
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
}
