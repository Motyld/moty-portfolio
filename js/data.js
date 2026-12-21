// Curated portfolio data for MOTY (@dirtymoty)
// Strict style rules: no em-dashes, no en-dashes, no middle dots, no bullet separators
//
// How to attach local video files:
// 1. Place your .mp4 or .webm file inside C:\Projects\moty-portfolio\assets\
// 2. Set video: 'assets/your-clip.mp4' on any project, shot, or HERO_REEL entry.
//    Leave video: null to display clean high-res stills without an empty player.

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'films', label: 'Films' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'motion', label: '3D & Motion' }
];

export const RECOGNITION = [
  {
    name: 'SYNTX.AI',
    context: 'AI Commercial Film',
    year: '2026'
  },
  {
    name: 'Higgsfield RUN:TIME Sakuga',
    context: 'AI Short Film Contest',
    year: '2026'
  },
  {
    name: 'Muse Video 2 Acting Study',
    context: 'Viral AI Acting Series, Parts 1-4',
    year: '2026'
  }
];

export const PROJECTS = [
  {
    id: 'the-other-side-of-the-glass',
    index: '01',
    title: 'The Other Side of the Glass',
    subtitle: 'Commercial, AI Film',
    client: 'SYNTX.AI',
    year: '2026',
    duration: '0:48',
    format: 'Commercial / AI Film',
    categories: ['films', 'commercial'],
    role: 'Direction, Storyboard, AI Animation, Edit',
    pipeline: 'Storyboard, Blender Blocking, SYNTX.AI, Premiere Pro',
    models: ['SYNTX.AI', 'Seedance 2.5', 'Blender', 'Premiere Pro'],
    leadMuted: 'A small frost spirit leaves his snow globe behind',
    leadStrong: 'to discover his warmth belongs outside the window.',
    description:
      'Hand-drawn European 2D animation built with strict spatial continuity across 22 locked storyboard frames. Every camera axis, light source and character beat was directed before generation so the final film moves with human pacing rather than random synthesis.',
    linkUrl: 'https://t.me/dirtymoty',
    linkLabel: 'Open on Telegram',
    video: null,
    realFrames: [
      'assets/syntx-cover.jpg',
      'assets/syntx-frame18.jpg',
      'assets/syntx-frame20.jpg',
      'assets/syntx-frame22.jpg'
    ],
    frameNotes: [
      {
        title: 'Snow Globe Awakening',
        model: 'SYNTX.AI, Seedance 2.5',
        resolution: 'HD',
        size: '1424 × 800',
        prompt:
          'Hand-drawn European 2D animated film frame inspired by Song of the Sea, tiny pale-blue frost spirit inside a glass snow globe on a wooden windowsill, warm glowing Christmas living room behind frosted glass on the right, deep winter pine forest at night on the left, gouache brushwork, soft rim lighting.'
      },
      {
        title: 'Frost Against the Pane',
        model: 'SYNTX.AI, Seedance 2.5',
        resolution: 'Preview',
        size: '584 × 328',
        prompt:
          'Hand-drawn 2D animation still, small curly-haired frost spirit in a green coat and red knitted scarf kneeling on a snowy exterior brick windowsill, pressing one palm against the windowpane as delicate white ice filigree blooms across the glass, warm golden interior room visible inside, falling snow.'
      },
      {
        title: 'Morning Light & Cat',
        model: 'SYNTX.AI, Blender Blocking',
        resolution: 'Preview',
        size: '584 × 328',
        prompt:
          'Painterly 2D animated interior shot looking toward a frosted wooden window at winter sunrise, small child reaching gently toward ornate frost patterns on the glass, grey cat sitting calmly on the sunlit wooden sill, soft amber morning light filtering through snowy pines outside.'
      },
      {
        title: 'Stepping Outside',
        model: 'SYNTX.AI, Seedance 2.5',
        resolution: 'Preview',
        size: '584 × 328',
        prompt:
          'European hand-drawn 2D animated exterior frame, smiling frost spirit in red scarf and boots walking along a snow-covered stone ledge past warm glowing cottage windows etched with winter frost patterns, drifting wind ribbons of snow, crisp dawn sky over pine forest.'
      }
    ]
  },
  {
    id: 'ash-and-yellow',
    index: '02',
    title: 'ASH & YELLOW',
    subtitle: 'AI Short Film, Higgsfield RUN:TIME Sakuga',
    client: 'Higgsfield RUN:TIME Sakuga',
    year: '2026',
    duration: '0:36',
    format: 'AI Short Film',
    categories: ['films'],
    role: 'Concept, Visual Direction, AI Generation, Edit',
    pipeline: 'Higgsfield, Soul Cinema, Nano Banana, After Effects, Premiere Pro',
    models: ['Soul Cinema', 'Nano Banana', 'Kling', 'After Effects'],
    leadMuted: 'Raw charcoal strokes pressed into warm rag paper',
    leadStrong: 'split open by a single streak of vivid yellow.',
    description:
      'An animated short built around stark graphic contrast: heavy graphite soot, tactile paper grain and one disciplined yellow accent carrying emotion through every cut. Designed for sakuga rhythm with deliberate smear frames, quiet pauses and crisp motion arcs.',
    linkUrl: 'https://x.com/dirtymoty',
    linkLabel: 'Open on X',
    video: null,
    plateTheme: 'ash-yellow',
    frameNotes: [
      {
        title: 'Cadmium Slash on Rag Paper',
        model: 'Soul Cinema, Nano Banana',
        resolution: '2K',
        size: '2048 × 1152',
        prompt:
          'Expressive hand-drawn charcoal animation still on warm off-white cotton rag paper, heavy black ink landscape mass along lower horizon, sweeping single diagonal ribbon of pure cadmium yellow cutting through drifting graphite soot particles, raw sakuga minimalism, high tactile paper texture.'
      },
      {
        title: 'Impact Smear Frame',
        model: 'Kling, After Effects',
        resolution: '2K',
        size: '2048 × 1152',
        prompt:
          'High-energy sakuga impact frame drawn in raw black charcoal speed lines radiating from an off-center vivid cadmium yellow disc, bold dry-brush smear stroke cutting across the frame, stark graphic contrast on textured cream animation paper.'
      },
      {
        title: 'Yellow Light Shaft',
        model: 'Soul Cinema, Nano Banana',
        resolution: '2K',
        size: '2048 × 1152',
        prompt:
          'Dark charcoal-rendered quiet room illuminated by one tall diagonal shaft of saturated cadmium yellow sunlight through a window frame, dark window muntin shadows, fine soot and luminous dust suspended inside the beam, meditative hand-crafted animation mood.'
      },
      {
        title: 'Charcoal Horizon Dawn',
        model: 'Soul Cinema, Kling',
        resolution: '2K',
        size: '2048 × 1152',
        prompt:
          'Minimalist charcoal ink panorama of jagged dark mountain silhouettes beneath heavy graphite clouds, solitary blazing yellow sun breaking at the horizon and casting a single pure yellow light path across the foreground, fine rag paper grain.'
      }
    ]
  },
  {
    id: 'muse-video-2-acting-study',
    index: '03',
    title: 'Muse Video 2 Acting Study',
    subtitle: 'Parts 1-4, Experimental AI Film',
    client: 'Independent Series',
    year: '2026',
    duration: '1:12',
    format: 'Experimental / AI Film',
    categories: ['films'],
    role: 'Direction, Script Beats, AI Performance, Sound',
    pipeline: 'Higgsfield, Muse Video 2, Premiere Pro, Sound Design',
    models: ['Muse Video 2', 'Soul Cinema', 'Premiere Pro'],
    leadMuted: 'Four escalating performance scenes from casting room to dinner table',
    leadStrong: 'testing eye contact, subtext and a fourth-wall Cut! break.',
    description:
      'A viral four-part acting study pushing generative character performance beyond glossy montage. Spanning a stark casting audition, a rain-soaked night car, a blazing set interrupted by a fourth-wall "Cut!" call and a tense restaurant scene inspired by Obsession.',
    linkUrl: 'https://x.com/dirtymoty',
    linkLabel: 'Open on X',
    video: null,
    plateTheme: 'muse-acting',
    frameNotes: [
      {
        title: 'Part 01: Casting Room',
        model: 'Muse Video 2',
        resolution: 'Full HD',
        size: '1920 × 1080',
        prompt:
          'Intimate 35mm film audition room, warm single tungsten key light illuminating a bare grey concrete studio wall and lone wooden chair, dramatic soft wall shadow, authentic indie cinema color science, subtle Kodak Vision3 grain, unpolished documentary realism.'
      },
      {
        title: 'Part 02: Rainy Night Car',
        model: 'Muse Video 2',
        resolution: 'Full HD',
        size: '1920 × 1080',
        prompt:
          'Late-night car interior filmed on 35mm anamorphic lens, rain streaking down the windshield, blurred sodium-amber streetlamps and cyan reflections dancing across dark dashboard glass, quiet emotional tension, natural low-light halation.'
      },
      {
        title: 'Part 03: Fire Set Cut!',
        model: 'Muse Video 2, Premiere Pro',
        resolution: 'Full HD',
        size: '1920 × 1080',
        prompt:
          'Cinematic firelight set suddenly breaking the fourth wall as the camera pulls back to reveal cold dark overhead soundstage lighting trusses above blazing orange flames and rising embers, dramatic contrast between intense fire drama and exposed film production stage.'
      },
      {
        title: 'Part 04: Late-Night Restaurant',
        model: 'Muse Video 2',
        resolution: 'Full HD',
        size: '1920 × 1080',
        prompt:
          'Moody late-night restaurant table inspired by classic European cinema, single flickering tabletop candle casting warm halation across wine glasses and deep burgundy shadows, quiet high-tension dialogue atmosphere, crisp 35mm optical softness.'
      }
    ]
  },
  {
    id: 'blender-motorcycle',
    index: '04',
    title: 'Blender Motorcycle',
    subtitle: 'Personal Study, 3D & Motion',
    client: 'Personal Study',
    year: '2026',
    duration: '0:24',
    format: '3D & Motion',
    categories: ['motion'],
    role: '3D Lookdev, Lighting, Materials, Camera',
    pipeline: 'Blender Cycles, Procedural Shaders, After Effects, Premiere Pro',
    models: ['Blender Cycles', 'After Effects', 'Premiere Pro'],
    leadMuted: 'Dark studio cyclorama, sculpted carbon curves and controlled rim light',
    leadStrong: 'crafted to feel like a physical commercial tabletop shoot.',
    description:
      'A focused 3D lighting and lookdev case exploring automotive surface response in Blender. Built around overhead strip softboxes, brushed titanium anisotropy, matte carbon weave and deliberate low-angle camera sweeps across a dark reflective floor.',
    linkUrl: 'https://t.me/dirtymoty',
    linkLabel: 'Open on Telegram',
    video: null,
    plateTheme: 'blender-moto',
    frameNotes: [
      {
        title: 'Studio Cyclorama Profile',
        model: 'Blender Cycles',
        resolution: '4K',
        size: '3840 × 2160',
        prompt:
          'Automotive studio profile of a sculpted matte-carbon sport motorcycle inside an obsidian dark cyclorama, single narrow overhead strip softbox carving a crisp rim highlight along the fuel tank, brushed titanium inverted forks, subtle bounce reflection on dark studio floor.'
      },
      {
        title: 'Carbon & Anisotropic Metal Pass',
        model: 'Blender Cycles',
        resolution: '4K',
        size: '3840 × 2160',
        prompt:
          'Macro 3D shader lookdev study of curved matte carbon fiber panels meeting brushed champagne-titanium metal surfaces, razor-sharp studio strip light specular roll-off, subtle micro-roughness variation, zero noise Cycles render.'
      },
      {
        title: 'Volumetric Headlamp Beam',
        model: 'Blender Cycles, After Effects',
        resolution: '4K',
        size: '3840 × 2160',
        prompt:
          'Dramatic low-angle front view of a futuristic circular LED motorcycle headlamp slicing through subtle studio volumetric haze, horizontal warm-white DRL lens flare stretching across frame, glossy reflection column on dark studio floor.'
      },
      {
        title: 'Topology to Beauty Split',
        model: 'Blender Cycles',
        resolution: '4K',
        size: '3840 × 2160',
        prompt:
          'Technical lookdev breakdown split frame transitioning cleanly from clean golden-amber Blender viewport quad wireframe topology on the left into final photorealistic Cycles dark-studio metallic shader beauty pass on the right.'
      }
    ]
  }
];

export const SHOTS = [
  {
    id: 'shot-snow-globe',
    title: 'Snow Globe Awakening',
    context: 'The Other Side of the Glass, 2026',
    projectTitle: 'The Other Side of the Glass',
    resolution: 'HD',
    size: '1424 × 800',
    projectId: 'the-other-side-of-the-glass',
    frameIndex: 0,
    video: null,
    model: 'SYNTX.AI, Seedance 2.5',
    prompt:
      'Hand-drawn European 2D animated film frame inspired by Song of the Sea, tiny pale-blue frost spirit inside a glass snow globe on a wooden windowsill, warm glowing Christmas living room behind frosted glass on the right, deep winter pine forest at night on the left, gouache brushwork, soft rim lighting.'
  },
  {
    id: 'shot-ash-ribbon',
    title: 'Cadmium Slash on Rag Paper',
    context: 'ASH & YELLOW, 2026',
    projectTitle: 'ASH & YELLOW',
    resolution: '2K',
    size: '2048 × 1152',
    projectId: 'ash-and-yellow',
    frameIndex: 0,
    video: null,
    model: 'Soul Cinema, Nano Banana',
    prompt:
      'Expressive hand-drawn charcoal animation still on warm off-white cotton rag paper, heavy black ink landscape mass along lower horizon, sweeping single diagonal ribbon of pure cadmium yellow cutting through drifting graphite soot particles, raw sakuga minimalism, high tactile paper texture.'
  },
  {
    id: 'shot-muse-cut',
    title: 'Fire Set Fourth-Wall Cut!',
    context: 'Muse Video 2 Acting Study, Part 03',
    projectTitle: 'Muse Video 2 Acting Study',
    resolution: 'Full HD',
    size: '1920 × 1080',
    projectId: 'muse-video-2-acting-study',
    frameIndex: 2,
    video: null,
    model: 'Muse Video 2, Premiere Pro',
    prompt:
      'Cinematic firelight set suddenly breaking the fourth wall as the camera pulls back to reveal cold dark overhead soundstage lighting trusses above blazing orange flames and rising embers, dramatic contrast between intense fire drama and exposed film production stage.'
  },
  {
    id: 'shot-frost-pane',
    title: 'Frost Against the Pane',
    context: 'The Other Side of the Glass, Frame 18',
    projectTitle: 'The Other Side of the Glass',
    resolution: 'Preview',
    size: '584 × 328',
    projectId: 'the-other-side-of-the-glass',
    frameIndex: 1,
    video: null,
    model: 'SYNTX.AI, Seedance 2.5',
    prompt:
      'Hand-drawn 2D animation still, small curly-haired frost spirit in a green coat and red knitted scarf kneeling on a snowy exterior brick windowsill, pressing one palm against the windowpane as delicate white ice filigree blooms across the glass, warm golden interior room visible inside, falling snow.'
  },
  {
    id: 'shot-blender-rim',
    title: 'Carbon & Titanium Rim Light',
    context: 'Blender Motorcycle, Lookdev 01',
    projectTitle: 'Blender Motorcycle',
    resolution: '4K',
    size: '3840 × 2160',
    projectId: 'blender-motorcycle',
    frameIndex: 0,
    video: null,
    model: 'Blender Cycles',
    prompt:
      'Automotive studio profile of a sculpted matte-carbon sport motorcycle inside an obsidian dark cyclorama, single narrow overhead strip softbox carving a crisp rim highlight along the fuel tank, brushed titanium inverted forks, subtle bounce reflection on dark studio floor.'
  },
  {
    id: 'shot-morning-cat',
    title: 'Morning Light & Cat',
    context: 'The Other Side of the Glass, Frame 20',
    projectTitle: 'The Other Side of the Glass',
    resolution: 'Preview',
    size: '584 × 328',
    projectId: 'the-other-side-of-the-glass',
    frameIndex: 2,
    video: null,
    model: 'SYNTX.AI, Blender Blocking',
    prompt:
      'Painterly 2D animated interior shot looking toward a frosted wooden window at winter sunrise, small child reaching gently toward ornate frost patterns on the glass, grey cat sitting calmly on the sunlit wooden sill, soft amber morning light filtering through snowy pines outside.'
  },
  {
    id: 'shot-muse-casting',
    title: 'Casting Room Tungsten',
    context: 'Muse Video 2 Acting Study, Part 01',
    projectTitle: 'Muse Video 2 Acting Study',
    resolution: 'Full HD',
    size: '1920 × 1080',
    projectId: 'muse-video-2-acting-study',
    frameIndex: 0,
    video: null,
    model: 'Muse Video 2',
    prompt:
      'Intimate 35mm film audition room, warm single tungsten key light illuminating a bare grey concrete studio wall and lone wooden chair, dramatic soft wall shadow, authentic indie cinema color science, subtle Kodak Vision3 grain, unpolished documentary realism.'
  },
  {
    id: 'shot-stepping-outside',
    title: 'Stepping Outside',
    context: 'The Other Side of the Glass, Frame 22',
    projectTitle: 'The Other Side of the Glass',
    resolution: 'Preview',
    size: '584 × 328',
    projectId: 'the-other-side-of-the-glass',
    frameIndex: 3,
    video: null,
    model: 'SYNTX.AI, Seedance 2.5',
    prompt:
      'European hand-drawn 2D animated exterior frame, smiling frost spirit in red scarf and boots walking along a snow-covered stone ledge past warm glowing cottage windows etched with winter frost patterns, drifting wind ribbons of snow, crisp dawn sky over pine forest.'
  }
];

export const HERO_REEL = [
  {
    projectId: 'the-other-side-of-the-glass',
    frameIndex: 0,
    video: null,
    caption: 'The Other Side of the Glass',
    meta: 'SYNTX.AI, 2026'
  },
  {
    projectId: 'the-other-side-of-the-glass',
    frameIndex: 1,
    video: null,
    caption: 'The Other Side of the Glass',
    meta: 'Frame 18, 2D AI Animation'
  },
  {
    projectId: 'ash-and-yellow',
    frameIndex: 0,
    video: null,
    caption: 'ASH & YELLOW',
    meta: 'Higgsfield RUN:TIME Sakuga, 2026'
  },
  {
    projectId: 'muse-video-2-acting-study',
    frameIndex: 2,
    video: null,
    caption: 'Muse Video 2 Acting Study',
    meta: 'Part 03, Fourth-Wall Break'
  },
  {
    projectId: 'blender-motorcycle',
    frameIndex: 0,
    video: null,
    caption: 'Blender Motorcycle',
    meta: '3D Lookdev Study, 2026'
  },
  {
    projectId: 'the-other-side-of-the-glass',
    frameIndex: 3,
    video: null,
    caption: 'The Other Side of the Glass',
    meta: 'Frame 22, Final Sequence'
  }
];
