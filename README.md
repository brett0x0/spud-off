# Spud Off!

Run a British jacket potato van for the lunch rush. Five demanding regulars and a seagull stand between you and three stars.

## Play

The companion **Spud-Off.html** opens directly in a modern desktop browser, including offline. The installable version is in **dist**. Serve the entire folder over HTTPS or on localhost. Let it load once online before using airplane mode. Use the browser’s install or Add to Home Screen command for a full-screen shortcut.

1. Tap **Play shift** to enable the game sound. Tap **?** for controls.
2. Drag the knife from the right across the potato, then down. Start with either direction. Use the fork on the left to mash three times before topping. You can also tap twice to cut and three times to mash.
3. Drag each requested ingredient onto the potato. A tap gives a standard portion. Tap an added ingredient again to remove it, or use the undo arrow.
4. Hold and drag a sauce bottle. The gauge shows when it will kick back. A tap gives a controlled squiggle.
5. Tap the counter when the shadow appears or tap Keith in flight to shoo him away. If he steals something, replace the missing topping. If he leaves a dropping, drag the spoiled tray into the bin or tap **Bin it!**. Tap the oven to collect a fresh potato for the same customer.
6. Flick the finished potato up or tap **Serve**. An incomplete order can still be served. Fix mistakes before handing it over.

Ingredients stack in the order you add them. This is visual only. Drag an already added topping back onto the potato to stack extra scoops. Five extra scoops collapse, costing a spill penalty. Tap a jammed bottle twice to clear it. Grab a spare when Keith steals your cutlery. Cut a rapidly heating potato before it bursts, or bin it and collect another. Each customer has a different eating routine before paying. Keith swallows the entire tray. Each exact ticket earns £3.50 plus a tip based on speed, aim and spills. Patience affects tips and dialogue. The customer never leaves mid-order. Each error costs 90p and cancels the tip. Serve one, four or six exact orders for one, two or three stars. The high score, sound and motion preferences are kept locally when browser storage is available.

## Develop

Tested with Node 24 and npm 11. Run these commands from the extracted project folder.

```sh
npm ci
npm run dev
```

The development server prints the address for testing on the same network. For a release, use the following commands.

```sh
npm test
npm run build
npm run preview
npm run standalone
```

The build type-checks TypeScript and generates a versioned service worker for the static web app. Upload the contents of `dist` as one release. The standalone command makes a separate single-file copy named `Spud-Off.html`. No accounts, server database, ad scripts or paid services are required.

## Game systems

- The fixed 400 by 800 stage scales to the available portrait area. CSS and Pointer Events handle the interface and gestures. PixiJS runs the character, potato and serving animations. Joint poses react to touch and the current speech waveform.
- Rapier simulates a curved landing surface, friction, collisions, gravity and spills. A deformable bottle, sauce trails, pressure gauge and bouncing drops track the squeeze and spray. Keith flies on a separate articulated rig. Particle counts are bounded, and the renderer drops resolution when frames are slow.
- [ART.md](ART.md), [CAST.md](CAST.md) and [AUDIO.md](AUDIO.md) cover art, rigs, original dialogue, voice generation and music. Runtime notices are in [public/NOTICE.txt](public/NOTICE.txt). Run `npm run notices` after changing dependencies.
- For a future native wrapper, use the static build directory as the web assets. The present release is a browser game and PWA. Real-device performance, native packaging, signing and store submission are separate release steps.

## Verification

Unit tests cover ticket generation, scoring, stars, empty orders, extras and exhausted patience. Browser checks covered a perfect six-order run, mistakes, sauce recoil, seagull dives, recovery, pausing, theft, shooing, both cut directions, binning, oven refills, replay, saved settings and offline loading. Before a native release, repeat the shift on iPhone and Android hardware, checking the safe areas and interruptions.



