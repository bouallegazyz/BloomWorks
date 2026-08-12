import { useEffect, useRef } from 'react';
import { Viewer } from '@photo-sphere-viewer/core';
import '@photo-sphere-viewer/core/index.css';

export default function TourViewer({ url, title = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const container = ref.current;
    if (!container || !url) return undefined;

    const viewer = new Viewer({
      container,
      panorama: url,
      caption: title || undefined,
      defaultZoomLvl: 42,
      minFov: 30,
      maxFov: 95,
      mousewheel: true,
      touchmoveTwoFingers: true,
      navbar: 'zoom move caption fullscreen',
    });
    return () => viewer.destroy();
  }, [url, title]);

  return <div ref={ref} className="h-full w-full bg-ink" />;
}