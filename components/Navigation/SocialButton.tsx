import { forwardRef } from "react";
import { Slider } from "@/store/useSlider";
import styles from "./SocialButton.module.scss";

type Props = {
  slider: Slider;
  onClick: () => void;
};

const SocialButton = forwardRef<HTMLButtonElement, Props>(function SocialButton(
  { slider, onClick },
  ref
) {
  const open = slider === "socials";

  return (
    <button
      ref={ref}
      type="button"
      aria-label={open ? "Close social links" : "Open social links"}
      aria-expanded={open}
      className={`${styles.button} ${open ? styles.open : ""} ${
        slider === "navigation" ? styles.hidden : ""
      }`}
      onClick={onClick}
    >
      <span className={styles.icon}>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className={styles.label}>
        <span>{open ? "Close" : "Connect"}</span>
      </span>
    </button>
  );
});

export default SocialButton;
