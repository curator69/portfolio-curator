import { skills } from "@/data/skills";
import Image from "next/image";

const skillTypes = Array.from(new Set(skills.map((skill) => skill.type)));

const Skills = () => (
  <section className="mt-16 md:mt-24 pb-24">
    <h2 className="text-2xl md:text-3xl font-bold mb-6 md:mb-10">
      Skills &amp; Technologies
    </h2>

    {skillTypes.map((type) => (
      <div
        key={type}
        className="scroll-rise grid md:grid-cols-[200px_1fr] gap-3 md:gap-6 mb-8 md:mb-10"
      >
        <h3 className="text-emerald-400 md:pt-2">{type}</h3>

        <ul className="flex flex-wrap gap-2">
          {skills
            .filter((skill) => skill.type === type)
            .map((skill) => (
              <li
                key={skill.name}
                className="flex items-center gap-2.5 rounded-full border border-white/15 py-1.5 pl-1.5 pr-4 text-sm transition-colors duration-500 hover:border-emerald-400"
              >
                <span className="grid place-items-center w-7 h-7 rounded-full bg-gray-800 p-1.5">
                  <Image
                    src={skill.imageUrl}
                    alt=""
                    width={20}
                    height={20}
                    className="w-full h-full object-contain"
                  />
                </span>
                {skill.name}
              </li>
            ))}
        </ul>
      </div>
    ))}
  </section>
);

export default Skills;
