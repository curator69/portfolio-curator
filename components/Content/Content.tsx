import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Slider } from "@/store/useSlider";
import Backdrop from "./Backdrop";
import usePageThrow from "./usePageThrow";
import styles from "./Content.module.scss";

type Props = {
  children: React.ReactNode;
  slider: Slider;
  pathname: string;
  onClose: () => void;
};

// Set before a navigation that should return to the page's last position
export const scrollMemory = { restore: false };

const Content = ({ children, slider, pathname, onClose }: Props) => {
  const slabRef = usePageThrow();
  const scrollRef = useRef<HTMLDivElement>(null);

  // The page someone lands on shows at once; only later ones ease in
  const [landing, setLanding] = useState<string | null>(pathname);
  if (landing && landing !== pathname) setLanding(null);

  const positions = useRef(new Map<string, number>());

  useEffect(() => {
    const onPop = () => {
      scrollMemory.restore = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // This div scrolls instead of the window, so Next can't handle it for us:
  // new pages start at the top, going back returns to where you were
  useLayoutEffect(() => {
    const top = scrollMemory.restore ? positions.current.get(pathname) : 0;
    scrollMemory.restore = false;
    scrollRef.current?.scrollTo({ top: top ?? 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.inert = slider !== null;
  }, [slider]);

  return (
    <div
      ref={slabRef}
      className={`${styles.slab} ${slider ? styles[slider] : ""}`}
    >
      <Backdrop pathname={pathname} />
      <div
        ref={scrollRef}
        data-scroller
        className={styles.scroll}
        onScroll={(e) =>
          positions.current.set(pathname, e.currentTarget.scrollTop)
        }
      >
        <div
          key={pathname}
          className="page-enter"
          data-landing={landing !== null || undefined}
        >
          {children}
        </div>
      </div>
      {slider && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          className={styles.close}
          onClick={onClose}
        />
      )}
    </div>
  );
};

export default Content;
