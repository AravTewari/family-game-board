// Sound comes from the control window. Schedule notes only after the browser enables audio.
const cues = {
  reveal: [523, 784], final_reveal: [523, 784], final_submit: [659, 880],
  award_points: [523, 659, 784], mistake: [156], show_mistake: [156],
  duplicate: [220, 220], timer_complete: [392, 294], test: [523, 659, 784]
};
let context;
export async function enableSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) throw Error("This browser cannot play game sounds.");
  if (!context || context.state === "closed") context = new Audio();
  if (context.state === "running") return;
  let timeout;
  try {
    await Promise.race([context.resume(), new Promise((_, reject) => {
      timeout = setTimeout(() => reject(Error("Select Test sound to enable audio in this browser.")), 1600);
    })]);
  } finally { clearTimeout(timeout); }
}
export async function playCue(action) {
  const notes = cues[action];
  if (!notes) return;
  await enableSound();
  const strike = action === "mistake" || action === "show_mistake";
  const duration = strike ? .38 : .23;
  const start = context.currentTime + .015;
  notes.forEach((frequency, index) => {
    const osc = context.createOscillator(), gain = context.createGain();
    const time = start + index * .135;
    osc.type = strike ? "triangle" : "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, time);
    gain.gain.exponentialRampToValueAtTime(.23, time + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    osc.start(time);
    osc.stop(time + duration + .01);
  });
}
