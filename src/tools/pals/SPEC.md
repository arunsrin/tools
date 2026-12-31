# Desktop Pals - Modular Tool Specification

## 1. Overview
Desktop Pals is an interactive 2D canvas companion sandbox inspired by classic virtual pets and desktop toys. Users can select and play with charming companions (Pip the Penguin, Barnaby the Pup, and Sprout the Forest Sprite—strictly zero cats), switch between rich themed environments with physical platforms (City Rooftop, Enchanted Forest, Playground Sandbox), drag and toss pals with gravity physics, throw bouncy balls for fetch, feed character-specific snacks, and enjoy zero-asset Web Audio chimes and ambient effects.

## 2. Functional Requirements

### 2.1 Companions ("Pals")
- **Pip the Penguin (🐧)**: Shaded charcoal coat with head tuft, billowing sage-knit scarf, flapping flippers, alternating webbed feet, opening beak when eating/dragged, blinking eyes, dynamic ground shadow, and belly slide; favorite treat: Silver Fish (`🐟`).
- **Barnaby the Pup (🐶)**: Shaded golden-caramel coat with cream chest tuft, sage collar with brass bell tag, floppy bouncing ears, wagging cream-tipped tail, animated stride paws, panting tongue, expressive eyebrow, blinking eyes, and dynamic ground shadow; favorite treat: Bone (`🦴`).
- **Sprout the Forest Sprite (👾)**: Bioluminescent layered jelly body with soft outer aura, specular highlight, animated twin-leaf head sprout with glowing bud, stubby shuffling feet, blinking eyes, expressive mouth, and rosy blush; favorite treat: Star Berry (`🫐`).
- **Autonomous State Machine**: Transitions between `idle`, `walking`, `jumping`, `sliding`, `chasing`, `eating`, `sleeping` (with floating `z` particles), and `dragged`, turning around upon reaching screen borders or obstacle ledges.

### 2.2 Switchable Environments, Interactive Scenery & Obstacle Physics
- **City Rooftop (🏙️)**: Twinkling stars, crescent moon with halo, drifting clouds, distant parallax skyline, blinking rooftop antenna beacons, water tanks, rising chimney steam wisps, string lights, brick parapet floor, vented AC unit, and truss fire escape. Click the sky/moon for shooting stars, buildings to toggle window lights, or platforms for steam/pulse feedback.
- **Enchanted Forest (🌲)**: Twinkling canopy stars, glowing full moon with volumetric light rays, misty rolling hills, swaying tree canopies, floor ferns & miniature toadstools, drifting fireflies with halos, mossy earth with swaying grass, dangling vines, and glowing mushroom caps. Click the moon for light ripples, sky/trees for firefly & leaf bursts, or mushrooms for glowing spore pulses.
- **Playground Sandbox (🎪)**: Twilight festival sky, animated Ferris wheel with swinging gondolas, park hedges, swaying bunting flags, textured sandpit floor, wooden play block, spring-compressing bouncy trampoline, and High Fort with fluttering flag. Click the sky/Ferris wheel for bubble bursts & wheel speed boosts, the trampoline for a spring boing, or the High Fort for flag flutters & sparkles.
- **Subtle Pointer Parallax & Collision Physics**: Pointer movement drives gentle parallax depth across distant scenery layers; full platform AABB collision detection with solid floor clamping (`FLOOR_Y`) and one-way elevated platforms normalized to frame delta-time (`dt`).

### 2.3 Interactive Play Mechanics
- **Pointer Drag & Toss**: Direct mouse/touch interaction to grab, carry, and throw companions with preserved drag momentum while clamping release coordinates cleanly above/within floor bounds.
- **Petting & Affection**: Direct click or pet action generates floating heart particles (`❤️`), boosting happiness and companion reactions.
- **Toy Ball & Fetch**: Spawns a physical bouncy ball that companions detect, chase, and playfully kick back.
- **Treat Feeding**: Drops character-specific snacks; companions run to eat them, producing crumbs and incrementing the snack tally.
- **Whistle Call**: Calls the companion toward the center of the playground with an alert reaction.

### 2.4 Audio & Mood Feedback
- **Zero-Bloat Web Audio API**: Synthesized sound effects via shared `createAudioController` / `playWithAudio` for bounces, petting, treat eating, and whistle call, with a prominent sound toggle button (muted by default) and graceful fallback when Web Audio is unavailable.
- **Companion Status HUD**: Live mood indicator (`Joyful`, `Playful`, `Curious`, `Munching`, `Sleepy`), energy bar, and lifetime snacks eaten counter.

## 3. Acceptance Criteria
- **Hub Navigation & Direct Route**: Uses shared `ToolHeader` (`"← Back to Tools Hub"` calling `onBack()`) and registers `/pals` in `src/routes.ts`, `src/App.tsx`, and `src/App.test.tsx`.
- **Delta-Time & Floor Boundary Safety**: Physics step scales consistently across 60Hz/120Hz/144Hz displays via clamped `dt`; dragging/releasing a pal near or below `FLOOR_Y` never drops the pal through the floor.
- **RAF & Audio Lifecycle**: Toggling sound does not restart the `requestAnimationFrame` loop; `cancelAnimationFrame` and `audioController.close()` execute cleanly on unmount.
- **Local Persistence & Validation**: Companion choice, environment choice, `snacksCount` (`>= 0`), and mute preference are stored under `tools_hub_desktop_pals` via `usePersistedState` with runtime validation and `try/catch` safety.
- **Responsive Dark Theme & CSS Isolation**: Consumes `src/styles/tokens.css`, prefixes classes (`.pals-*`), wraps button groups and HUD overlays cleanly on 320px viewports, and maintains WCAG AA contrast.
- **Modular Isolation & Test Coverage**: `Pals.tsx` exports only `default function Pals` (types in `types.ts`, canvas/physics in `palsEngine.ts`), with `Pals.test.tsx` covering Web Audio failure, null canvas context, invalid storage enums, unmount cleanup, and `afterEach` mock restoration (>80% coverage).
