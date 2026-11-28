/**
 * ============================================================
 *  PROJECTS — edit this file to add / change projects & media
 * ============================================================
 *
 *  Put your files in:  assets/projects/<project-id>/
 *  e.g.                assets/projects/haptiles/cover.jpg
 *
 *  Each project supports:
 *
 *    cover       Image shown on the card.            'assets/projects/haptiles/cover.jpg'
 *                (Optional — if empty, the first image / video poster /
 *                YouTube thumbnail in `media` is used, else the gradient.)
 *    coverVideo  Short muted loop that plays on the card on hover.
 *                Keep it small (< 5 MB, 5–10 s).    'assets/projects/haptiles/loop.mp4'
 *    media       Gallery shown when the card is opened. Any mix of:
 *
 *       'assets/projects/haptiles/photo-1.jpg'                 ← image (just a path)
 *       'assets/projects/haptiles/demo.mp4'                    ← video file (.mp4/.webm/.mov)
 *       'https://www.youtube.com/watch?v=VIDEO_ID'             ← YouTube link (any format)
 *       'https://vimeo.com/123456789'                          ← Vimeo link
 *       'https://drive.google.com/file/d/FILE_ID/view'         ← Google Drive video
 *       { type: 'drive', src: 'https://drive.google.com/file/d/FILE_ID/view', kind: 'image' }  ← Drive image
 *
 *     Google Drive files must be shared as "Anyone with the link → Viewer", otherwise
 *     visitors see a sign-in box. Local files in assets/ load faster and never break,
 *     so prefer those for images and short clips.
 *
 *     or as objects when you want a caption / poster:
 *
 *       { type: 'image',   src: 'assets/.../1.jpg', caption: 'First prototype' }
 *       { type: 'video',   src: 'assets/.../demo.mp4', poster: 'assets/.../poster.jpg', caption: 'User study' }
 *       { type: 'youtube', id: 'VIDEO_ID', caption: 'Talk at CHI' }
 *       { type: 'vimeo',   id: '123456789' }
 *
 *    links       Buttons on the project page: { doi, paper, github, demo, video }
 *    filters     Which filter chips the project shows under (ids from PROJECT_FILTERS).
 *
 *  PROJECT PAGES — clicking a card opens project.html?id=<id>, built from the fields above.
 *  These optional fields add more to that page:
 *
 *    details       The full write-up, one string per paragraph. (If missing, `description` is used.)
 *                  details: ['First paragraph…', 'Second paragraph…']
 *    collaborators A name or a list of names.     collaborators: ['Dr. Anmol Srivastava', 'Md Zubair']
 *    credits       Shown in the row under the title, one column per group ("Mentors: A, B"):
 *                  credits: [{ label: 'Mentor', names: ['…'] }, { label: 'Collaborator', names: ['…'] }]  (Mentor first)
 *                  (the row is: tagline | tags joined with " / " | each credits group)
 *    year          e.g. '2025'
 *    role          e.g. 'Lead developer'
 *    tagline       Also the headline on the project's card on the home page.
 *    sections      Extra parts of the page, each a heading, optional text, then photos:
 *                  sections: [{ title: 'Workshop', text: 'Optional paragraph…', media: [ … ] }]
 *    slides        A presentation shown on the page, every slide one under another:
 *                  slides: slideDeck('assets/projects/<id>/slides', 14)
 *                  (export the deck from PowerPoint as images named 01.jpg, 02.jpg, …;
 *                   videos from the deck can play on their slides — see slideDeck below)
 *
 *  Order in this list = order on the page.
 */

/* Google Drive helpers — the ID is the part after /file/d/ in a share link.
   Files must be shared "Anyone with the link → Viewer". */
function driveVideo(id, caption) { return { type: 'drive', id: id, caption: caption || '' }; }
// a video copied into assets/projects/<project>/videos/ (plays by itself, muted and looping)
function localVideo(folder, name, caption) {
  const base = 'assets/projects/' + encodeURIComponent(folder) + '/videos/' + name;
  return { type: 'video', src: base + '.mp4', poster: base + '-poster.jpg', caption: caption || '' };
}
// XR SandModel photos: assets/projects/XR%20SandModel/web/<group>-1.jpg, -2.jpg, …
function sandImages(group, count) { return photoSet('XR SandModel', group, count); }
// numbered photos in a project's web folder: photoSet('Biophilic Plants', 'setup', 5)
// → assets/projects/Biophilic%20Plants/web/setup-1.jpg … setup-5.jpg
function photoSet(folder, group, count) {
  const list = [];
  // ?v=2: the files were renumbered once, so browsers fetch the new ones instead of old cached copies
  for (let i = 1; i <= count; i++) list.push('assets/projects/' + encodeURIComponent(folder) + '/web/' + group + '-' + i + '.jpg?v=2');
  return list;
}
function driveImage(id, caption) { return { type: 'drive', id: id, kind: 'image', caption: caption || '' }; }
function driveCover(id) { return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1000'; }

/* Slide decks: a presentation exported as numbered images (01.jpg, 02.jpg, …) in one folder.
   slideDeck('assets/projects/Chlorofeel/slides', 14) → the 14 slides, in order.
   Videos that were on a slide go in `videos`, by slide number. Each one plays on top of the slide
   image at its spot: box = [left, top, width, height] as percentages of the slide. */
function slideDeck(folder, count, videos) {
  const list = [];
  for (let i = 1; i <= count; i++) {
    list.push({ src: folder + '/' + String(i).padStart(2, '0') + '.jpg?v=3', videos: (videos && videos[i]) || [] });
  }
  return list;
}

window.PROJECT_FILTERS = [
  { id: 'xr', label: 'XR · AR · VR' },
  { id: 'tangible', label: 'Tangible & Haptics' },
  { id: 'creative', label: 'Creative Tech' },
  { id: 'published', label: 'Published' }
];

window.PROJECTS = [
  {
    id: 'chlorofeel',
    title: 'Chlorofeel',
    cardCategory: 'AI × XR Companion · DJX Finalist',
    category: 'AI × XR Companion',
    tagline: 'Smart plants with actual personalities',
    description: 'Exploring how IoT, AI and XR can turn everyday plant interactions into meaningful experiences.',
    // **words** in double stars show in bold
    details: [
      'Chlorofeel explores how **IoT, AI and XR** can turn everyday plant interactions into meaningful experiences. It bridges physical computing and spatial software to turn houseplants into **interactive companions**.',
      'Developed to help both experienced and first-time plant owners build an **emotional connection** with their plants, it gives passive decor a **digital personality and consciousness**. Through the lens of Mixed Reality, your plant is no longer just a plant: it’s **“Chintu”**, an interactive avatar with real moods that respond to your actions, and a voice of its own.',
      'Driven by IoT sensors that gather **real-time environmental data**, **Chintu** is fully aware of its physical state. This feedback shapes its conversations and gives the avatar a highly reactive temper.',
      'Built at the **DJX Hackathon** as a **24-hour speedrun** with Unity, the Meta XR SDK, the Passthrough Camera API, the XR Interaction Toolkit, Unity Sentis, Gemini and an ESP32.'
    ],
    tags: ['Mixed Reality', 'Gen AI', 'IoT', 'Unity', 'ESP32'],
    status: 'Hackathon Finalist',
    year: '2025',
    filters: ['xr', 'creative'],
    gradient: 'linear-gradient(135deg, #2f6b3a, #8fcf6b)',
    cover: 'assets/projects/Chlorofeel/chlorofeel-cover.jpg?v=2',
    coverVideo: '',
    slides: slideDeck('assets/projects/Chlorofeel/slides', 14, {
      5: [{ src: 'assets/projects/Chlorofeel/slides/videos/slide-05.mp4', box: [43.7, 0, 56.25, 100] }],
      9: [{ src: 'assets/projects/Chlorofeel/slides/videos/slide-09.mp4', box: [4.84, 26.94, 50.52, 50.65] }],
      11: [
        { src: 'assets/projects/Chlorofeel/slides/videos/slide-11-a.mp4', box: [3.44, 21.94, 36.41, 70.65] },
        { src: 'assets/projects/Chlorofeel/slides/videos/slide-11-b.mp4', box: [44.84, 21.94, 38.59, 70.65] }
      ],
      12: [
        { src: 'assets/projects/Chlorofeel/slides/videos/slide-12-a.mp4', box: [41.51, 24.17, 55.1, 67.13] },
        { src: 'assets/projects/Chlorofeel/slides/videos/slide-12-b.mp4', box: [3.33, 24.17, 36.51, 67.13] }
      ]
    }),
    media: [
      { src: 'assets/projects/Chlorofeel/chlorofeel-photo-5.jpg' },
      { src: 'assets/projects/Chlorofeel/chlorofeel-photo-2.jpg' },
      { src: 'assets/projects/Chlorofeel/chlorofeel-photo-1.jpg' },
      { src: 'assets/projects/Chlorofeel/chlorofeel-photo-4.jpg' },
      { src: 'assets/projects/Chlorofeel/chlorofeel-finalists.jpg' }
    ],
    // a name can be plain text, or { name, url } to link it (e.g. to LinkedIn)
    credits: [
      { label: 'Mentor', names: [{ name: 'Anant Dutt Bhardwaj', url: 'https://www.linkedin.com/in/anant-dutt-bhardwaj-6b3aa220/' }] },
      {
        label: 'Collaborators', names: [
          { name: 'Daniel Pushparaj', url: 'https://www.linkedin.com/in/thedanielpj/' },
          { name: 'Bhavika Shukla', url: 'https://www.linkedin.com/in/bhavika-shukla/' },
          { name: 'Anshul Goswami', url: 'https://www.linkedin.com/in/anshul-goswami/' },
          { name: 'Amrut Mujumdar', url: 'https://www.linkedin.com/in/amrut-mujumdar/' }
        ]
      }
    ],
    links: {}
  },
  {
    id: 'haptiles',
    title: 'Haptiles',
    cardCategory: 'Wearable Haptics',
    category: 'Wearable Haptics',
    tagline: 'Programmable sensations for the human body.',
    description: 'Haptiles is an experimental wearable system of modular tiles that deliver heat, cold, pressure and wetness, and combine them into new compounded sensations.',
    details: [
      'What if you could **physically snap together different digital sensations**? Haptiles is an **experimental wearable system** that moves beyond standard haptics to deliver **complex, localized physical feedback**.',
      'Designed as **modular tiles** that attach to the body, the system generates distinct sensations like **heat, cold, pressure, and wetness** etc. Because the form factor is fully modular, users can mix and match tiles to synthesize entirely new **compounded sensations**, pairing heat with a wet sensation or scaling vibration intensity alongside physical pressure, creating a **rich new language for physical interaction**.'
    ],
    tags: ['Haptics', 'Wearables', 'Speculative Prototyping', 'HCI'],
    status: 'Research Project',
    filters: ['tangible'],
    gradient: 'linear-gradient(135deg, #1e3c72, #2a5298)',
    cover: 'assets/projects/Haptiles/haptiles-cover.jpg',
    coverVideo: '',
    media: [
      'assets/projects/Haptiles/haptiles-cover.jpg',
      'assets/projects/Haptiles/haptiles-sleeve.jpg',
      'assets/projects/Haptiles/haptiles-sleeve-2.jpg',
      'assets/projects/Haptiles/haptiles-soldering.jpg',
      'assets/projects/Haptiles/haptiles-kit.jpg',
      'assets/projects/Haptiles/haptiles-glove.jpg',
      'assets/projects/Haptiles/haptiles-power.jpg'
    ],
    // extra sections on the project page: a heading, then photos
    sections: [
      {
        title: 'Workshop',
        media: [
          'assets/projects/Haptiles/workshop/haptiles-workshop-1.jpg',
          'assets/projects/Haptiles/workshop/haptiles-workshop-2.jpg',
          'assets/projects/Haptiles/workshop/haptiles-workshop-3.jpg',
          'assets/projects/Haptiles/workshop/haptiles-workshop-4.jpg'
        ]
      }
    ],
    credits: [
      { label: 'Mentor', names: [{ name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' }] },
      { label: 'Collaborator', names: [{ name: 'Sreejesh Nair', url: 'https://www.linkedin.com/in/sreejeshnair29/' }] }
    ],
    links: {}
  },
  {
    id: 'nanhi-kahaaniya',
    title: 'Nanhi Kahaaniyan – Tangible Interactive Storytelling',
    cardCategory: 'Tangible Interactive Storytelling',
    category: 'Tangible Interactive Storytelling',
    tagline: 'A screen-free tangible interface exploring generative storytelling and offline vocal interaction.',
    description: 'A screen-free tangible storybook that explores generative storytelling and offline, two-way vocal interaction for children.',
    details: [
      'Nanhi Kahaaniyan is an applied physical computing project that speculates on new forms of **Child-Computer Interaction** through **generative storytelling** using embedded sensors and local AI pipelines. Building on the principles of **Physical AI**, the project explores the interaction affordances of **modular, interchangeable pages** and **capacitive-touch illustrations**, providing a seamless, **two-way vocal interface** hidden entirely within a traditional book format.',
      'The research focused on engineering a **standalone offline architecture**, translating the physical arrangement of pages into real-time narratives, identifying **low-latency methods for natural character dialogue**, and preserving the tactile authenticity of physical picture books. The resulting prototype reveals the untapped possibilities of embedded machine learning for **screen-free engagement**, highlighting future applications in EdTech, interactive early learning, ambient play, and tangible conversational agents.'
    ],
    tags: ['Child–Computer Interaction', 'Tangible UI', 'Generative AI', 'Physical AI', 'EdTech'],
    status: 'Completed',
    filters: ['tangible', 'creative'],
    gradient: 'linear-gradient(135deg, #b33927, #e17055)',
    cover: 'assets/projects/Nanhi%20Kahaaniyan/nanhi-cover.jpg',
    coverVideo: '',
    media: [
      { type: 'video', src: 'assets/projects/Nanhi%20Kahaaniyan/nanhi-video.mp4', poster: 'assets/projects/Nanhi%20Kahaaniyan/nanhi-video-poster.jpg' },
      'assets/projects/Nanhi%20Kahaaniyan/nanhi-cover.jpg',
      'assets/projects/Nanhi%20Kahaaniyan/nanhi-book-spread.jpg',
      'assets/projects/Nanhi%20Kahaaniyan/nanhi-reading-1.jpg',
      'assets/projects/Nanhi%20Kahaaniyan/nanhi-reading-2.jpg',
      'assets/projects/Nanhi%20Kahaaniyan/nanhi-reading-3.jpg'
    ],
    credits: [
      { label: 'Mentor', names: [{ name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' }] },
      {
        label: 'Collaborators', names: [
          { name: 'Pritha Pawan Sharma', url: 'https://www.linkedin.com/in/pritha-sharma-26b587204/' },
          { name: 'Vyshnavi Padamata', url: 'https://www.linkedin.com/in/vyshnavipadamata/' }
        ]
      }
    ],
    links: {}
  },
  {
    id: 'samudra-td',
    title: 'Samudra: A Data-Driven Generative Visions of a Flooded Future',
    cardCategory: 'Interactive Art Installation',
    category: 'Interactive Art Installation',
    tagline: 'A tangible interactive installation exploring climate futures through embodied interfaces and real-time generative AI.',
    description: 'A tangible installation where moving ArUco-tracked cubes floods coastal cities in real-time generative AI visuals, turning sea-level data into an emotional experience.',
    details: [
      '**Samudra Sankata** (Sanskrit for “Ocean’s Crisis”) is an applied creative technology project that speculates on new forms of **climate communication** through embodied interaction using **tangible interfaces and real-time generative AI**. Building on the mythological duality of the **Samudra Manthan**, the project explores the interaction affordances of **ArUco-tracked physical cubes**, allowing users to navigate spatial and temporal climate data by physically manipulating objects to simulate **rising sea levels** across coastal cities.',
      'The research focused on bridging physical actions with digital consequences, translating the placement and rotation of tactile cubes into dynamic parameters for **TouchDesigner and Stable Diffusion**, and identifying intuitive methods to transform abstract statistical models into **visceral, emotional visualizations**. The resulting installation reveals the untapped possibilities of generative art and tangible computing for environmental advocacy, highlighting future applications in **data physicalization**, interactive museum exhibits, climate empathy, and speculative spatial design.'
    ],
    credits: [
      { label: 'Mentor', names: [{ name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' }] },
      {
        label: 'Collaborators', names: [
          { name: 'Aditya Padmagirwar', url: 'https://www.linkedin.com/in/adityapadma/' },
          { name: 'Pranshu Anand', url: 'https://www.linkedin.com/in/pranshu-anand-/' }
        ]
      }
    ],
    tags: ['Interactive Installation', 'Generative AI', 'TouchDesigner', 'Stable Diffusion', 'TUI', 'Speculative Futures'],
    status: 'Research Project',
    filters: ['tangible', 'creative'],
    gradient: 'linear-gradient(135deg, #134e5e, #71b280)',
    cover: driveCover('1kxLi7CZksnVlJ7vA8XPrcEsaqFzVOPNI'),
    coverVideo: '',
    media: [
      driveImage('1kxLi7CZksnVlJ7vA8XPrcEsaqFzVOPNI', 'Visitors interacting with the installation'),
      localVideo('Samudra', 'samudra-td-1', 'Installation walkthrough'),
      driveImage('11LaVVLYjg1s5_7kN8tbYRDXnvhaVRkhS'),
      driveImage('1V8unws4qMqjJfYdx448eVwcsv_y6fn0L', 'Installation space'),
      driveImage('1rDf81Hc8-j9VKAWSWuJh19VhR1lRPOrB', 'Tangible cubes'),
      driveImage('1vyYIS_eGJEqM9Yj2J4SmVC6Du9a54HBj', 'Flooded Visions'),
      driveImage('1ylTP5QXmsexSHcopQEWkgk-b3T2IupE6', 'Venice'),
      driveImage('1HW2gqEW1lvmGbww3I9m9v0XVe7pykPHJ', 'Mumbai'),
      localVideo('Samudra', 'samudra-td-2')
    ],
    links: {}
  },
  {
    id: 'electronics-ar-oulu',
    title: 'LLM and Augmented Reality in Breadboard prototyping',
    cardCategory: 'Mixed Reality × LLM · Oulu',
    category: 'Mixed Reality × LLM',
    tagline: 'A mixed reality and generative AI interface exploring spatial guidance for physical electronics prototyping.',
    description: 'A mixed reality assistant, developed with the University of Oulu, that uses a vision-language model to guide students through building breadboard circuits.',
    details: [
      'Developed in collaboration with the **University of Oulu, Finland**, the MR Circuit Assistant is an applied educational technology project that explores new forms of hardware learning through **spatial computing** and **multimodal large language models**. Building on the cognitive load of translating abstract schematics into physical wiring, the project explores the interaction affordances of **mixed reality**, where spatial anchors, pinch-to-capture gestures, and voice queries replace traditional debugging workflows.',
      'The research focused on engineering a seamless **spatial-AI pipeline**, translating real-time physical breadboard captures into **contextual audio-visual LLM feedback**, identifying intuitive methods to explain **component polarity and connections in 3D space**, and evaluating the system’s capacity to assist **novice students** while reducing the burden on lab instructors. The resulting prototype reveals the untapped possibilities of **vision-language models** for tangible, hands-on learning, highlighting future applications in **STEM education**, assisted hardware debugging, spatial tutorials, and scalable instructional design for large physical computing labs.'
    ],
    tags: ['Mixed Reality', 'LLM', 'Education', 'Electronics', 'HCI'],
    status: 'Work in progress',
    filters: ['xr'],
    gradient: 'linear-gradient(135deg, #302b63, #24243e)',
    cover: 'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/7.jpeg',
    coverVideo: '',
    media: [
      localVideo('LLM and Augmented Reality in Breadboard Prototyping', 'oulu-final'),
      'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/2.1.jpeg',
      'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/2.2.jpeg',
      'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/4.jpeg',
      'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/5.jpeg',
      'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/6.jpeg',
      'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/7.jpeg',
      'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/8.jpeg',
      'assets/projects/LLM%20and%20Augmented%20Reality%20in%20Breadboard%20Prototyping/9.jpeg',
      localVideo('LLM and Augmented Reality in Breadboard Prototyping', 'oulu-1')
    ],
    credits: [
      {
        label: 'Mentors', names: [
          { name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' },
          { name: 'Nirnaya Tripathi', url: 'https://www.linkedin.com/in/nirnaya-tripathi-bab94143/' }
        ]
      },
      { label: 'Collaborator', names: [{ name: 'Charles Gobina', url: 'https://www.linkedin.com/in/charlesgobina/' }] }
    ],
    links: {}
  },
  {
    id: 'curtain-ui',
    title: 'Curtain UI: Augmenting Curtains for Tangible Interactions',
    cardCategory: 'Tangible Interface · Published',
    category: 'Tangible Interface',
    tagline: 'An interactive textile interface exploring ubiquitous computing and embodied interaction through capacitive sensing.',
    description: 'Capacitively augmented curtains that turn touch and gestures on everyday fabric into smart home controls. Published at ACM.',
    details: [
      'Curtain UI is an applied ubiquitous computing project that speculates on new forms of embedded Human-Computer Interaction through touch and gesture sensing using **capacitively augmented everyday textiles**. Building on **Mark Weiser’s vision** of technology blending seamlessly into the fabric of daily life, the project explores the interaction affordances of functional curtains transformed into **touch-sensitive surfaces**, allowing users to physically manipulate the fabric to control a smart home environment.',
      'The research focused on employing a **Research through Design (RtD)** approach to augment passive materials, translating **natural physical gestures** into seamless digital commands for appliances like lights and fans, and identifying intuitive methods to generate novel spatial experiences within domestic spaces. The resulting functional prototype reveals the untapped possibilities of **soft, everyday textiles** as a medium for **tangible interaction**, highlighting future applications in smart home automation, ambient intelligence, ubiquitous spatial interfaces, and embedded domestic technologies.'
    ],
    tags: ['Tangible UI', 'Ubiquitous Computing', 'Smart Textiles', 'Capacitive Sensing', 'Embodied Interaction'],
    status: 'Published',
    filters: ['tangible', 'published'],
    gradient: 'linear-gradient(135deg, #8a2387, #e94057, #f27121)',
    cover: driveCover('1DZRW5kEYXEAPYvWEGk-mP2ZYGv2RK_7T'),   // the Concept illustration
    coverVideo: '',
    media: [
      { type: 'youtube', src: 'https://youtu.be/_cD59FCb5Sk', caption: 'Project video' },
      driveImage('1FgjTyyI8YNeYVKZrEltMg-IpgbM-HU9f', 'Interacting with the curtain'),
      driveImage('1vs8FfsA2opBhXDzLRHFHhkBBpTl2811Z'),
      localVideo('Curtain UI', 'curtain-1', 'Final demo'),
      driveImage('1DZRW5kEYXEAPYvWEGk-mP2ZYGv2RK_7T', 'Concept'),
      driveImage('1ThoQKuBToJi5xAtQLsubZasPUNdrNN3h', 'Conductive textile grid')
    ],
    credits: [
      { label: 'Mentor', names: [{ name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' }] },
      { label: 'Collaborator', names: [{ name: 'Pranshu Anand', url: 'https://www.linkedin.com/in/pranshu-anand-/' }] }
    ],
    links: { doi: 'https://doi.org/10.1145/3681756.3697935' }
  },
  {
    id: 'plantmidi',
    title: 'Biophilic Plants',
    cardCategory: 'Interactive Installation',
    category: 'Interactive Installation',
    tagline: 'An interactive biological interface exploring therapeutic soundscapes and mindfulness through capacitive touch.',
    description: 'Seven living houseplants with capacitive touch sensing that play the notes of Raag Bhopali when stroked, for stress relief and mindfulness.',
    details: [
      'Biophilic Plants is an applied creative technology project that speculates on new forms of **human-nature interaction** through generative audio using living houseplants augmented with **capacitive touch sensing**. Building on the passive role of indoor greenery in fast-paced domestic spaces, the project explores the interaction affordances of natural foliage as a **tangible musical instrument**, allowing users to physically stroke and connect with an arrangement of **seven plants** to trigger the seven fundamental notes of traditional scales like **Raag Bhopali**.',
      'The research focused on merging organic materials with interactive digital systems, translating the tactile grounding of human contact into immediate, **serene acoustic feedback**, and identifying intuitive methods to facilitate **stress relief and emotional well-being**. The resulting installation reveals the untapped possibilities of living flora as active, **comforting tangible interfaces**, highlighting future applications in biophilic spatial design, interactive art, therapeutic sensory environments, and ambient ubiquitous computing.'
    ],
    tags: ['Tangible UI', 'Capacitive Sensing', 'Sonic Interaction Design', 'Biophilic Design', 'Interactive Installation'],
    status: 'Research Project',
    filters: ['tangible', 'creative'],
    gradient: 'linear-gradient(135deg, #134e5e, #1e3c20)',
    cover: 'assets/projects/Biophilic%20Plants/web/setup-2.jpg?v=2',   // "Exp setup"
    coverVideo: '',
    // the final setup first, then the demo at IISER Pune under its own heading
    media: photoSet('Biophilic Plants', 'setup', 4),
    sections: [
      { title: 'Demo at IISER Pune', media: photoSet('Biophilic Plants', 'iiser-demo', 8) }
    ],
    credits: [
      { label: 'Mentor', names: [{ name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' }] },
      { label: 'Collaborator', names: ['–'] }
    ],
    links: {}
  },
  {
    id: 'xr-sand-model',
    title: 'XR SandModel: A VR Interfaced Augmented Reality Sand Table for Immersive Holographic Mission Planning',
    cardCategory: 'XR · Mission Planning · IHFC Funded',
    category: 'XR · Mission Planning',
    tagline: 'A physical sand table, a headset and a shared screen, all working on one live landscape.',
    description: 'A cross-reality collaborative environment that connects a physical sand table, mixed reality, virtual reality and shared displays into one interactive experience. Funded by IHFC, IIT Delhi.',
    details: [
      'XR SandModel is an applied spatial computing project that speculates on new forms of **collaborative environment simulation** through **cross-reality architectures** using **depth-sensing hardware** and **real-time topographical generation**. Building on traditional terrain visualization, the project explores the interaction affordances of a **tangible sand table** augmented with **Mixed and Virtual Reality**, allowing users to physically shape the sand while simultaneously streaming those changes into shared digital displays and **Meta Quest 3** headsets.',
      'The research focused on engineering a **low-latency pipeline** between physical manipulation and digital rendering, translating depth data from **Kinect v2** and **Orbbec Femto Bolt** sensors into live **contours, water flow, wind dynamics, and ecological simulations**. **Funded by IHFC, IIT Delhi**, the resulting cross-reality platform reveals the untapped possibilities of tangible, **multi-user environments** for complex spatial planning, highlighting future applications in disaster management, military wargaming, urban development, and collaborative tactical training.'
    ],
    tags: ['Cross-Reality (XR)', 'Spatial Computing', 'Tangible UI', 'Collaborative HCI', 'Digital Twin', 'Dynamic Simulation'],
    status: 'In Progress — Funded by IHFC',
    filters: ['xr', 'tangible'],
    gradient: 'linear-gradient(135deg, #355c7d, #6c5b7b, #c06c84)',
    cover: 'assets/projects/XR%20SandModel/web/contour-topology-1.jpg',
    coverVideo: '',
    // videos first; the image groups follow as headed sections
    media: [
      localVideo('XR SandModel', 'sand-1', 'Project video'),
      driveVideo('13C-OH1-JzfiZsfuUwtl-qO_W4bBb0xEL', 'All scenes, recorded in Quest'),
      driveVideo('1XhDgvT-zYXTffQq5ph0qaX8DndeK6Q7T', 'Mobile recording')
    ],
    sections: [
      { title: 'Contours', media: sandImages('contour', 2) },
      { title: 'Contour + Topology', media: sandImages('contour-topology', 3) },
      { title: 'Wind Simulation', media: sandImages('wind', 1) },
      { title: 'Water Simulation', media: sandImages('water', 2) },
      { title: 'Ecology Simulation', media: sandImages('ecology', 7) },
      // the two wide photos side by side, the upright one below
      { title: 'At the Demo', media: ['assets/projects/XR%20SandModel/web/demo-1.jpg', 'assets/projects/XR%20SandModel/web/demo-3.jpg', 'assets/projects/XR%20SandModel/web/demo-2.jpg'] }
    ],
    credits: [
      { label: 'Mentor', names: [{ name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' }] },
      { label: 'Collaborator', names: ['–'] }
    ],
    links: {}
  },
  {
    id: 'drapes-of-past',
    title: 'Drapes of the Past: Embodied Interaction with Gupta-Period Dress through Extended Reality and Tangible Interfaces',
    cardCategory: 'Cultural Technology',
    category: 'Cultural Technology',
    tagline: 'A dual-pipeline XR and tangible interface reviving the procedural art of Gupta-era clothing.',
    description: 'A dual-pipeline XR project, a TouchDesigner AR mirror and a Meta Quest 3 VR space with clay NFC tokens, that brings the draped clothing of the Gupta era back to life.',
    details: [
      'Drapes of the Past is an applied cultural heritage technology project that speculates on new forms of historical preservation and human-computer interaction through spatial computing using a **dual-pipeline XR architecture** and **tangible NFC interfaces**. Building on the procedural, lived practice of **Gupta-era draped clothing**, the project explores the interaction affordances of immersive spatial interfaces implemented using a **TouchDesigner AR mirror** and a **Meta Quest 3 VR environment** paired with **sculptural clay tokens**, providing embodiment.',
      'The research focused on understanding the relational nature of historical textiles, translating **physical draping actions** into tangible XR interaction designs, identifying intuitive **gesture vocabularies** for spatial navigation, and communicating their cultural contexts through **multimodal generative AI**. The resulting interactive systems reveal the untapped possibilities of tangible extended reality for **embodied interaction**, highlighting future applications in the digital humanities, interactive museum curation, experiential education, and cultural heritage preservation.'
    ],
    tags: ['Spatial Computing', 'Tangible UI', 'Generative AI', 'Applied XR', 'Physical Computing'],
    status: 'Research Project',
    filters: ['creative'],
    gradient: 'linear-gradient(135deg, #480048, #c04848)',
    cover: 'assets/projects/Drapes%20of%20Past/drapes-draped-figure.jpg',
    coverVideo: '',
    // The four stills are frames taken from the final render
    media: [
      { type: 'youtube', src: 'https://youtu.be/D_OX4GPa4dw', caption: 'Final render' },
      { src: 'assets/projects/Drapes%20of%20Past/drapes-draped-figure.jpg', caption: 'A virtual figure in period drape' },
      { src: 'assets/projects/Drapes%20of%20Past/drapes-temple.jpg', caption: 'Reconstructed temple' },
      { src: 'assets/projects/Drapes%20of%20Past/drapes-cave-shrine.jpg', caption: 'Rock-cut cave site' },
      { src: 'assets/projects/Drapes%20of%20Past/drapes-artefacts.jpg', caption: 'Touching the physical sculptures in mixed reality' }
    ],
    credits: [
      { label: 'Mentor', names: [{ name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' }] },
      { label: 'Collaborator', names: [{ name: 'Prachi Saini', url: 'https://www.linkedin.com/in/sandalprachi/' }] }
    ],
    links: {}
  },
  {
    id: 'samudra-vr',
    title: 'Samudra VR',
    cardCategory: 'Virtual Reality',
    category: 'Virtual Reality',
    tagline: 'Dive into the deep.',
    description: 'An immersive VR experience that takes users on a journey through ocean ecosystems, combining scientific data visualization with engaging interactive narratives to raise awareness about marine conservation.',
    details: [
      'An **immersive VR experience** that takes users on a journey through **ocean ecosystems**, combining **scientific data visualization** with engaging **interactive narratives** to raise awareness about **marine conservation**.'
    ],
    tags: ['VR', 'Unity', 'Immersive Experience', 'Visualization'],
    status: 'Research Project',
    filters: ['xr'],
    gradient: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)',
    cover: driveCover('1pIPYJqAR876m9rl9I6VHDZWwAVe_PhY4'),
    coverVideo: '',
    media: [
      localVideo('Samudra VR', 'samudra-vr-1', 'Project video'),
      localVideo('Samudra VR', 'samudra-vr-2', 'In-headset demo'),
      localVideo('Samudra VR', 'samudra-vr-3', 'MediaPipe hand tracking in Unity'),
      driveImage('1pIPYJqAR876m9rl9I6VHDZWwAVe_PhY4'),
      driveImage('1wiW9yYEHmUXrwZhGkfsMjmrD3Y_AJxmX'),
      driveImage('1YskcEC-tgIUYlP-C9s0jfzOfsbaFrUIh')
    ],
    // placeholder credits: replace the names (Mentor first, then Collaborator)
    credits: [
      { label: 'Mentor', names: ['Mentor Name'] },
      { label: 'Collaborator', names: ['Collaborator Name'] }
    ],
    links: {}
  },
  {
    id: 'mx-read',
    title: 'MXRead',
    cardCategory: 'Mixed Reality · XRCC Finalist',
    category: 'Mixed Reality',
    tagline: 'A spatial annotation system bridging physical books and mixed reality through 6DoF pen input.',
    description: 'A mixed-reality hackathon project for Meta Quest 3 and Logitech MX Ink that pins sticky notes, highlights and voice memos to physical book pages with 6DoF pen input.',
    details: [
      'MXRead is a competitive hackathon project that reimagines **reading comprehension and spatial annotation** through mixed reality using the **Meta Quest 3** and the **Logitech MX Ink** stylus. Building on the cognitive benefits of physical reading and natural handwriting, the project explores the interaction affordances of **6DoF pen input** paired with **computer vision**, allowing users to seamlessly attach **spatial sticky notes, highlights, and voice memos** to the physical environment, providing an **embodied augmented workspace**.',
      'The development focused on rapid engineering, translating **natural pen strokes into 3D annotations**, integrating **multimodal voice inputs**, and implementing robust **QR-based page tracking** to ensure digital notes remain persistently linked to their specific physical pages without breaking the reading flow. Built as a functional spatial prototype, the resulting system reveals the untapped possibilities of mixed-reality styluses for **spatial knowledge management**.',
      'MXRead was selected in the **Top 50 out of 250+ teams (Top 25 in Hardware) at Logitech DevStudio 2026**, winning MX Ink hardware and a $200 voucher, and was chosen as a **Top 75 finalist at XR Creator Con (XRCC) 2026**.'
    ],
    tags: ['Mixed Reality', 'Spatial Computing', 'Logitech MX Ink', '6DoF Interaction', 'XR Prototyping'],
    status: 'Logitech DevStudio & XRCC 2026 Finalist',
    year: '2026',
    filters: ['xr'],
    gradient: 'linear-gradient(135deg, #1f2a44, #4b6cb7)',
    cover: 'assets/projects/MXRead/mxread-textbook-annotations.jpg',
    coverVideo: '',
    media: [
      // the demo is a local copy; the full-quality file for your channel is in the 'VishalPortfolio - Source Media' folder
      localVideo('MXRead', 'mxread-demo', 'Demo'),
      { src: 'assets/projects/MXRead/mxread-textbook-annotations.jpg', caption: 'Page-linked annotations on a physical textbook' },
      { src: 'assets/projects/MXRead/mxread-highlighter-tool.jpg', caption: 'The highlighter tool' },
      { src: 'assets/projects/MXRead/mxread-whiteboard-notes.jpg', caption: 'Spatial whiteboard notes' },
      { src: 'assets/projects/MXRead/mxread-microphone-tool.jpg', caption: 'The voice annotation tool' }
    ],
    sections: [
      {
        title: 'Recognition',
        media: [
          { src: 'assets/projects/MXRead/mxread-logitech-finalist.jpg', caption: 'Logitech DevStudio 2026 finalist' },
          { src: 'assets/projects/MXRead/mxread-xrcc-finalist.jpg', caption: 'XR Creator Con (XRCC) 2026 finalists' }
        ]
      }
    ],
    credits: [
      { label: 'Mentor', names: ['–'] },
      {
        label: 'Collaborators', names: [
          { name: 'Mohd Zubair', url: 'https://www.linkedin.com/in/mohd-zubair-462104134/' },
          { name: 'Amrut Mujumdar', url: 'https://www.linkedin.com/in/amrut-mujumdar/' },
          // { name: 'Kumar Rishav', url: 'https://www.linkedin.com/in/kumarrishav4/' }
        ]
      }
    ],
    links: {
      quest: 'https://www.meta.com/en-gb/experiences/mxread/2226102768229397/',
      github: 'https://github.com/amrutmuj/MXRead'
    }
  },
  {
    id: 'boxcraft',
    title: 'Boxcraft',
    cardCategory: 'Voxel Interaction · Published',
    category: 'Voxel Interaction',
    tagline: 'Build. Play. Imagine.',
    description: 'A voxel-based interactive environment enabling real-time 3D design and manipulation. Boxcraft explores how tangible interactions can enhance spatial creativity and collaborative building.',
    details: [
      'A **voxel-based interactive environment** enabling **real-time 3D design** and manipulation. Boxcraft explores how **tangible interactions** can enhance **spatial creativity** and **collaborative building**.'
    ],
    tags: ['Voxel', '3D', 'TUI', 'Published'],
    status: 'Published (x2)',
    filters: ['tangible', 'published'],
    gradient: 'linear-gradient(135deg, #d35400, #c0392b)',
    cover: driveCover('1vC_777ZN5Ks21djpHqC2osRsUYrNajxL'),
    coverVideo: '',
    media: [
      { type: 'youtube', src: 'https://youtu.be/sbxBqfMIU5Q', caption: 'Project video' },
      driveImage('1vC_777ZN5Ks21djpHqC2osRsUYrNajxL'),
      driveImage('1GdsCWeTLQLhvVkKnJY_RgmakiY13Ptjr'),
      driveImage('1Qoo6VC9groIFPY2c6hbAjbT4DvBPEMhs'),
      driveImage('1PH98_J2xDmHtJ70ZunxfFrl-swkt0qa3')
    ],
    // placeholder credits: replace the names (Mentor first, then Collaborator)
    credits: [
      { label: 'Mentor', names: ['Mentor Name'] },
      { label: 'Collaborator', names: ['Collaborator Name'] }
    ],
    links: {}
  },
  {
    id: 'chitra-mithya',
    title: 'Chitra-Mithya',
    cardCategory: 'Interactive Art Installation',
    category: 'Interactive Art Installation',
    tagline: 'An interactive art installation exploring human-AI co-authorship through real-time generative visual synthesis.',
    description: 'An interactive art installation where drawings made on iPads are reinterpreted live by generative AI (StreamDiffusion in TouchDesigner) and projected onto a physical canvas.',
    // [words](https://…) makes a link; **words** makes them bold
    details: [
      '**Chitra-Mithya** (Illusory Images) is an applied creative technology project that speculates on new forms of **artistic dialogue and co-authorship** by bridging human expression with **real-time generative AI**. Inspired by the philosophical explorations of [René Magritte](https://en.wikipedia.org/wiki/Ren%C3%A9_Magritte)’s [The Treachery of Images](https://en.wikipedia.org/wiki/The_Treachery_of_Images) (“[This is not a pipe](https://collections.lacma.org/node/239578)”) and [Harold Cohen](https://en.wikipedia.org/wiki/Harold_Cohen_%28artist%29)’s pioneering **algorithmic art**, the project explores the interaction affordances of **collaborative human-machine creativity**, allowing participants to **draw freely on iPads** while an AI dynamically reinterprets their live strokes into **evolving visual narratives** projected onto a **physical canvas**.',
      'The development focused on engineering a **low-latency digital pipeline**, translating direct user inputs from the **Tagtool** application via the **NDI network protocol** into **TouchDesigner**. By integrating the **StreamDiffusion** model, the system continuously synthesizes human drawings with predefined or custom AI prompts without breaking the creative flow. By blurring the line between **human intent and machine execution**, the installation serves as a **tangible provocation** on **computational creativity**. It opens new pathways for generative art exhibitions, AI-assisted design tools, and public installations that challenge traditional boundaries of **artistic agency**.'
    ],
    tags: ['Interactive Art', 'Generative AI', 'TouchDesigner', 'Human-AI Collaboration', 'Real-Time Synthesis'],
    status: 'Research Project',
    filters: ['creative'],
    gradient: 'linear-gradient(135deg, #2b5876, #4e4376)',
    cover: '',
    coverVideo: '',
    media: [],
    credits: [
      { label: 'Mentor', names: [{ name: 'Anmol Srivastava', url: 'https://www.linkedin.com/in/anmols/' }] },
      { label: 'Collaborator', names: ['–'] }
    ],
    links: {}
  }
];
