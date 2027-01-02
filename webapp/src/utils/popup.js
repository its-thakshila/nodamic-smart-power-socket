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
  if (below + height <= screenHeight - MARGIN) return { left, top: below };

  // Measured from the bottom, so the popup touches the element whatever its real height
  return { left, bottom: screenHeight - rect.top + 4 };
}
