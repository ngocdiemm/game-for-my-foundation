/* Tiny synth: each sound is a list of [frequency in Hz, delay in seconds]. */
const SOUNDS = {
  tap: [[660, 0]],
  good: [
    [659, 0],
    [880, 0.09],
  ],
  bad: [
    [260, 0],
    [220, 0.12],
  ],
  win: [
    [523, 0],
    [659, 0.1],
    [784, 0.2],
    [1047, 0.32],
  ],
};

let audioContext;
const playSound = (name) => {
  if (!progress.soundOn) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
    for (const [frequency, delay] of SOUNDS[name]) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = audioContext.currentTime + delay;
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.24);
    }
  } catch (error) {
    /* no audio device: stay silent */
  }
};
