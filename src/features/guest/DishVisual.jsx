// Dish imagery for the guest menu. A real photo (item.imageUrl) is used when the restaurant has added one; otherwise a
// generated, on-brand tile is drawn (warm gradient, plate rings and a cuisine glyph chosen from the dish / category name),
// so every dish still has a considered visual and nothing ever shows a broken image.
import { useState } from 'react';
import { Box, Users } from 'lucide-react';
import {
  Soup, Salad, Pizza, Sandwich, Beef, Fish, Cookie, IceCreamBowl, Coffee, Wine, Egg, Croissant, Drumstick, CakeSlice,
  Wheat, Carrot, CupSoda, Utensils, Martini, Beer, Milk, Popcorn, Cherry, Citrus, Shrimp, Donut, Hamburger, Leaf, Flame, Sparkles,
} from 'lucide-react';

const RULES = [
  [/biryani|pulao|rice|khichdi|fried rice|jeera/i, Wheat],
  [/naan|roti|paratha|kulcha|bread|chapati|puri|bhakri|toast|bun|pav/i, Croissant],
  [/burger/i, Hamburger], [/pizza/i, Pizza],
  [/sandwich|wrap|roll|frankie|sub/i, Sandwich],
  [/soup|rasam|broth|shorba|dal|sambar|curry|gravy|masala|makhani|usal/i, Soup],
  [/salad|raita|sprout|kachumber/i, Salad],
  [/chicken|tandoori|lollipop|wings|kebab|kabab|tikka|leg/i, Drumstick],
  [/mutton|lamb|keema|beef|steak|ghost|gosht|sukka/i, Beef],
  [/fish|surmai|pomfret|bangda|rawa fry|tarli|seafood/i, Fish], [/prawn|shrimp|crab|kolambi/i, Shrimp],
  [/egg|omelette|anda|bhurji/i, Egg],
  [/ice ?cream|kulfi|sundae|falooda|gelato/i, IceCreamBowl],
  [/cake|pastry|brownie|mousse|cheesecake/i, CakeSlice], [/donut|doughnut|jalebi|gulab|jamun|halwa|rasmalai|sweet|mithai|dessert|ladoo|peda|kheer/i, Donut],
  [/cookie|biscuit/i, Cookie],
  [/coffee|latte|cappuccino|espresso|mocha|chai|tea/i, Coffee],
  [/mojito|soda|cola|lemonade|nimbu|sharbat|juice|mocktail|cooler|squash/i, CupSoda], [/lassi|milk|shake|buttermilk|chaas|thandai/i, Milk],
  [/mocktail|cocktail|martini/i, Martini], [/wine/i, Wine], [/beer/i, Beer],
  [/popcorn|fries|chips|nachos|snack|chaat|bhel|pakoda|bhaji|vada|samosa|starter/i, Popcorn],
  [/lime|lemon|orange|citrus/i, Citrus], [/cherry|berry|fruit/i, Cherry],
  [/paneer|veg|aloo|gobi|palak|mushroom|corn|sabzi|bhaji/i, Carrot],
];
export const dishGlyph = (name = '', cat = '') => {
  const hay = `${name} ${cat}`;
  for (const [re, Ic] of RULES) if (re.test(hay)) return Ic;
  return Utensils;
};

const PALETTES = [
  ['#3a2a1a', '#120d08', '#e0b66b'], ['#33241d', '#0f0a08', '#d89c7a'], ['#2b2e1c', '#0c0e08', '#c9c27a'],
  ['#2f2230', '#0d090e', '#d3a9c9'], ['#1f2c2c', '#080d0d', '#9ccbc0'], ['#352c20', '#0f0c08', '#d3bfa2'],
];
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };

export function DishArt({ name, cat, size = 56, glyphOnly = false }) {
  const Ic = dishGlyph(name, cat);
  const [a, b, c] = PALETTES[hash(String(name || cat)) % PALETTES.length];
  const rot = hash(String(name)) % 360;
  return (
    <div className="dv-art" style={{ background: `radial-gradient(120% 90% at 30% 20%, ${a}, ${b})`, '--dv-c': c }} aria-hidden="true">
      {!glyphOnly && (
        <svg className="dv-plate" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
          <g transform={`rotate(${rot} 50 50)`} fill="none" stroke={c}>
            <circle cx="50" cy="50" r="38" strokeOpacity=".16" strokeWidth=".6" />
            <circle cx="50" cy="50" r="30" strokeOpacity=".22" strokeWidth=".8" />
            <circle cx="50" cy="50" r="22" strokeOpacity=".12" strokeWidth=".6" strokeDasharray="1.2 2.4" />
            <circle cx="86" cy="18" r="1.6" fill={c} stroke="none" fillOpacity=".5" />
            <circle cx="14" cy="80" r="1" fill={c} stroke="none" fillOpacity=".4" />
          </g>
        </svg>
      )}
      <Ic size={size} strokeWidth={1.15} color={c} style={{ opacity: .92, filter: `drop-shadow(0 6px 14px ${c}55)` }} />
    </div>
  );
}

export default function DishVisual({ item, catName, chefLabel, children, eager = false }) {
  const [bad, setBad] = useState(false);
  const url = typeof item.imageUrl === 'string' && /^https:\/\//i.test(item.imageUrl) && !bad ? item.imageUrl : '';
  return (
    <div className={`dv${url ? ' has-photo' : ''}`}>
      {url
        ? <img src={url} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBad(true)} />
        : <Mono name={item.name} />}
      <i className="dv-shade" />
      {chefLabel && <span className="dv-chef"><Sparkles size={10} aria-hidden="true" />{chefLabel}</span>}
      {item.spicylevel === 'high' && <span className="dv-heat" aria-hidden="true"><Flame size={12} /></span>}
      {item.modelUrl ? <span className="dv-3d" aria-hidden="true"><Box size={11} strokeWidth={2.2} />3D</span> : null}
      {children}
    </div>
  );
}

export function PicksRail({ items, catOf, language, onPick, title, hint }) {
  if (!items || items.length < 2) return null;
  return (
    <section className="pk" aria-label={title}>
      <header><h2>{title}</h2><small>{hint}</small></header>
      <div className="pk-row">
        {items.map((it) => {
          const price = Number(it.priceHalf) || Number(it.priceFull) || Number(it.price) || 0;
          return (
            <button type="button" key={it._id} className="pk-card" onClick={() => onPick(it)}>
              <DishVisual item={it} catName={catOf(it)} />
              <span className="pk-meta">
                <b>{language === 'mr' ? (it.name_mr || it.name) : it.name}</b>
                <em>{price ? `₹${price}` : ''}</em>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function CatGlyph({ name, size = 15 }) {
  const Ic = dishGlyph(name || '', '');
  return <Ic size={size} strokeWidth={1.7} aria-hidden="true" className="cn-g" />;
}

function Mono({ name }) {
  const ch = (String(name || '').trim().match(/[\p{L}\p{N}]/u) || ['•'])[0].toUpperCase();
  return <div className="dv-mono" aria-hidden="true"><span>{ch}</span></div>;
}

export function ServesTag({ n, language }) {
  if (!(n > 0)) return null;
  return (
    <span className="px-serves">
      <Users size={12} strokeWidth={2} aria-hidden="true" />
      {language === 'mr' ? `${n} जण` : `Serves ${n}`}
    </span>
  );
}

/** Spice level next to the "serves" count: 1–3 flames, filled up to the level. Renders nothing when the dish has no spice level. */
export function SpiceTag({ level, language }) {
  const lv = String(level || '').toLowerCase();
  const n = lv === 'low' ? 1 : lv === 'medium' ? 2 : lv === 'high' ? 3 : 0;
  if (!n) return null;
  const names = language === 'mr' ? { 1: 'कमी तिखट', 2: 'मध्यम तिखट', 3: 'जास्त तिखट' } : { 1: 'Mild', 2: 'Medium', 3: 'Hot' };
  return (
    <span className={`px-spice s${n}`} title={names[n]} aria-label={names[n]}>
      <span className="px-spice-f" aria-hidden="true">{[1, 2, 3].map(i => <Flame key={i} size={11} strokeWidth={2.2} className={i <= n ? 'on' : ''} />)}</span>
      <span className="px-spice-l">{names[n]}</span>
    </span>
  );
}
