import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './sidebarHandle.css';

/* A slim pill that sits on the sidebar's right border, vertically centred. Slides the sidebar open/closed.
   `edge` = x (px) of the sidebar's right border while open. Desktop only (`minWidth`). */
export default function SidebarHandle({ open, onToggle, edge, minWidth = 1025 }) {
  const [wide, setWide] = useState(() => typeof window === 'undefined' || window.innerWidth >= minWidth);
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= minWidth);
    window.addEventListener('resize', on); return () => window.removeEventListener('resize', on);
  }, [minWidth]);
  if (!wide) return null;
  return (
    <button type="button" className={`px-sh${open ? ' open' : ''}`} style={{ '--edge': `${edge}px` }} onClick={onToggle}
      aria-label={open ? 'Hide sidebar' : 'Show sidebar'} title={open ? 'Hide sidebar' : 'Show sidebar'} aria-expanded={open}>
      {open ? <ChevronLeft size={14} strokeWidth={2.4} /> : <ChevronRight size={14} strokeWidth={2.4} />}
    </button>
  );
}
