// ------------------ HUDBA ------------------
export const bgMusic = document.getElementById('bg-music');
if (bgMusic) {
  bgMusic.volume = 0.2;   // jemná hlasitost
  bgMusic.loop = true;    // nepřetržité přehrávání

  // Spustí hudbu po prvním kliknutí (kvůli autoplay policy)
  document.addEventListener('click', () => {
    if (bgMusic.paused) bgMusic.play().catch(() => {});
  }, { once: true });
}

// ------------------ EFEKTY ------------------
const sounds = {
  drop:     new Audio('sounds/drop.mp3'),
  clear:    new Audio('sounds/clear.mp3'),
  gameover: new Audio('sounds/gameover.mp3'),
  rotate:   new Audio('sounds/rotate.mp3'),
  levelup:  new Audio('sounds/levelup.mp3'),
};

// Stav zapnuto/vypnuto pro zvuky
export const soundEnabled = { value: true };

// Funkce pro přehrání efektu
export function playSound(name) {
  if (!soundEnabled.value) return;
  const s = sounds[name];
  if (s) {
    s.currentTime = 0;
    s.play().catch(() => {});
  }
}
