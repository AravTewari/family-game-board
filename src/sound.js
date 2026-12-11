// Play the published recordings from Friendly Feud 3.10.4.
const source = "https://raw.githubusercontent.com/joshzcold/Friendly-Feud/23ff44744bb9fe1241023961e1772bc311f7f96f/public/";
const clips = {
  reveal: "good-answer.mp3",
  final_reveal: "fm-answer-reveal.mp3",
  final_submit: "good-answer.mp3",
  award_points: "good-answer.mp3",
  mistake: "wrong.mp3",
  show_mistake: "wrong.mp3",
  duplicate: "duplicate.mp3",
  final_wrong: "try-again.mp3",
  timer_complete: "try-again.mp3"
};
const recordings = new Map();
let context, activeSource;
let request = 0;

function recording(file) {
  if (!recordings.has(file)) {
    const pending = fetch(source + file, {cache:"force-cache", credentials:"omit"})
      .then(response => {
        if (!response.ok) throw Error("Could not load the Friendly Feud sound. Check the connection and try again.");
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .catch(error => {
        recordings.delete(file);
        throw error;
      });
    recordings.set(file, pending);
  }
  return recordings.get(file);
}

export async function enableSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) throw Error("This browser cannot play game sounds.");
  if (!context || context.state === "closed") {
    context = new Audio();
    for (const file of new Set(Object.values(clips))) {
      // A failed preload is retried when the host selects that cue.
      void recording(file).catch(()=>{});
    }
  }
  if (context.state === "running") return;
  let timeout;
  try {
    await Promise.race([context.resume(), new Promise((_, reject) => {
      timeout = setTimeout(() => reject(Error("Select Test ringer or Test buzzer to enable audio.")), 1600);
    })]);
  } finally { clearTimeout(timeout); }
}

export function stopSound() {
  request++;
  if (activeSource) {
    activeSource.stop();
    activeSource = undefined;
  }
}

export async function playCue(action) {
  const file = clips[action];
  if (!file) return false;
  stopSound();
  const current = request;
  await enableSound();
  const buffer = await recording(file);
  if (current !== request) return false;
  const player = context.createBufferSource();
  player.buffer = buffer;
  player.connect(context.destination);
  player.onended = () => {
    player.disconnect();
    if (activeSource === player) activeSource = undefined;
  };
  activeSource = player;
  player.start();
  return true;
}
