// From one screen of the page to another at once, instead of a long scroll. The dock and the lines on the right share it.
export function cut(link: HTMLAnchorElement) {
  const target = document.querySelector<HTMLElement>(link.hash); if (!target) return;
  history.pushState(null, '', link.hash);
  const jump = () => { target.scrollIntoView({ behavior: 'instant' }); const title = target.querySelector<HTMLElement>('h1, h2'); if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); } };
  if (document.startViewTransition && matchMedia('(prefers-reduced-motion: no-preference)').matches) return document.startViewTransition(jump);
  jump();
}
