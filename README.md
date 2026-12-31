# MCF Interactive Satellite Communication Explorer

A lightweight, offline-friendly informational website for introducing learners
to ISRO's Master Control Facility at Hassan.

## Project structure

```text
MCF_Interactive_Explorer/
├── index.html
├── downlink-block-diagram.html
├── uplink-block-diagram.html
├── downlink-rf-circuit/
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── README.md
├── assets/
│   ├── audio/
│   │   └── space-sound.mp3
│   └── images/
│       ├── earth-satellite.png
│       ├── isro-logo-transparent.png
│       ├── mcf-hassan-building-source.png
│       ├── mcf-logo-transparent.png
│       ├── satellite-communication-poster.png
│       ├── uplink-antenna.jpeg
│       ├── uplink-control-room.png
│       ├── uplink-equipment-cabinet.png
│       └── uplink-equipment-unit.png
│   └── videos/
│       └── satellite-communication.mp4
├── css/
│   ├── downlink-architecture.css
│   ├── uplink-architecture.css
│   └── styles.css
└── js/
    ├── app.js
    ├── downlink-diagram.js
    ├── home-ambient-audio.js
    └── uplink-diagram.js
```

The home section presents the looping satellite communication MP4 with native
browser controls and the supplied looping space-sound recording. The built-in
speaker control mutes and unmutes both the video and the supplied sound. Its Downlink
and Uplink buttons navigate to their separate diagram pages. The video is a
conceptual visualization; orbit distance and timing are compressed, and signal
paths are visual indicators. The About section uses the supplied Hassan
facility photograph. The Downlink section recreates the supplied ground-station layout,
department zones, component blocks, equipment photos and directional signal
paths using HTML and SVG. The Uplink section recreates the colored regions,
component blocks, connector paths and four photos from the supplied `uplink.docx`
using HTML and SVG. Both diagrams animate signal flow and have pause and speed
controls. Department zones in both diagrams can be selected to highlight them.
The Downlink RF zone opens an interactive receiver circuit with four independently
controlled switches and controls to set all switches together. The Uplink RF zone
opens the supplied two-path RF circuit, with independently controlled switches
and controls to set both switch positions.

## Run locally

1. Open this folder in VS Code.
2. Start the site with VS Code's Live Server extension and open its local URL.
   Alternatively, run `python -m http.server 8000` from this folder and visit
   `http://localhost:8000/`. Serving over HTTP ensures the browser can load the
   local video reliably.
3. No framework, build step or external network connection is required.

## Explore and test

- Use the horizontal navigation to jump to Home, About, Internal Division,
  Functions or Operations.
- Confirm the home video poster loads, playback starts, and native controls are
  available.
- Confirm the Home video loops and the built-in speaker control mutes/unmutes
  the ambience.
- Confirm the Downlink and Uplink buttons open their respective sections on the
  separate block-diagram pages.
- Pause and adjust the Downlink signal animation, then resume it.
- Select each Downlink department zone to highlight it.
- Open the Downlink RF circuit from the RF department; toggle individual switches
  and use both all-switch position controls to confirm signal paths and status update.
- Pause the Uplink signal animation, resume it and adjust its speed.
- Select each Uplink department zone; confirm RF opens the supplied Uplink RF
  circuit and test both independent and shared switch controls.
- Hover or keyboard-focus the Uplink blocks to see their highlight.
- Scroll the page and confirm the active navigation item follows the visible
  section.
- Resize to mobile width and confirm navigation remains usable and the diagram
  scrolls within its own region.

The copy on the page reflects the user-provided MCF information. Internal
division cards include user-provided summaries and photos; no additional
unverified equipment, procedures or facility-specific architecture is implied.
