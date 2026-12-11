/**
 * Motor de sonidos UI ligero basado en Web Audio API.
 * Genera micro-tonos suaves y estéticos (sin archivos de audio externos)
 * respetando las políticas de autoplay del navegador y la preferencia del usuario.
 */

const STORAGE_KEY = 'solid_revo_sound_enabled';

let audioCtx = null;
let soundEnabled = readInitialPreference();

function readInitialPreference() {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === null ? true : saved !== 'false';
  } catch {
    return true;
  }
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSoundEnabled(next) {
  soundEnabled = Boolean(next);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }
  if (soundEnabled) {
    playToggle();
  }
  return soundEnabled;
}

function playTone({
  freqStart,
  freqEnd,
  duration = 0.055,
  type = 'sine',
  volume = 0.06,
  delay = 0,
}) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }

    // Envolvente suave sin chasquidos (attack rápido + decay exponencial limpio)
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // Fallo silencioso si el navegador bloquea el contexto de audio
  }
}

/** Clic estándar suave y amigable (tipo gota/burbuja de cristal) */
export function playClick() {
  playTone({
    freqStart: 620,
    freqEnd: 420,
    duration: 0.048,
    type: 'sine',
    volume: 0.055,
  });
}

/** Cambio de pestaña o navegación (tono ascendente ligero) */
export function playTab() {
  playTone({
    freqStart: 560,
    freqEnd: 740,
    duration: 0.06,
    type: 'sine',
    volume: 0.05,
  });
}

/** Interruptor / checkbox / radio (micro-clic limpio) */
export function playToggle() {
  playTone({
    freqStart: 480,
    freqEnd: 660,
    duration: 0.045,
    type: 'triangle',
    volume: 0.045,
  });
}

/** Acierto en desafíos (acorde suave de dos notas ascendentes) */
export function playSuccess() {
  playTone({ freqStart: 523.25, freqEnd: 523.25, duration: 0.09, type: 'sine', volume: 0.065, delay: 0 });
  playTone({ freqStart: 659.25, freqEnd: 659.25, duration: 0.13, type: 'sine', volume: 0.065, delay: 0.065 });
}

/** Error suave en desafíos (tono cálido descendente, no estridente) */
export function playError() {
  playTone({
    freqStart: 270,
    freqEnd: 195,
    duration: 0.13,
    type: 'triangle',
    volume: 0.055,
  });
}

/** Celebración al completar todos los desafíos (arpegio corto C5-E5-G5-C6) */
export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone({
      freqStart: freq,
      freqEnd: freq,
      duration: idx === notes.length - 1 ? 0.24 : 0.11,
      type: 'sine',
      volume: 0.065,
      delay: idx * 0.075,
    });
  });
}

/**
 * Listener global delegado para reproducir un sonido sutil en cualquier botón,
 * pestaña o control interactivo sin tener que modificar cada componente.
 * Usa `data-sound="none"` para silenciar un control puntual, o `data-sound="tab"`.
 */
export function initGlobalClickSounds() {
  if (typeof document === 'undefined') return () => {};

  const handleClick = (event) => {
    if (!soundEnabled) return;
    const target = event.target instanceof Element
      ? event.target.closest('button, [role="tab"], [role="button"], input[type="checkbox"], input[type="radio"]')
      : null;

    if (!target) return;
    if (target.hasAttribute('disabled') || target.getAttribute('aria-disabled') === 'true') return;

    const soundType = target.getAttribute('data-sound');
    if (soundType === 'none') return;

    if (soundType === 'tab' || target.getAttribute('role') === 'tab') {
      playTab();
    } else if (target.tagName === 'INPUT') {
      playToggle();
    } else {
      playClick();
    }
  };

  document.addEventListener('click', handleClick, { passive: true });
  return () => document.removeEventListener('click', handleClick);
}
