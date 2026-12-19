/* eslint-disable react-refresh/only-export-components */
import React, { useRef, useState, useEffect } from 'react';
import './askConfirm.css';
import { createRoot } from 'react-dom/client';
import { useFocusTrap, announce } from '../lib/a11y.js';

/* 4.2 / 5.7 A real confirmation dialog instead of the browser's window.confirm: it names the consequence, puts the
   safe choice first and the destructive one apart, traps focus, closes on Escape (= cancel) and is announced.
   `await askConfirm({ title, body, confirmLabel, danger })` resolves true or false. It mounts itself, so callers need no host. */
let host = null;
let root = null;
const queue = [];

function Dialog({ opts, done }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  useFocusTrap(ref, true, () => done(false));
  useEffect(() => { announce(`${opts.title}. ${opts.body || ''}`, 'assertive'); }, [opts]);
  const danger = opts.danger !== false;
  return (
    <div className="pxc-back" onMouseDown={(e) => { if (e.target === e.currentTarget) done(false); }}>
      <div ref={ref} className="pxc-card" role="alertdialog" aria-modal="true" aria-labelledby="pxc-t" aria-describedby="pxc-b" tabIndex={-1}>
        <h2 id="pxc-t" className="pxc-t">{opts.title}</h2>
        {opts.body && <p id="pxc-b" className="pxc-b">{opts.body}</p>}
        <div className="pxc-row">
          <button type="button" className="pxc-cancel" onClick={() => done(false)}>{opts.cancelLabel || 'Cancel'}</button>
          <span className="pxc-gap" aria-hidden="true" />
          <button type="button" className={`pxc-ok${danger ? ' danger' : ''}`} disabled={busy} onClick={() => { setBusy(true); done(true); }}>{opts.confirmLabel || 'Confirm'}</button>
        </div>
      </div>
    </div>
  );
}

function pump() {
  if (!queue.length) { if (root) root.render(null); return; }
  const { opts, resolve } = queue[0];
  if (!host) {
    host = document.createElement('div');
    host.id = 'px-confirm-host';
    document.body.appendChild(host);
    root = createRoot(host);
  }
  const done = (v) => { queue.shift(); resolve(v); pump(); };
  root.render(<Dialog key={Date.now()} opts={opts} done={done} />);
}

export function askConfirm(opts) {
  if (typeof document === 'undefined') return Promise.resolve(false);
  return new Promise((resolve) => { queue.push({ opts: typeof opts === 'string' ? { title: opts } : opts, resolve }); if (queue.length === 1) pump(); });
}
export default askConfirm;
