# Guruvayur-inspired 3D Wedding Invitation — Phase 1 + 2

React · Vite · TypeScript · Tailwind · Three.js / React Three Fiber / drei · GSAP · postprocessing

```bash
npm install
npm run dev            # local dev server
npm run build          # production build (split chunks) → dist/
npm run build:single   # one self-contained index.html → dist-single/
```

All wedding details live in `src/config/weddingData.ts`. Anything in [BRACKETS] is a placeholder.

---

## Phase 1: Visual direction (from the 7 reference images)

**About the references.** Five are photographs of Guruvayur: the gopuram in daylight, the canopy view, the sunset view with the deepasthambham, the low-angle gate and the red-tiled east gopuram. The daylight gopuram photo carries a photographer's watermark (VYSHNAVCVR). Its use on the site would need that photographer's permission. The brass mandapam and the rainy courtyard have descriptive PNG file names and look generated or heavily edited. They are used for mood only. All seven images are **reference only**. None of them appears on the site or is used as a texture.

**Architecture vocabulary (kept consistent at every camera position):**
| Element | What the references show | How the prototype builds it |
|---|---|---|
| Roof | Two or three hipped tiers with Mangalore clay tiles, deep overhangs and a scalloped timber valance along the eaves | `HipRoof` with tiles scaled to the slope, a wooden soffit, ridge and hip caps, and the scalloped valance |
| Upper storey | Vertical timber louvres in a band, with a painted lotus frieze below them | `Louvres` (instanced slats) and a frieze strip |
| Mukhappu | A triangular gable with gilded barge boards, lattice infill and a central sun/chakra motif | `Gable`, on both the lower and upper tiers |
| Finials | Brass kalasam, three on the ridge | `Finial` (lathe) |
| Pillars | Dark carved granite with gilded relief panels and brass bands | `CarvedPillar` with bump-mapped relief |
| Walls | Kerala mural panels in gold frames, with a dark stone dado | Abstract botanical mural panels. No deity figures, so sacred imagery is not reproduced. |
| Lamps | A tall multi-tier deepasthambham in front, and nilavilakku | `Deepasthambham` (15 tiers, about 190 flames) and `Nilavilakku` |
| Floor | Polished dark granite with strong reflections | Granite slabs, with real-time reflections on desktop |
| Light | Golden hour, warm sun, cool sky, glowing lamps | Low warm sun, a locally built image-based environment, HDR flames with bloom, ACES tone mapping |

**Left out on purpose:** modern steel truss canopies, LED signboards, crowd barriers and the "Om Namo Narayanaya" signage. The scene is a *Guruvayur-inspired wedding venue*. It is not a replica of the temple and does not suggest that the sanctum is open to visitors.

---

## Phase 2: What's built

- **Intro.** A full-screen 3D entrance at eye height (1.65 m) at golden hour, with the welcome line and the Enter button as crisp HTML over the scene.
- **Cinematic approach (GSAP timeline).** The camera walks past the lamp tower, glances at it and settles at the steps. Head-bob and roll follow the distance walked, and there is a slow zoom-in.
- **Doors.** Teak leaves with brass studs, bands and ring pulls. They first unlatch slightly, then swing open, with the right leaf trailing. A spring simulation adds weight and a small settle at the end. Light from the hall spills out as they open.
- **Entry.** The camera climbs the steps and walks down a lamp-lined hall toward a warm glow, then fades to the names card.
- **Controls.** Drag to look (mouse or touch), double-click or the reset button to recentre, Skip, fullscreen, replay.
- **Performance.** Two quality tiers based on device. Phones and tablets get lighter shadows, fewer garland buds and palms, and no real-time reflections. An adaptive pixel ratio drops when the frame rate falls. Flames and garlands are instanced, and palms are merged into 2 draw calls. If WebGL is unavailable, a static invitation is shown instead.
- **Accessibility.** With reduced motion turned on, the timeline runs twice as fast. Controls have 44 px targets and visible focus rings.

## Assets to replace before this can be photorealistic

The geometry and textures are procedural. They match the proportions and materials in the references, but they are **not photoreal**. True photorealism needs captured or modelled assets. Each one has a slot in `weddingData.assets`:

1. **Venue capture.** A Gaussian splat or photogrammetry scan of the *actual wedding venue* (hall, mandapam, courtyard). This makes the biggest single difference to realism.
2. **GLB models (Blender, Draco + KTX2):** the nilavilakku, the deepasthambham, the carved pillar and the door set.
3. **Scanned PBR sets:** clay tile, teak, granite and brass (albedo, normal, roughness).
4. **Licensed audio** for the Phase 7 ambient track.
5. **Couple photographs and real wedding details** for Phases 5–6.

## Next phases
3 Explore/Cinematic mode switch · 4 courtyard + brass mandapam stage reveal (built from the "Symmetrical Brass Mandapam" reference) · 5 couple + invitation · 6 details, countdown, gallery, RSVP (needs a backend choice) · 7 audio · 8–9 device testing.
