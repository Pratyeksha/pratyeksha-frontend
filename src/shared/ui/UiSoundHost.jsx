import { useEffect, useState } from 'react';
import axios from 'axios';
import { installUiSounds, getUiSoundPrefs, setUiSoundPrefs, subscribeUiSound, playUi } from '../lib/uiSounds.js';

/** Mount once inside the operator portal: installs click / tab / toggle / request-result sounds and shows a small mute control. */
export default function UiSoundHost() {
  const [prefs, setPrefs] = useState(getUiSoundPrefs());
  const [open, setOpen] = useState(false);
  useEffect(() => installUiSounds(axios), []);
  useEffect(() => subscribeUiSound(setPrefs), []);
  const on = prefs.on && prefs.vol > 0;
  return (
    <div data-nosound style={{ position: 'fixed', right: 14, bottom: 'calc(14px + var(--px-adbar, 0px) + env(safe-area-inset-bottom, 0px))', zIndex: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
      <button type="button" aria-label={on ? 'Sounds on. Tap to adjust' : 'Sounds off. Tap to adjust'} aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{ width: 38, height: 38, borderRadius: 999, border: '1px solid rgba(211,191,162,.28)', background: 'rgba(20,18,14,.82)', color: on ? '#d3bfa2' : 'rgba(255,255,255,.45)', display: 'grid', placeItems: 'center', cursor: 'pointer', backdropFilter: 'blur(10px)', opacity: open ? 1 : 0.7 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5 6 9H2v6h4l5 4V5z" />
          {on ? (<><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></>) : (<><path d="m22 9-6 6" /><path d="m16 9 6 6" /></>)}
        </svg>
      </button>
      {open && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 999, background: 'rgba(20,18,14,.9)', border: '1px solid rgba(211,191,162,.22)', backdropFilter: 'blur(10px)', color: '#f4efe6', fontSize: 12 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.on} onChange={(e) => setUiSoundPrefs({ on: e.target.checked })} /> Sounds
          </label>
          <input type="range" min="0" max="1" step="0.05" value={prefs.vol} aria-label="Volume" disabled={!prefs.on}
            onChange={(e) => setUiSoundPrefs({ vol: Number(e.target.value) })} onPointerUp={() => playUi('success')} style={{ width: 90, accentColor: '#d3bfa2' }} />
        </div>
      )}
    </div>
  );
}
