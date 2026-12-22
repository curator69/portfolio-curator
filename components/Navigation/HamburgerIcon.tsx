import { forwardRef } from "react";
import { Slider } from "@/store/useSlider";
import styles from "./HamburgerIcon.module.scss";

type Props = {
  slider: Slider;
  onClick: () => void;
};

const HamburgerIcon = forwardRef<HTMLButtonElement, Props>(
  function HamburgerIcon({ slider, onClick }, ref) {
    const open = slider === "navigation";

    return (
      <button
        ref={ref}
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className={`${styles.button} ${open ? styles.open : ""} ${
          slider === "socials" ? styles.hidden : ""
        }`}
        onClick={onClick}
      >
        <span />
        <span />
        <span />
      </button>
    );
  }
);

export default HamburgerIcon;
