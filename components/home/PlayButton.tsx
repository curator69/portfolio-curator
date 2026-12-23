"use client";

import AnimatedButton from "./AnimatedButton";
import { play } from "./play";

// The game is all motion, so it isn't offered when less of it is asked for
const PlayButton = () => (
  <span className="flex motion-reduce:hidden">
    <AnimatedButton text="Play a game instead" onClick={play} />
  </span>
);

export default PlayButton;
