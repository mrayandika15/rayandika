# Portfolio validation

Checked December 25 and 26, 2026 on the production build of the 3D redesign, served locally at `/rayandika/`. This replaces the September report.

## Automated checks

- `npm run check`: zero errors, zero warnings, ten hints.
- `npm run build`: 12 pages.
- `npm run test:wheel`: 3,005 ways to turn the wheel or swipe a trackpad, each moves exactly one screen.
- `npm run test:static`: 12 pages and 459 local links and assets; every target exists, links keep the repository base path, each page has one `h1`, and the lines on the right name every screen of the home page in order.

## Look

Every page was looked at on 1440 × 900 and 390 × 844, and the opening, project and closing screens also on 1920 × 970, 1024 × 768 and 390 × 664. On all twelve pages in nine windows from 320 × 568 to 2560 × 1440 nothing sticks out sideways, no text is cut off and no picture is missing (checked again on December 27 after the revision). On six phone and tablet sizes from 320 × 568 to 768 × 1024 the glass menu sits above the hair; at most a few single loose hairs reach behind its lower edge. On the closing screen of the pages with the robot arm, on phones up to 664 pixels high, the menu covers the top 13 to 19 pixels of its elbow when a visitor scrolls back up; while scrolling down it is hidden.

The live objects sit exactly on their still pictures at 1440 × 900 and 1920 × 970 (0 pixels apart) and within 1 pixel on a phone, so nothing jumps when the 3D fades in.

## Behaviour

- Each object runs live on the home page and on its own case page, in development and in the built site, without failed requests.
- The loading screen passed 22 checks, in development and in the built site: it shows real progress that never goes back, names itself to screen readers, moves nothing on the page, opens with the portrait and all five objects live, and opens at once with a scroll, a click or Tab. When the 3D never arrives it opens after 5.5 seconds, and after 10 seconds in any case. It stays away on other pages, when coming back from them, with links to a place on the page, on phones, with reduced motion and without JavaScript. When WebGL turns out to be missing it opens after 0.6 seconds with the pictures.
- The 3D files stay in the visitor's browser: a first visit downloads six files, a second one none of them. An outdated file is replaced. A browser that refuses to store files shows the same page. When the portrait or the objects cannot be downloaded, the others go live and the pictures stay for the rest.
- Opened in a background tab, the page gets ready there in about 4 seconds and is finished when the visitor comes.
- The opening pictures jump to their project and move the focus to its title.
- Mina, Alex and Sam switch the drawers of the cabinet, and the change is announced to screen readers.
- The portrait follows the mouse and turns by dragging and with the arrow keys. It appears once on a page.
- On the closing screen of every page except the home page the robot arm inks its stamp and stamps "You’re hired" once, in about three seconds, then stands still. Out of sight it goes back, so the next visit sees it again. At rest its hand follows the mouse.
- The phone menu opens and closes with Escape. On phones no 3D code loads before the first touch or scroll.
- Copying the Upwork link works and says so. Going back returns to the same place.
- Without WebGL, with reduced motion, with data saver on, on a 2G connection (on phones also 3G), or when the graphics card gives its memory back, the still pictures take over.

## The lines on the right of the home page

Checked on December 27, 2026 in Chromium on a computer without a graphics card, so with the still pictures in place of the live 3D (`site-tests/rail.mjs`, 29 checks).

- Six turns of the wheel: each time the swell ends on the line of the new screen, its name shows on the way, and the lines are black on light screens and white on dark ones.
- Pointing at a line, or reaching it with the keyboard, opens the name and picture of that screen. A click or Enter goes there, changes the address and moves the focus to the title. Back returns.
- Eight window sizes from 390 × 844 to 1920 × 1080: the lines start below the hire button and nothing sticks out sideways. Where the name would lie on text it is gone about 0.35 seconds after the page stands still.
- With reduced motion and in a window lower than 400 pixels the page scrolls normally and the lines follow. Without JavaScript they stay away.
- axe-core: no violations on the five screens tried.
- Cost at 1470 × 830, Retina: 0.9 ms of work more per frame while the page turns, nothing at rest.
- Once with the live 3D, drawn slowly by the processor: the line of the present screen grows together with its object.

Not checked: how smooth the lines are next to the live 3D on a real graphics card.

## The experience screen of the home page

Checked on December 27, 2026 in Chromium on a computer without a graphics card. The live 3D was drawn there by the processor, one object at a time unless noted.

- Eighteen window sizes from 320 × 568 to 2560 × 1440: nothing sticks out sideways, and the company names, both brass plates and the glass cards stay free of each other.
- The live badges sit on their still pictures without a shift at 1440 × 900, 757 × 834 and 390 × 844, measured again after Disketsa took the place of Clap.
- All five logos are fully visible in both layouts, and their colours were measured in the picture against the originals. The redrawn logo of Potenlab is on average 5 of 255 steps away from its original, and 12 in the light of the scene.
- The whole movement and the far ends of the mouse look right.
- axe-core: no violations on the screen at 1440 and 390 pixels, and none on the About page. The lowest contrast is 6.5, in the large title.
- "See all five jobs", and on phones the whole card, open the job list on the About page. Its title stays clear of the fixed header. Without JavaScript the screen shows its picture and all texts.
- Cost: 132,858 triangles in 80 parts and 28.8 MB of textures. A moving frame takes the processor 232 ms, against 144 to 675 ms for the other objects.
- The lines on the right passed their 29 checks again with the new name and picture.
- All six objects and the portrait together, with very few pixels: everything goes live, without new messages in the console. Getting ready took about a tenth longer than with five objects.

Not checked: how smooth the movement is on a real graphics card. The loading screen checks above and the times under Speed are from before the badges. With them the home page had six objects; since the film took the place of the robot arm it has five again. The browser console shows a warning about "missing fragment shader outputs". It comes from the invisible helper that casts the shadow of the hair, was there before, and changes nothing in the picture.

## One screen per scroll, on computers too

Checked on December 27, 2026 with real wheel gestures in Chromium (`Input.synthesizeScrollGesture`), without a graphics card.

- Windows of 1920 × 970, 1470 × 830, 1440 × 900, 1440 × 590, 1280 × 585, 1200 × 470 and 1000 × 410: every swipe, straight or crooked, moves one screen; a sideways swipe moves nothing; Page Down and the arrow keys move one screen too. The same without WebGL.
- 757 × 834 and phones: the opening is taller than the window there, so the first turn shows its lower end and the next one Kiyoo.
- In low windows the texts and cards of all seven screens stay free of each other.

Not checked: a real trackpad on the owner's Mac.

## The project pages

Checked on December 27, 2026, all seven pages at 1440 × 900, 757 × 834 and 390 × 844, by eye and by measuring.

- Everything that moves with the scroll has arrived when it stands in the middle of the window: texts are at full strength, only a screen may still be standing up the last degrees or a bar growing its last bit. With reduced motion nothing moves.
- Mina, Alex and Sam switch the cabinet with the live 3D at all three sizes.
- The number of places on the halal map (1,868) and their kinds are counted from the project's own data file. The page says that the map interface is not built yet.

## Accessibility

- axe-core: no violations on ten pages, at 1440px and at 390px.
- After the revision of December 27 again: axe-core on all twelve pages at 1440 × 900, 757 × 834 and 390 × 844 without a violation, and the contrast of every line of text on the finished pages at least 4.5, or 3 for large titles.
- 25 tab stops on the home page, each with a visible ring, on screen and uncovered.

Automated checks do not prove full conformance. No complete walkthrough with a screen reader was done.

## Speed

Measured on the owner's Mac (Apple M4) in headless Chrome, from a local server. Real visitors will see higher loading times. "Very first visit" means shaders the graphics driver had never seen.

| | Computer, 1470 × 830, Retina | Phone size, processor slowed 4×, 8 Mbit/s |
| --- | --- | --- |
| Main picture visible | under 0.1 s | 0.5 s |
| Loading screen until all 3D is live, very first visit | 3.4 s at 50 Mbit/s, 3.6 s at 20, 4.1 s at 10, 9.8 s at 3. With the processor slowed 4× and 20 Mbit/s 4.9 s | none |
| Loading screen, later visits | 1.5 s | none |
| Loaded before the 3D starts | the 3D starts by itself | 231 KB |
| Loaded with all 3D | 2.8 MB, of which the portrait is 1.7 MB | 2.3 MB |
| All 3D live, very first visit | 3 s | 3.8 s after the first touch |
| Longest pause of the page while loading | 0.1 s | 0.25 s |
| Layout shift | 0 | 0 |

Smoothness on the same Retina size, before and after the speed work of December 25, 2026:

| | Before | After |
| --- | --- | --- |
| Moving the mouse on the opening | 55 frames a second | 60 |
| Scrolling out of the opening, face and first object both moving | 46, slowest frame 143 ms | 60, slowest frame 34 ms |
| Very first visit, scrolling 8 seconds as soon as the page opens: frames over 50 ms while the page moves | 17 to 27 | 0 |
| Shader programs, and how many were still being built when first needed | 83, 28 late | 52, none late |

The speed work did not change the look: 48 pictures of the face and the objects, old against new, on 1440 × 900, on Retina and on phone size, differ visibly in at most 0.02% of their pixels.

On December 26 the file of the portrait went from 5.3 to 1.7 MB. It is only packed better: all 681,744 triangles and every number of their corners were compared with the original and are the same, and 45 pictures, from the front, the side, behind and of every object, show no visible difference.

After that the owner's portrait was rebuilt from six new photos: larger eyes with relaxed lids, brows, nose, lips, moustache, ears, glasses, moles and all of the hair. The clothes, the other objects and the light stayed. It has 701,572 triangles in a file of the same size, 1.7 MB, and the packed file was again compared with its source: every part is the same. The checks on this page were repeated for it on December 27: loading screen, console, links, axe, the menu above the hair on six sizes, turning it once around, and speed. Next to the previous portrait on the same busy computer it opened as fast (4.9 to 5.2 seconds against 4.9 to 5.8 at 50 Mbit/s) and turned by hand at 60 frames a second against 59. The loading times in the table are from a quiet computer, with the portrait before that one.

Later on December 27 it was rebuilt once more, this time from the recording of the intro film, because the owner did not see the person of the closing in it: shape of the face, black curls, brows, thick black glasses, moustache, lips and skin. The jacket, the other objects and the light stayed. The file is 1.8 MB, and the packed file was again compared with its source: every part is the same. Checked in the cloud, in Chromium without a graphics card:

- Live 3D next to the still picture: the home page at 1440 × 900, 757 × 834 and on a phone of 390 × 844, About and Contact on the first and the last of them, 404 on the first, and the home page once more in the built site. They lie exactly on each other, and nothing covers the hair.
- axe and the contrast of every text on these four pages in nine window sizes, 108 views without anything sticking out, all links, the closing with the film, the lines on the right, and the loading screen as far as it can be tested without a graphics card.
- Against the recording: frames from the front and turned, the 3D drawn with the camera of the frame. The points of the face were measured, the skin, lips and moustache compared as numbers.
- One picture has 3% fewer triangles than before and takes 4% longer to draw in software. Smoothness and loading times on a real graphics card were not measured again.

Found on the way and repaired: on an ordinary screen the brows and the moustache looked heavier in the live 3D than in the still picture.

On December 28 the owner chose the portrait from the six photos again, so the site carries that one: the same files as before the rebuild from the film, byte for byte. What is said above about the rebuild from the film does not apply to it.

Earlier tests ran at normal screen density and missed the stutter on Retina. Always test with a device pixel ratio of 2 as well.

A visitor who skips the loading screen on the very first visit and keeps scrolling still meets two or three short hitches of less than 0.1 seconds.

## The closing of the home page, with the intro film

Checked on December 27, 2026 in Chromium, which can play these files, so the film really ran here. `site-tests/film-closing.cjs`, 71 checks.

- Thirteen window sizes from 320 × 568 to 2560 × 1080: the still picture and the wave lie exactly on each other, the face stays free of texts and cards, and the picture ends in black where the page goes on. In the narrowest wide windows (1000 × 830) the tip of the little finger is cut off.
- One turn of the wheel brings the screen in, the owner waves once and rests. It does not start again by itself; the next visit gets a new wave. Whoever lands on the screen directly keeps the finished picture.
- With reduced motion, without JavaScript, or when a phone refuses to play, the still picture is there and the button still leads to the film.
- Nothing of the film is downloaded before the click. Then it plays with sound; phones and low windows get the smaller file. Close, Escape and the end of the film lead back to the same place, with the focus on the button. Enter, the space bar and a click on the person open it, a click on the black room does nothing, and it goes on where it stopped.
- axe-core: no violations, with the film closed and open. The contrast of every line was measured in eight windows.
- The smaller files next to the finished film, at five places: words, app, price quote, face and end card look the same, also with the dark parts four times brighter.
- `intro.en.vtt` has 26 lines. 111 of the 117 words on the screen of the film are also spoken, and every one of them appears while its line shows.

Found on the way and repaired: inside a frame, as in the preview, the wave came too late for the first visit on a phone. `autofocus` on the film made the Tab key start at the end of the page, even while the film was closed. The small pictures at the lines on the right showed a hair of their neighbour.

Not checked: Safari and a real iPhone. If the wave is not ready there in time, the still picture shows.

## Not tested

Safari, Firefox, a real phone, and PageSpeed on the public address. If PageSpeed for phones is under 90, phones should keep the still pictures only (`src/scripts/page.ts`).

## Known limits

- `npm audit` lists moderate advisories for Astro 7.3.4 and its build tools. They concern server rendering and untrusted input, which this static site does not have. The fix is an update to Astro 7.5.
- The voice and the last picture of the intro film ask for a message on Upwork only, because the film was made for Upwork. The two cards behind it offer LinkedIn as well.
