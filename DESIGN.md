# Portfolio design system

Updated December 27, 2026: black instead of terracotta, one screen per scroll in every window, new project pages. This replaces the scrapbook design of September 2026.

A visitor walks through a photo studio. First they meet the owner in the dark, lit like a portrait, then one object per project on black or light grey, then the work badges of five jobs, and at the end the owner again, this time for real: in a dark room at night, waving, next to two doors: a role and a project. One click there plays the intro film. The other pages close with a robot arm that stamps "You’re hired" on an application. The objects are solid, detailed and in full colour. The interface is clear glass laid over the photo.

## Two rules that decide most questions

1. **3D is solid.** The face and the objects are never glassy, grey or simplified.
2. **Glass is only for the interface**: header, cards, number, menu, dock. At most three panels on one screen, and never over the important part of an object.

## Colour

| Name | Value | Use |
| --- | --- | --- |
| Black | `#000` | opening and closing screens, About, Contact, 404, menu, Kiyoo, Trina AX, the YVYLORA half |
| Light grey | the studio wall of the object | OpenCraft, the ZELKA half, the work badges |
| Paper (`--paper`) | `#f3f2f0` | reading pages |
| Ink (`--ink`) | `#0a0a0a` | text, buttons on light |

Black carries the page; light grey comes in between so that every project feels like a new chapter. There are no colour gradients behind a screen. The colour comes from the objects and from the skin of the face. On a project page the project's own colour marks one panel, one number and the small things: dots, bars, icons. The source of truth is `src/styles/global.css`.

## Type

Manrope only, stored with the site. Large titles are bold and tight; the first sentence (the problem) is dimmed, the second (the result) is full strength. Reading text stops at 34em, about 68 characters per line.

## Composition

- Title at the top left, straight on the backdrop. Explanation at the bottom left on glass. One number at the bottom right on glass. The object stands right of the middle.
- One screen fills the window. One turn of the wheel, one swipe or one key moves exactly one screen, on computers as on phones, in every window from 400 pixels high. The object of the new screen then opens by itself.
- In a low window (a small laptop with all its bars) the same screens get smaller type and tighter cards instead of losing something.
- On phones (760px or narrower, or taller than 6:5) the title comes first, the object fills the middle and one glass card with the number sits below. The hire button stays within reach at the bottom.
- Thin lines on the right edge of the home page are its map: a long one for every screen, short ones between. The swell stands on the present screen. The label next to it, with a small picture when a visitor points at another line, is solid black or white and not glass, so the three panels of a screen stay three. On phones the lines are tiny, only show the place and never catch a finger.
- The experience screen hangs five work badges on the wall, one for every job. Depth is time: the first companies hang at the back, the newest one large in front. The two lead roles carry a brass plate that says so, and an enamel pin carries the company's own logo in its own colours, from `src/content/logos.js`. The line under a company's name is shortened where it would not fit the card; the full name stands on the About page. The straps come out of the top edge; on phones they come out from under the title. The colours of the cards only tell the jobs apart, they are not the colours of the companies. The job list on the About page shows the same logos.
- Project pages open with the same object; the reading page then slides over it and scrolls normally.
- The 3D portrait appears once on a page. The closing of the home page shows the owner in person, in pictures from the intro film: a visitor meets the model first and the person last. Both have to be recognised as the same person, so the model follows the recording of the film: face, hair, glasses, moustache and skin. The other pages close with the robot arm.

## Project pages

Every project is told in the same order, with the same few pieces (`src/styles/case.css`), so a visitor who has read one page can skim the next.

1. **The situation** as one large statement: what the client does, then what was wrong, dimmed.
2. **The problems** as cards with a small drawing. A drawing shows the problem itself (a receipt with four lines left out, two offers with two prices), never a symbol for it.
3. **The solution** step by step on one line, then the real screens. A screen that carries a point is cut to the part that matters, so it can be read on a phone; a click opens the whole one.
4. **The numbers** as blocks of different sizes, the most important one in the project's colour. A number always says what it covers.
5. **What it is made of** and what the owner did in it.

- One panel in the project's colour per page, two at most. YVYLORA is the exception: its whole chapter is pink, because its brand page is.
- Charts are plain bars with the value next to them, one colour for the point, grey for the rest. No axes, no made-up data; a comparison that is not an experiment says so.
- Screens that contain names or prices keep them covered. Fictional demo data is named as such.
- Movement belongs to the page's own scroll: a screen stands up straight while it comes in, cards rise, bars grow once. Nothing plays by itself, and with reduced motion everything is simply there.
- The three small projects have the same pages without a 3D object. What is not built yet is called not built yet.

## Loading

The opening is the loading screen, so nothing is thrown away and nothing jumps. The face stands in the dark, and the studio lights come up with the real progress of the 3D. A large percentage and a thin line show how far it is. When the lights are on, the texts slide in.

- The page opens when all 3D is live, the portrait and every object, so nothing is still arriving while a visitor looks around. That takes 3 to 4 seconds on a first visit and about 1.5 seconds later, because the 3D files stay in the visitor's browser.
- It never holds anyone back: a scroll, click or key opens the page at once, and it opens by itself after 5 seconds without progress and after 10 seconds in any case. "Scroll to skip" appears after 1.6 seconds. What is not ready by then stays a picture until it is.
- Only on the home page, and only for visitors with a mouse who arrive from outside. Not on phones (the picture is there at once and the 3D waits for the first touch), not when moving between pages or going back, and not with reduced motion, data saver or without JavaScript.

## Motion

Each object opens by itself when its screen arrives, the face turns towards the mouse and can be dragged or turned with the arrow keys. The closing plays by itself as well, once per visit, and then rests. On the home page the owner sits, lifts a hand and waves, 1.3 seconds of the real recording, and stays with the hand up. On the other pages the robot stamps for about three seconds; after that its hand only follows the mouse. The work badges come down showing their backs and turn round, the oldest first and the present one last. Movement eases out, nothing bounces, nothing loops. With reduced motion everything is still and complete.

The lines on the right answer every scroll. The swell runs along them exactly as far as the page has moved, each line turns black or white when the edge of the next screen passes it, the name rolls over half way and leaves about two seconds later, or at once where it would cover something to read or press. The line of the present screen grows while its object opens. The lines lean towards the mouse, and a click opens the small picture to the full window. When nothing moves, nothing is calculated.

Smooth comes before live: while a visitor scrolls or moves the mouse, nothing new is prepared unless it has waited for a pause for a long time. Until then the still picture, which looks the same, stays. Moving objects are drawn with fewer pixels and are sharp again as soon as they stand still.

## The film

- It never starts by itself and nothing of it is downloaded before a click. The button says what it is and how long it takes: "Watch my intro 1:14". A click on the person does the same.
- It fills the window on black, with sound, with the browser's own controls and with English captions to switch on. Close, Escape and the end of the film lead back to the closing, because the last picture of the film asks for a message and the ways to send one are right there.
- The picture of the closing is made of the last second of the same recording, in the room of the film. The person stays exactly as filmed: no filter, no new light, no picture that was not recorded.
- The still picture is the last picture of the wave. It is what everyone sees who gets no motion: with reduced motion, with data saver, or on a phone that saves power. Without JavaScript the button is a plain link to the film.

## Accessibility

- Text contrast is at least 4.5 (3 for large titles), measured on the finished pictures, not on flat colours.
- Every object has a text description. The live canvas is hidden from screen readers; the portrait is a labelled slider.
- When a visitor asks for less transparency, or the browser cannot blur, glass becomes a solid panel.
- One main heading per page, skip link, visible focus, a native menu that closes with Escape, full content without JavaScript.
