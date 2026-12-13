import type { ReactNode } from "react";

export function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="stage">
      <div className="stage__bg" aria-hidden="true">
        <span className="stage__slash stage__slash--a" />
        <span className="stage__slash stage__slash--b" />
        <span className="stage__slash stage__slash--c" />
        <span className="stage__orb" />
      </div>
      {children}
      <style>{`
        .stage {
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          background:
            radial-gradient(1200px 600px at 80% -10%, rgba(230, 0, 18, 0.28), transparent 60%),
            radial-gradient(900px 500px at -10% 30%, rgba(230, 0, 18, 0.12), transparent 55%),
            linear-gradient(160deg, #050505 0%, #120607 42%, #070707 100%);
        }
        .stage__bg {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          z-index: 0;
        }
        .stage__slash {
          position: absolute;
          display: block;
          background: linear-gradient(90deg, transparent, rgba(230, 0, 18, 0.55), transparent);
          transform-origin: center;
          animation: drift 9s ease-in-out infinite;
        }
        .stage__slash--a {
          width: 140%;
          height: 3px;
          top: 18%;
          left: -20%;
          rotate: -18deg;
        }
        .stage__slash--b {
          width: 120%;
          height: 8px;
          top: 58%;
          left: -10%;
          rotate: -18deg;
          opacity: 0.45;
          animation-delay: -2s;
        }
        .stage__slash--c {
          width: 90%;
          height: 2px;
          top: 78%;
          left: 5%;
          rotate: 12deg;
          background: linear-gradient(90deg, transparent, rgba(247, 244, 239, 0.35), transparent);
          animation-delay: -4s;
        }
        .stage__orb {
          position: absolute;
          width: 42vw;
          height: 42vw;
          right: -8vw;
          top: -8vw;
          border-radius: 40% 60% 55% 45%;
          background:
            repeating-linear-gradient(
              -28deg,
              rgba(230, 0, 18, 0.18) 0 10px,
              transparent 10px 22px
            );
          filter: blur(0.2px);
          animation: drift 12s ease-in-out infinite;
        }
        .stage > *:not(.stage__bg) {
          position: relative;
          z-index: 1;
        }
      `}</style>
    </div>
  );
}
