// Real photographs from Adobe Stock's free collection, colour graded and exported to public/photos.
export type Photo = {
  width: number;
  height: number;
  widths: number[];
  /** A dark average of the picture, shown while it loads or if it fails. */
  color: string;
  /** Which part to keep when cropping, in percent across and down. */
  focus: [number, number];
  /** Where the camera heads as the page scrolls, as fractions of the picture. */
  towards: [number, number];
  /** Streets are walked down. Everything else is leaned in to. */
  street: boolean;
  alt: string;
};

const define = <Id extends string>(all: Record<Id, Photo>) => all;

export const photos = define({
  'shop': {
    width: 2600, height: 1733, widths: [900, 1600, 2600], color: '#443b35',
    focus: [50, 50], towards: [0.52, 0.45], street: false,
    alt: 'An old shop lined with labelled bottles, with a brass till and a globe lamp on the counter',
  },
  'hero': {
    width: 2600, height: 1734, widths: [900, 1600, 2600], color: '#5e4e42',
    focus: [50, 28], towards: [0.46, 0.6], street: false,
    alt: 'A woman leaning over a market stall to choose from trays of vintage jewellery',
  },
  'intro': {
    width: 2600, height: 1741, widths: [800, 1600, 2600], color: '#584e3c',
    focus: [50, 50], towards: [0.5, 0.5], street: false,
    alt: 'Old leather suitcases and a brass pail stacked outside an antique shop',
  },
  'watches': {
    width: 2300, height: 1513, widths: [700, 1400, 2300], color: '#675e54',
    focus: [50, 50], towards: [0.5, 0.5], street: false,
    alt: 'The exposed movement of a mechanical watch',
  },
  'records': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#5d554d',
    focus: [50, 50], towards: [0.5, 0.6], street: false,
    alt: 'Hands flipping through crates of second-hand records at a market',
  },
  'comics': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#58483f',
    focus: [45, 50], towards: [0.5, 0.5], street: false,
    alt: 'A hand pulling a comic from a tightly packed shelf',
  },
  'antiques': {
    width: 2300, height: 1291, widths: [700, 1400, 2300], color: '#3e3025',
    focus: [50, 50], towards: [0.5, 0.5], street: false,
    alt: 'Rows of old brass and copper jugs at a market',
  },
  'toys': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#645c4c',
    focus: [48, 50], towards: [0.5, 0.5], street: false,
    alt: 'Two vintage tin toy robots side by side',
  },
  'games': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#503e2f',
    focus: [50, 50], towards: [0.58, 0.55], street: false,
    alt: 'Worn buttons and a joystick on an old arcade cabinet',
  },
  'tokyo': {
    width: 2300, height: 1534, widths: [800, 1600, 2300], color: '#5d442b',
    focus: [50, 45], towards: [0.5, 0.42], street: true,
    alt: 'A traveller walking down a narrow Tokyo alley hung with paper lanterns',
  },
  'paris': {
    width: 2300, height: 1534, widths: [800, 1600, 2300], color: '#3d3024',
    focus: [55, 60], towards: [0.62, 0.56], street: true,
    alt: 'A cobbled Montmartre street lit by cafés at night',
  },
  'new-york': {
    width: 2100, height: 3150, widths: [800, 1600, 2100], color: '#58463d',
    focus: [50, 62], towards: [0.5, 0.43], street: true,
    alt: 'A rain-soaked New York avenue at dusk',
  },
  'lyon': {
    width: 2600, height: 1733, widths: [900, 1600, 2600], color: '#443531',
    focus: [50, 60], towards: [0.52, 0.6], street: true,
    alt: 'A narrow cobbled street in old Lyon under evening lamps',
  },
  'closing': {
    width: 2600, height: 1102, widths: [900, 1600, 2600], color: '#51331b',
    focus: [50, 40], towards: [0.5, 0.38], street: true,
    alt: 'A lone figure walking into fog on an empty old-town street',
  },
  'clock': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#1e1a18',
    focus: [82, 60], towards: [0.7, 0.6], street: false,
    alt: 'A small twin-bell clock against a dark background',
  },
  'book': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#2b2120',
    focus: [50, 50], towards: [0.5, 0.5], street: false,
    alt: 'A red leather-bound book with a tooled border',
  },
  'console': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#343331',
    focus: [45, 50], towards: [0.42, 0.5], street: false,
    alt: 'A dusty game console with its controller and cartridge',
  },
  'step-collect': {
    width: 2221, height: 1666, widths: [700, 1400, 2221], color: '#5b4940',
    focus: [50, 50], towards: [0.55, 0.62], street: false,
    alt: 'A record player, radio, and camera in low window light',
  },
  'step-plan': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#584b3b',
    focus: [50, 50], towards: [0.45, 0.65], street: false,
    alt: 'A leather notebook and an old camera resting on a world map',
  },
  'step-save': {
    width: 2300, height: 1442, widths: [700, 1400, 2300], color: '#5b4d44',
    focus: [50, 50], towards: [0.4, 0.6], street: false,
    alt: 'An open notebook beside a cup of coffee',
  },
  'pocket-watch': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#33251a',
    focus: [78, 40], towards: [0.72, 0.36], street: false,
    alt: 'A tarnished pocket watch lying on an old leather book',
  },
  'pressing': {
    width: 2300, height: 1534, widths: [700, 1400, 2300], color: '#4c4034',
    focus: [45, 50], towards: [0.42, 0.5], street: false,
    alt: 'A hand sliding a record out of a shelf',
  },
});

export type PhotoId = keyof typeof photos;

export const photoUrl = (id: PhotoId, width: number) => `/photos/${id}-${width}.webp`;
export const photoSrc = (id: PhotoId) => photoUrl(id, photos[id].widths[0]);
export const photoSrcSet = (id: PhotoId) => photos[id].widths.map((width) => `${photoUrl(id, width)} ${width}w`).join(', ');
