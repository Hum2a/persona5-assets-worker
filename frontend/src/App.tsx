import { useEffect, useState } from "react";
import { Stage } from "./components/Stage";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { EndpointRef } from "./components/EndpointRef";
import { Explorer } from "./components/Explorer";
import { Footer } from "./components/Footer";
import { fetchHealth } from "./lib/api";
import type { HealthStatus } from "./lib/types";

export default function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      const next = await fetchHealth();
      if (!cancelled) setHealth(next);
    }

    void poll();
    const id = window.setInterval(() => void poll(), 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return (
    <Stage>
      <Nav health={health} />
      <main>
        <Hero health={health} />
        <EndpointRef />
        <Explorer />
      </main>
      <Footer />
    </Stage>
  );
}
