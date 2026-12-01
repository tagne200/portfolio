/**
 * Ferme un <dialog> modal en laissant jouer son animation de sortie.
 * Sans la propriété CSS `overlay`, le navigateur ne sait pas animer la sortie du top layer :
 * on joue alors l'animation (attribut data-closing) avant d'appeler close().
 */
export async function closeDialog(dialog) {
  if (!dialog?.open) return;

  if (!window.CSS?.supports?.("overlay", "auto")) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    await Promise.race([
      Promise.allSettled(animations.map((animation) => animation.finished)),
      new Promise((resolve) => setTimeout(resolve, 400)),
    ]);
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}

/**
 * `closedby="any"` n'existe pas partout : dans ces navigateurs, indique si un clic
 * est tombé sur le fond, hors de la boîte du dialogue.
 */
export function isBackdropClick(event, dialog) {
  if ("closedBy" in HTMLDialogElement.prototype || event.target !== dialog) return false;
  const box = dialog.getBoundingClientRect();
  const inside =
    box.top <= event.clientY &&
    event.clientY <= box.bottom &&
    box.left <= event.clientX &&
    event.clientX <= box.right;
  return !inside;
}
