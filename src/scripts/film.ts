// The closing of the home page. The owner waves once when the screen arrives and then rests, like the 3D objects of the other screens. A click opens the intro film over the whole window.
const closing = document.querySelector<HTMLElement & { play?: number }>('.me')!, pic = closing.querySelector<HTMLElement>('.pic')!, link = closing.querySelector<HTMLAnchorElement>('.play')!;
const room = closing.querySelector<HTMLDialogElement>('.cinema')!, film = room.querySelector<HTMLVideoElement & { webkitExitFullscreen?: () => void }>('video')!, exit = room.querySelector('button')!;

// ---------- the film. Without scripts, or in a browser that knows no dialogs, the link opens the file itself ----------
link.setAttribute('role', 'button');
link.addEventListener('keydown', event => { if (event.key === ' ') { event.preventDefault(); link.click(); } });
// the film takes the focus here and not with autofocus: that also counts while the dialog is closed, and the Tab key then starts at the end of the page
link.addEventListener('click', event => { if (!room.showModal) return; event.preventDefault(); link.focus({ preventScroll: true }); room.showModal(); film.focus(); stir(); film.play().catch(() => {}); });
pic.querySelector('picture')!.addEventListener('click', () => link.click());
const leave = async () => { if (document.fullscreenElement) await document.exitFullscreen().catch(() => {}); film.webkitExitFullscreen?.(); room.close(); };
exit.addEventListener('click', leave);
film.addEventListener('ended', leave); // the last picture of the film asks for a message: the ways to send one are right behind it
room.addEventListener('close', () => film.pause());
// the button steps aside while the film plays and nobody moves
let calm = 0; const stir = () => { clearTimeout(calm); room.classList.remove('calm'); if (!film.paused) calm = window.setTimeout(() => room.classList.add('calm'), 2400); };
for (const name of ['pointermove', 'pointerdown', 'keydown']) room.addEventListener(name, stir);
for (const name of ['play', 'pause']) film.addEventListener(name, stir);

// ---------- the wave: a second of the same recording, without sound, for everyone who also gets the live 3D ----------
if (document.documentElement.classList.contains('live')) {
  const phone = matchMedia('(max-width: 760px), (max-aspect-ratio: 6/5)'), wave = document.createElement('video'); // same query as the phone layout in global.css
  Object.assign(wave, { muted: true, playsInline: true, preload: 'auto', tabIndex: -1, disablePictureInPicture: true, disableRemotePlayback: true }); wave.setAttribute('aria-hidden', 'true');
  let seen = 0; // how much of the picture is in the window. A sliver does not count
  const rest = () => { pic.classList.remove('on'); closing.play = 1; }; // the still: hand up, smiling. The wave ends on the same picture
  // Out of sight the owner sits and waits for the next visit. Whoever is looking at the still already keeps it.
  const sit = () => { if (seen || wave.readyState < 2) return; wave.pause(); wave.currentTime = 0; pic.classList.add('on'); closing.play = 0; };
  const grow = () => { closing.play = wave.ended ? 1 : wave.currentTime / wave.duration; if (seen && closing.play < 1) requestAnimationFrame(grow); }; // the line on the right grows along with it (rail.ts)
  const load = () => { rest(); wave.src = `${phone.matches ? pic.dataset.phone : pic.dataset.wide}#t=.001`; }; // with a time in the address an iPhone fetches the first picture too, not only the length
  wave.addEventListener('loadeddata', sit); phone.addEventListener('change', () => { if (wave.src) load(); });
  const near = () => { if (pic.getBoundingClientRect().top > innerHeight * 3) return; removeEventListener('scroll', near); pic.append(wave); load(); }; // two screens ahead. Measured here, because an observer does not look ahead inside a frame
  addEventListener('scroll', near, { passive: true }); near();
  new IntersectionObserver(list => {
    seen = list.at(-1)!.intersectionRatio; if (seen < .05) seen = 0;
    if (!seen) sit(); else if (seen > .6 && pic.classList.contains('on') && wave.paused && wave.currentTime < .05) wave.play().then(grow, () => { if (seen) rest(); }); // a phone that saves power says no
  }, { threshold: [.05, .6] }).observe(pic);
}
export {};
