import { useEffect } from "react";
import Lenis from "lenis";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { SoundWall } from "./components/SoundWall";
import { MakeSection } from "./components/MakeSection";
import { Catalogue } from "./components/Catalogue";
import { BuildSection } from "./components/BuildSection";
import { ListenSection } from "./components/ListenSection";
import { ShipSection } from "./components/ShipSection";
import { Honesty } from "./components/Honesty";
import { Footer } from "./components/Footer";
import { registerLenis } from "./lib/scroll";

export default function App() {
  useEffect(() => {
    if (!window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const raf = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    registerLenis(lenis);
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        跳到主要内容
      </a>
      <Nav />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Hero />
        <SoundWall />
        <MakeSection />
        <Catalogue />
        <BuildSection />
        <ListenSection />
        <ShipSection />
        <Honesty />
      </main>
      <Footer />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
