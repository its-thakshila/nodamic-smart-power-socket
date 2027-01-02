// src/utils/popup.js
const MARGIN = 8; // smallest gap to the screen edges

/**
 * Place a popup under an element, or above it when there is no room below,
 * and keep it on the screen. For position: fixed.
 */
export function placePopup(anchor, { width, height, align = "start" }) {
  const rect = anchor.getBoundingClientRect();
  const screenWidth = document.documentElement.clientWidth;
  const screenHeight = window.innerHeight;

  const wanted = align === "center" ? rect.left + (rect.width - width) / 2 : rect.left;
  const left = Math.max(MARGIN, Math.min(wanted, screenWidth - width - MARGIN));

  const below = rect.bottom + 4;
  const fitsBelow = below + height <= screenHeight - MARGIN;
  const top = fitsBelow ? below : Math.max(MARGIN, rect.top - height - 4);

  return { top, left };
}
