// Real photographs from Adobe Stock's free collection, colour graded and exported to public/photos.
// `color` is a dark average of each picture, shown while it loads or if it fails.
export type Photo = { width: number; height: number; widths: number[]; color: string; focus: string; alt: string };

const define = <Id extends string>(all: Record<Id, Photo>) => all;

export const photos = define({
  'hero': {
    width: 2600, height: 1734, widths: [900, 1600, 2600], color: '#5e4e42', focus: '62% 30%',
    alt: 'A woman leaning over a market stall to choose from trays of vintage jewellery',
  },
  'intro': {
    width: 1600, height: 1071, widths: [800, 1600], color: '#584e3c', focus: '50% 50%',
    alt: 'Old leather suitcases and a brass pail stacked outside an antique shop',
  },
  'watches': {
    width: 1400, height: 921, widths: [700, 1400], color: '#675e54', focus: '50% 50%',
    alt: 'The exposed movement of a mechanical watch',
  },
  'records': {
    width: 1400, height: 933, widths: [700, 1400], color: '#5d554d', focus: '50% 50%',
    alt: 'Hands flipping through crates of second-hand records at a market',
  },
  'comics': {
    width: 1400, height: 934, widths: [700, 1400], color: '#58483f', focus: '45% 50%',
    alt: 'A hand pulling a comic from a tightly packed shelf',
  },
  'antiques': {
    width: 1400, height: 785, widths: [700, 1400], color: '#3e3025', focus: '50% 50%',
    alt: 'Rows of old brass and copper jugs at a market',
  },
  'toys': {
    width: 1400, height: 933, widths: [700, 1400], color: '#645c4c', focus: '48% 50%',
    alt: 'Two vintage tin toy robots side by side',
  },
  'games': {
    width: 1400, height: 933, widths: [700, 1400], color: '#503e2f', focus: '50% 50%',
    alt: 'Worn buttons and a joystick on an old arcade cabinet',
  },
  'tokyo': {
    width: 1600, height: 1067, widths: [800, 1600], color: '#5d442b', focus: '50% 40%',
    alt: 'A traveller walking down a narrow Tokyo alley hung with paper lanterns',
  },
  'paris': {
    width: 1600, height: 1067, widths: [800, 1600], color: '#3d3024', focus: '50% 50%',
    alt: 'A cobbled Montmartre street lit by cafés at night',
  },
  'new-york': {
    width: 1500, height: 2250, widths: [800, 1500], color: '#58463d', focus: '50% 60%',
    alt: 'A rain-soaked New York avenue at dusk',
  },
  'lyon': {
    width: 2600, height: 1733, widths: [900, 1600, 2600], color: '#443531', focus: '50% 50%',
    alt: 'A narrow cobbled street in old Lyon under evening lamps',
  },
  'closing': {
    width: 2600, height: 1102, widths: [900, 1600, 2600], color: '#51331b', focus: '50% 40%',
    alt: 'A lone figure walking into fog on an empty old-town street',
  },
  'clock': {
    width: 1200, height: 800, widths: [600, 1200], color: '#1e1a18', focus: '82% 60%',
    alt: 'A small twin-bell clock against a dark background',
  },
  'book': {
    width: 1200, height: 800, widths: [600, 1200], color: '#2b2120', focus: '50% 50%',
    alt: 'A red leather-bound book with a tooled border',
  },
  'console': {
    width: 1200, height: 800, widths: [600, 1200], color: '#343331', focus: '45% 50%',
    alt: 'A dusty game console with its controller and cartridge',
  },
  'step-collect': {
    width: 1200, height: 900, widths: [600, 1200], color: '#5b4940', focus: '50% 50%',
    alt: 'A record player, radio, and camera in low window light',
  },
  'step-plan': {
    width: 1200, height: 800, widths: [600, 1200], color: '#584b3b', focus: '50% 50%',
    alt: 'A leather notebook and an old camera resting on a world map',
  },
  'step-save': {
    width: 1200, height: 752, widths: [600, 1200], color: '#5b4d44', focus: '50% 50%',
    alt: 'An open notebook beside a cup of coffee',
  },
  'pocket-watch': {
    width: 1200, height: 800, widths: [600, 1200], color: '#33251a', focus: '78% 40%',
    alt: 'A tarnished pocket watch lying on an old leather book',
  },
  'pressing': {
    width: 1200, height: 800, widths: [600, 1200], color: '#4c4034', focus: '45% 50%',
    alt: 'A hand sliding a record out of a shelf',
  },
});

export type PhotoId = keyof typeof photos;

const url = (id: PhotoId, width: number) => `/photos/${id}-${width}.webp`;

export const photoSrc = (id: PhotoId) => url(id, photos[id].widths[0]);
export const photoSrcSet = (id: PhotoId) => photos[id].widths.map((width) => `${url(id, width)} ${width}w`).join(', ');
