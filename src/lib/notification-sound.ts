let audioContext: AudioContext | null = null;

/** A short two-tone alert inspired by Telegram's compact message sound. */
export const playCustomerNotificationSound = () => {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") return;

  audioContext ??= new AudioContext();
  const context = audioContext;
  const play = () => {
    const now = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    gain.connect(context.destination);

    const first = context.createOscillator();
    first.type = "sine";
    first.frequency.setValueAtTime(880, now);
    first.connect(gain);
    first.start(now);
    first.stop(now + 0.11);

    const second = context.createOscillator();
    second.type = "sine";
    second.frequency.setValueAtTime(1174.66, now + 0.08);
    second.connect(gain);
    second.start(now + 0.08);
    second.stop(now + 0.24);
  };

  if (context.state === "suspended") {
    void context.resume().then(play);
  } else {
    play();
  }
};
