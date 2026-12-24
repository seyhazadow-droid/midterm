# Christmas Lucky Spin Wheel 🎄

A responsive, standalone HTML/CSS/JavaScript prize wheel. No framework, npm install, backend, or database is required.

## Run in VS Code (Windows)

1. Extract the ZIP file.
2. In VS Code, choose **File > Open Folder** and select `christmas-lucky-spin`.
3. Open `index.html` in your browser, or use the Live Server extension and click **Go Live**.
4. Click **Spin the Wheel**, the gift button, or the wheel itself. You can also press **Ctrl + Enter**.
5. Toggle the sound or reset the counters with the provided controls.

The sounds and styles are bundled locally; an internet connection is not required. Browser audio playback may depend on user interaction. Counters and the sound preference are saved in localStorage when available.

## Project files

- `index.html` — page layout and accessibility labels.
- `style.css` — responsive Christmas-themed styling and spin animation.
- `script.js` — wheel drawing, random selection, audio, confetti, statistics.
- `assets/spin.mp3` — wheel ratchet sound.
- `assets/win.mp3` — celebratory effect.
- `assets/miss.mp3` — short wheel-click effect.

## Rules & customization

There are 11 equal-sized sectors: 10 Gift and 1 No Gift. The wheel layout and random selection may remain available for customization, but the current spin logic forces every result to No Gift. A spin cannot overlap another spin. The result and counters update after the pointer reaches its selected sector.

Edit the `prizes` and `COLORS` arrays at the top of `script.js` to customize the wheel. The current outcome logic forces the No Gift sector; update that logic, the accessibility description and displayed odds if you change the labels. Edit the CSS variables in `style.css` to change the theme. The standard spin lasts 4 seconds; the reduced-motion setting uses a much shorter animation and disables confetti.

Sound effects were generated using Sound; the short losing click was trimmed from the wheel effect. There is no background music.

## Note

This is a local entertainment demo, not a secure real-prize system. Local statistics and results can be modified using browser developer tools. If the prizes have real value, implement server-side selection, authentication, inventory, and redemption before using it in production.
