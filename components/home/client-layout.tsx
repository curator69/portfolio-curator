"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Navigation from "@/components/Navigation/Navigation";
import HamburgerIcon from "@/components/Navigation/HamburgerIcon";
import SocialButton from "@/components/Navigation/SocialButton";
import Content from "@/components/Content/Content";
import PageTransition from "./PageTransition";
import { OpenedBy, useSlider } from "@/store/useSlider";

type Props = {
  children: React.ReactNode;
};

export default function ClientLayout({ children }: Props) {
  const { slider, setSlider, openedBy, setOpenedBy } = useSlider();
  const pathname = usePathname();
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const socialRef = useRef<HTMLButtonElement>(null);

  const toggle = (panel: OpenedBy) => {
    setOpenedBy(panel);
    setSlider(slider === null ? panel : null);
  };

  useEffect(() => {
    if (!slider) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setSlider(null);
      (slider === "navigation" ? hamburgerRef : socialRef).current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slider, setSlider]);

  return (
    <PageTransition>
      <HamburgerIcon
        ref={hamburgerRef}
        slider={slider}
        onClick={() => toggle("navigation")}
      />
      <Navigation openedBy={openedBy} open={slider !== null} />
      <Content
        slider={slider}
        pathname={pathname}
        onClose={() => setSlider(null)}
      >
        {children}
      </Content>
      <SocialButton
        ref={socialRef}
        slider={slider}
        onClick={() => toggle("socials")}
      />
    </PageTransition>
  );
}
