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
