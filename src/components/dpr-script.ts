/**
 * Runs first in <body>, before the first paint: sets --dpr on <html> to window.devicePixelRatio,
 * and keeps it current across browser zoom and screen changes. Pixel art drawn in HTML (.pixel-art
 * in globals.css) rounds its pixels to whole device pixels from it, so the first frame already has
 * the final size: nothing shifts when the app loads.
 */
export const DPR_SCRIPT = `(function(){var d=document.documentElement;function s(){var r=window.devicePixelRatio||1;d.style.setProperty("--dpr",String(r));var m=window.matchMedia&&window.matchMedia("(resolution: "+r+"dppx)");if(m&&m.addEventListener)m.addEventListener("change",s,{once:true});}s();})();`;
