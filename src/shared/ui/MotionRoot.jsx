import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';

const inAppReduce = () => { try { return document.documentElement.hasAttribute('data-reduce-motion'); } catch { return false; } };

/** App-wide wrapper: honours the OS "reduce motion" setting AND the in-app switch (data-reduce-motion on <html>)
 *  for every motion.* element in the tree.
 *  Lives in its own file so main.jsx does not pull the whole motionKit (and its animation helpers) into the entry bundle. */
export function MotionRoot({ children }) {
  const [always, setAlways] = useState(inAppReduce);
  useEffect(() => {
    const mo = new MutationObserver(() => setAlways(inAppReduce()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-reduce-motion'] });
    return () => mo.disconnect();
  }, []);
  return <MotionConfig reducedMotion={always ? 'always' : 'user'}>{children}</MotionConfig>;
}
export default MotionRoot;
