import { useEffect, useRef } from "react";
import { Slider } from "@/store/useSlider";
import Backdrop from "./Backdrop";
import styles from "./Content.module.scss";

type Props = {
  children: React.ReactNode;
  slider: Slider;
  pathname: string;
  onClose: () => void;
};

const Content = ({ children, slider, pathname, onClose }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // This div scrolls instead of the window, so Next can't reset it for us
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.inert = slider !== null;
  }, [slider]);

  return (
    <div className={`${styles.slab} ${slider ? styles[slider] : ""}`}>
      <Backdrop pathname={pathname} />
      <div ref={scrollRef} className={styles.scroll}>
        <div key={pathname} className="page-enter">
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
