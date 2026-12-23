type Props = {
  name: string;
  demo_link?: string;
  code_link?: string;
  className?: string;
};

const linkClass =
  "underline decoration-white/30 decoration-1 underline-offset-8 transition-colors duration-500 hover:text-emerald-400 hover:decoration-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400";

const ProjectLinks = ({ name, demo_link, code_link, className = "" }: Props) =>
  demo_link || code_link ? (
    <div className={`flex gap-7 text-sm md:text-base ${className}`}>
      {demo_link && (
        <a
          href={demo_link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${name}`}
          className={linkClass}
        >
          Visit site
        </a>
      )}
      {code_link && (
        <a
          href={code_link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View code for ${name}`}
          className={linkClass}
        >
          View code
        </a>
      )}
    </div>
  ) : null;

export default ProjectLinks;
