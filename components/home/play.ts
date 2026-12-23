// Starts the hidden game. ParticleField listens, and loads it on demand.
export const PLAY = "signal:play";
export const play = () => window.dispatchEvent(new Event(PLAY));
