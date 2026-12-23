import AnimatedButton from "@/components/home/AnimatedButton";
import CrypticName from "@/components/home/CrypticName";
import ParticleField from "@/components/home/ParticleField";
import PlayButton from "@/components/home/PlayButton";

export const metadata = { title: "Page not found | Rushikesh" };

export default function NotFound() {
  return (
    <div
      data-own-background
      className="relative h-[100dvh] overflow-hidden flex flex-col items-center justify-center px-4 text-center"
    >
      <ParticleField />
      <article className="relative flex flex-col items-center">
        <CrypticName
          text="404"
          className="relative text-[28vw] md:text-[min(22vw,40dvh)] leading-none"
        />
        <p className="relative mt-5 mb-9 md:text-xl text-gray-300">
          There&apos;s no page at this address.
        </p>
        <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
          <AnimatedButton href="/" text="Go to home page" primary />
          <PlayButton />
        </div>
      </article>
    </div>
  );
}
