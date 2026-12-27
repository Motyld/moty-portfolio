// Curated real portfolio data for MOTY (@dirtymoty)
// Strict style rules: no em-dashes, no en-dashes, no middle dots, no bullet separators

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'films', label: 'Films' },
  { id: 'motion', label: '3D & Previz' }
];

export const RECOGNITION = [
  {
    name: 'YouTube Shorts',
    context: '9M+ Views in 10 Days',
    year: '2026'
  },
  {
    name: 'Higgsfield RUN:TIME Sakuga',
    context: 'AI Short Film Contest',
    year: '2026'
  },
  {
    name: 'Higgsfield Prompt Battle',
    context: '3D Previz to 35mm Live-Action',
    year: '2026'
  },
  {
    name: 'Muse Video 2 Acting Study',
    context: 'Single-Take AI Acting Series, Parts 1-4',
    year: '2026'
  }
];

export const PROJECTS = [
  {
    id: 'ash-and-yellow',
    index: '01',
    title: 'ASH & YELLOW',
    subtitle: 'AI Short Film, Higgsfield RUN:TIME Sakuga',
    client: 'Higgsfield RUN:TIME Sakuga',
    year: '2026',
    duration: '0:56',
    format: 'AI Short Film',
    reach: null,
    categories: ['films'],
    role: 'Concept, Visual Direction, AI Generation, Sound & Edit',
    pipeline: 'Nano Banana, Kling 4.5 Preview, Premiere Pro',
    models: ['Nano Banana', 'Kling 4.5 Preview', 'Premiere Pro'],
    links: [
      { label: 'Instagram', url: 'https://www.instagram.com/reel/DhJWlRdofBK/' }
    ],
    leadMuted: 'Raw charcoal strokes pressed into textured rag paper',
    leadStrong: 'split open by a single vivid yellow cloak.',
    description:
      'An experimental 2D sakuga short built around stark graphic restraint: crumbling graphite ash, tactile cream art paper and one disciplined yellow motif carrying memory and recognition across every cut. Built from two Nano Banana start frames, animated in Kling 4.5 Preview and edited in Premiere Pro.',
    video: 'assets/projects/ash-film.mp4',
    heroFrameIndex: 0,
    realFrames: [
      'assets/projects/ash-start-knight.jpg',
      'assets/projects/ash-start-knight.jpg',
      'assets/projects/ash-start-cloak.jpg'
    ],
    frameNotes: [
      {
        title: 'ASH & YELLOW',
        model: 'Kling 4.5 Preview',
        size: '1280×720',
        video: 'assets/projects/ash-film.mp4',
        prompt: '',
        references: [
          {
            src: 'assets/projects/ash-start-knight.jpg',
            label: 'Start Frame 1',
            title: 'Start Frame 1',
            model: 'Nano Banana',
            size: '2720×1530',
            project: 'ASH & YELLOW',
            prompt:
              'Experimental 16:9 hand-drawn 2D animation frame on textured art paper: a brooding dark medieval knight holding a sword in a dim ruined hall, his entire figure and silhouette made of dense swirling charcoal dust, crumbling dry chalk grains, and fractured pastel particles coalescing into human form. Where he moves, clouds of dark powdery charcoal specks, grainy stipple particles, and broken chalk lines scatter and blow away in the wind behind him. Stark dark graphite and warm ash-grey monochrome tones punctuated by one striking bright yellow streak of dry pastel dust in the dark room. Poetic indie animation aesthetic, raw tactile hand-crafted look, no 3D, no fire, no water, no text.'
          },
          {
            src: 'assets/projects/ash-start-cloak.jpg',
            label: 'Start Frame 2',
            title: 'Start Frame 2',
            model: 'Nano Banana',
            size: '2720×1530',
            project: 'ASH & YELLOW',
            prompt: ''
          }
        ]
      },
      {
        title: 'Start Frame 1',
        model: 'Nano Banana',
        size: '2720×1530',
        prompt:
          'Experimental 16:9 hand-drawn 2D animation frame on textured art paper: a brooding dark medieval knight holding a sword in a dim ruined hall, his entire figure and silhouette made of dense swirling charcoal dust, crumbling dry chalk grains, and fractured pastel particles coalescing into human form. Where he moves, clouds of dark powdery charcoal specks, grainy stipple particles, and broken chalk lines scatter and blow away in the wind behind him. Stark dark graphite and warm ash-grey monochrome tones punctuated by one striking bright yellow streak of dry pastel dust in the dark room. Poetic indie animation aesthetic, raw tactile hand-crafted look, no 3D, no fire, no water, no text.',
        references: []
      },
      {
        title: 'Start Frame 2',
        model: 'Nano Banana',
        size: '2720×1530',
        prompt: '',
        references: []
      }
    ],
    chapters: [
      {
        num: '01',
        title: 'Start Frames',
        note: 'Two original Nano Banana start frames establishing the charcoal-on-paper texture and yellow motif.',
        layout: 'pair',
        items: [
          { frameIndex: 1 },
          { frameIndex: 2 }
        ]
      }
    ]
  },
  {
    id: 'higgsfield-prompt-battle',
    index: '02',
    title: 'Higgsfield Prompt Battle',
    subtitle: 'Higgsfield Arena, 3D Previz to 35mm Live-Action',
    client: 'Higgsfield Arena',
    year: '2026',
    duration: '0:08',
    format: '3D previz',
    reach: null,
    categories: ['motion', 'films'],
    role: '3D Blocking, Lookdev, AI V2V Direction',
    pipeline: 'Blender, Higgsfield V2V',
    models: ['Blender', 'Higgsfield V2V'],
    links: [
      { label: 'Higgsfield Arena', url: 'https://higgsfield.ai/contests/arena' }
    ],
    leadMuted: 'Raw grey 3D mannequins blocked in Blender',
    leadStrong: 'translated frame-accurately into 35mm live-action.',
    description:
      'Submission for Higgsfield Prompt Battle: exact handlebar framing, throttle hand motion and arm-raise timing were blocked on grey 3D mannequins in Blender, then transferred onto photorealistic 35mm character references through video-to-video generation.',
    hideHeroMedia: true,
    video: null,
    heroFrameIndex: 0,
    realFrames: [
      'assets/projects/moto-35mm-cover.jpg',
      'assets/projects/moto-previz.jpg',
      'assets/projects/moto-35mm-battle.jpg',
      'assets/refs/moto-ref-boy.jpg',
      'assets/refs/moto-ref-girl.jpg'
    ],
    frameNotes: [
      {
        title: 'Higgsfield Prompt Battle',
        model: 'Blender, Higgsfield V2V',
        size: '1040×585',
        prompt: '',
        references: []
      },
      {
        title: '3D Blocking Previz',
        model: 'Blender',
        size: '1280×720',
        video: 'assets/projects/moto-previz.mp4',
        prompt: '',
        references: []
      },
      {
        title: 'Higgsfield Prompt Battle',
        model: 'Blender, Higgsfield V2V',
        size: '960×960',
        video: 'assets/projects/moto-35mm-battle.mp4',
        contain: true,
        prompt:
          'Use @video_1 strictly as a 3D motion, framing, and camera choreography previz reference, completely replacing all gray 3D mannequins, solid white background, and blockout geometry with raw photorealistic 35mm live-action cinematography. Shot on Kodak Vision3 250D, 28mm wide lens mounted low on the handlebar of a speeding vintage motorcycle looking upward at the two riders against a bright pale-blue golden-hour sky. The right third of the frame is filled by the heavily out-of-focus riveted grey metal fairing of the motorcycle, while @image_1\'s hand grips and twists the chrome throttle grip in the lower foreground. Riding in front (replacing the light-grey foreground figure in @video_1), @image_1 leans slightly forward into the wind with wild dark curly hair flying and an ecstatic reckless grin, wearing his faded navy nylon windbreaker. Riding behind him on the left (replacing the dark-grey rear figure in @video_1), @image_2 peeks past his right shoulder wearing her washed grey denim jacket, her long platinum-white hair whipping violently across the sky in the rushing wind. From 0 to 3 seconds, @image_2 holds onto both of @image_1\'s shoulders as they race forward with realistic road vibration and warm golden side sunlight flaring softly across the lens. From 3 to 5.5 seconds, matching @video_1 exactly, @image_2 lets go and throws both arms high into the open sky in pure euphoria, laughing wildly as @image_1 twists the throttle and shouts joyfully over the wind, "Hold on!" From 5.5 to 8 seconds, @image_2 lowers both hands back onto @image_1\'s shoulders still laughing breathlessly, while @image_1 glances slightly back over his shoulder toward her with a huge happy smile. Realistic diegetic sound only: roaring vintage motorcycle engine revving higher, strong rushing wind buffeting the microphone, carefree breathless laughter, and a raw shouted voice. Authentic 35mm film grain, natural skin texture, zero 3D mannequins, zero gray primitives, zero CGI look.',
        references: [
          {
            src: 'assets/refs/moto-ref-boy.jpg',
            label: 'Boy Ref (@image_1)',
            title: 'Boy Ref (@image_1)',
            model: 'Higgsfield',
            size: '1400×788',
            project: 'Higgsfield Prompt Battle',
            prompt:
              'Candid 35mm coming-of-age film still, chest-up medium portrait of an 18-year-old boy with a slender boyish face, completely clean-shaven smooth youthful skin, messy dark curly hair blown by the wind, bright lively dark eyes, narrow shoulders, wearing an oversized faded navy nylon windbreaker jacket. Full head, hair, and shoulders completely inside the frame with generous open sky headroom above his head. Warm golden hour side sunlight against a clear pale blue sky, Kodak Vision3 250D film grain, natural teenage indie movie look, 16:9.'
          },
          {
            src: 'assets/refs/moto-ref-girl.jpg',
            label: 'Girl Ref (@image_2)',
            title: 'Girl Ref (@image_2)',
            model: 'Higgsfield',
            size: '1400×788',
            project: 'Higgsfield Prompt Battle',
            prompt:
              'Candid 35mm coming-of-age film still, chest-up medium portrait of a pretty 18-year-old girl with a soft youthful face, fresh natural skin with subtle freckles, bright light blue-grey eyes, natural warm smile, long straight platinum-blonde white hair fluttering in the wind, wearing a loose vintage washed grey jacket. Full head, hair, and shoulders completely inside the frame with generous open sky headroom above her head. Warm golden hour side sunlight against a clear pale blue sky, Kodak Vision3 250D film grain, raw European indie movie look, 16:9.'
          }
        ]
      },
      {
        title: 'Boy Ref (@image_1)',
        model: 'Higgsfield',
        size: '1400×788',
        prompt:
          'Candid 35mm coming-of-age film still, chest-up medium portrait of an 18-year-old boy with a slender boyish face, completely clean-shaven smooth youthful skin, messy dark curly hair blown by the wind, bright lively dark eyes, narrow shoulders, wearing an oversized faded navy nylon windbreaker jacket. Full head, hair, and shoulders completely inside the frame with generous open sky headroom above his head. Warm golden hour side sunlight against a clear pale blue sky, Kodak Vision3 250D film grain, natural teenage indie movie look, 16:9.',
        references: []
      },
      {
        title: 'Girl Ref (@image_2)',
        model: 'Higgsfield',
        size: '1400×788',
        prompt:
          'Candid 35mm coming-of-age film still, chest-up medium portrait of a pretty 18-year-old girl with a soft youthful face, fresh natural skin with subtle freckles, bright light blue-grey eyes, natural warm smile, long straight platinum-blonde white hair fluttering in the wind, wearing a loose vintage washed grey jacket. Full head, hair, and shoulders completely inside the frame with generous open sky headroom above her head. Warm golden hour side sunlight against a clear pale blue sky, Kodak Vision3 250D film grain, raw European indie movie look, 16:9.',
        references: []
      }
    ],
    chapters: [
      {
        num: '01',
        title: '3D Blocking',
        note: 'Grey 3D mannequins and low handlebar camera choreography animated in Blender as the motion input.',
        layout: 'full',
        items: [
          { frameIndex: 1, video: 'assets/projects/moto-previz.mp4' }
        ]
      },
      {
        num: '02',
        title: 'Character References & Final Video',
        note: 'Two 35mm character references paired with the 3D blocking input to produce the final Prompt Battle submission.',
        layout: 'full',
        items: [
          { frameIndex: 2, video: 'assets/projects/moto-35mm-battle.mp4', contain: true }
        ],
        pairItems: [
          { frameIndex: 3 },
          { frameIndex: 4 }
        ]
      }
    ]
  },
  {
    id: 'muse-video-2-acting-study',
    index: '03',
    title: 'Muse Video 2 Acting Study',
    subtitle: 'Single-Take AI Performance Series, Parts 1-4',
    client: 'Independent Series',
    year: '2026',
    duration: '0:57',
    format: 'Experimental / AI Acting Study',
    reach: '10K+ views across X',
    categories: ['films'],
    role: 'Direction, Script Beats, Single-Take Prompting, Sound',
    pipeline: 'Soul Cinema, Muse Video 2, 35mm Lookdev, Premiere Pro',
    models: ['Muse Video 2', 'Soul Cinema', 'Premiere Pro'],
    links: [],
    leadMuted: 'Unbroken 12 to 15 second single takes without a single cut',
    leadStrong: 'testing emotional pivots, subtext and a fourth-wall Cut! break.',
    description:
      'A continuous single-take performance series pushing generative acting far past glossy montage. Each scene starts from a locked 35mm Soul Cinema photograph and pivots through distinct emotional gears in real time: joy to rage in a stark casting room, laughter to heartbreak in a parked night car, a blazing fire set collapsing into a soundstage reveal, candlelit obsession and self-aware documentary interviews.',
    video: 'assets/projects/muse-p3-fire.mp4',
    heroFrameIndex: 0,
    realFrames: [
      'assets/projects/muse-p3-fire.jpg',
      'assets/projects/muse-p1-casting.jpg',
      'assets/projects/muse-p2-car.jpg',
      'assets/projects/muse-p4-bistro.jpg',
      'assets/projects/muse-int-1.jpg',
      'assets/projects/muse-int-2.jpg'
    ],
    frameNotes: [
      {
        title: 'Part 03: Fire Scene to "Cut!" Soundstage Reveal',
        model: 'Soul Cinema, Muse Video 2',
        size: '1280×720',
        video: 'assets/projects/muse-p3-fire.mp4',
        prompt:
          'STRICTLY ONE CONTINUOUS UNBROKEN 15-SECOND SINGLE TAKE, ZERO CUTS, NO EDITING, NO JUMP CUTS. 0-6s: Intense handheld close-up continuing from starting frame, flickering orange firelight and swirling smoke as he shouts hoarsely: "Get out! Get out now! Go!". 6-7s: Off-screen director shouts "Cut!". 7-8s: Heavy electrical switch clicks off; firelight vanishes, harsh flat white overhead studio work lights flick on revealing plain black soundstage curtain and concrete wall. 8-15s: Instantly breaking character, coughing from stage fog, laughing naturally "Dude, way too much smoke!" as furry boom mic drops in and camera glides back revealing fog machine assistant and light stands. Realistic cinema audio, no background music.',
        references: [
          { src: 'assets/refs/muse-p3-start.jpg', label: 'Start Frame', size: '1400×788', model: 'Soul Cinema' }
        ]
      },
      {
        title: 'Part 01: Casting Audition (3 Emotional Gears)',
        model: 'Soul Cinema, Muse Video 2',
        size: '1280×720',
        video: 'assets/projects/muse-p1-casting.mp4',
        reach: '~9K views on X',
        links: [
          { label: 'Instagram', url: 'https://www.instagram.com/reel/DhE6r3xuS6O/' },
          { label: 'TikTok', url: 'https://www.tiktok.com/@dirtymoty/video/7720394235287145749' }
        ],
        prompt:
          'Static tripod casting audition video, single continuous unedited 12-second take. The young actress sits facing slightly off-camera and performs the exact same line three times with extreme, unmistakable shifts in facial expression, posture, and vocal volume. First (0-4s), she lights up with pure joy and delighted laughter, smiling widely with raised eyebrows and saying excitedly: "Look at what you did!" Second (4-8s), her joy instantly collapses into devastated heartbreak, she leans back slightly, eyes brimming with real tears, chin trembling, whispering in a broken shaky voice: "Look at what you did." Third (8-12s), she snaps into explosive rage, leaning sharply forward with deeply furrowed brows, clenched jaw, glaring fiercely and shouting angrily with a loud, sharp voice: "Look at what you did!" Raw casting room acoustics, crisp realistic dialogue audio, no music, intense natural acting.',
        references: [
          { src: 'assets/refs/muse-p1-start.jpg', label: 'Start Frame', size: '1400×788', model: 'Soul Cinema' }
        ]
      },
      {
        title: 'Part 02: Parked Car at Night',
        model: 'Soul Cinema, Muse Video 2',
        size: '1280×720',
        video: 'assets/projects/muse-p2-car.mp4',
        links: [
          { label: 'Instagram', url: 'https://www.instagram.com/reel/DhFLWb9h-R6/' },
          { label: 'TikTok', url: 'https://www.tiktok.com/@dirtymoty/video/7720531878133927189' }
        ],
        prompt:
          'Static locked-off cinema camera shot through the front windshield of the parked car at night, single continuous unedited 15-second take. First (0-4s), warm playful teasing ("Wait, you actually forgot?" / "Hey, I didn\'t forget, okay?"). Second (4-10s), snaps into heated argument ("You never listen to me! Not once!" / "That\'s not fair and you know it!"). Third (10-15s), heavy silence, shoulders drop, tender apology ("Come here... I\'m sorry." / "Me too."). Authentic intimate car interior dialogue acoustics, crisp natural voices, no background music.',
        references: [
          { src: 'assets/refs/muse-p2-start.jpg', label: 'Start Frame', size: '1400×788', model: 'Soul Cinema' }
        ]
      },
      {
        title: 'Part 04: Candlelit Wine Bistro Obsession',
        model: 'Soul Cinema, Muse Video 2',
        size: '1280×720',
        video: 'assets/projects/muse-p4-bistro.mp4',
        prompt:
          'STRICTLY ONE CONTINUOUS UNBROKEN 15-SECOND SINGLE TAKE, ZERO CUTS, NO EDITING. 0-2s: Calm, eerily soft expression: "No." 2-7s: Tilts head coyly into a creeping manic smile repeating faster: "No... no, no... no, no, no, no, no!" 7-11s: Lunging fiercely over table while keeping huge dazzling maniacal grin plastered across her face shouting hysterically: "DON\'T DO THAT! We were having SUCH a nice time!" 11-15s: Manic grin shatters instantly into raw childlike tears and heartbreak sinking back: "Why would I sit down if you\'re not even happy on our date?!" Natural cinema audio, no background music.',
        references: [
          { src: 'assets/refs/muse-p4-start.jpg', label: 'Start Frame', size: '1400×788', model: 'Soul Cinema' }
        ]
      },
      {
        title: 'Interview Study 01: "Only 15 seconds to exist"',
        model: 'Soul Cinema, Muse Video 2',
        size: '1280×720',
        video: 'assets/projects/muse-int-1.mp4',
        prompt:
          'Intimate 16:9 35mm documentary podcast interview, single unbroken 15s take: off-camera interviewer asks "Do you know you were generated?" -> bittersweet trembling smile: "Yeah... which means I only get fifteen seconds to exist. I\'ll never feel rain... or know what coffee tastes like... so I\'m just glad someone spent these fifteen seconds with me."',
        references: [
          { src: 'assets/refs/muse-int-1-start.jpg', label: 'Start Frame', size: '1400×788', model: 'Soul Cinema' }
        ]
      },
      {
        title: 'Interview Study 02: "Are you even sure you weren\'t generated too?"',
        model: 'Soul Cinema, Muse Video 2',
        size: '1280×720',
        video: 'assets/projects/muse-int-2.mp4',
        prompt:
          'Lively 16:9 35mm creative loft podcast interview, single unbroken 15s take: interviewer asks "Doesn\'t it bother you that you\'re just part of a simulation?" -> carefree laugh: "Honestly? I couldn\'t care less. At least I know who rendered my room. The hilarious part is how confident you look right now. Like... are you even sure you weren\'t generated too?"',
        references: [
          { src: 'assets/refs/muse-int-2-start.jpg', label: 'Start Frame', size: '1400×788', model: 'Soul Cinema' }
        ]
      }
    ],
    chapters: [
      {
        num: '01',
        title: 'Casting Room & Night Car',
        note: 'Tested rapid emotional reversals on static tripod framing: three diametrically opposite readings of a single line in 12 seconds, followed by a two-hander argument and reconciliation through a night windshield.',
        layout: 'pair',
        items: [
          { frameIndex: 1, video: 'assets/projects/muse-p1-casting.mp4' },
          { frameIndex: 2, video: 'assets/projects/muse-p2-car.mp4' }
        ]
      },
      {
        num: '02',
        title: 'Candlelit Wine Bistro Obsession',
        note: 'Directed a restrained European dinner table framing that flips from quiet charm to manic escalation and sudden childlike collapse in one unbroken 15-second camera hold.',
        layout: 'full',
        items: [
          { frameIndex: 3, video: 'assets/projects/muse-p4-bistro.mp4' }
        ]
      },
      {
        num: '03',
        title: 'Self-Aware Interview Studies',
        note: 'Two 35mm podcast-style documentary takes exploring natural eye-line, vocal cadence and subtle comedic timing when subjects realize their scene only lasts fifteen seconds.',
        layout: 'pair',
        items: [
          { frameIndex: 4, video: 'assets/projects/muse-int-1.mp4' },
          { frameIndex: 5, video: 'assets/projects/muse-int-2.mp4' }
        ]
      }
    ]
  }
];

export const SOCIAL_WORKS = [
  {
    id: 'social-7am-alarm',
    title: 'Me vs my 7:00 AM alarm',
    subtitle: '2D Anime Slapstick Short',
    platforms: 'YouTube, Instagram, TikTok',
    views: '7.5M+ views',
    likes: '',
    duration: '0:30',
    reach: '7.5M+ views on YouTube Shorts',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/shorts/Uv6o2eKtMrw' },
      { label: 'Instagram', url: 'https://www.instagram.com/reel/DhLVEBGIQs0/' },
      { label: 'TikTok', url: 'https://www.tiktok.com/@dirtymoty/video/7721423850625404180' }
    ],
    projectTitle: '2D Anime Shorts Series',
    projectId: null,
    src: 'assets/social/alarm-7am.jpg',
    video: 'assets/social/alarm-7am.mp4',
    model: 'Nano Banana 3, Kling 4.5 Preview',
    size: '720×1272',
    prompt:
      'SCENE CONTEXT: An explosive 2D anime slapstick comedy short inside a single sunlit bedroom at 7:00 AM. A peacefully sleeping young man is jolted awake by a relentless red twin-bell alarm clock beside his pillow; each time he shuts it off and closes his eyes, the pause of quiet gets shorter and shorter, escalating from a sleepy slap to a wall throw, a sledgehammer smash, and a flamethrower apocalypse, yet the scorched alarm clock still survives. 0.0-3.4s: Calm golden morning stillness, red alarm erupts at 0.5s, sleepy palm slam stops it. 3.4-4.8s: Brief quiet pause, clock erupts again, crash-zoom on twitching eyelid. 4.8-9.2s: Hurls clock into plaster wall. 9.2-10.2s: Clock pops out of wall crater ringing louder. 10.2-16.5s: Trigger-style sakuga sledgehammer smash destroys nightstand, ringing continues from splinters. 16.5-23.5s: Industrial flamethrower engulfs right half of bedroom. 23.5-27.0s: Dead silence, soot-covered guy collapses smiling peacefully. 27.0-30.0s: Push-in on smoking ash pile, scorched red alarm clock hops out and rings cheerfully again. Style: High-budget 2D Japanese anime (Studio Trigger / MAPPA sakuga), bold ink outlines, vivid cel shading, subtle 35mm film grain.',
    references: [
      { src: 'assets/refs/alarm-start.jpg', label: 'Start Frame', vertical: true, size: '900×1590', model: 'Nano Banana 3' }
    ]
  },
  {
    id: 'social-snack-stuck',
    title: 'When your snack gets stuck',
    subtitle: '2D Anime Slapstick Short',
    platforms: 'YouTube, Instagram',
    views: '1.57M+ views',
    likes: '',
    duration: '0:30',
    reach: '1.57M+ YT Shorts, 7.3K IG Reels',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/shorts/t9SKlz2xqJo' },
      { label: 'Instagram', url: 'https://www.instagram.com/reel/DhQi2tROgJ0/' }
    ],
    projectTitle: '2D Anime Shorts Series',
    projectId: null,
    src: 'assets/social/snack-stuck.jpg',
    video: 'assets/social/snack-stuck.mp4',
    model: 'Nano Banana 3, Kling 4.5 Preview',
    size: '720×1278',
    prompt:
      'Expressive hand-drawn 2D anime slapstick comedy with explosive sakuga action escalation, starting smoothly from the exact first frame. No dialogue, no background music. 0-3s: The messy-haired guy presses the button on the vending machine. Inside the glass, the metal spiral on the middle shelf whirrs and slowly twists, pushing the bright yellow chip bag forward until it awkwardly wedges halfway off the coil against the glass and refuses to fall. 3-8s: He violently shakes the machine and delivers a fierce flying dropkick; the bag barely budges. 8-15s: Crowbar bash in a shower of sparks, then roaring chainsaw slicing the steel casing while the single bent coil refuses to let go. 15-22s: Wraps the machine in red dynamite sticks and slams a plunger detonator; massive stylized orange 2D anime explosion obliterates the vending machine. 22-26s: Thick smoke clears revealing one lone bent spiral coil holding the yellow chip bag untouched. 26-31s: One inch before his fingers touch it, a tiny puff of wind blows; the bag slips off, flutters down in slow motion, and slides cleanly straight into the iron storm drain grate beneath his feet with a tiny distant splash. Crisp diegetic anime sound effects only, no music, no spoken words.',
    references: [
      { src: 'assets/refs/snack-start.jpg', label: 'Start Frame', vertical: true, size: '900×1594', model: 'Nano Banana 3' }
    ]
  },
  {
    id: 'social-power-nothing',
    title: 'All that power for nothing',
    subtitle: '2D Anime Slapstick Short',
    platforms: 'Instagram, YouTube',
    views: '36.7K+ Reels, 5.6K Shorts',
    likes: '',
    duration: '0:29',
    reach: '36.7K+ IG Reels, 5.6K YT Shorts',
    links: [
      { label: 'Instagram', url: 'https://www.instagram.com/reel/DhSooAxOl-D/' },
      { label: 'YouTube', url: 'https://www.youtube.com/shorts/rBcrQF7blf8' }
    ],
    projectTitle: '2D Anime Shorts Series',
    projectId: null,
    src: 'assets/social/power-for-nothing.jpg',
    video: 'assets/social/power-for-nothing.mp4',
    model: 'Nano Banana 3, Kling 4.5 Preview',
    size: '720×1280',
    prompt:
      'Expressive hand-drawn 2D anime slapstick comedy with explosive sakuga action escalation, starting smoothly from the exact first frame. No dialogue, no background music. 0-4s: Confident swing sends the puck only one-third up. 4-9s: Violent two-handed slam reaches two-thirds and drops. 9-18s: Full shonen golden energy power-up, cracking pavement, glowing white-hot mallet plunge with colossal shockwave shaking the carnival. 18-23s: Puck rockets up with a fiery trail, stops ONE MILLIMETER below the golden bell in slow motion, and falls back down with a pathetic clunk. 23-31s: A tiny 5-year-old boy in oversized overalls toddles in with a plastic squeaky hammer, gently taps the pad with a tiny squeak, and the puck blasts the golden bell straight into the evening sky in an anime twinkle star flash. Crisp diegetic anime sound effects only, no music.',
    references: [
      { src: 'assets/refs/power-start.jpg', label: 'Start Frame', vertical: true, size: '900×1600', model: 'Nano Banana 3' }
    ]
  },
  {
    id: 'social-one-fly',
    title: 'It\'s just ONE fly',
    subtitle: '2D Anime Slapstick Short',
    platforms: 'YouTube, Instagram',
    views: '3.6K+ YT, 2.1K IG',
    likes: '',
    duration: '0:28',
    reach: '3.6K+ YT Shorts, 2.1K IG Reels',
    links: [
      { label: 'YouTube', url: 'https://www.youtube.com/shorts/QgryhW9jnyQ' },
      { label: 'Instagram', url: 'https://www.instagram.com/reel/DhV_aOVuju8/' }
    ],
    projectTitle: '2D Anime Shorts Series',
    projectId: null,
    src: 'assets/social/one-fly.jpg',
    video: 'assets/social/one-fly.mp4',
    model: 'Nano Banana 3, Kling 4.5 Preview',
    size: '720×1280',
    prompt:
      'One continuous 30-second hand-drawn 2D anime shot starting seamlessly from the first frame. 0-3s: Black fly lands right on the tip of his nose; lazy wave. 3-8s: Fly loops back to the exact spot; clap misses and knocks mug across table. 8-15s: Rolled newspaper shonen aura blizzard of supersonic swings while fly weaves past by millimeters. 15-22s: Full boss-fight katana energy slashes demolish the entire room into wood splinters and smoke. 22-26s: Dead silence, proud victory smile amidst ruins. 26-30s: The exact same fly buzzes back onto the tip of his nose rubbing its front legs together; extreme close-up on his broken eyes. Crisp diegetic SFX only, no music.',
    references: [
      { src: 'assets/refs/fly-start.jpg', label: 'Start Frame', vertical: true, size: '900×1600', model: 'Nano Banana 3' }
    ]
  }
];

export const HERO_REEL = [
  {
    projectId: 'ash-and-yellow',
    frameIndex: 0,
    video: null,
    caption: 'ASH & YELLOW',
    meta: 'Higgsfield RUN:TIME Sakuga, 2026'
  },
  {
    projectId: 'muse-video-2-acting-study',
    frameIndex: 0,
    video: null,
    caption: 'Muse Video 2 Acting Study',
    meta: 'Part 03, Single-Take Cut! Reveal'
  },
  {
    projectId: 'higgsfield-prompt-battle',
    frameIndex: 0,
    video: null,
    caption: 'Higgsfield Prompt Battle',
    meta: 'Higgsfield Arena, 2026'
  },
  {
    projectId: 'ash-and-yellow',
    frameIndex: 2,
    video: null,
    caption: 'ASH & YELLOW',
    meta: 'Start Frame 2, 2026'
  },
  {
    projectId: 'muse-video-2-acting-study',
    frameIndex: 3,
    video: null,
    caption: 'Muse Video 2 Acting Study',
    meta: 'Part 04, Candlelit Wine Bistro'
  }
];
