import { type RefObject, useEffect, useState } from 'react';

const BOTTOM_GAP = 16;

/**
 * Grows or shrinks one block of a page (`targetRef`) so the whole page
 * (`pageRef`) ends at the bottom of Layout.Content's padding box: the page
 * fills the window without scrolling, whatever the window size or zoom. The
 * same measurement as the lists' `useListScrollY`: after layout, again on
 * resize and after every render (an alert or tab that changes the page's
 * height). Returns the height to give the block, or undefined until measured
 * (keep a CSS height as the fallback).
 */
const useFillHeight = (
  pageRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  minHeight = 400
) => {
  const [height, setHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const page = pageRef.current;
        const target = targetRef.current;
        if (!page || !target) return;

        const contentEl = page.closest('.ant-layout-content') as HTMLElement | null;
        let bottomLimit = window.innerHeight;
        // Padding and borders of the wrappers between the page and Layout.Content.
        let wrappersBottom = 0;
        if (contentEl) {
          bottomLimit =
            contentEl.getBoundingClientRect().bottom -
            (Number.parseFloat(getComputedStyle(contentEl).paddingBottom) || 0);
          for (let el = page.parentElement; el && el !== contentEl; el = el.parentElement) {
            const style = getComputedStyle(el);
            wrappersBottom +=
              (Number.parseFloat(style.paddingBottom) || 0) +
              (Number.parseFloat(style.borderBottomWidth) || 0);
          }
        }

        const spare = bottomLimit - wrappersBottom - BOTTOM_GAP - page.getBoundingClientRect().bottom;
        const next = Math.max(minHeight, Math.floor(target.getBoundingClientRect().height + spare));
        setHeight(previous => (previous === undefined || Math.abs(next - previous) > 2 ? next : previous));
      });
    };

    measure();
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  });

  return height;
};

export default useFillHeight;
