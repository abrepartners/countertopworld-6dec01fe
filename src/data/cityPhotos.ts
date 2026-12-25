export type CityPhoto = { src800: string; src1600: string; w: number; h: number; alt: string };

export const CITY_PHOTOS: Record<string, CityPhoto[]> = {
  "little-rock": [
    { src800: "/areas/little-rock/areas-little-rock-01-800.webp", src1600: "/areas/little-rock/areas-little-rock-01-1600.webp", w: 1600, h: 1067, alt: "Kitchen island with a waterfall edge, white cabinets and two glass pendant lights" },
    { src800: "/areas/little-rock/areas-little-rock-02-800.webp", src1600: "/areas/little-rock/areas-little-rock-02-1600.webp", w: 1600, h: 1068, alt: "Range alcove with a full-height slab backsplash, brass pot filler and brass wall lights" },
    { src800: "/areas/little-rock/areas-little-rock-03-800.webp", src1600: "/areas/little-rock/areas-little-rock-03-1600.webp", w: 1600, h: 1067, alt: "Kitchen island with wood cabinet doors and a white top under two round pendant lights" },
  ],
  "rogers": [
    { src800: "/areas/rogers/areas-rogers-01-800.webp", src1600: "/areas/rogers/areas-rogers-01-1600.webp", w: 1600, h: 1067, alt: "Wide indoor showroom aisle lined with upright slabs on both sides" },
    { src800: "/areas/rogers/areas-rogers-03-800.webp", src1600: "/areas/rogers/areas-rogers-03-1600.webp", w: 1600, h: 1199, alt: "Aerial view of a showroom and fabrication building with a lit sign and a monument sign by the street" },
    { src800: "/areas/rogers/areas-rogers-04-800.webp", src1600: "/areas/rogers/areas-rogers-04-1600.webp", w: 1600, h: 900, alt: "Showroom floor with rows of upright slab samples, a banner on the back wall and sample racks at right" },
    { src800: "/areas/rogers/areas-rogers-06-800.webp", src1600: "/areas/rogers/areas-rogers-06-1600.webp", w: 1600, h: 1067, alt: "Long row of upright slabs on racks along a polished concrete floor" },
    { src800: "/areas/rogers/areas-rogers-05-800.webp", src1600: "/areas/rogers/areas-rogers-05-1600.webp", w: 1067, h: 1600, alt: "Tall upright slab with gold veining on a rack inside the warehouse" },
    { src800: "/areas/rogers/areas-rogers-14-800.webp", src1600: "/areas/rogers/areas-rogers-14-1600.webp", w: 1067, h: 1600, alt: "Close view of a polished white slab with bold dark and gold veining" },
    { src800: "/areas/rogers/areas-rogers-08-800.webp", src1600: "/areas/rogers/areas-rogers-08-1600.webp", w: 1067, h: 1600, alt: "Bridge saw with a flag-painted housing cutting a pale slab in the shop" },
    { src800: "/areas/rogers/areas-rogers-09-800.webp", src1600: "/areas/rogers/areas-rogers-09-1600.webp", w: 1600, h: 1067, alt: "Hands in a green apron polishing the edge of a countertop with a handheld wet polisher" },
  ],
  "bryant": [
    { src800: "/areas/bryant/areas-bryant-01-800.webp", src1600: "/areas/bryant/areas-bryant-01-1600.webp", w: 1600, h: 1067, alt: "Kitchen with a dark waterfall island, cream cabinets, starburst pendant lights and large windows" },
    { src800: "/areas/bryant/areas-bryant-05-800.webp", src1600: "/areas/bryant/areas-bryant-05-1600.webp", w: 1600, h: 1067, alt: "Bathroom with two floating vanities, veined tile walls and floor, and a large window" },
    { src800: "/areas/bryant/areas-bryant-04-800.webp", src1600: "/areas/bryant/areas-bryant-04-1600.webp", w: 1600, h: 1067, alt: "Open kitchen with a dark waterfall island, cream cabinets and sliding doors to a patio" },
    { src800: "/areas/bryant/areas-bryant-07-800.webp", src1600: "/areas/bryant/areas-bryant-07-1600.webp", w: 1600, h: 1067, alt: "Soaking tub in a bathroom with dark veined tile walls and three windows" },
    { src800: "/areas/bryant/areas-bryant-08-800.webp", src1600: "/areas/bryant/areas-bryant-08-1600.webp", w: 1600, h: 1067, alt: "Kitchen with white cabinets, a blue island with a white top and two glass pendant lights" },
    { src800: "/areas/bryant/areas-bryant-11-800.webp", src1600: "/areas/bryant/areas-bryant-11-1600.webp", w: 1600, h: 1067, alt: "Kitchen with a wood island, copper pendant lights and a slab backsplash behind the range" },
    { src800: "/areas/bryant/areas-bryant-06-800.webp", src1600: "/areas/bryant/areas-bryant-06-1600.webp", w: 1600, h: 1067, alt: "Kitchen with a dark and white waterfall island, glass pendants and white cabinets" },
    { src800: "/areas/bryant/areas-bryant-12-800.webp", src1600: "/areas/bryant/areas-bryant-12-1600.webp", w: 1600, h: 1067, alt: "Covered patio with a wood ceiling, fans and an outdoor kitchen counter with a grill" },
  ],
};

export const CITY_PHOTO_TITLES: Record<string, string> = {
  "little-rock": "Recent work in Central Arkansas",
  bryant: "Recent work in Central Arkansas",
  rogers: "Inside our Rogers showroom and shop",
};

export const CITY_PHOTO_KICKERS: Record<string, string> = {
  rogers: "SHOWROOM AND SHOP",
};

// ---------------------------------------------------------------------------
// Hero photos: the big stack beside the headline on every city page.
//
// TO SWAP A PHOTO
//   1. Save it in public/projects/ as <name>-640.webp, <name>-960.webp and
//      <name>-1280.webp. All are 3:2 (1280 x 853), with metadata stripped.
//   2. Add <name> and its alt text to PROJECT_PHOTOS.
//   3. Put <name> in the city's list in CITY_HERO_PHOTOS. The first photo is the
//      one people see before they scroll.
//
// Most cities borrow photos from other Countertop World projects. So file names
// and alt text say only what is visible. Never name a city, street, builder or
// stone type here unless the job record confirms it.
// ---------------------------------------------------------------------------
export const HERO_PHOTO_CAPTION = "Recent Countertop World projects";

const PROJECT_PHOTOS = {
  "kitchen-dark-waterfall-island": "Kitchen with a dark waterfall island, cream cabinets, starburst pendant lights and large windows",
  "kitchen-slab-range-wall": "Range alcove with a full-height veined slab backsplash, brass pot filler and brass wall lights",
  "bath-two-gray-vanities": "Bathroom with two pale gray vanities, white tops, nickel wall lights and a patterned tile floor",
  "kitchen-wood-island-copper-pendants": "Kitchen with a dark-topped wood island, two copper pendant lights and a veined slab behind the range",
  "bath-black-veined-tub": "Soaking tub surrounded by black veined walls under three windows",
  "bar-wall-and-waterfall-island": "Built-in bar with a white veined counter and backsplash, with a dark waterfall island beyond",
  "kitchen-gray-veined-island": "Kitchen with a thick-edged gray veined island top, matching backsplash and white cabinets",
  "bath-white-vanity-glass-shower": "Bathroom with a long white vanity top, gold and glass wall lights and a glass walk-in shower",
  "coffee-bar-black-stone": "Small sink bar with a black stone top and a shaped black backsplash between white cabinets",
  "kitchen-gray-island-white-top": "Kitchen with a gray island, white veined top, glass pendant lights and a wide steel refrigerator",
  "bath-brown-veined-vanity": "Bathroom with a long brown veined vanity top, white cabinets, floor glow lighting and a white tub",
  "wet-bar-leaf-tile": "Wet bar with a white veined counter, black faucet, floating shelves and leaf-pattern tile",
  "kitchen-blue-island": "Kitchen with a blue island, white top, glass pendant lights and white cabinets",
  "bath-freestanding-tub-vanities": "Bathroom with white vanity tops, a wood makeup desk, a metal soaking tub and tall windows",
  "kitchen-gray-veined-counter-run": "Kitchen aisle with gray veined counters on both sides, a farmhouse sink and white cabinets",
  "kitchen-walnut-island-aisle": "Kitchen aisle between a wood island with a white top and a range with a veined backsplash",
  "laundry-black-counters": "Laundry room with black stone counters, a farmhouse sink, checked wallpaper and slate-colored floor tile",
  "bath-corner-brown-veined-vanity": "Corner vanity with a brown veined top, white cabinets and gold cage pendant lights",
  "kitchen-gray-island-bar-wall": "Large kitchen with a gray island, white veined counters and a bar wall with wood shelves",
  "kitchen-hex-tile-small-island": "Kitchen with a small island, white veined counters and dark hexagon tile backsplash",
  "bath-wood-vanity-white-top": "Wood vanity with a white shaped top, crystal knobs, nickel faucet and green landscape wallpaper",
  "kitchen-wood-island-slab-range": "Wood island with a dark stone top facing a range set in a full-height veined slab",
  "vanity-top-veining-close": "Close view along a polished vanity top with flowing brown and gray veins",
  "bath-floating-vanities-veined-walls": "Bathroom with two floating vanities, veined walls and floor, and a large window",
  "kitchen-black-white-waterfall-island": "Kitchen island with a black and white waterfall edge, white cabinets and two glass pendant lights",
  "kitchen-black-white-veined-island-close": "Close view of a kitchen island with bold black and white veining, a waterfall edge, an undermount sink and white cabinets",
  "patio-outdoor-kitchen": "Covered patio with a wood ceiling, fans and an outdoor kitchen counter with a grill",
  "bath-veined-walk-in-shower": "Glass walk-in shower with brown veined walls beside a white vanity top",
} as const;

export type ProjectPhotoId = keyof typeof PROJECT_PHOTOS;

// No photo repeats across cities, so neighboring pages never look the same.
export const CITY_HERO_PHOTOS: Record<string, readonly ProjectPhotoId[]> = {
  "rogers": ["kitchen-dark-waterfall-island", "kitchen-slab-range-wall", "bath-two-gray-vanities"],
  "bentonville": ["kitchen-wood-island-copper-pendants", "bath-black-veined-tub", "bar-wall-and-waterfall-island"],
  "fayetteville": ["kitchen-gray-veined-island", "bath-white-vanity-glass-shower", "coffee-bar-black-stone"],
  "springdale": ["kitchen-black-white-veined-island-close", "bath-brown-veined-vanity", "kitchen-gray-island-white-top"],
  "little-rock": ["kitchen-blue-island", "bath-freestanding-tub-vanities", "kitchen-gray-veined-counter-run"],
  "bryant": ["kitchen-walnut-island-aisle", "laundry-black-counters", "bath-corner-brown-veined-vanity"],
  "benton": ["kitchen-gray-island-bar-wall", "bath-wood-vanity-white-top", "kitchen-hex-tile-small-island"],
  "conway": ["kitchen-wood-island-slab-range", "bath-floating-vanities-veined-walls", "vanity-top-veining-close"],
  "hot-springs": ["kitchen-black-white-waterfall-island", "patio-outdoor-kitchen", "bath-veined-walk-in-shower"],
};

export type HeroPhoto = { id: string; src: string; srcSet: string; width: number; height: number; alt: string };

export function getHeroPhotos(slug: string): HeroPhoto[] {
  return getProjectPhotos(CITY_HERO_PHOTOS[slug] ?? []);
}

export function getProjectPhotos(ids: readonly string[]): HeroPhoto[] {
  return ids.map((id) => ({
    id,
    src: `/projects/${id}-960.webp`,
    srcSet: [640, 960, 1280].map((w) => `/projects/${id}-${w}.webp ${w}w`).join(", "),
    width: 1280,
    height: 853,
    alt: PROJECT_PHOTOS[id as ProjectPhotoId],
  }));
}
