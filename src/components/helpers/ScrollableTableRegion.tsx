import React, { useLayoutEffect, useRef, useState } from 'react';
import './ScrollableTableRegion.css';

interface ScrollableTableRegionProps {
  children: React.ReactNode;
}

export default function ScrollableTableRegion({ children }: ScrollableTableRegionProps) {
  const [captionId, setCaptionId] = useState('');
  const [isScrollable, setIsScrollable] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const region = regionRef.current;
    const caption = region?.querySelector<HTMLElement>('caption');
    if (!region || !caption) return;

    // Generate a unique ID for the caption if it doesn't have one
    const captionSlug = caption.textContent
      ?.trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const baseId = `${captionSlug || 'table'}-caption`;
    let id = caption.id || baseId;
    let suffix = 1;

    while (region.ownerDocument.getElementById(id) && region.ownerDocument.getElementById(id) !== caption) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }

    caption.id = id;
    setCaptionId(id);
    const content = contentRef.current;
    if (!content) return;
    // Update the scrollable state based on the content's scrollWidth and clientWidth
    const updateScrollableState = () => {
      setIsScrollable(content.scrollWidth > content.clientWidth);
    };
    updateScrollableState();

    const resizeObserver = new ResizeObserver(updateScrollableState);
    resizeObserver.observe(content);
    return () => resizeObserver.disconnect();
  }, []);

  // Handle keyboard navigation for scrolling the table region
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.target !== event.currentTarget ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
    ) {
      return;
    }

    const region = event.currentTarget;
    if (region.scrollWidth <= region.clientWidth) return;

    event.preventDefault();
    region.scrollLeft += event.key === 'ArrowRight' ? 40 : -40;
  };

  return (
    <div ref={regionRef} className='scrollable-table-region'>
      <div
        ref={contentRef}
        className='scrollable-table-region__content'
        tabIndex={isScrollable ? 0 : undefined}
        role={isScrollable && captionId ? 'region' : undefined}
        onKeyDown={handleKeyDown}
        {...(isScrollable && captionId && { 'aria-labelledby': captionId })}
      >
        {children}
      </div>
    </div>
  );
}
