# Wendow · EP01 · Preview
GitHub source branch for the private preview. This branch contains Blender generation scripts and Three.js sources. The release ZIP also includes the generated editable models and portable HTML. Changes here do not automatically deploy to the private site.

With Node 24 and Blender 4.3.2 on PATH, run `npm ci`, `npm run model`, `npm run standalone`. Open Block_Animation_Preview.html with WebGL 2. Run `node scripts/check-gate.mjs` for the gate scene and `node scripts/check-v16-models.mjs` for the costumes.

V18 uses the principal characters’ detailed model and skeleton templates for all supporting human characters. V17 adds temple terraces, a central stairway, tower roofs, banners, waterfalls, a rotating lotus ward and revised shots of the disciples and examiner.

# Dao-Seeking — Chapter One, Complete Chapter V34

A 4:28.79 interactive English-language 3D adaptation of the entire supplied first chapter, including the mountain arrival, lotus ascent and Yun Zhi’s reveal. Timed Traditional Chinese and English subtitles, procedural mouth shapes, gestures, expressions and rain ambience are included; no recorded English dialogue or video.

## Play
Open Block_Animation_Preview.html in a modern WebGL 2 browser. All models, code and audio are embedded. Choose Play, scene selector, speed, scrub, replay or fullscreen. The subtitle selector offers bilingual (default), Traditional Chinese, English, or off.

## V12 — conversation and acting pass
- Scene-directed attention for the three leads: their head rotation and residual eye direction track conversation partners rather than the camera. Eyes, head and expressions are independently animated.
- Timed thoughtful glances, role-specific blinks, subtle breath, posture and hand motion, and authored listening nods; Yun Zhi ignores the whispered suspicion politely and remains composed.
- Listening and speaking attention extends into the mountain-gate scenes; background applicants and disciples have small independent idles. Deterministic in presentation time, with reproducible scrubbing.
- All V11 dialogue, timing, location, boarding cuts and chapter ending preserved. These are procedural/keyframed movements, not motion-captured performances.

## V11 — completed chapter
- Eight cultivation stages now appear together on one bilingual ink-paper pyramid, with a continuous explanation; the montage is shortened by 10 seconds.
- Original sunlit mountain-gate environment with weather boundary, golden ward, tiered architecture, flying swords and spirit birds, waiting applicants and hovering core disciples.
- Short fade for the carriage exit, articulated standing characters, progressive white lotus ascent, disciples bow, and Yun Zhi’s reveal.
- 64 bilingual timed dialogue/narration cues (compact adaptation, not a literal translation); the new ending is selectable from the scene menu. The rainy ambience fades out at the protective formation. No recorded English dialogue was added.
- New mountain setting, minor background characters and effects are original Three.js geometry. The three principal characters and carriage retain the existing Blender rigs and assets.

## V10 dialogue continuity
- Revised the 45 original dialogue cues into 58 complete bilingual beats. Restored the protagonists’ motivations, spiritual-root backstory, conversational transitions and conditions of the three tests.
- Extended subtitle reading time by 31.21 seconds while preserving both boarding cuts, character expressions, and continuous carriage travel. Dialogue remains a concise adaptation rather than a literal translation.
- All 58 cues and both boarding fades verified in Chromium; mobile layout and subtitle settings also checked.

## Preserved V9 assets and motion
- Carriage travels across a substantially extended fixed-world forest road during both conversations. Integrated acceleration and braking, distance-driven wheels and gait, carriage suspension with seated passenger synchronization, moving forest parallax and local rain. It stops for both boarding scenes, then resumes travel.
- Rebuilt all three Blender collars as traditional right-closing crossed collars: the wearer's left outer lapel overlaps the short right underlap, with a fitted triangular inset and narrower trim.
- Role-specific expression amplitudes: Lu Yang observant and restrained, Meng Jingzhou warm and animated, Yun Zhi composed with subtle smiles. The original emotional poses and independent gaze remain.
- Two editorial skips replace the staircase/boarding sequences with 0.64-second dips to black, preserving the last seconds of settling onto the seats. Yun Zhi remains outdoors for her acceptance line. The two brief cuts remain unchanged in V10; the dialogue timeline is extended independently.
- Expression pose tracks (src/expressions.js): varied independent eyebrows, eye opening and width, upper/lower lid shapes, iris and pupil scaling, directional gaze, smiles, frowns, shock and procedural speech. Characters have independent blends and blinks. Additional reaction shots show Lu Yang's surprise and resolve, and Yun Zhi's knowing reaction.
- New flat 2D ink-scroll illustrations displayed on the left while Meng Jingzhou continues talking on the right of the original 3D carriage scene. Eight individually illustrated realms, sect vista, and symbolic spiritual-root vision. Spiritual roots remain undisclosed.
- Anime-inspired animated faces: curved eyelashes, brighter iris gradients and glints, expressive eyebrows and smiling mouth shapes; the original bone animation and slightly reduced head scale remain.
- Timings use src/timing.js to extend the montage by 16 seconds while preserving character blocking and original plot.
- Enlarged roofed carriage interior, gold latticework, lanterns, three blue cushioned seats and a red carpet.
- Original white spirit horse with silver mane, jade forehead scales, harness, individually animated legs/knees, head, tail and wheels.
- Three Blender characters — Lu Yang, Meng Jingzhou, Yun Zhi — each with articulated, smoothly weighted 16-bone armature, two-bone IK, bendable limbs, dynamic expressions.
- Both underlying boarding rigs still include two stair contacts, pillar reach and sitting; the presentation skips the unneeded steps via editorial cuts and shows the final seating moment.
- Story includes cultivation stages, spiritual roots, Yun Zhi's invitation and boarding, the rain-repelling mystery and the three examinations.
- Earlier V9 Chromium checks covered all 45 original bilingual subtitle cues and 24 travel, stop and reaction shots; additionally checked newly exported collars and mobile playback. The carriage travels across the fixed-world road after Lu Yang boards; it is stationary during Yun Zhi boarding. IK is not full collision or rigid-body dynamics.

## Edit
Install Blender 4.3+ and recent Node.js/npm. Run npm ci and npm run dev. Rebuild portable HTML with npm run standalone.
- assets/: original .blend files, exported .glb files, rain ambience.
- scripts/models.py regenerates original assets. Back up any hand-edited models first.
- src/story.js contains original story timing and subtitles; src/timing.js maps the expanded and subsequently edited timeline; src/dialogueTiming.js defines additional reading holds. src/lore.js renders the flat animated ink-scroll illustrations. The original 3D carriage scene remains visible during all explanations.
- src/motion.js handles character posing/IK; src/faces.js handles facial expressions; src/horse.js handles horse and wheel motion.
- src/attention.js directs head/eye targets and reaction timing; src/main.js handles the rainy scene and playback; src/finale.js builds and directs the sunny mountain sequence.

Run npm run model to regenerate assets. Run npm run check with CHROMIUM_PATH pointing to Chromium to sample the standalone webpage and save inspection frames.

## V13
Horse facial animation in src/horse.js: half-lidded eyes, pupil movement, blinking and ear flicks. Original Blender assets retained; runtime facial layers are generated from existing meshes. Standalone HTML rebuilt from source. GLTFLoader-compatible node lookup ensures both eyes and ear meshes are animated. Run `node scripts/check-horse-model.mjs` to validate the actual GLB animation, blinking, eye roll and deterministic seek.

## V14 — rounded-cylinder head / cinematic visual pass
- New sculpted rounded-cylinder heads on all three heroes: 64 samples around each of 13 rings, smooth normals, character-specific layered original hairstyles.
- Dynamic face decals conform to the actual head surface. Revised anime eyes, brows, eyelids, iris highlights, mouth shapes and retained independent expressions/attention.
- Slightly squarer sleeves and hands, original bendable armature and costumes. Fixed overlapping Yun Zhi thigh-robes and a missing yaw parameter in her standing gesture.
- Richer rain-scene light, softer tree canopies, fine instanced grass blades, sunny gate court paving/clouds, and subtle camera motion.
- All 64 existing Chinese/English dialogue cues, story timing, cut transitions, lore diagram and white horse GLB/expressions are retained.
- Checks: `node scripts/check-v14-models.mjs` (GLB head geometry, finite rig poses and face curvature); `node scripts/check-horse-model.mjs` (horse motion); `npm run standalone` (production build).
- WebGL 2 is needed for live playback. The hosted cloud QA browser did not expose WebGL, so final interactive visual playback is unverified in that environment. The actual Yun Zhi Blender model was separately rendered and inspected.

## V15 — original xianxia costume and carriage art direction
- Reworked three original costume silhouettes: Lu Yang has a restrained slate-indigo travel outfit, dark swept hair and tied tail; Meng Jingzhou wears azure/ivory layers, geometric gold wave stitching and long side/back hair; Yun Zhi wears moon-white silk, lavender trim, silver ornaments and flowing dark-indigo hair.
- All three retain rounded-cylinder heads, bendable limbs, face and gaze animation. More mature almond-shaped neutral preview eyes and runtime iris colors. New HairTail and Yun Zhi ornament bones move from the story clock, including when seeking.
- Carriage redesigned with blue-black lacquer frames, ivory panels, a blue glazed roof, brass inlay, lattice windows and silk curtain pleats. Original seat, step, wheel, horse and carriage animation interface retained. The open filming side preserves camera visibility.
- The visual references inform broad style and color direction; motifs, hair shapes and carriage design are newly authored for this block-character production, rather than copies of the comic panels.
- All 64 bilingual dialogue cues and the V14 story/timing preserved, including the horse expressions. Run `node scripts/check-v14-models.mjs`, `node scripts/check-v15-models.mjs`, `node scripts/check-horse-model.mjs` and `npm run standalone`.
- Models separately inspected in Blender. Interactive browser playback still requires a WebGL 2 capable browser; the previous cloud preview lacked WebGL 2.

## V16 — tailored garments and jewellery
- Added original, character-specific 3D tailoring and small relief embroidery. Meng: blue/ivory brocade, raised gold tide curls, enamel and jade belt buckle, carved jade drop, braided silk tassel, filigree crown pin and cuff motifs. Yun: moon-white/lavender layered silk, silver and lotus embroidery, petal buckle, pearl and amethyst side chains, separate shaped gold bells on her right wrist. Lu: practical slate-indigo robe, hand stitches, modest bronze hardware, cloth pocket and wooden hairpin.
- Reworked tapered fabric hems and double-piped right-closing collars, stepped sleeve bindings and boot details. Added geometry is separate in Blender and consolidated by bone and material for efficient glTF playback; all pieces follow the existing skeleton and ornament bones.
- V15 story timing, facial rigs, hair secondary motion, horse, carriage and all 64 bilingual cues are unchanged. No new voiceovers or videos.
- Run `node scripts/check-v16-models.mjs` for the new detail collections, normalized bone weights and finite skinned positions at 11 story samples, plus V14/V15 and horse checks. The standalone file is regenerated via `npm run standalone`.


## V18 — unified cast production quality
- All 46 supporting people (26 applicants, one elder, 10 core disciples, nine flying-sword cultivators) derive from the same original rounded-cylinder-headed, articulated hero rigs. The original Blender models remain unchanged; the supporting cast is generated from them at runtime.
- Eight applicant variants, three coordinated ivory-and-jade core disciple variants, and an elder with sculpted silver beard and hair; independent palettes, sizes, hairstyles, faces and body proportions retain the original clothing trim and other details.
- Individual head/eye attention, blinking, small gestures, breathing, hair motion, synchronized ceremonial bows, elder mouth animation and airborne rider poses. Geometry is shared within variants, batched into three skinned material groups, with independent skeletons and face textures per instance.
- Run `node scripts/check-npcs.mjs` to test the actual GLBs, skin weights, independent bone and face state, deterministic seeking, and 11 sample finale times. The 64 bilingual cues and earlier story, horse, carriage and sanctuary assets are unchanged. Production build succeeds.
- Live browser rendering requires WebGL 2. The cloud QA browser lacks it; playback and actual visual performance on the user's device have not been validated.


## V19 — Yun Zhi's lotus ascent
- Replaced the split thigh panels with an original continuous pleated ankle-length white hanfu skirt, ivory underlayer, lavender hem and fine silver piping. The editable Blender mesh uses smoothly blended pelvis, thigh and shin weights; Three.js adds a small time-driven cloth sway. Not a cloth-physics simulation.
- Dedicated gliding choreography: alternating ankle targets meet the nine sculpted three-layer lotus platforms; hair trails behind, sleeves remain relaxed, and the final turn and announcement are deliberately restrained. Petals unfold before the foot approaches, then earlier flowers dissolve.
- Two new tracking camera compositions preserve the full-body silhouette and reveal the disciples. All 64 bilingual cues and story timing, other models, NPC template and white horse animation are preserved.
- `node scripts/check-lotus.mjs` validates four skirt surfaces, seven internal contact targets, 178 animation samples and deterministic seeks. Run `node scripts/check-npcs.mjs`, `node scripts/check-v16-models.mjs`, and `npm run standalone`. Live WebGL 2 visual playback is not verified in the cloud environment.


## V20 — Yun Zhi's silver-haired identity pass
- Moonlit silver-white hair with cool blue shadows, blue-violet iris gradient, more elongated almond eye contours and subtly swept upper lashes. A narrow steel-blue vertical forehead seal is present both in the editable Blender face and animated web face. All NPC palettes and independent expressions are retained; the mark is exclusive to Yun Zhi.
- Previous costume, skirt deformation, lotus choreography, 64 bilingual cues and other characters are unchanged. `node scripts/check-yun-identity.mjs` verifies the exported GLB's hair material and the forehead seal across multiple expression frames; `node scripts/check-lotus.mjs` and `node scripts/check-npcs.mjs` check preserved scene motion. The Blender model's close-up was inspected; live browser rendering has not been verified.

## V21 — Refined comic-inspired face and costume art

- Separate tapered anime eye silhouettes, upper lash wings, partial lower contours, colored irises and eyebrows for all three leads; existing expression, gaze, blink and dialogue animation remains active.
- Yun Zhi: silver-white layered waves, blue-silver lotus comb, delicate temple chains, pale silk trim, embroidered lotus details and gold wrist bells.
- Meng Jingzhou: refined gold diadem, pale standing collar with knot clasp, navy/cyan shoulder layers, gold botanical embroidery and ivory sleeves.
- Lu Yang: slanted gray-violet eyes, sharp swept dark hair with warmer ponytail tips, upright ivory collar, slate-violet travel clothes and subtle braid.
- Original stylized 3D proportions, rigged accessories, existing chapter, bilingual subtitles and playback unchanged.

## V22 — Character eye colors and Meng's natural acting
- Lu Yang: warm coffee-brown iris; Meng Jingzhou: clear medium blue iris; Yun Zhi: pale icy blue iris. Both animated face and editable Blender materials match.
- Meng: phrase-linked eyebrow, eyelid asymmetry, restrained smiles and listening reactions; dialogue, animation timing, shot framing and costumes remain unchanged.

## V23 — Yun Zhi's relaxed lotus ascent
Her arms extend naturally downward beside her body, with shallow elbow relaxation and a small, opposite-foot swing. The swing eases in and out and the original announcement pose resumes after the turn. All other shots, lotus contacts, skirts, facial animation, assets and subtitles are unchanged.

## V24 — Facial proportion correction
Restored a stable eye spacing, restrained dynamic aperture and lip deformation, aligned the web face mouth with the Blender neutral model, and stopped rescaling the head bone in the decal initialization. Original body, hair, colors, accessories, lotus arm motion, and story are unchanged.

## V25 — Rainy-road carriage entrance
- Lu walks alone until the wide reveal shot at story time 9.6 s. The horse and carriage then approach from behind with a real-time distance curve and smoothly brake to the original boarding anchor.
- Horse gait, wheels, carriage suspension, passenger position, shadows and cabin rain masking follow the same travel/visibility state; Lu turns toward the sound. All dialogue and later scenes remain unchanged.

## V26 — Yun Zhi identity reveal aura
- The final lotus platform gathers a soft pearl-blue/gold aureole, curved energy wisps, drifting white petals and sparks. Two story-timed, outward pressure rings accent the identity reveal and formal declaration.
- A lower, advancing camera, a subdued, cooler environment, local rim light and delicate cloth/hair movement reinforce her authority without altering character proportions or the lotus foot contacts. All 64 bilingual dialogue cues and prior scenes are unchanged. No new music or video.

## V27 — Rising pressure from the first lotus
- Aura and scene dimming ramp from the first lotus step, with fixed-world pressure ripples at all nine lotus anchors. The surroundings gradually cool and darken while Yun Zhi retains local rim and lotus lighting.
- A discreet screen-edge vignette, lower ascent camera and staggered buildup preserve the focus on her calm figure. The vertical lotus seal still forms only after her turn, and the V26 identity/verdict accents remain intact.

## V28 — Ceremonial blocking and declaration cinematography
- The nine lotus anchors end in a dedicated presentation position in front of the two disciple wings. The new positions preserve ankle contacts, give Yun's turn a clear buffer, and align the aura with the landing.
- A moving orbit and arrival wide shot lead into a low-angle dolly for the identity reveal, a controlled close-up and hand gesture before the declaration, then a timed cut and crane/pullback revealing the whole assembly. Stronger world-space rings emphasize the declaration; the sky shader itself now darkens with the aura. No changes to the 64 bilingual lines, chapter duration, or Blender character geometry.

## V29 — Reels portrait edition
- Default native 9:16 WebGL composition with portrait-specific camera coverage, fullscreen letterboxing as required, and controls below the image.
- Speaker cameras persist through subtitle gaps and continuous speeches; fixed cuts fall at authored scene and dialogue boundaries. The declaration uses a single continuous push/pull/crane trajectory, with V28's aura and collision-free staging retained.
- The complete English script is rendered one timed word at a time, with compound proper names and cultivation terms retained as one unit. Words pop from the actual presentation clock; full Traditional Chinese dialogue remains below. Existing chapter duration and 64 script cues are unchanged.

## V30 — Hair and character framing
- Meng: center-parted layered curtain bangs, waist-length hair, high ponytail, gold forehead chain and single gold hairpin.
- Yun: removed crescent band and draped crown, moved paired silver floral motifs to the two hairpin ends; retained temple pendants, white hair and forehead seal.
- Lu backstory cue (45.9–47.4 story seconds) and its following gap hold the camera on Lu.
- Regenerate Meng and Yun using `WENDOW_MENG_YUN_ONLY=1 npm run model`.

## V31 — Speaker-led editing and startled spirit steed
Camera stays with the current speaker, including Lu’s roadside dialogue, both of Meng’s invitations, and the elder’s two lines. A silent reveal and reaction insert give the majestic old horse a wide-eyed double take, lifted brows, angled ears and subtle head recoil when it senses Yun Zhi; its wary expression settles naturally. All 64 bilingual cues and original 9:16 format remain intact.

## V32 — Story-led camera editing
Revised the complete cue sheet: muddy shoe and white steed detail shots, the horse forehead scales revealed by a smooth push-in, a silent dry-silk reaction insert during Lu’s observation, and a disciple-robes insert aligned to the elder’s sentence boundary. Dialogue, reactions, outdoor invitations, mountain establishing shots, lotus ascent, action and aura remain intact. Cuts during dialogue are limited to authored semantic beats and otherwise continuous shots; all 64 bilingual cues unchanged.

## V33 — Natural spoken English
Reviewed all 64 English cues as a dramatic adaptation instead of a word-for-word translation. Meng is casual and upbeat, Lu quick-witted and direct, Yun poised and understated. English word-by-word / multiword-term captions retain the bilingual Chinese source and story-led V32 coverage. The interrupted question at the lotus reveal reads “What are you doing…?”.

## V34 — 01:50 roadside group shot
The shot during Meng's discovery and call to stop (story 98.1–100.3) frames the white horse, entire carriage and Yun Zhi together from a gently advancing elevated portrait-wide angle. Prior Yun reveal, next invitation close-up, expressions and all dialogue remain unchanged. Run check-v34-wide.mjs for model-bound, occlusion and framing verification.
