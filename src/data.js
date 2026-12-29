export const MASTER_METRICS = [
  { label: 'Total Area', value: '20 Acres', sub: '80,937 m²' },
  { label: 'Square Plot', value: '284.6 m', sub: '934 × 934 ft' },
  { label: 'Master Zones', value: '3 Core', sub: '14 Landmarks' },
];

export const ZONES = [
  {
    id: 'girls',
    name: "Girls' Campus (Walled Enclave)",
    short: "Girls' Enclave",
    color: '#c9789c',
    description:
      'Far left 30% of the site enclosed by a high-priority privacy perimeter wall with a dedicated access gate, hosting madrasa-style courtyards, Qur’an school, residential hostels, dining, and courts.',
  },
  {
    id: 'central',
    name: 'General Campus & Central Zone',
    short: 'Central Zone',
    color: '#2a9bb0',
    description:
      'Central buffer zone uniting the Monumental Main Gate, Thaiba Public School (KG–12), Main Sports Ground, Rainwater Pond, Central Kitchen & Utilities, TISC HQ, and Convention Auditorium.',
  },
  {
    id: 'boys',
    name: "Boys' Campus (East Enclave)",
    short: "Boys' Campus",
    color: '#5fa47b',
    description:
      'Right-side integrated enclave anchored by The Grand Masjid, Boys College of Integrated Studies, Boys School of Qur’an, multi-storey Hostels, Dining Hall, and Boys Sports Ground.',
  },
];

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'academic', label: 'Academic' },
  { id: 'residential', label: 'Residential' },
  { id: 'administrative', label: 'Admin' },
  { id: 'religious', label: 'Masjid' },
  { id: 'sports', label: 'Sports' },
  { id: 'hospitality', label: 'Hospitality' },
  { id: 'utilities', label: 'Utilities' },
];

const b = (id, name, zone, category, archType, x, z, w, d, floors, rotDeg, description, facilities) => ({
  id,
  name,
  zone,
  category,
  archType,
  x,
  z,
  w,
  d,
  floors,
  rotDeg,
  status: 'Master Plan',
  description,
  facilities,
});

// 20-Acre Square Site: X in [-142.3, +142.3], Z in [-142.3 (North/Rear), +142.3 (South/Front Highway)]
export const SEED_BUILDINGS = [
  // ---- FAR LEFT 30% (X in [-142.3, -52]): WALLED GIRLS' CAMPUS ----
  b(
    'girls-courts',
    "Girls' Private Sports Courts",
    'girls',
    'sports',
    'courts',
    -100,
    102,
    56,
    28,
    1,
    0,
    'Private enclosed multi-sport tennis, volleyball, and recreation courts inside the front-left walled sanctuary.',
    ['Twin Tennis & Volleyball Courts', 'High Privacy Perimeter Wall', 'Dedicated Private Access Road', 'Shaded Garden Perimeter']
  ),
  b(
    'girls-college',
    'College of Integrated Studies (Girls)',
    'girls',
    'academic',
    'madrasa',
    -102,
    34,
    52,
    46,
    3,
    0,
    'Traditional Uzbek madrasa-style multi-courtyard complex featuring four corner turquoise melon domes, grand arched pishtaq iwan portals, and shaded inner courtyards.',
    ['Grand Pishtaq Entrance Iwan', 'Four Turquoise Glazed Domes', 'Arched Madrasa Courtyards', 'Lecture Halls & Science Labs', 'Library & Computer Centre']
  ),
  b(
    'girls-quran',
    "School of Qur'an (Girls)",
    'girls',
    'academic',
    'quran',
    -112,
    -58,
    34,
    38,
    2,
    0,
    'Serene Timurid-inspired learning pavilion with central turquoise dome, arched courtyard colonnade, and quiet memorisation halls.',
    ["Qur'an Memorisation Halls", 'Recitation & Tajweed Classrooms', 'Quiet Inner Garden Court', 'Faculty & Coordination Suites']
  ),
  b(
    'girls-hostels',
    "TPS Girls' Hostels & Residential Complex",
    'girls',
    'residential',
    'hostelCluster',
    -74,
    -68,
    32,
    78,
    4,
    0,
    'Two secure 4-storey sandstone residential wings paired with Girls’ Dining Hall, female staff quarters, and private landscaped inner courtyards.',
    ['Secure Student Dormitory Wings', "Girls' Dining & Kitchen Wing", 'Female Staff & Warden Quarters', 'Private Inner Courtyards', 'Study & First-Aid Rooms']
  ),

  // ---- CENTER BUFFER ZONE (X in [-50, +52]): SCHOOL, SPORTS, KITCHEN, TISC HQ, AUDITORIUM ----
  b(
    'public-school',
    'Thaiba Public School (KG–12 Academic Blocks)',
    'central',
    'academic',
    'caravanserai',
    -12,
    54,
    68,
    48,
    3,
    0,
    'Monumental multi-courtyard caravanserai-inspired KG–12 complex with central grand pishtaq iwan, twin turquoise domes, rooftop solar arrays, and an early-childhood play garden.',
    ['KG–12 Primary, Middle & Senior Wings', 'Twin Shaded Inner Courtyards', 'Smart Classrooms & Science Labs', 'Early-Childhood Play Area', 'Rooftop Solar Array']
  ),
  b(
    'sports-ground',
    'Main Sports Ground',
    'central',
    'sports',
    'stadium',
    -4,
    -16,
    72,
    48,
    1,
    0,
    'Central multipurpose athletics oval and striped football field buffering the academic, residential, and spiritual precincts.',
    ['Regulation Football Pitch', '400 m Synthetic Athletics Track', 'Event & Assembly Infield', 'Perimeter Shade Trees']
  ),
  b(
    'central-kitchen',
    'Central Kitchen & Utilities',
    'central',
    'utilities',
    'utilities',
    -8,
    -96,
    46,
    30,
    2,
    0,
    'Brick utility and high-capacity central food production facility with rooftop solar panels, service vehicle court, and a landscaped rainwater harvesting pond feeding both dining halls.',
    ['High-Capacity Central Kitchen', 'Service Dispatch to Boys & Girls Dining', 'Rooftop Solar Power Array', 'Rainwater Harvesting Pond', 'Utilities & Staff Accommodation']
  ),
  b(
    'central-hq',
    'State Central Office (TISC HQ)',
    'central',
    'administrative',
    'hq',
    36,
    98,
    44,
    34,
    3,
    0,
    'Grand 3-storey traditional Uzbek administrative headquarters featuring a towering turquoise-tiled pishtaq portal, executive boardrooms, reception, and visitor parking plaza.',
    ['State Governance & Executive Wing', 'Grand Reception & Visitor Lobby', 'Academic Affairs, HR & Finance', 'IT, R&D & Examination Cell', 'Visitor Drop-Off & Parking Plaza']
  ),
  b(
    'convention-auditorium',
    'Convention Auditorium',
    'central',
    'hospitality',
    'auditorium',
    84,
    90,
    38,
    38,
    2,
    0,
    'Signature Timurid-inspired octagonal convention rotunda crowned by an iconic ribbed turquoise dome and flanked by a grand arched entry iwan.',
    ['Multi-Purpose Grand Auditorium', 'Iconic Ribbed Turquoise Dome', 'Stage, Backstage & VIP Green Rooms', 'Conference Foyers & Control Booth']
  ),

  // ---- RIGHT ENCLAVE (X in [+40, +142.3]): BOYS' CAMPUS ----
  b(
    'grand-masjid',
    'The Grand Masjid',
    'boys',
    'religious',
    'masjid',
    80,
    22,
    58,
    54,
    3,
    0,
    'Magnificent traditional Uzbekistan congregational mosque with an ornate pishtaq portal, grand turquoise ribbed dome, twin flanking domes, four towering minarets, and ablution courtyard.',
    ['Grand Prayer Hall & Gallery', 'Ornate Monumental Iwan Entry', 'Four Brick & Turquoise Minarets', 'Open Courtyard & Ablution Fountain', 'Mihrab, Minbar & Islamic Library']
  ),
  b(
    'boys-college',
    'College of Integrated Studies (Boys)',
    'boys',
    'academic',
    'madrasa',
    44,
    -54,
    46,
    38,
    3,
    0,
    'Traditional madrasa-style courtyard college with an arched central pishtaq, shaded cloister walkways, rooftop solar arrays, and modern lecture & lab halls.',
    ['Madrasa Courtyard & Cloisters', 'Lecture Halls & Seminar Suites', 'Computer & Research Labs', 'Faculty Offices & Library', 'Rooftop Solar Array']
  ),
  b(
    'boys-quran',
    "School of Qur'an (Boys)",
    'boys',
    'academic',
    'quran',
    76,
    -106,
    38,
    32,
    2,
    0,
    'Traditional courtyard learning pavilion at the tranquil northern edge of the Boys’ Campus for Qur’anic studies and memorisation.',
    ["Qur'an Classrooms & Hifz Halls", 'Central Landscaped Courtyard', 'Turquoise Dome Pavilion', 'Teacher & Study Rooms']
  ),
  b(
    'boys-hostels',
    "TPS Boys' Hostels & Residential Complex",
    'boys',
    'residential',
    'hostelCluster',
    116,
    -64,
    34,
    72,
    4,
    0,
    'Multi-storey Uzbek brick dormitory pavilions with arched facades, Boys’ Dining Hall, male warden quarters, and landscaped inner courtyard.',
    ['Multi-Storey Dormitory Pavilions', "Boys' Dining Hall & Servery", 'Male Warden & Staff Quarters', 'Shaded Inner Courtyard', 'Study & Recreation Lounges']
  ),
  b(
    'boys-sports',
    "Boys' Sports Ground",
    'boys',
    'sports',
    'pitch',
    118,
    -2,
    34,
    36,
    1,
    0,
    'Dedicated boys outdoor football pitch and volleyball recreation field beside the Boys’ Hostels and Grand Masjid.',
    ['Football Playing Field', 'Volleyball & Fitness Court', 'Perimeter Shade Trees']
  ),
];

export const CAMERA_PRESETS = [
  {
    id: 'overview',
    label: 'Master Plan',
    target: [0, 2, 4],
    pos: [-198, 138, 210],
  },
  {
    id: 'girls',
    label: "Girls' Enclave",
    target: [-94, 4, -8],
    pos: [-178, 84, 118],
  },
  {
    id: 'school',
    label: 'School & HQ',
    target: [18, 4, 74],
    pos: [-64, 74, 186],
  },
  {
    id: 'masjid',
    label: 'Grand Masjid',
    target: [80, 10, 22],
    pos: [14, 52, 96],
  },
  {
    id: 'boys',
    label: "Boys' Campus",
    target: [88, 4, -56],
    pos: [176, 90, 56],
  },
  {
    id: 'sports',
    label: 'Sports & Kitchen',
    target: [-6, 2, -46],
    pos: [-78, 78, 56],
  },
];

export const DEFAULT_SETTINGS = {
  lighting: 'day', // 'day' | 'golden' | 'night'
  viewMode: 'standard', // 'standard' | 'architectural' | 'wireframe' | 'boundary' | 'buildings_only' | 'landscape_only'
  labels: true,
  showPrivacyWall: true,
  showTrees: true,
  showDimensions: false,
  autoOrbit: false,
  walkMode: false,
  measureMode: false,
};
