export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>
          Personal use only. Assets © ATLUS / SEGA / P-Studio. This Worker UI
          never redistributes files without your licence key.
        </p>
        <p className="mono">
          <a href="https://personaassets.humza.website" target="_blank" rel="noreferrer">
            docs
          </a>
          {" · "}
          <a href="https://p5.humza.website">p5.humza.website</a>
        </p>
      </div>
      <style>{`
        .footer {
          border-top: 1px solid var(--p5-line);
          padding: 2rem 0 2.5rem;
          background: rgba(0, 0, 0, 0.35);
        }
        .footer__inner {
          display: grid;
          gap: 0.7rem;
        }
        .footer p {
          margin: 0;
          color: var(--p5-muted);
          max-width: 46rem;
          line-height: 1.45;
          font-size: 0.92rem;
        }
        .footer a {
          color: var(--p5-white);
          text-decoration: none;
        }
        .footer a:hover {
          color: var(--p5-red-hot);
        }
      `}</style>
    </footer>
  );
}
