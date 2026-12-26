import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Start each page at the top. In-page anchors keep the browser's behaviour. */
const ScrollManager = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

export default ScrollManager;
