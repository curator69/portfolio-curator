import styles from "./Monogram.module.scss";

const R =
  "M30,20 h40 a20,20 0 0 1 0,40 h-10 l25,30 h-25 l-20,-30 h-10 v30 h-20 v-70 Z M30,34 h38 a6,6 0 0 1 0,12 h-38 Z";

// Five points on the ring. Rounded, as Node and browsers can differ in the last
// digit, which would break hydration.
const dots = [0, 1, 2, 3, 4].map((i) => {
  const angle = ((i * 2) / 5) * Math.PI - Math.PI / 2;
  return [Math.cos(angle), Math.sin(angle)].map((n) =>
    (50 + n * 46).toFixed(2)
  );
});
const star = `M${[0, 2, 4, 1, 3].map((i) => dots[i].join(" ")).join(" L")} Z`;

// The R is drawn by a line of light, which then keeps circling it. On hover the
// dots around it turn and link up, like the network on the home page.
const Monogram = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className={styles.logo}>
    <circle cx="50" cy="50" r="46" className={styles.ring} />
    <circle cx="50" cy="50" r="46" pathLength={100} className={styles.comet} />

    <g className={styles.turn}>
      <g className={styles.orbit}>
        <path d={star} pathLength={1} className={styles.star} />
        {dots.map(([x, y]) => (
          <circle key={x + y} cx={x} cy={y} r="2.6" className={styles.dot} />
        ))}
      </g>
    </g>

    <g transform="translate(50 50) scale(0.58) translate(-49 -55)">
      <path d={R} fillRule="evenodd" className={styles.letter} />
      <path d={R} pathLength={1} className={styles.outline} />
      <path d={R} pathLength={100} className={styles.light} />
    </g>
  </svg>
);

export default Monogram;
