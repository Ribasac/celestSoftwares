// components/Hero.jsx
import BackgroundScene from "./BackgroundScene";
import CelestHeroScene from "./CelestHeroScene";
import { FaArrowDown, FaBeer } from "react-icons/fa";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full -z-2">
        <BackgroundScene></BackgroundScene>
      </div>
      <div className="relative w-full h-full z-2">
        <div className="flex w-full h-full justify-between items-end px-section-x py-section-y">
          <div className="w-4/12 flex flex-col  gap-md ">
            <h1 className="text-hero-h1 text-text-primary">
              From Substrate, Life Emerges
            </h1>
            <h2 className="text-hero-h2 text-text-secondary">
              Witness the dawn of living software — Celest’s code sprouting into
              intelligent systems.
            </h2>
            <button className="bg-control-dark text-text-inverse w-fit px-md py-xs rounded-2xl tracking-widest uppercase text-button flex gap-[0.5vw] items-center leading-[1]">
              Explore the Emergence
              <div className="w-[0.6vw] h-[0.6vw] bg-accent animate-pulse rounded-full"></div>
            </button>
          </div>
          <div>
            <div className="tracking-widest uppercase text-button text-text-secondary flex gap-xs items-center animate-pulse">
              Scroll To Explore{" "}
              <div>
                <FaArrowDown className="text-text-secondary"></FaArrowDown>
              </div>
            </div>
          </div>
          <div className="w-4/12 flex flex-col h-full justify-end gap-md items-end">
            <div></div>
            <p className="text-text-primary text-hero-h2 leading-[1.2]">
              In that quiet void of logic and structure, a spark of life begins.
              Watch as a thousand particles coalesce, forming the first pulse of
              Celest’s living code.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
