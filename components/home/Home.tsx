import CrypticName from "./CrypticName";
import AnimatedButton from "./AnimatedButton";
import Clock from "./Clock";
import Monogram from "./Monogram";
import ParticleField from "./ParticleField";

const Home = () => (
  <div className="relative h-[100dvh] overflow-hidden bg-black flex flex-col items-center justify-center px-4">
    <ParticleField />

    <div className="absolute top-6 left-6">
      <Monogram letter="R" size="md" animated={false} />
    </div>

    <article className="relative flex flex-col items-center text-center">
      <CrypticName
        text="Rushikesh"
        className="text-[12.5vw] md:text-[min(12vw,26dvh)] uppercase leading-none font-extrabold"
      />

      <p
        className="rise mt-5 md:mt-8 text-sm xs:text-base md:text-xl text-gray-300"
        style={{ animationDelay: "0.45s" }}
      >
        A Software Engineer from Mumbai, India.
      </p>
      <p
        className="rise mt-2 md:mt-3 text-sm md:text-base text-emerald-400"
        style={{ animationDelay: "0.52s" }}
      >
        Open to full-time and freelance work.
      </p>

      <div
        className="rise mt-8 md:mt-10 flex gap-3 sm:gap-4"
        style={{ animationDelay: "0.6s" }}
      >
        <span data-shape className="flex">
          <AnimatedButton href="/projects" text="See projects" primary />
        </span>
        <AnimatedButton href="/about" text="About me" />
      </div>
    </article>

    <Clock />
  </div>
);

export default Home;
