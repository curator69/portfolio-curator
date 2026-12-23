import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { email, socials } from "@/data/socials";
import styles from "./Navigation.module.scss";
import { OpenedBy, useSlider } from "@/store/useSlider";

type Props = {
  openedBy: OpenedBy;
  open: boolean;
};

const Navigation = ({ openedBy, open }: Props) => {
  const { setSlider } = useSlider();
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const items = openedBy === "navigation" ? links : socialLinks;

  // The menu always sits behind the page; keep it out of the tab order when covered
  useEffect(() => {
    if (ref.current) ref.current.inert = !open;
  }, [open]);

  return (
    <nav
      ref={ref}
      onPointerMove={(e) => {
        e.currentTarget.style.setProperty("--mx", `${e.clientX}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY}px`);
      }}
      aria-label={openedBy === "navigation" ? "Main" : "Social links"}
      className={`${styles.wrapper} ${open ? styles.open : ""} ${
        openedBy === "navigation" ? styles.top : styles.bottom
      }`}
    >
      {items.map((link, index) => {
        const external = openedBy === "socials";
        const active =
          !external &&
          (link.href === "/"
            ? pathname === "/"
            : pathname.startsWith(link.href));

        return (
          <Link
            href={link.href}
            key={link.href}
            className={`${styles.link} ${active ? styles.active : ""}`}
            style={{ "--i": index } as React.CSSProperties}
            aria-current={active ? "page" : undefined}
            onClick={() => setSlider(null)}
            {...(external && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
          >
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
};

export default Navigation;

const links = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Projects", href: "/projects" },
  { name: "Contact", href: "/contact" },
];

const socialLinks = [...socials, { name: "Email", href: `mailto:${email}` }];
