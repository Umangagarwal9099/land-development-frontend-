import type { Floor, MediaItem, Property, Room } from '../types'
import { LEVELS as HOTEL_LEVELS } from '../../features/property/scene/furnished/kalakalHotel/program'
import { LEVELS as SCHOOL_LEVELS } from '../../features/property/scene/furnished/kalakalHospital/program'
import { FIRST_ROOM_AREAS } from '../../features/property/scene/furnished/kalakalHospital/first/plan'
import { SECOND_ROOM_AREAS } from '../../features/property/scene/furnished/kalakalHospital/second/plan'
import { THIRD_ROOM_AREAS } from '../../features/property/scene/furnished/kalakalHospital/third/plan'
import { DELUXE_BAYS, DELUXE_LEVEL, DELUXE_MESH_NAMES } from '../../features/property/scene/furnished/kalakalHotel/rooms/plan'
import { PREMIUM_ROOMS, PREMIUM_SPACES, premiumMeshName } from '../../features/property/scene/furnished/kalakalHotel/rooms/premiumPlan'
import { JACUZZI_ROOMS, JACUZZI_SPACES, jacuzziMeshName } from '../../features/property/scene/furnished/kalakalHotel/rooms/jacuzziPlan'
import { LUXURY_ROOMS, LUXURY_SPACES, luxuryMeshName } from '../../features/property/scene/furnished/kalakalHotel/rooms/luxuryPlan'
import { SUITE_ROOMS, SUITE_SPACES, suiteMeshName } from '../../features/property/scene/furnished/kalakalHotel/rooms/suitePlan'
import { STANDARD_ROOMS, STANDARD_SPACES, standardMeshName } from '../../features/property/scene/furnished/kalakalHotel/rooms/standardPlan'
import { SUITES as SUITES_1 } from '../../features/property/scene/furnished/kalakalHotel/first/plan'
import { a01FloorRecords, a01PlannedRooms } from '../../features/property/scene/furnished/kalakalA01/planning'
import { areaOf, FLOORS as MALL_FLOORS, isLettable, LEVELS as MALL_LEVELS } from '../../features/property/scene/furnished/kalakalMall/interior/units'
import { placeholderImage } from './placeholders'

// Served from public/videos/. Absolute so assetUrl() doesn't resolve it against the R2 domain.
const NYSHAS_HAVEN_FILM = `${window.location.origin}/videos/nyshas-haven-film.mp4`

let seq = 0
const id = (prefix: string) => `${prefix}_${++seq}`

function image(title: string, hue: number): MediaItem {
  const url = placeholderImage(title, hue)
  return { id: id('m'), kind: 'image', title, url, thumbUrl: placeholderImage(title, hue, 480, 300) }
}

/** A floor plan drawing served from public/plans/ (absolute, so assetUrl() leaves it alone). */
function floorPlan(title: string, file: string): MediaItem {
  const url = `${window.location.origin}/plans/${file}`
  return { id: id('m'), kind: 'floorplan', title, url, thumbUrl: url }
}

const M_TO_FT = 3.28084

/**
 * Nysha’s Haven, Osman Sagar Lake: Terranova’s Balinese-inspired farmhouse, shown as its site in 3D
 * (features/property/scene/furnished/nyshasHaven). Areas map to its amenity_* hotspots; the
 * residence opens from outside until the interiors are modelled room by room.
 */
function nyshasHaven(): Property {
  const area = (
    name: string, meshName: string, [lengthFt, widthFt]: [number, number], hue: number, description: string, specs: string[], amenities: string[] = [],
  ): Room => ({
    id: id('room'), name, kind: 'outdoor', meshName, floorId: null,
    dimensions: { length: lengthFt, width: widthFt, unit: 'ft' }, areaSqft: lengthFt * widthFt, description, specs, amenities,
    media: [image(`${name} — view 1`, hue), image(`${name} — view 2`, hue + 20)],
  })
  const rooms: Room[] = [
    area('Arrival & North Walk', 'amenity_arrival', [88, 18], 35,
      'Arrival through the arched gate at the north-west corner, onto the wide paved walk that runs beneath palms and planted borders past the house and down to the lawn.',
      ['Arched gate in Burma teak', 'Paved walk with semicircular steps', 'Hand-carved Balinese door with rustic brass handles']),
    area('The Residence', 'amenity_residence', [68, 63], 30,
      'A G+1 Balinese-inspired home in red brick cladding and cream textured walls, with Burma teak columns on carved stone bases, a full-width balcony over the pool, and a flat entertainment terrace on the roof behind a shingled slope across the pool front.',
      ['Red brick cladding and cream textured walls', 'Burma teak and hand-carved stone', 'Raw basalt floors', 'Elevator to the terrace'],
      ['4 bedrooms, 4 attached baths', '4 powder rooms', 'Formal and informal living', 'Pooja room', 'Bar, poker and party room']),
    area('Living Room', 'amenity_living', [39, 34], 28,
      'Entered from the pool through the carved teak double door: a full-height wall of teak-gridded glazing behind pleated linen sheers, washed by a warm LED cove from a ceiling pocket, with a chocolate drape drawn across the door, raw basalt floors, woven rattan pendants and a low cream sofa on a mustard jute rug.',
      ['Raw basalt floor', 'Ceiling-pocket sheers with warm LED cove', 'Teak-gridded glazing to the pool', 'Woven rattan pendants']),
    area('Rooftop Terrace', 'amenity_terrace', [39, 47], 40,
      'Climbed by the seven-tonne sculptural steel staircase or the elevator: a round alang-alang thatched bar clad in river stone over the lake, sunken seating for bonfire nights, and a 560 sq ft gaming and home-theatre room behind sliding glass.',
      ['Alang-alang thatch', 'River-stone bar counter', 'Glass balustrade'], ['Terrace bar', 'Bonfire seating', 'Gaming & home theatre']),
    area('Infinity Pool', 'amenity_pool', [34, 24], 190,
      'A 34′ × 24′ infinity pool in natural green Bali Sukabumi stone, aligned with the view from the east entrance, with a children’s pool, sunken seating at water level, a rounded bay at its north end, heat-pump heating and the thatched changing and dining hall along its south side.',
      ['Green Bali Sukabumi stone', 'Heat-pump heating', 'Basalt pool deck', 'Underwater lighting'], ['Children’s pool', 'Sunken seating', 'Thatched changing hall']),
    area('Lawn & Gardens', 'amenity_lawn', [95, 80], 110,
      'A wide lawn of Korean carpet grass running from the pool terrace east to the lake, reached by curved lit steps and edged with palms, with automated sprinkler and drip irrigation.',
      ['Korean carpet grass', 'Automated sprinklers and drip irrigation', 'Curved lit steps']),
    area('Bamboo Bar', 'amenity_bamboobar', [19, 19], 45,
      'A round thatched bamboo kiosk at the north side of the lawn, with a beach-shack feel.', ['Bamboo structure', 'Alang-alang thatch']),
    area('Boulder Deck', 'amenity_deck', [88, 11], 60,
      'A 125 ft open deck paved with boulders from the site itself, behind a low wavy stone wall between the lawn and the court: ready for barbecues, yoga, Diwali gatherings, live music or an intimate wedding.',
      ['Site boulders', 'Wavy river-stone wall'], ['Barbecue counter', 'Lake views']),
    area('Sports Court', 'amenity_court', [118, 50], 210,
      'A full tennis court along the south side that converts for basketball, cricket and badminton, behind a tall mesh fence, with murals of sporting legends on its south wall.',
      ['Full-size tennis court', 'Basketball hoops', 'Floodlights'], ['Tennis', 'Basketball', 'Cricket', 'Badminton']),
    area('Arcade Building', 'amenity_arcade', [52, 52], 250,
      'A two-storey arcade beside the house with balconies front and side and an open pavilion on top under a grey roof: table tennis, chess, PlayStation, refreshments and changing rooms.', ['Two storeys and roof pavilion', 'Balconies'], ['Table tennis', 'Chess', 'PlayStation', 'Refreshments']),
  ]
  return {
    id: 'p_nyshas_haven', slug: 'nyshas-haven', name: 'Nysha’s Haven', type: 'farmhouse', location: 'Gandipet, Hyderabad',
    tagline: 'Terranova’s first project: the spirit of Bali, crafted in Hyderabad', thumbnailUrl: placeholderImage('Nysha’s Haven', 110, 800, 500),
    stats: [{ label: 'Land', value: '~1 acre' }, { label: 'Bedrooms', value: '4' }, { label: 'Structure', value: 'G + 1' }],
    description:
      'A Balinese-inspired farmhouse of nearly one acre on the edge of Osman Sagar Lake. The residence sits highest on the natural slope, with the pool and landscaped terraces stepping down toward the water, in a warm palette of red brick, cream textured walls, Burma teak, hand-carved stone, raw basalt and alang-alang thatch.',
    highlights: {
      Location: 'Osman Sagar Lake, Hyderabad', Land: 'Nearly 1 acre', Structure: 'G + 1 with entertainment terrace, elevator',
      Bedrooms: '4, with attached baths; 4 powder rooms', 'Living spaces': 'Formal ~1,100 · Informal ~750 · Family lounge ~800 sq ft',
      Entertainment: 'Bar · Poker & party room · Gaming & theatre · Terrace bar', Outdoors: 'Infinity pool · Sports court · Arcade · Bamboo bar · 125 ft deck',
      Materials: 'Burma teak, basalt, river stone, Sukabumi stone, alang-alang thatch',
    },
    model: { kind: 'furnished', design: 'nyshas-haven' }, floors: [], rooms,
    // Camera positions are in scene metres; the site stands on a 1.2 m podium.
    presets: [
      // The view in the photographs: level with the balcony, square to the pool front.
      { id: 'drone', name: 'Drone view', position: [70, 58, 26], target: [11, 0, 4], fov: 42 },
      { id: 'photo', name: 'As photographed', position: [36, 12.6, 0.6], target: [-6, 6.4, 0.6], fov: 52 },
      { id: 'aerial', name: 'Aerial', position: [34, 58, 70], target: [-2, 3, 0] },
      { id: 'lake', name: 'From the lake', position: [64, 9, 2], target: [-4, 6, 0] },
      { id: 'steps', name: 'Pool & steps', position: [38, 17, 14], target: [15, 2.4, 5], fov: 46 },
      { id: 'hut', name: 'Lawn & hut', position: [46, 18, 0], target: [20, 1, -1], fov: 50 },
      { id: 'pool', name: 'Pool & residence', position: [26, 7.5, 2], target: [-6, 7, 0] },
      { id: 'arrival', name: 'North walk', position: [40, 7, -17], target: [-10, 5, -18] },
      { id: 'entrance', name: 'Entrance', position: [60, 19, -13], target: [30, 1, -15], fov: 50 },
      { id: 'terrace', name: 'Rooftop', position: [4, 22, 18], target: [-9, 13, 0] },
      { id: 'court', name: 'Court & deck', position: [22, 24, 58], target: [22, 2, 20] },
      { id: 'top', name: 'Site plan', position: [22, 120, 3.01], target: [22, 0, 3] },
    ],
    media: [
      { id: id('m'), kind: 'video', title: 'Nysha’s Haven', url: NYSHAS_HAVEN_FILM, thumbUrl: placeholderImage('Nysha’s Haven — project film', 110, 480, 300) },
      image('Nysha’s Haven — pool and residence', 110), image('Nysha’s Haven — terrace bar', 40), image('Nysha’s Haven — dining', 30),
    ],
  }
}

/**
 * The residence on Kallakal Plot D-65, modelled from the client's reference elevation as an
 * exterior design model (features/property/scene/furnished/kalakalD65). Scene metres: +z east to
 * the 33 ft cross road, +x north to the 60 ft avenue; the house front stands 3 m inside the plot.
 */
function kalakalD65(): Property {
  const G: Floor = { id: id('floor'), name: 'Ground Floor', level: 0, groupName: 'floor_G' }
  const room = (name: string, meshName: string, [lengthM, widthM]: [number, number], description: string, specs: string[]): Room => {
    const length = Math.round(lengthM * M_TO_FT)
    const width = Math.round(widthM * M_TO_FT)
    return {
      id: id('room'), name, kind: 'outdoor', meshName, floorId: null,
      dimensions: { length, width, unit: 'ft' }, areaSqft: length * width, description, specs, amenities: [],
      // Only real drawings are shown for this home; no placeholder renders.
      media: [],
    }
  }
  const rooms: Room[] = [
    {
      id: id('room'), name: 'Kitchen', kind: 'room', meshName: 'room_kitchen', floorId: G.id,
      dimensions: { length: 11, width: 12, unit: 'ft' }, areaSqft: 135,
      description:
        'A U-shaped kitchen with a breakfast bar: sage handle-less cabinetry, a black French-door fridge and built-in ovens in a tall wall of units, a fluted oak panel with black open shelves and a lit glass cabinet over a stone splashback, and a 1.80 m bar with a fluted oak front and two upholstered stools under black pendants.',
      specs: ['3.40 × 3.70 m, 2.50 m false ceiling', 'Sage matt lacquer, handle-less fronts', 'White stone worktops, marble splashback', 'Black undermount sink and gooseneck tap', 'Gas hob in black glass', 'Warm LED under-cabinet and shelf lighting'],
      amenities: ['Breakfast bar, 1.80 m long, 0.95 m high', 'French-door fridge', 'Built-in oven and compact oven', 'Open shelving'],
      media: [],
    },
    {
      id: id('room'), name: 'Bedroom 1', kind: 'room', meshName: 'room_bedroom_g', floorId: G.id,
      dimensions: { length: 17, width: 12, unit: 'ft' }, areaSqft: 204,
      description:
        'The ground-floor bedroom: a 5.2 m feature wall of fluted walnut and textured white marble washed by a cove light, a built-out walnut unit with a lit decor niche, a 1.8 m upholstered wingback bed between light-grey bedside tables under amber glass pendants, and a wardrobe of walnut sliders and lit glass shutters with grey lofts above.',
      specs: ['5.20 × 3.65 m, 2.80 m ceiling', 'Walnut fluted panelling and walnut laminate', 'Textured white marble feature panel with cove light', 'Engineered oak flooring, trellis rug', 'Wardrobe with glass sliding shutters and loft storage'],
      amenities: ['1.8 m wingback bed', 'Two bedside tables', 'Lit decor niche', 'Wardrobe with sliding doors and lofts', 'Desk with drawers and office chair', 'Ceiling fan', 'Two-way bedside switches'],
      media: [],
    },
    {
      id: id('room'), name: 'Bathroom', kind: 'room', meshName: 'room_bath_g', floorId: G.id,
      dimensions: { length: 8, width: 6, unit: 'ft' }, areaSqft: 48,
      description:
        'The ground-floor bathroom: a floating oak vanity with a fluted drawer, stone top and vessel basin under a fluted oak panel and backlit pill mirror; a wall-hung toilet below a lit niche and a two-door cabinet; and a walk-in shower behind a black-framed glass panel, with a rain head, handheld and a lit niche in a herringbone-tiled wall.',
      specs: ['2.50 × 1.90 m, 2.30 m ceiling', 'Large-format greige porcelain, herringbone shower wall', 'Fluted oak vanity and panelling, stone top', 'Matt black fittings throughout', 'Three lighting circuits: ceiling, mirror and LEDs, pendant'],
      amenities: ['Walk-in shower with rain head and handheld', 'Backlit mirror', 'Wall-hung toilet', 'Storage cabinet and lit niches'],
      media: [],
    },
    {
      id: id('room'), name: 'Dining Room', kind: 'room', meshName: 'room_dining_g', floorId: G.id,
      dimensions: { length: 12.5, width: 9.9, unit: 'ft' }, areaSqft: 124,
      description:
        'The dining end of the open hall, by the side window: a natural-stone table for six with upholstered chairs on oak legs, built-in oak cabinetry with LED-lit shelves over drawers and cupboards, an abstract canvas between two bronze wall sconces, and bronze dome pendants over the table.',
      specs: ['3.80 × 3.02 m, open to the living room, 2.95 m false ceiling', 'Travertine racetrack top on oak slab legs, 1.50 × 0.90 m', 'Built-in light-oak cabinetry with LED shelf lighting', 'Large-format porcelain floor, warm white walls', 'Three lighting circuits: pendants, sconces and cabinetry, ceiling spots'],
      amenities: ['Dining table for six', 'Built-in storage with drawers and cupboards', 'Two dome pendants', 'Wall sconces and artwork'],
      media: [],
    },
    {
      id: id('room'), name: 'Living Room', kind: 'room', meshName: 'room_living_g', floorId: G.id,
      dimensions: { length: 12.5, width: 13.3, unit: 'ft' }, areaSqft: 166,
      description:
        'The living end of the open hall, by the double-height window: an oak-slatted TV wall with lit display niches either side over a floating console, a three-seat oatmeal sofa against the wall, a taupe lounge chair, a round travertine coffee table on a wool rug, sheer curtains and indoor plants, under a lit coffer.',
      specs: ['3.80 × 4.05 m, open to the dining room, 2.95 m false ceiling with a 3.07 m coffer', 'Oak slatted TV wall with LED-lit niches', 'Large-format porcelain floor, hand-tufted wool rug', 'Three lighting circuits: spots and wall washers, cove, TV wall'],
      amenities: ['Three-seat sofa', 'Lounge chair', 'Floating TV console with drawers', 'Display niches with storage', 'Sheer curtains'],
      media: [],
    },
    {
      id: id('room'), name: 'Bedroom 2', kind: 'room', meshName: 'room_bedroom_2', floorId: null,
      dimensions: { length: 11.8, width: 11.5, unit: 'ft' }, areaSqft: 136,
      description:
        'The first-floor bedroom at the head of the stair: an oak storage bed with drawers on three sides and a padded headboard between two oak bedside tables, a sliding wardrobe in cream and smoked glass with hinged lofts above, a curtained window, and an L-shaped corner study desk with a drawer pedestal, an open shelf and a cream swivel chair.',
      specs: ['3.50 × 3.60 m, 2.62 m ceiling', 'Pale oak furniture and flooring, warm cream walls', 'Storage bed with six drawers', 'Sliding wardrobe on three tracks, with hinged lofts', 'Three lighting circuits: ceiling and cove, bedside, desk'],
      amenities: ['1.5 × 1.9 m storage bed', 'Corner study desk', 'Sliding wardrobe', 'Two bedside tables with lamps', 'Two-way bedside switches'],
      media: [],
    },
    {
      id: id('room'), name: 'Bedroom 3', kind: 'room', meshName: 'room_bedroom_3', floorId: null,
      dimensions: { length: 15.4, width: 15, unit: 'ft' }, areaSqft: 215,
      description:
        'The front first-floor bedroom, with its own bathroom: a bed wall of walnut panels either side of honed grey stone with a lit shelf niche, a beige padded headboard, floating bedside tables under glass globe pendants, a wardrobe of walnut lofts over fluted glass sliders, a dark stone floor and grey rug, and a lit round ceiling recess with a fan.',
      specs: ['4.68 × 4.57 m, 2.60 m ceiling', 'Walnut laminate, honed grey stone, beige fabric', 'Fluted glass sliders in light grey satin frames, brass pulls', 'Dark stone floor, grey wool rug', 'Three lighting circuits: ceiling and cove, globe pendants, wardrobe'],
      amenities: ['1.8 m bed with padded headboard', 'Lit shelf niche', 'Sliding wardrobe with hinged lofts', 'Ceiling fan', 'Wide double door to the balcony', 'Attached bathroom (interior to follow)', 'Two-way bedside switches'],
      media: [],
    },
    {
      id: id('room'), name: 'Bedroom 3 Bathroom', kind: 'room', meshName: 'room_bath_3', floorId: null,
      dimensions: { length: 8.1, width: 7.7, unit: 'ft' }, areaSqft: 62,
      description:
        'The bathroom attached to Bedroom 3: a walk-in shower behind a bronze-framed glass divider, with stacked taupe tile, a lit three-bay niche and brushed brass fittings; a wall-hung toilet under a tall fluted oak cabinet; and a floating oak vanity with a stone top and vessel basin under a backlit pill mirror.',
      specs: ['2.36 × 2.47 m, 2.60 m ceiling', 'Stacked taupe tile, warm limewash walls', 'Fluted oak cabinet, stone vanity top', 'Brushed brass fittings throughout', 'Three lighting circuits: ceiling and strip, mirror and vanity wash, niche'],
      amenities: ['Walk-in shower with rain head and handheld', 'Backlit pill mirror', 'Wall-hung toilet with bidet spray', 'Two-drawer vanity', 'Two-door cabinet'],
      media: [],
    },
    {
      id: id('room'), name: 'Bedroom 4', kind: 'room', meshName: 'room_bedroom_4', floorId: null,
      dimensions: { length: 11.8, width: 11.6, unit: 'ft' }, areaSqft: 137,
      description:
        'The first-floor rear bedroom beside Bedroom 2: an arched wallpaper panel of sweeping gold and bronze blades between two arched mouldings, a walnut bed with a padded headboard, floating walnut bedside drawers with copper inlays, a white fluted wardrobe with long brass pulls, full grey curtains, a lit cove ceiling with a fan, white marble floor and a grid-patterned rug.',
      specs: ['3.55 × 3.60 m, 2.62 m ceiling with a lit cove', 'Feature wallpaper in an arched moulded frame', 'Walnut bed and floating bedside drawers, copper patti inlay', 'White fluted wardrobe, four hinged doors and lofts, brass pulls', 'Two lighting circuits and a ceiling fan'],
      amenities: ['1.65 m bed with padded headboard', 'Hinged wardrobe with hanging and shelves', 'Floating bedside drawers', 'Ceiling fan', 'Split air conditioner'],
      media: [],
    },
    {
      id: id('room'), name: 'Shared Bathroom', kind: 'room', meshName: 'room_bath_4', floorId: null,
      dimensions: { length: 6.9, width: 5.8, unit: 'ft' }, areaSqft: 40,
      description:
        'The first floor\'s shared bathroom off the hall: large-format warm beige tile on walls and floor, a walk-in shower behind a single black-edged glass panel with a black rain head, handheld and tiled niche, a floating light-oak vanity with a drawer over an open shelf, a white vessel basin, black wall taps and a backlit mirror, and a tiled ledge with a black flush plate behind the toilet, under the window.',
      specs: ['2.11 × 1.78 m, 2.60 m ceiling', 'Large-format 600 × 1200 mm beige porcelain', 'Light-oak floating vanity, white top', 'Matt black fittings', 'Two lighting circuits: ceiling, mirror'],
      amenities: ['Walk-in shower with rain head and handheld', 'Backlit mirror', 'Wall-hung toilet', 'Vanity drawer and open shelf'],
      media: [],
    },
    {
      id: id('room'), name: 'Staircase', kind: 'room', meshName: 'room_stairs_g', floorId: G.id,
      dimensions: { length: 8.5, width: 10.6, unit: 'ft' }, areaSqft: 90,
      description:
        'The stair hall behind the carport, off the hall and in front of the bathroom: a stair turning twice on winders, up the outer wall and back over the bathroom into the first-floor hall, with solid oak treads on white risers, a closed oak string, slim black balusters under an oak handrail, and a matching guard round the well on the first floor.',
      specs: ['18 risers of 181 mm on 250 mm goings', 'Three 1.0 m wide flights, two winders at each turn', '2.1 m clear headroom under the first-floor slab', 'Oak treads and handrail, black steel balusters at 83 mm'],
      amenities: ['Winders at both turns', 'Wall handrail on both flights', 'Low-level step lights'],
      media: [],
    },
    room('Entrance', 'amenity_entrance', [2.4, 1.65],
      'Three white stone risers up to a covered landing under the first-floor box, and a flush teak main door with a full-height black pull, lit by an up-down wall lamp.',
      ['Teak main door, horizontal grooves', 'White stone steps and landing', 'Recessed downlight in the porch ceiling']),
    room('Carport', 'amenity_carport', [4.6, 3.06],
      'A covered carport beneath the balcony with a teak-boarded ceiling and recessed downlights, opening straight onto the drive.',
      ['Teak soffit with four downlights', 'Granite-look paving', 'Grooved back wall with a three-pane window']),
    room('Balcony', 'amenity_balcony', [4.63, 2.1],
      'The first-floor balcony inside the white box: frameless glass balustrade, a teak lattice screen at one end and a teak ceiling, opening from a wide glazed double door in the front bedroom.',
      ['Frameless glass balustrade, black top rail', 'Teak lattice screen', 'Teak soffit with downlights']),
    room('Front Garden', 'amenity_garden', [4.9, 5.1],
      'A lawn before the stone pier, edged with a low hedge, with a planted bed at the foot of the stone and stepping slabs to the entrance.',
      ['Lawn with hedge border', 'Stepping-stone path', 'Spike and path lights']),
  ]
  return {
    id: 'p_kalakal_d65', slug: 'kalakal-d65', name: 'Residence D-65', type: 'villa', location: 'Kallakal, NH-44',
    tagline: 'A G+1 contemporary home on a north-east corner plot',
    thumbnailUrl: placeholderImage('Residence D-65', 30, 800, 500),
    stats: [{ label: 'Plot', value: '40′ × 60′' }, { label: 'Floors', value: 'G + 1' }, { label: 'Facing', value: 'North-east' }],
    description:
      'A contemporary G+1 residence on corner Plot D-65 in Kallakal: a charcoal frame holding a split-face ledgestone pier with a double-height window and vertical teak battens, beside a white first-floor box with a glass-railed balcony and teak lattice over a covered carport.',
    highlights: {
      Plot: 'D-65 · 40′ × 60′ (2,400 sq ft)', Facing: 'North-east corner, 33 ft and 60 ft roads', Floors: 'Ground + 1',
      'Façade': '25′ wide · 7.9 m to the top of the frame', Parking: 'Covered carport', Finishes: 'Ledgestone, teak, white render, black aluminium',
    },
    model: { kind: 'furnished', design: 'kalakal-d65' }, floors: [G], rooms,
    presets: [
      { id: 'front', name: 'Front elevation', position: [2.5, 5.0, 22.5], target: [0.2, 3.4, 5.5], fov: 38 },
      { id: 'corner', name: 'North-east corner', position: [15.5, 6.5, 19.5], target: [0.5, 3.4, 3], fov: 40 },
      { id: 'elevation', name: 'Straight-on elevation', position: [0, 7.2, 46], target: [0, 3.95, 6], fov: 13 },
      { id: 'south', name: 'South side', position: [-17, 5.5, 4], target: [0, 3.4, 0] },
      { id: 'north', name: 'North side (avenue)', position: [21, 5.5, 2], target: [0, 3.4, -0.5] },
      { id: 'aerial', name: 'Aerial', position: [16, 30, 26], target: [0, 0, 0] },
      { id: 'entrance', name: 'Entrance, eye level', position: [-2.2, 1.75, 13.5], target: [-0.5, 1.0, 5], fov: 50 },
      { id: 'top', name: 'Plan view', position: [0, 60, -0.01], target: [0, 0, 0] },
    ],
    media: [
      floorPlan('Ground floor plan', 'd65-ground-floor.png'), floorPlan('First floor plan', 'd65-first-floor.png'),
    ],
  }
}

/**
 * The ground and the two basement parking levels of a commercial building with basements (see
 * features/property/scene/furnished/basement). The model shows them itself; the group names only
 * keep the floor contract.
 */
function basementFloors() {
  const G: Floor = { id: id('floor'), name: 'Ground Floor', level: 0, groupName: 'floor_G' }
  const B1: Floor = { id: id('floor'), name: 'Basement 1 · Parking', level: -1, groupName: 'floor_B1' }
  const B2: Floor = { id: id('floor'), name: 'Basement 2 · Parking', level: -2, groupName: 'floor_B2' }
  return { G, B1, B2, floors: [G, B1, B2] }
}

/** A basement level as a tappable area: its parking floor, described as built. */
function basementArea(floor: Floor, level: -1 | -2, [lengthFt, widthFt]: [number, number], bays: number, description: string, specs: string[]): Room {
  return {
    id: id('room'), name: level === -1 ? 'Basement B1 Parking' : 'Basement B2 Parking', kind: 'outdoor', meshName: `amenity_b${-level}`, floorId: floor.id,
    dimensions: { length: lengthFt, width: widthFt, unit: 'ft' }, areaSqft: Math.round(lengthFt * widthFt), description,
    specs: [`${bays} bays, 2.5 × 5.0 m on 6 m aisles`, '3.0 m to the soffit, about 2.4 m under the beams', ...specs],
    amenities: ['Lifts and fire stairs', 'Sprinklers and hose reels', 'Jet-fan ventilation', 'CCTV', level === -1 ? 'EV charging bays' : 'Fire pump room'], media: [],
  }
}

/**
 * Terranova Mall on commercial Plot A-02, Kallakal: the client's reference design raised to G+4,
 * modelled in 3D (features/property/scene/furnished/kalakalMall) with its grounds and, in the
 * property view, its five floors planned for letting. Outdoor areas map to the model's amenity_*
 * hotspots; every unit, the gaming hall and the cinema to its room_mall_* hotspots, from the plan
 * in kalakalMall/interior/units.ts.
 */
function kalakalMall(): Property {
  const mallLevels = basementFloors()
  // The floors over the ground, each cut away from the level rail just under its ceiling, framed on the building's plan.
  const body: [number, number, number, number] = [-18.6, -26.2, 18.6, 13.8]
  const cut = [4.1, 3.5, 3.5, 3.5, 4.6]
  mallLevels.G.name = 'Ground Floor · Luxury Brands, Cafés & Essentials'
  mallLevels.G.cutY = MALL_LEVELS[0] + cut[0]
  mallLevels.G.focus = body
  const upper: Floor[] = MALL_FLOORS.slice(1).map((plan) => ({
    id: id('floor'), name: plan.title, level: plan.level, groupName: `floor_${plan.level}`, cutY: MALL_LEVELS[plan.level] + cut[plan.level], focus: body,
  }))
  const floorOf = (level: number) => (level === 0 ? mallLevels.G : upper[level - 1])
  // Every unit as a room: its number and trade, its size off the plan, what it is let for.
  const units: Room[] = MALL_FLOORS.flatMap((plan) => {
    const tag = plan.level === 0 ? 'g' : String(plan.level)
    const mesh = (unitId: string) => `room_mall_${tag}_${unitId.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`
    const room = (unitId: string, name: string, rects: [number, number, number, number][], description: string, specs: string[], amenities: string[]): Room => {
      const a = areaOf(rects)
      const xs = rects.flatMap((r) => [r[0], r[1]])
      const zs = rects.flatMap((r) => [r[2], r[3]])
      const dx = Math.max(...xs) - Math.min(...xs)
      const dz = Math.max(...zs) - Math.min(...zs)
      const r1 = (v: number) => Math.round(v * 10) / 10
      return {
        id: id('room'), name, kind: 'room', meshName: mesh(unitId), floorId: floorOf(plan.level).id,
        dimensions: { length: r1(Math.max(dx, dz)), width: r1(Math.min(dx, dz)), unit: 'm' }, areaSqft: Math.round(a * 10.764), description, specs, amenities, media: [],
      }
    }
    const height = plan.level === 0 ? '5.1 m to the slab' : plan.level === 4 ? '5.6 m to the roof slab' : '4.5 m to the slab'
    const washrooms = plan.units.filter((u) => u.kind === 'washroom').map((u) =>
      room(u.id, `${plan.label === 'G' ? 'Ground' : `Level ${plan.label}`} · ${u.name}`, u.rects,
        u.id === 'WC-L'
          ? `The Ladies, ${plan.level === 0 ? 'in the strip before the loading dock' : 'the whole strip across the corridor from the lifts'}, one door in the middle of its long wall: inside it a free-standing backlit onyx screen with a powder bench behind; a row of floor-to-ceiling walnut cubicles along the back wall with an accessible one at its end; long Calacatta vanities with undermount basins, brushed-brass sensor spouts, arched backlit mirrors in brass frames and opal sconces against bookmatched Calacatta Viola. Calacatta floor edged in Nero, walls clad full height in marble, a cove-lit stepped ceiling.`
          : 'The Gents, behind the lifts, one door off the service corridor: a backlit onyx wall facing it, the vanity along the corridor wall on bookmatched Emperador, wall-hung urinals between Nero screens and floor-to-ceiling walnut cubicles along the back, with an accessible cubicle at the end.',
        ['Marble floor and full-height wall cladding', 'Wall-hung WCs on concealed cisterns; sensor taps; hand dryers', 'Mechanical exhaust, 10 air changes an hour'],
        ['Cubicle doors, seats, lids, flush plates, taps, dryers and light switches all work', 'Backlit mirrors and onyx', 'Accessible cubicle with grab rails and pull cord']))
    // Keyed by every fit-out the plan names, so a new one without its description fails to compile.
    const fitted: Record<NonNullable<(typeof MALL_FLOORS)[number]['units'][number]['fitout']>, [string, string[], string[]]> = {
      food: [
        'One of the nineteen outlets of the fourth-floor food court, fitted out to its own trade. The kitchen is tiled floor to ceiling with a stainless splashback behind the cook line and a baffle-filter extraction canopy over it; the cook line itself is whatever the trade needs — tandoor, dosa tawa, wok range, char grill, fry vats, a wood-fired oven, steamers, a rotisserie or a refrigerated well. A stone-topped serving counter runs across the front with a heated or chilled display, a sneeze guard, a tray slide and the POS, under a lit fascia carrying the outlet\'s name, a run of three menu boards and a numbered lantern hung in the hall. The four counters in the hall itself are island versions of the same thing under a lit canopy.',
        ['Quarry or porcelain-tiled kitchen floor, tiled walls and a stainless splashback', 'Baffle-filter extraction canopy over the cook line, ducted to the roof', 'Stone counter with a heated or chilled display, sneeze guard, tray slide and POS', 'Lit fascia, three menu boards and a numbered lantern', 'Services, grease interceptor and extraction from the floor risers'],
        ['Full menu and ordering at the counter, with a running tray and a token number', 'A card on the cook line explaining the outlet\'s own equipment', 'Counter and kitchen lighting on the food court\'s switch'],
      ],
      gelato: [
        'NEVE Gelateria, a gelato parlour made on the premises: a terrazzo and pale timber room behind a frameless glass front, with the gelato case down the middle of the floor — twenty-four pozzetti and a glass-fronted display of spun tubs under a lit canopy — a toppings and sundae station beside it, the cone warmer and shake blenders behind, and a marble-topped ordering counter with the till at the end. Along the walls, a lit wall of cups, cones and packed tubs, a batch freezer and blast chiller behind glass so the making can be seen, and banquette seating on a terrazzo floor under pendant globes.',
        ['Terrazzo floor and counter fronts; pale oak and brushed brass', '24-pan pozzetti gelato cabinet and a glass display case', 'Batch freezer and blast chiller on show behind glass', 'Toppings station, cone warmer, shake blenders and the till'],
        ['Pick a flavour and a cone or cup and order at the counter', 'Freezer lids, the display case and the till drawer all work', 'Parlour and display lighting on a switch by the door'],
      ],
      juice: [
        'Citrine Juice Bar: a bright room in white tile, pale terrazzo and brushed brass behind a frameless glass front. A long bar runs down the room — the cold press and two centrifugal juicers, the blender station, a chilled display of pressed bottles, a fruit theatre of crates and a tender-coconut station — with a stone counter and the till facing the gallery, a wall of lit shelving with bottles and glassware behind it, and a run of bar stools along the window.',
        ['White metro tile, pale terrazzo and brushed brass', 'Cold press, centrifugal juicers, blenders and a chilled bottle display', 'Fruit theatre in timber crates; tender-coconut station', 'Bar stool seating along the glass'],
        ['Choose a juice, smoothie or bowl and order at the counter', 'Chilled display, the till drawer and the entrance doors work', 'Bar lighting on its own switch'],
      ],
      snacks: [
        'The Tiffin Room, a Hyderabadi and South Indian snack house: a terracotta and teak room with a chequered terrazzo floor behind a glass front. The open kitchen runs along the back — the dosa tawa, the idli steamer, the samosa and chaat counter and the fryer under a stainless canopy — with a heated display of snacks and a sweet case along the serving counter, the filter-coffee station and the till at the end, and brass tiffin carriers stacked on the back wall. Café seating with cane chairs and marble-topped tables fills the front of the room.',
        ['Chequered terrazzo floor, terracotta tile and teak joinery', 'Dosa tawa, idli steamer, fryer and chaat counter under a stainless canopy', 'Heated snack display, sweet case and filter-coffee station', 'Cane café seating with marble-topped tables'],
        ['Order snacks, chaat and filter coffee at the counter', 'The heated display, sweet case, till drawer and doors work', 'Kitchen and café lighting on a switch by the door'],
      ],
      dior: [
        'Dior\'s boutique, fitted out to the house\'s design: a deep fascia of Fior di Bosco marble carrying the name in backlit serif letters over bronze-framed glazing and a pair of glass doors with long bronze pulls, a display window either side of them (a champagne shelf unit of bags, a cap and sneakers on a cream cannage back; a mannequin). Inside, the Dior Oblique carpet in warm grey is inset in a Botticino stone border under a cream ceiling with a round lit cove over the salon; lit champagne shelving of bags runs along the walls, with a shoe wall, a hanging bay of ready-to-wear beside a tall mirror, a long oak display table, a round salon table under the cove, cream leather club chairs and the till. The façade glass to the avenue and the forecourt is lined with cannage-backed display windows of mannequins and bags on plinths.',
        ['Fior di Bosco marble fascia and pilasters; bronze-framed glazing', 'Dior Oblique carpet inset in Botticino stone', 'Champagne-framed lit shelving; cannage-backed display windows', '3.8 m cream ceiling with a round lit cove'],
        ['Entrance doors, the till drawer, the vitrine and the window access door all work', 'Display lighting on its own switch by the door', 'Display windows to the forecourt and the south avenue'],
      ],
      prada: [
        'Prada\'s boutique, fitted out to the house\'s design: a Nero Marquina fascia and pilasters with the name in pale steel letters over black-steel framed glazing and glass doors, a lit display window either side. Inside, under a great oval of mint-green knife pleats hung below the ceiling (its inside lit pale green, the name across its far end, a line of light at its foot), lit shelving of bags runs down both long walls over Statuario counters with cream chairs tucked under them and cream fluted panels in grey frames above; at the back a lit alcove with a white plinth of blossom branches stands between two glazed vitrines, with deep green pleated curtains in the corners. The floor is Nero Marquina in big slabs, with a round pastel floral rug under the oval carrying a pleated mint pouf, pleated side tables each with a bag, and two bouclé armchairs; a tall vitrine and the till stand inside the entrance.',
        ['Nero Marquina fascia, pilasters and floor', 'Oval pleated ceiling feature with a lit soffit', 'Lit shelving over Statuario counters; cream fluted wall panels', 'Pleated mint seating on a floral rug'],
        ['Entrance doors, the till drawer and the vitrine doors all work', 'Display lighting on its own switch by the door', 'Display window to the south avenue'],
      ],
      starbucks: [
        'Starbucks, fitted out from the brand\'s autumn store design: a dark walnut fascia carrying the lit siren and the name over black-steel framed glazing, the glass doors folded back while it trades. Inside, the counter runs across the back under seven backlit menu boards on white-painted brick, with white cups on oak shelves over the back bar: the till, a curved-glass pastry case of the day\'s bakes, two super-automatic espresso machines facing the baristas and the hand-off under its lit sign; behind them the batch brewer, grinder, nitro cold brew tap, hand sink, milk fridges, syrups and blenders. The left wall is board-marked concrete with oak and black-steel merchandise shelving (mugs, tumblers, cold cups, whole beans), an autumn mural and the round lit siren; oak high tables with oak-seated stools stand along it, in the middle and along the curved glass to the forecourt. A canopy of red and orange maple leaves hangs from the black battened ceiling over the entrance with the great siren in it, and leaves lie fallen on the pale polished concrete floor; chrysanthemums and pumpkins dress the tables, the counter and the floor.',
        ['Dark walnut fascia; lit siren and name', 'Pale polished concrete floor, granite setts at the door', 'Black open ceiling with a timber batten grid and track lighting', 'White-painted brick, board-marked concrete, oak and black steel', '14 seats at high tables'],
        ['Espresso machines brew and steam, the grinder grinds, the brewer and cold brew tap pour, the blenders blend, the till rings up', 'Entrance doors, counter gate, fridge and cabinet doors, pastry case doors, cash drawer and blender hoods all open', 'Café lights and menu boards on two switches by the door', 'Every machine, table, stool, menu board and product explains itself when tapped'],
      ],
      apple: [
        'The Apple store beside the main entrance, fitted out from the reference: a pale aluminium fascia with the lit Apple logo over frameless glass and glass doors folded back. Inside, all white on dark grey porcelain: a long white service counter before the large wall screen ("iPhone 16 · Built for Apple Intelligence"), with the staff\'s MacBooks and an iMac for check-in and two oak stools; a white two-tier table of MacBook Air, AirPods Max, HomePod mini and AirPods Pro; two white drums, one of Apple Watch Series 10 on display pillows with an iPad Pro and an iPhone, one of the iPhone 16 and 16 Pro family on their stands round AirPods Max; and the accessory wall of white shelves on a pale grey back with cupboards under it. The ceiling is white with long recessed light lines, square air grilles and downlights; the curved glass corner to the forecourt is left clear.',
        ['Dark grey porcelain, 600 × 1200 mm tiles', 'White solid-surface tables and counter, shadow-gap plinths', 'Recessed linear lighting', 'Wall screen, 2.7 × 1.0 m'],
        ['MacBook lids and AirPods case lids open and close; iPhones and iPads wake and step through their screens; each Watch tries another band; HomePod minis play; the iMac switches apps; the wall screen changes film', 'Doors, cupboards and the counter drawers open', 'Store lights and the wall screen on two switches by the door', 'Every device, table, stand and accessory shelf explains itself when tapped'],
      ],
      cosmetics: [
        'Rosé Atelier, a beauty boutique fitted out to its own design: a blush limewash fascia with the name in brass over brass-framed glazing and glass doors. Inside, a round blush column wrapped by curved shelves (each lit along its edge, a sage ring at the top) stands over a curved sage cabinet with a marble top, holding fragrance, its boxes and the house\'s ceramics. The makeup bar is a cream table on an arch and a drum, set with lipsticks in a tiered stand, glosses, open palettes and compacts, mascaras, liners and concealers. Along the back, floating cream shelves (the top one blush and wavy) hold the skincare ritual, fragrance, foundations in six shades and gift sets over blush drawer cabinets that wrap the corner, with a nail bar of twelve colours. A round mirror hangs over a blush cabinet of pampas, and a round blush consultation counter with a marble top carries the fragrance testers, lipstick testers, a shade finder and a lit vanity mirror. Above is a cream ceiling with an organic lit recess, opal globe pendants on brass and track spots; below, cream terrazzo with a warmer circle inlaid in brass round the column, a round jute rug, a monstera and ferns in white planters.',
        ['Blush and cream limewash plaster', 'Cream terrazzo floor with a brass-inlaid circle', 'Organic recessed ceiling with a lit cove', 'Blush lacquer cabinetry, Statuario tops, brass details', 'About 90 products, each with its own card'],
        ['Fragrance testers spray, lipstick testers twist up, the shade finder matches a shade, the vanity mirror and wall mirror light', 'Every drawer, compact and palette lid opens; the doors open', 'Boutique lights and display lighting on two switches by the door', 'Every product, counter and display explains itself when tapped'],
      ],
      perfume: [
        'Maison Sakura, a parfumerie fitted out from the reference: a burgundy fascia with the name in brass over brass-framed glass doors under an arched fanlight. Inside, a deep burgundy padded arch frames a blush plaster barrel vault with fine brass arcs and a hidden cove light, and a cherry tree in pink and pale blue blossom rises from a round planter by the door and spreads under the vault. Down the left, a burgundy wall of three lit arched niches (Pour Elle, Pour Lui, Pour Tous) with glass shelves on brass over drawers; on the right, a curved two-tier burgundy counter with a white ledge and a white top, lit along its foot, carrying the tester tray, blotters, blossom in a vase, featured bottles on white risers, the discovery set and the till, with two lit niches of gift sets and boxed fragrance behind it. At the back, the prestige cabinet of extraits behind brass-framed glass doors in a great arched niche between two narrow lit niches, the house\'s emblem above it. White limestone floor in small tiles.',
        ['Blush limewash vault and walls; burgundy lacquer and velvet; brass', 'White limestone floor; white solid-surface counter tops', 'Twelve fragrances in eleven bottle types: EDP, EDT, extrait, travel sprays, oils, body mists', 'Gift sets, coffrets and an eight-vial discovery set', 'About 120 products, each with its own card'],
        ['Testers spray; featured bottles lift and turn when tapped', 'The cabinet\'s glass doors, the discovery set\'s lid, every drawer and the entrance doors open; the till rings up a sale', 'Parfumerie lights and display, cove and tree lighting on two switches by the door', 'Every product, display and fixture explains itself when tapped'],
      ],
      dessert: [
        'A pâtisserie kiosk standing free in the gallery where G-05 was, built from the reference: one flowing form in mirror-polished stainless steel, a thick rolled lip running up the left, over the top as a canopy and down the right, with a tall tail sweeping up beside it. Inside the lip, a glowing satin-champagne hollow with oval rings of light in its canopy, white floating shelves lit along their edges (glass canisters of cookies, meringues and amaretti, ribboned gift boxes, a macaron tower, loaf cakes) and the name in lit letters. Along the front, a rounded steel counter with a line of light under its white top and a curved glass pâtisserie case of macarons, éclairs, tartelettes, cake slices, cupcakes and croissants, with whole tarts, a fraisier, a Forêt Noire and a rose entremets behind; a cake under a glass cloche, a second macaron tower and the till on top, all on a low honed-stone plinth lit along the counter\'s foot. Beside it, against the marble wall, a seating area: a channel-tufted mushroom-velvet banquette on a polished steel kick, three Statuario tables on steel pedestals, cream bouclé tub chairs, opal globe pendants and a ficus.',
        ['Mirror-polished stainless shell and counter; satin champagne niche; white solid-surface tops; honed stone plinth', 'Curved low-iron glass pâtisserie case, lit', 'Fifteen kinds of dessert on show, each made to size', 'Seating for six on the banquette and three tub chairs'],
        ['Every dessert has a card with its price; choose how many and add it to the order, then pay at the till', 'Glass cloches lift off the cakes', 'The kiosk, banquette and chairs explain themselves when tapped'],
      ],
      decor: [
        'Aurum Home, a home décor house fitted out from the reference: a black steel fascia with the name in brass over brass-framed glass doors between walnut pilasters. Inside, wide light-oak boards under a charcoal ceiling with black tracks of spots. Down the left, walnut slat panels either side of a deep green lime-plaster wall lettered in brass ("Design your space, reflect your style"), washed with light from above, and a walnut credenza before it lit along its foot, dressed with pampas in a hammered brass amphora, a brass column lamp, brass bottles, a fluted vase and frames; in front, a cream sofa with emerald damask and gold satin cushions and a round Nero Marquina table on a brass hoop frame, on a grey rug. In the middle, a two-tier white lacquer table on brass with a great urn of white blooms, an orb lamp, black and gold vases and lanterns, cushions and lanterns below. At the back, a walnut dining table on brass with cream chairs under three amber glass bell pendants, a round brass mirror, a black étagère of glass shelves of sculpture and ceramics, a Roman wall clock. The right wall is black steel shelving with lit white shelves, every piece given its space; brass floor lanterns and pampas in a mercury floor vase at the back, a fluted walnut cash desk with a marble top by the door.',
        ['Light-oak boards; walnut slats; green lime plaster; charcoal ceiling', 'Black steel shelving with lit lacquered shelves; white lacquer and brass display table', 'About 60 pieces: ceramics, glass, brass, lamps, lanterns, sculpture, frames, cushions, boxes, flowers and plants', 'Sofa, dining set, credenza, mirror and clock from the house\'s furniture'],
        ['Every piece has a card (category, material, size, colour, price) and turns in 3D; add it to the bag and pay at the desk', 'Table lamps switch on and off at their shades', 'The credenza\'s doors and the desk\'s drawer open; the clock tells the time', 'Shop lights and display lighting on two switches by the door'],
      ],
      women: [
        'Maison Verde, a women\'s clothing boutique fitted out from the reference: a sage-green fascia with the name in brass over brass-framed glass doors, a dressed mannequin in each window. Inside, sage-green walls under an open white ceiling of beams, round ducts and black tracks of spots. At the back, a great cream niche with rounded shoulders, lit from above, holds a brass rail of six dresses (a terracotta wrap midi, a forest chiffon maxi, a sage pleated midi, a rust belted shirt dress, an emerald satin slip, a clay halter midi) under the "Exclusive offers" poster between two shelves of silk scarves; beside it the narrow round-headed "Verde Trends" arch with shelves of folded knits. Down the right, a long lit cream arcade on a low step: brass-and-glass shelving of folded knitwear, tees, denim, shirts and trousers, then rails of dresses, shirts, cardigans and skirts. Down the left, two cream arched niches of rails (blouses, shirts and tops; a blazer, wide-leg trousers, jeans, skirts and a chanderi kurta set) with an arched brass mirror between. In the middle, white-and-gold nesting tables, terracotta poufs and mustard shell chairs; nearer the door, rounded green velvet armchairs, a round tufted ottoman and a bouclé pouf. Oak chevron parquet at the back, polished cream resin towards the door; the cash desk inside on the right.',
        ['Sage-green walls; cream arched niches and a lit arcade; open white ceiling', 'Oak chevron parquet; polished cream resin', 'Brass rails and brass-and-glass shelving', 'About 25 garments on rails in two or three colours each, folded knitwear, denim, tees and shirts, two dressed mannequins'],
        ['Every garment has a card (fabric, colours, sizes, price), turns in 3D and can be shown in its other colours on the rail', 'Add pieces to the bag in your size and pay at the desk', 'The window mannequins\' outfits change colour too', 'Shop lights and display lighting on two switches by the door'],
      ],
      bags: [
        'Gucci\'s handbag boutique, fitted out from the reference: an emerald fascia with the name in brass over brass-framed glass doors to the rear gallery and a brass-mullioned glass side to the east spine. Inside, emerald green walls built out and cut by tall round-headed niches down both sides, each lined in bronze and lit within: a cabinet of garden-rose print doors framed in brass at its foot, wooden shelves above lit along their edges, a bag or two to each; over them a second tier of blind arches traced in brass. At the back, a tall green archway with the season\'s campaign on a screen and the name above in brass, a plinth of bags before it; a glazed vitrine of evening bags in the arch to its left, an olive tree in the arch to its right. The ceiling is white, its middle a mirrored coffer ringed with light. On big warm stone tiles and a green rug, a semicircular channel-tufted sofa, half green velvet and half mustard, wraps a smoked-glass table on a rose-print drum, with a mustard pouf, a coral curved bench and an olive tree in a fluted green planter by the door.',
        ['Emerald walls with bronze-lined lit niches and brass arches', 'Rose-print cabinet doors in brass; a glazed brass vitrine', 'Mirrored ceiling coffer with a cove of light; stone floor, green rug', 'Twelve bags (top-handle, shoulder, tote, camera, hobo, clutch, mini, bowling, bucket, quilted chain, minaudière, raffia), each in two or three colours'],
        ['Every bag has a card (line, leather, size, price), turns in 3D and can be shown in its other colours on the shelf', 'Bag flaps lift when tapped; the cabinets and the vitrine open', 'Add bags to your selection and pay at the till in the first niche', 'Shop lights and niche lighting on two switches by the door'],
      ],
      men: [
        'Atelier Noir, a menswear store fitted out from the reference: a black lacquer fascia with the name in pale gold over black-steel framed glass doors, a dressed mannequin in each window. Inside, everything is black (matte black walls, a black open ceiling with a fine black grid) over a pale polished concrete floor. Hundreds of warm filament bulbs hang on fine cords at every height, strings of bulbs are swagged along both walls, and great round mirrors in thin brass rims hang tilted from rods, catching the rails below. Long black rails run down both walls (tailoring, overcoats and kurtas on the left; knitwear, polos, tees, chinos, trousers and jeans on the right), a rail of coats crosses the back between two bare white branch trees strung with lights, and four freestanding black rails of suits, blazers, outerwear, shirts and trousers stand in the middle. By the door a long black table carries folded knitwear in rows; at the back, an oak table of folded shirts and chinos. A full-length mirror and a cognac leather bench on the left wall; the cash desk inside on the right.',
        ['Matte black walls and ceiling grid; pale polished concrete floor', 'Filament bulbs on drop cords, swagged bulb strings, hanging round mirrors in brass', 'Black steel wall and freestanding rails; a black lacquer table; an oak table', 'About 70 garments: suits, blazers, a velvet dinner jacket, overcoats, a trench, a suede jacket, shirts, polos, tees, knitwear, chinos, flannels, selvedge jeans, silk kurtas'],
        ['Every garment has a card (fabric, fit, colour, sizes, price) and turns in 3D', 'Garments on the freestanding rails and the window mannequins show their other colours', 'Add pieces to the bag in your size and pay at the desk; the desk drawer opens', 'Shop lights and the bulbs on two switches by the door'],
      ],
      kids: [
        'Little Bloom, a children\'s clothing boutique fitted out from the reference: a blush fascia with the name in white over white-framed glass doors, a dressed child mannequin in each window. Inside, soft pink plaster walls under a white ceiling with a deep crown moulding and white skirtings, a white candle chandelier hung with crystal beads, and pale grey-washed oak boards. At the back, an arched window of white mullions and a fan light glows over a pink chest of eight drawers with a lamp, flowers and pink boxes, low white rails of little clothes either side and white shelving of folded clothes in the corners. Down both sides run long white rail units at a child\'s height, hung with pastel tees, polos, bodysuits, smocked and floral frocks, tulle party dresses, blouses, skirts, shirts, a velvet blazer, kurtas and jackets; white open shelves of folded babywear and framed rabbit prints on the left, two tall arched windows on the right. In the middle, a round button-tufted blush pouf on a cream rug, with flowers, a folded swaddle set and a soft bunny. An arched mirror at a child\'s height and a velvet bench on the left; the cash desk on the right.',
        ['Pink plaster walls, white mouldings, crystal candle chandelier', 'Arched windows (lit), white rail units and shelving at a child\'s height', 'Pale oak floor, cream tufted rug, blush velvet pouf and bench', 'About 40 garments for babies to 10-year-olds, in two or three colours each, plus folded babywear, tees and knits'],
        ['Every garment has a card (age, fabric, colours, sizes, price), turns in 3D and shows its other colours on the rail', 'The window mannequins change colour too', 'Add pieces to the bag in a size and pay at the desk; the chest\'s drawers and the desk drawer open', 'Shop lights and the chandelier, windows and lamp on two switches by the door'],
      ],
      watches: [
        'The Rolex boutique, fitted out from the references: a dark fascia on both fronts carrying the green serif name lit under the yellow crown, over tall glass in bronze mullions; a dark walnut portal beside the door with the crown and name backlit in white, and a bronze geometric lattice on the door\'s other side. At the corner window, malachite-green wave panels lit with points of light stand behind the glass, watches on bronze ledges before them. Inside, under a dark olive ceiling of downlights, the great lit green wave wall in its bronze frame carries the crown and name in gold; before it the long consultation table (a bronze frame, a shagreen top, a glazed display box whose lid lifts), two teal velvet bucket bar stools and two amber glass bell pendants on brass canopies, on a beige carpet bordered in bronze. Down the right, travertine with a framed study of the Oyster, then three lit walnut niche showcases over cabinets of drawers and doors; in the far corner the curved cream reception counter with a travertine top, lit along its foot, under a raised white ceiling ringed with light. Cream large-format tiles underfoot.',
        ['Lit malachite-green wave walls in bronze; dark olive ceiling; raised white cove over the counter', 'Bronze and shagreen consultation table with a glazed display box; teal velvet bar stools; amber glass pendants', 'Walnut niche showcases over drawers and cupboards; travertine; curved cream lacquer counter', 'Twenty-nine watches across eleven models (Submariner Date, GMT-Master II, Cosmograph Daytona, Datejust 41, Day-Date 40, Lady-Datejust, 1908, Explorer, Sky-Dweller, Yacht-Master, Oyster Perpetual), each modelled to size: case, bezel, dial with applied indices and hands, crystal, crown, bracelet link by link or strap'],
        ['Every watch has a card (reference, case, movement, bracelet, price) and turns and zooms in 3D', 'Each shows its other dials and metals in place on the shelf', 'Reserve watches for a viewing in your wrist size and confirm at the reception screen', 'The display box lid, the showcase drawers and doors and the counter drawers open', 'Boutique lights and the display lighting on two switches by the door'],
      ],
      tims: [
        'Tim Hortons, fitted out from the reference: a red fascia carrying the wordmark lit in white over black-framed glass, a round red projecting sign at the corner, glass doors folded back. Inside, a long counter in the house red with a fluted front under a white solid-surface top that runs round its end as a bar with three oak stools; on it the till, a black espresso machine, the curved-glass case of doughnuts (Boston Cream, Honey Dip, Chocolate Dip, Strawberry Vanilla, Old Fashioned, Apple Fritter), muffins, cookies, bagels and Timbits, and the pick-up end under its order-status screen. Behind, on white square tile, the back bar (twin brewer, grinder, the Iced Capp machine, tea urn, a second espresso machine, fridges and cupboards), four portrait digital menu boards, oak shelves of mugs and tins and the round red sign; oak merchandise shelving at the far end. The outer walls are lined with vertical oak battens that sweep round the building\'s curved corner, and on them the giant red-and-white striped maple leaf with the wordmark in white neon. Overhead a diagonal grid of oak beams with boarded coffers and a downlight in each, and a great rounded-rectangle ring of light over the counter. Warm white porcelain underfoot, two red queue lines along the counter, oak boards along the batten wall; oak café tables and chairs, a cognac leather banquette and a self-serve condiment station.',
        ['Fluted red lacquer counter with a white solid-surface top and bar return; white square tile; vertical oak battens round the curved corner', 'Diagonal oak coffered ceiling with downlights; suspended LED ring light; slim black pendants', 'Twin brewer, Iced Capp frozen dispenser, two super-automatic espresso machines, grinder, tea urn, under-counter fridges', 'Doughnuts, Timbits, muffins, cookies, bagels, wraps and a sandwich modelled to size; hot cups in the house red, iced cups, tins, mugs and tumblers'],
        ['Four menu boards open the menu: add items to an order and pay at the till; the pick-up screen then shows the order being made and ready', 'Every doughnut tray, bake, drink and merchandise row has a card with packs or sizes and a model to turn', 'Espresso machines brew, the brewer fills its servers, the Iced Capp machine pours, the grinder grinds', 'Case doors, fridges, cupboards, cash drawer, condiment station and counter gate open; chairs and stools pull out', 'Café lights and the signs, screens and ring light on two switches by the door'],
      ],
      salon: [
        'Aurelle, a women\'s salon fitted out from the reference, a room in one blush plaster with cream lacquer, champagne gold and peach velvet. Along the right wall a long floating cream vanity with a row of drawers and a pedestal, three arched mirrors in thin gold rims washed by warm light from behind, and three peach velvet tub chairs on gold hydraulic columns, footrings and star bases; between the mirrors, carved in the plaster, the great relief of a woman in profile, eyes closed and a hand at her jaw, her hair flowing back across the wall and over the ceiling in waves, with flowers in it. Beige marble underfoot, downlights between the ceiling waves. By the door a cream reception desk with a marble top, the booking tablet and the card terminal; a velvet waiting bench and two lit arched niches of the house range on the left wall; two backwash units with ceramic basins and reclining velvet seats at the back, rolled towels on a shelf above.',
        ['Blush lime plaster with a sculpted figure relief and a wave relief ceiling', 'Floating cream lacquer vanity with drawers; arched backlit mirrors in champagne gold', 'Peach velvet hydraulic styling chairs; backwash units with tilting ceramic basins', 'House range of hair and skin care modelled to size: shampoo, conditioner, mask, oil, serum, spray, cream, salon-size and colour'],
        ['Book a service at the reception tablet, any station or a backwash; add products from the niches; pay at the card terminal', 'Chairs rise and fall on their pedals; backwash seats recline and the showers run', 'Each mirror light has its touch sensor; ten vanity drawers and the niche cupboards open', 'Every tool and product has a card with a model to turn', 'Salon lights and the mirror, niche and screen lights on two switches by the door'],
      ],
      playstation: [
        'The PlayStation store, fitted out from the reference: a dark showroom under an open black ceiling of trusses and track spots, blue neon loops hung through it and three lit PlayStation symbols in a row from the door, a cluster of chrome dome pendants on jointed arms over the long island. Ahead, the navy feature wall with the lit PS5 sign over two 85" BRAVIA screens and the long black demo counter under them, edged in blue light, with PS5 consoles, DualSense controllers and the week\'s games. On the left the stadium-ended island with a pale top ringed in blue light: INZONE monitors with consoles and controllers, the PS5 Pro and DualSense Edge, PS VR2 and PlayStation Portal; behind it a lit product wall of controllers, headsets and games over drawers. On the right the round island of DualSense controllers in every colour around a Portal, the glass showcase of Sony headphones, earbuds, ULT speakers and the Alpha 7 IV, and the pay desk. Polished blue-grey concrete underfoot.',
        ['Open black ceiling with box trusses and track spots; blue neon loops; lit PlayStation symbols', 'Navy feature wall with lit PS5 sign and two 85" BRAVIA screens; black demo counter with blue light line', 'Stadium and round islands with pale tops ringed in blue light; chrome dome pendants', 'Devices modelled to size: PS5 Slim and Pro, DualSense in six colours and Edge, PS VR2, Portal, PULSE Elite and Explore, WH-1000XM5, WF-1000XM5, ULT FIELD 1, Alpha 7 IV, INZONE M9, game cases'],
        ['Every product has a card with price and specifications and a model to turn; colours on the controllers and XM5', 'Add products to the bag or to a comparison of up to three; the pay desk screens show both and take payment', 'Console power buttons wake the screens; the controllers\' PS buttons step through the demos; screens, monitors and Portal respond to taps', 'Headphones and speakers switch on, the camera takes a picture; showcase glass doors and drawers open', 'Store lights and the neon, signs and screens on two switches'],
      ],
      aesh: [
        'Aesh Beauty & Cosmetics, fitted out from the references. Outside, a fascia of lilac marble veined in violet with the name lit in white and a pink glow and LUXURY CURATION beneath, over glass in slim gold frames between lilac marble pilasters. Inside, pink-lilac glitter walls, white terrazzo with pink chips, and a white ceiling whose raised tray glows pink round the cascading crystal chandelier. Along the left wall, gold-framed lit glass shelves before pink-lit backs hold skincare, foundation, fragrance, gloss, nail colour, powders and brushes, over lilac lacquer drawers with a white marble top carrying three black tester units of lipsticks, eyeshadow quads and complexion swatches. Ahead, a wall of gold chamfered frames with lit campaign pictures and products round the great lit panel "Aesh · Beauty & Cosmetics", the white marble cash counter with gold trims before it. On the right, the lilac makeup vanity with two arched gold mirrors lit round their edges and pink velvet bar stools; in the centre, the three-tiered island in fluted white marble and gold.',
        ['Pink-lilac glitter walls; white terrazzo; raised ceiling tray with pink cove light', 'Cascading crystal chandelier (three gold rings, over two thousand crystals)', 'Gold-framed lit shelving over lilac drawers; gold chamfered feature wall; white marble cash counter', 'Products modelled to size: lipsticks, glosses, foundations, powders, palettes, mascaras, nail colours, serums, creams, toners, cleansers and fragrance'],
        ['Every display has a card with shades or sizes and a model to turn, and adds to the bag; pay at the counter\'s screen or terminal', 'Book a makeover at the vanity; join the Aesh Circle at the lit panel for 10% off', 'Eight drawers in the shelving base, the vanity drawers and the island\'s cupboards open; the stools pull out', 'Mirror lights on touch sensors; store lights and the chandelier, shelves and signs on two switches'],
      ],
      ck: [
        'Calvin Klein, fitted out from the reference: a pale grey fascia with "Calvin Klein" lit in white over full-height glass in fine silver frames and an open entrance, the campaign lightbox just inside the glass. Inside, light oak planks and white walls under a white ceiling crossed by black tracks of spots and round diffusers. Before the door, the display table, a light oak top on white cubbies of folded jeans, tees and sweatshirts with boxed Modern Cotton trunks, and a chrome rail of white shirts; chrome rails stand free either side of a clear aisle, and white wall bays run down both sides, clothes hung under shelves of folded stacks, boxes and torso forms. Two mannequins in the window, black plinths of bags and caps, a black torso on its plinth before a lit panel in the curved corner, the campaign screen high on the north wall, the cash desk by the door, and three fitting rooms behind the back wall under the grey wordmark.',
        ['Light oak planks; white walls and ceiling; black track spots and round diffusers', 'Oak-topped white cubby table; free-standing chrome rails; white wall bays with shelves', 'Garments cut and hung to size: tees, shirts, polos, sweatshirts, trucker jackets, overcoats, jeans; folded stacks; underwear boxes; bags, belt and caps', 'Three fitting rooms with benches and full-length mirrors'],
        ['Every garment, stack, box and accessory has a card with sizes, colours and price, and a model to turn', 'Faced garments and the window mannequins change colour', 'Add to the bag and pay at the cash desk\'s screen or terminal', 'Fitting room doors, wall-bay and desk drawers open', 'The lightbox and screen step through the campaign; store lights and the screens on two switches'],
      ],
      paw: [
        'The PAW Patrol toy shop, fitted out from the reference: a warm room of pale oak and white plaster under a deep rounded bulkhead lit in its cove, on warm microcement. Ahead, the recessed oak alcove with the PAW Patrol shield carved tone on tone in its back panel over two lit shelves of plush pups (the big ones above, a row of smaller ones below) and the rescue vehicles on its low cupboard; tall oak shelving units with rounded edges either side, of plush, boxed pups and a teddy. On the left the round two-tier oak table, big plush pups on its top and boxed pups in its lower tier, light glowing from under its base, and a low oak shelf of puzzles, the Lookout Tower and figures; on the right the curved oak counter lit at its foot, with a vase of olive branches, a dish of mystery boxes and the till.',
        ['Pale oak alcove, shelving units, round table and curved counter, LED-lit; white plaster ceiling with rounded bulkhead and cove light; microcement floor', 'Plush pups made as the real ones: Chase, Marshall, Skye, Rubble, Rocky, Zuma and Everest in uniforms, hats and pup tags, in three sizes', 'Rescue vehicles, window-boxed plush and figures, puzzles, the Lookout Tower playset, mystery boxes, a teddy'],
        ['Every plush, box and vehicle has a card (character, age, sizes, price, a model to turn) and adds to the bag; pay at the till, with gift wrapping', 'Squeeze the big pups on the table; roll the vehicles in the alcove', 'Cupboards in the alcove and units, drawers in the counter and the low shelf open', 'Shop lights and display lighting on two switches'],
      ],
      gadget: [
        'ELECTRONIC X, fitted out from the reference: a black fascia with ELECTRONIC in white and the X lit blue, glass either side of a wide open entrance. Inside, an open black ceiling of beams with linear LED strips and black track spots, over polished light grey porcelain. On the left, a tall digital poster of iPhone 15, two lit ACCESSORIES walls of packs on hooks over white drawer bases, and the beats wall of headphones. Ahead, the SAMSUNG wall of QLED and Neo QLED screens over a counter with a soundbar, a lit column of smart speakers and earbuds, and the SONY wall of four BRAVIA screens over a counter of WH-1000XM5 headphones. In the middle four white-topped black demo tables with lit front panels: iPhone 15 and iPad Air; Galaxy S24 Ultra with two MacBook Airs; Apple Watch Series 9 and iPads; the BOSE table of QuietComfort Ultra headphones and earbuds. On the right the BOSE plinth by the door, a promotion screen on the wall and the cash counter at the back.',
        ['Open black ceiling with beam grid, linear LED strips and track spots; polished porcelain floor', 'White-topped black demo tables with lit panels; lit pegboard accessory walls; brand walls for Samsung, Sony, beats and Bose', 'Devices modelled to size: iPhone 15, Galaxy S24 Ultra, iPad and iPad Air, MacBook Air, Apple Watch Series 9, headphones and earbuds, Samsung and Sony TVs'],
        ['Every device and accessory has a card (brand, specifications, storage or size options, price, a model to turn) and adds to the bag; pay at the cash counter by card, UPI or EMI', 'Phones wake and step through their screens; laptop lids open and close; headphones switch on; every TV and screen steps through its demos', 'Drawers in the tables, the accessory walls and the counter open', 'Store lights and the screens and signs on two switches'],
      ],
      menSalon: [
        'GRANITE, a men\'s grooming studio fitted out from the reference: a room cut from pale hand-split limestone under an open pale ceiling with white track spots, on grey-beige terrazzo. On the right the stone wall with three tall pebble-shaped mirrors, each ringed with warm light, a floating dark walnut slab on a rough stone corbel below each one, and three barber chairs in ivory bouclé on square brushed-brass bases. On the left the stone opposite, with six lit oak-lined niches of the house range in black and white over a stone bench with bouclé cushions, and the stone reception desk at the door. At the back two backwash units, the tool trolley and the UV sterilizer.',
        ['Hand-split limestone walls, terrazzo floor, open pale ceiling with track spots', 'Organic LED-ringed mirrors, floating walnut counters on stone corbels', 'Hydraulic barber chairs in bouclé and brushed brass; backwash units; tool trolley with UV sterilizer', 'Clippers, razors, scissors, combs, dryers, dusters and the GRANITE range of pomade, clay, beard oil and balm, shampoo, conditioner, aftershave and shaving cream'],
        ['Book a haircut, fade, beard trim, hot towel shave or treatment at the reception tablet or at any chair; pay at the card terminal, with an optional tip', 'Chairs rise on their pedals and recline on their levers; mirror lights have touch sensors', 'Counter and trolley drawers and the sterilizer door open; its UV lamp switches; backwash showers run and seats recline', 'Every product and tool has a card with a model to turn; studio lights and mirror and niche lighting on two switches'],
      ],
      sport: [
        'adidas Sportswear, fitted out from the reference: a white store under a great swooping ceiling, its edge stepped in lit bands of navy, blue and pale blue round an open black ceiling hung with curved white slats and a ring of light, on large pale grey porcelain. On the left the navy wall: SPORTSWEAR in white over black open shelving of shoes and a rail of hoodies, a white stepped shoe stand, the badge lit on a navy pilaster, a bay with the campaign screen and shelves of caps, bags and bottles over cupboards, and at the back a long rail of track tops and pants by a shelf wall of runners. In the middle a white two-tier sneaker table on a black frame and a black rack of hoodies and track tops; on the right grey button-tufted benches, a torso form, a white column with the round badge and a wall rail of jackets; the cash counter and two mannequins before tall windows at the back.',
        ['Pale grey polished porcelain floor; white plaster with a stepped navy, blue and pale-blue swoop round an open black ceiling of white slats', 'Navy wall with black steel open shelving, white display tables, grey upholstered benches', 'Track tops, hoodies, tees, track pants, joggers and shorts with the 3-Stripes; Samba, Gazelle, Stan Smith, Forum, Campus, Ultraboost, Adizero and Supernova; bags, caps, socks and bottles'],
        ['Every garment, shoe and accessory has a card (category, material, colours, sizes, price, a model to turn) and adds to the bag; pay at the counter by card, UPI or wallet', 'Pieces on the rack and pairs on the sneaker table change colour; the mannequins add their whole look', 'The campaign screen steps through its campaigns; the cupboards and the cash drawer open', 'Store lights and the ceiling bands, screen and signs on two switches'],
      ],
      books: [
        'FOLIO, a bookshop fitted out from the reference: under a ceiling of mirror-polished, water-rippled stainless steel hangs a great round soffit of fluted oak with a lit well at its heart, over polished black granite inlaid with brass arcs. On the right a full-height wall of oak shelves lit along every shelf, books spine-out between brass bookends, face-out on stands and in stacks, the genres on brass plates, and art-toy figures in acrylic cases in the window bay. In the middle the round fluted oak counter of new titles with a second tier on a post; a small drum of magazines, notebooks and pencils in the corner window. At the back a fluted oak wall cut by a tall arch holds a lit grid of oak cubbies over the checkout counter and the bestseller screen, a leather reading chair beside it.',
        ['Water-rippled mirror-polished stainless steel ceiling; fluted oak soffit with a lit well', 'Polished black granite with inlaid brass arcs', 'Oak shelving with LED lines and stock drawers; fluted oak drums with brass rims; fluted oak arch wall and counter', 'Fifty titles with their own covers: fiction, Indian writing, science and ideas, business, self-development, technology, academic, art and photography, children\'s, comics; magazines, journals and notebooks; designer art toys'],
        ['Every book has a card (author, genre, publisher, description, size, price) with a 3D model to turn; choose paperback or hardcover and add it to the bag; pay at the counter, gift wrapped if you like', 'The bestseller screen steps through its lists; each section plate lists its titles', 'Stock drawers under every bay and the cash drawer open', 'Shop lights and the shelf and soffit lighting on two switches'],
      ],
      lv: [
        'Louis Vuitton\'s flagship, units 2-01 and 2-02 combined into one boutique of about 160 m² with no partition between them, fitted out from the reference. Outside, a band of pale limestone over a fascia of dark walnut panels with the LV initials lit in gold, a wide open entrance between walnut pilasters, a glass display box either side (a mannequin in a trench before Monogram trunks and a brass étagère of bags; a mannequin in silk with the Horizon case and the Pochette Métis), each before a lit panel of the Monogram flower, and dark Monogram canvas on the outer pilasters. Inside, polished cream marble under a cream ceiling with a great recessed coffer ringed in light and black tracks of spots, walnut panelling all round. Ahead, the round table on its satin-brass drum with a cream marble top of bags round white orchids; on the left the salon of two cognac leather sofas facing over a walnut table on a pale rug, and the ready-to-wear on a brass rail round the building\'s great curved corner, with the Courrier trunk, the Horizon and the Keepall on a travel plinth; on the back wall lit walnut niches of bags, small leather goods and shoes either side of a tall arched mirror and a tree; on the right a brass and glass étagère over a walnut cabinet, a painting over a marble-topped console, the glass counter of belts, sunglasses, wallets and fragrance, and the cash desk.',
        ['Two units combined: about 11.4 × 14.1 m with the curved corner, one open entrance', 'Polished cream marble floor; walnut panelling; cream coffered ceiling with LED coves and track spots', 'Lit walnut niches, a satin-brass round table, a brass and glass étagère and counter, cognac leather sofas', 'Speedy, Alma, Neverfull, Capucines, Noé, Pochette Métis, Keepall; Zippy and Victorine wallets; Initiales belts; sunglasses; Imagination; LV Trainer, Major Loafer, Silhouette boot, pumps; Courrier Lozine and Cotteville trunks, Horizon 55; trench, overcoats, tailoring, knitwear, shirts and a silk dress'],
        ['Every piece has a card (line, material, size, colours, price, a model to turn) and adds to the selection; pay at the cash desk, to take or to be delivered', 'The bags on the round table change between Monogram, Damier Ebène, Damier Azur and Taurillon colours', 'Capucines and Pochette Métis flaps and the trunks\' lids lift; niche, cabinet, console, counter and desk drawers open', 'Store lights and the niche, coffer and sign lighting on two switches by the entrance'],
      ],
      music: [
        'Encore Music, an instrument showroom fitted out from the reference: an open black ceiling of steel beams, a duct and black spots on rods, with two great luminous panels in oak frames, over wide worn oak boards. At its heart a black column with "Music" in white neon script, ringed by a three-tier stepped display of black with oak edges where eighteen acoustic and electric guitars stand, on a round Persian rug with two oak cube stools, and a cloud of bronze and wood discs hung round it. On the left board-marked concrete with a digital piano, then rough stone with an oak ladder shelf of pedals, strings, headphones and microphones, a row of guitars and basses on stands, and the drum kit on its riser; on the right a black steel listening table with a turntable and records, warm wood panelling with a green-lit speaker plaque, a tree in a white pot, lit oak cubbies and the counter of oak and black steel grid; at the back the amplifiers, a half stack, a microphone, violins and ukuleles on the stone.',
        ['Open black ceiling, steel beams, luminous panels in oak frames, pendant spots', 'Worn oak boards; board-marked concrete, rough stone and wood panelling', 'Three-tier guitar display round a neon-lit column; Persian rug; hanging disc installation', 'Taylor, Martin, Gibson, Yamaha, Fender, Epiphone, Ibanez and Kala guitars, basses and ukuleles; Pearl drums; a Yamaha digital piano; violins; Marshall, Fender and Boss amplifiers; monitors, mixer, microphones, headphones, turntable, records, pedals and strings'],
        ['Every instrument has a card (brand, model, category, colours, specifications, price, a model to turn) with a demo you can hear, synthesised in the browser, and adds to the cart in a colour', 'The turntable spins and plays a record; the drums, piano, violins and amplifiers play demos', 'Pay at the counter by card, UPI or no-cost EMI; the counter drawers open', 'Store lights and the panels, neon and cubbies on two switches'],
      ],
      chanel: [
        'CHANEL\'s fragrance boutique, fitted out from the reference: a beige back wall with CHANEL in white over a long lit campaign panel, and below it three rounded bays lit white, "Parfums" with its shelves of fragrances, the wide centre window with a mirrored back, glass tiers of bottles and a double ring of brass before it, and "Body & Bath" with the white bottles of the bath line, each over a brass drawer. On the left the cash counter fluted in greige under a white top with its foot lit, a lit glass cabinet behind it and a brass lattice panel lit from behind; on the right the round display, a fluted drum on a brass base under a white top with testers, blotters, gift sets and white flowers, under a double ring of light. A greige ceiling crossed by suspended white light bars and a white track of spots, over polished white Calacatta marble.',
        ['Polished white Calacatta marble; beige panelled walls; greige ceiling with suspended linear lights and track spots', 'Three rounded lit bays and a lit campaign panel; a fluted counter and round display in greige, white and brass; brass lattice screens', 'N°5, N°5 L\'Eau, Coco Mademoiselle, Chance Eau Tendre, Gabrielle, Bleu de Chanel, Allure Homme Sport and Coromandel (Les Exclusifs), each bottle modelled to its real design; the bath and body line; boxes and gift sets'],
        ['Every bottle has a card (category, olfactive family, top, heart and base notes, sizes and prices, a model to turn) and adds to the bag; pay at the counter, gift wrapped with a camellia', 'Spray the testers on the round display to read how each scent unfolds', 'The bays\' drawers, the counter\'s drawers and the cabinet\'s glass doors open', 'Store lights and the bays, panel, ring and lattice lighting on two switches'],
      ],
      crown: [
        'Crown & Crust Artisan Bakehouse, fitted out from the reference: on the back wall an arched panel of white marble with its edge lit, the gold crown and CROWN & CRUST · ARTISAN BAKEHOUSE · LONDON on it, between navy cabinets of lit shelves of the house\'s navy tins, tea caddies, cake boxes, white canisters and herbs; a traditional two-group espresso machine in polished steel on the navy back counter under white marble, cups on its warmer; the menu on a navy board in a gold frame; a black-framed window. Before it the counter, navy and fluted with the gold crown on a moulded panel under white marble, with the till, the card machine and white roses, and the brass-framed pastry case of three lit glass decks of croissants, pains au chocolat, danishes, cinnamon swirls, cupcakes, choux, éclairs, tarts, macarons and scones; the celebration cake under its glass cloche. Three prismatic glass pendants on brass hang over the counter from a white ceiling with crown mouldings and a lit tray, over light oak herringbone. In the rest of the room a navy velvet banquette and marble bistro tables with navy chairs, a navy dado with a gold rail.',
        ['Light oak herringbone floor; white walls with crown mouldings; a lit ceiling tray', 'Arched white marble feature panel with a lit edge; navy lacquer cabinetry, fluted counter and brass-framed pastry case with lit glass decks; prismatic glass pendants', 'Fifteen bakes modelled from the dough up; a celebration cake; breads; the house\'s tins, caddies and boxes; a two-group espresso machine', 'Seating for 13 at the banquette and bistro tables'],
        ['Every bake, cake and tin has a card (description, allergens, price, a model to turn) and adds to the order; the menu board orders coffee and tea', 'Pay at the till, to eat in or take away', 'The espresso machine pulls two shots; the cloche lifts; the case\'s sliding doors, the cupboards and the chairs move', 'Bakehouse lights and the pendants, panel and shelves on two switches'],
      ],
      shara: [
        'SHARA Jewelry, a jewellery showroom fitted out from the reference: a U of counters in fluted cream with a line of light at their foot, white tops and glass vitrines of rings, earrings, bangles and bracelets on velvet trays, the backlit panel with the diamond and SHARA · JEWELRY at its head; behind it three lit arched niches of black velvet busts wearing the necklaces. Along the glass to the east spine a cream screen of arched openings with glass shelves of necklaces over cabinets of drawers; on the party wall full-height lit cream cubbies of black velvet boxes, each open on a piece, over cupboards. A cream ceiling with a lit coffer and downlights, the double gold ring chandelier, polished cream marble, small trees in the back corners.',
        ['Polished cream marble; cream walls; a cream ceiling with a lit coffer, a gold line and downlights; a double gold ring chandelier', 'Fluted cream counters with glass vitrines; lit arched niches; an arched screen of glass shelves; lit cream cubbies', 'Necklaces (diamond rivière, Lakshmi temple, polki kundan choker, solitaire pendant, layered chains, South Sea pearls); rings (platinum solitaire, halo, emerald cocktail, gold band); jhumkas, diamond studs, ruby drops; gold bangles, a diamond kada, a tennis bracelet'],
        ['Every piece has a card (metal and purity, stones, weight, sizes, price, a model to turn) and is added to the tray to try or buy; pay at the counter, with gold exchange', 'The boxes\' lids close and open; the vitrines\' doors slide on the staff side; the cupboards and drawers open', 'Showroom lights and the niches, counters and chandelier on two switches'],
      ],
      heels: [
        'TR/BECA, a women\'s high-heel boutique fitted out from the reference: a travertine fascia with the name in thin champagne letters over champagne-framed glass doors. Inside, under an open ceiling painted mid-grey (a spiral duct, a rectangular duct, sprinkler mains, a cable tray and black tracks of spots) hangs a great white halo ring with a line of light round its foot. At the back stands the great dome: a hemispherical shell of cream panels on champagne ribs, 4.2 m across and open to the shop, six curved shelves inside it lit along their edges with the collection laid along them in profile and the name in its crown; a smaller dome of five shelves stands on the right wall. Down the middle runs a 2.4 m stiletto of rust-lacquered ply slotted together egg-crate fashion, a smaller one in the window. By the door on the right, the curved glass counter: a lit vitrine of evening and bridal heels, featured pairs on its glass top, the till and drawers behind. Two taupe ottomans and a full-length champagne-framed mirror for trying on, a stock cupboard of boxes on the right wall. The floor is big polished hexagons of cream marble laid with grey veined stone.',
        ['Polished hexagon floor: cream marble with grey vein-cut stone', 'Cream lacquered domes on brushed champagne ribs; rust-lacquered birch ply sculptures', 'Open services ceiling in mid-grey with a lit halo ring', 'Twenty-two models of heels in about fifty colourways: stiletto, pencil, kitten, block, flared, sculpted and clear heels, wedges and platforms; pumps, slingbacks, mules, Mary Janes, d\'Orsays, ankle-strap, strappy and bridal sandals', 'About 90 shoes on display, each with its own card'],
        ['Every shoe has a card (style, heel, leather, colourways, sizes, price) with the pair in 3D to turn and zoom', 'Pick a size and add a pair to the bag; check out at the till', 'Featured pairs on the counter lift and turn when tapped', 'The counter\'s drawers, the stock cupboard and the entrance doors open', 'Boutique lights and display lighting on two switches by the door'],
      ],
    }
    const list = plan.units.filter((u) => isLettable(u) || u.kind === 'lounge').map((u) => {
      const kind = u.kind === 'food' ? 'Food court counter' : u.kind === 'kiosk' ? 'Kiosk pad' : u.kind === 'cafe' ? 'Café / F&B unit' : u.kind === 'anchor' ? 'Anchor unit' : u.kind === 'lounge' ? 'Common lounge' : 'Retail unit'
      const front = u.fronts.reduce((t, f) => t + (f.to - f.from), 0)
      if (u.fitout) {
        const [description, specs, amenities] = fitted[u.fitout]
        return room(u.id, `${u.id} · ${u.name}`, u.rects, description,
          [`${Math.round(areaOf(u.rects))} m² (${Math.round(areaOf(u.rects) * 10.764).toLocaleString('en-IN')} sq ft) carpet area`, `${front.toFixed(1)} m of frontage`, ...specs], amenities)
      }
      return room(u.id, `${u.id} · ${u.name}`, u.rects,
        u.kind === 'lounge'
          ? `${u.use}: an open lounge off the west spine, furnished with sofas and lounge chairs round low tables.`
          : `${kind} allocated to ${u.use.charAt(0).toLowerCase()}${u.use.slice(1)}. Handed over bare for the tenant's fit-out: screed floor, primed partitions, the slab's soffit exposed above; ${u.kind === 'food' ? 'an open serving counter on the dining hall with its fascia over it.' : u.kind === 'kiosk' ? 'a marked pad in the gallery with a hanging sign; services from the floor box.' : 'a frameless glass shopfront with its entrance onto the gallery and a lit fascia over it.'}`,
        [`${Math.round(areaOf(u.rects))} m² (${Math.round(areaOf(u.rects) * 10.764).toLocaleString('en-IN')} sq ft) carpet area`, u.kind === 'kiosk' ? 'Island pad in the gallery' : `${front.toFixed(1)} m of frontage`, height],
        u.kind === 'lounge' ? ['Sofas and lounge chairs', 'Planters', 'Drinking water nearby'] : ['Power and data at the unit', 'Sprinklers and smoke detection', 'HVAC supply from the floor AHU'])
    })
    if (plan.hall) {
      const zones = plan.hall.zones.map((z) => z.name)
      list.push(room(plan.hall.id, plan.hall.name, plan.hall.rects,
        plan.level === 3
          ? 'Terranova Play, the family entertainment centre: one floor wrapping the atrium on two sides, fitted out end to end and run on a single play card. Inside the doors from the escalator landing is the hub, with the play card counter, the lit prize shop and the leaderboard. Along the curved east glass is Little Terra, the children\'s park: a padded soft play frame with netted decks, a crawl tunnel and an open flume slide, a ball pit, a traverse climbing wall, the toddlers\' corner of soft shapes and play panels, an interactive projected floor, two kiddie rides and seating for the adults. Behind it the Paddock, four linked racing simulators with direct drive wheels and triple screens in a black bay under chequered bands; then the VR arena behind its glass rail, with a two-seat motion platform, an enclosed flight capsule, standing stations, headset stands and kit lockers, under a wall of live spectator feeds. The midway runs the length of the back, open to the atrium over the balustrade: basketball lanes and alley rollers, air hockey and table football, the dance platform, a light-gun cabinet, video cabinets, prize cranes and ticket machines under three long neon loops. Behind a glazed screen at the far end are the lanes: four boutique bowling lanes in oiled maple under an oak raft, with the settee pit, ball returns, masking unit and overhead scoring.'
          : 'Terranova Cinemas, a two-screen luxury recliner multiplex fitted out end to end. Its own front faces the escalator landing: black ribbed panelling round a brass portal outlined in red neon, the lit marquee and a row of poster screens over it. Inside, a 17 m concourse of near-black marble with brass inlays runs between the two houses and the atrium balustrade: the box office with its three positions and lit showtimes boards, the candy bar with kettle popcorn warmers, a drinks tower and a snack warmer, poster lightboxes, the queue line and a ticket scanner at each auditorium door. Audi 1, the Platinum house, seats 28 in seven-across rows of quilted cognac recliners on four stepped platforms between two stepped aisles, in charcoal quilted bays framed in brass with brass ring lights, under a 4.4 m acoustically transparent scope screen. Audi 2, the Emerald house, seats 32 — 24 recliners and four twin sofas across the back — in two blocks either side of a centre aisle, in a patterned wall with preserved-moss bays and a terracotta ribbon of light, under a 4.8 m screen. Both have black velour masking, screen channels and subwoofers behind the screen, surrounds on the walls and overhead, a projector on the back wall, acoustic doors that open onto the concourse and exit signs over them. The lobby wraps the atrium\'s north-east corner behind the east glazing: a wine velvet lounge on patterned carpet under an oak-slatted raft, the now-showing wall, standees, a coffee bar, planting and the cinema\'s own ladies\' and gents\' washrooms.',
        zones, plan.level === 3
          ? ['One play card for the whole floor: tap any machine, book a lane, a simulator or a VR session, and spend the tickets at the prize shop',
            'Bowling: four lanes, maple beds and gutters, ten pins a lane, ball returns between the pairs, overhead scoring and a settee pit',
            'Arcade: basketball, alley rollers, air hockey, table football, dance platform, light-gun cabinet, video cabinets, cranes and ticket games, each with its own card',
            'VR and simulation: a two-seat motion platform, a flight capsule with a canopy that lifts, standing stations, headsets, controllers and lockers',
            'Children\'s park: soft play frame, ball pit, climbing wall, toddlers\' corner, interactive floor, kiddie rides, shoe cubbies and parents\' seating',
            'Safety clearances round the lanes, simulators and play equipment']
          : ['Two houses, 60 reclining seats in all, on one level with the mall floor: no step between the concourse and the back row',
            'Audi 1 · Platinum · 28 recliners + 2 wheelchair spaces with companion seats; 4.4 × 1.84 m scope image',
            'Audi 2 · Emerald · 24 recliners and 4 twin sofas + 2 wheelchair spaces; 4.8 × 2.01 m scope image',
            '4K laser projection, Dolby Atmos, acoustically transparent screens with motorised side masking',
            '1.36 m row pitch, 0.22 m platform rise taken in two treads in the aisles, brass nosings and lit risers',
            'Box office, candy bar, poster lightboxes, ticket scanners, lounge and the cinema\'s own washrooms',
            'Two doors from each house onto the concourse, two ways out of the cinema, exit signs throughout']))
    }
    return [...list, ...washrooms]
  })
  const area = (name: string, meshName: string, [lengthFt, widthFt]: [number, number], description: string, specs: string[], amenities: string[] = []): Room => ({
    id: id('room'), name, kind: 'outdoor', meshName, floorId: null,
    dimensions: { length: lengthFt, width: widthFt, unit: 'ft' }, areaSqft: Math.round(lengthFt * widthFt), description, specs, amenities, media: [],
  })
  const rooms: Room[] = [
    area('Main Entrance', 'amenity_entrance', [39, 31],
      'The entrance in the link between the two blocks, where the faceted skin dips: a double-height glazed front behind automatic sliding doors, under a white cantilevered canopy whose line runs on as the band beneath the north block. Inside, the lobby opens straight into the five-storey atrium and its escalators.',
      ['Double-height structural glazing', 'Automatic sliding doors, 4.4 m frame', 'White ACP canopy on stainless tie rods, recessed downlights', 'Honed stone forecourt at +0.45 m'],
      ['Steps and a 1:20 accessible ramp from the drop-off', 'Benches and planters on the forecourt']),
    area('Forecourt & Drop-off', 'amenity_forecourt', [150, 26],
      'The raised forecourt before the mall steps down to a stone apron and the drop-off lane, which runs one way across the full frontage from the entry at the south end to the exit at the north. A zebra crossing joins the walk from the road footpath to the entrance steps.',
      ['Drop-off lane 6.7 m wide', 'Bollards and kerbed apron at the crossing', 'Pole lighting along the apron'], ['Drop-off', 'Pedestrian crossing']),
    area('Visitor Parking', 'amenity_parking', [108, 16],
      'Eleven visitor bays in interlocking pavers along the road edge, behind a clipped hedge and a row of shade trees; the main car park is in the basement, reached by the entry road down the south side and an IN portal in the rear wall, and left by the OUT portal and the exit road up the north side.',
      ['11 bays, 2.5 × 5 m', 'Wheel stops and painted bay lines', 'Basement car park below'], ['Visitor parking', 'Basement parking']),
    area('Service Yard & Basement Ramp', 'amenity_service', [150, 26],
      'Behind the mall, closed off from the cross road by an unbroken compound wall: a one-way service road from the entry road on the south side to the exit road on the north, past two loading bays with roller shutters and dock bumpers, the basement car park\'s IN and OUT portals in the rear wall, and the fenced substation and generator enclosure against the back wall. Traffic runs one way round the building: in at the south gate, out at the north.',
      ['Two loading bays with roller shutters', 'Basement IN and OUT portals, 3.6 m wide, 2.6 m clear', 'Transformer and DG set in a fenced enclosure', 'One-way entry road (south) and exit road (north), 3.9 m clear', 'Rear service road, 7.2 m; no access from the cross road'], ['Loading bays', 'Basement parking', 'Substation']),
    basementArea(mallLevels.B1, -1, [144, 170], 32,
      'The upper basement under the whole mall and its service road. The one-way IN and OUT ramps come down from the portals in the rear wall at 1:6, landing at the front of the level; between them the two-way ramp to B2 starts from the back cross aisle. Bays line the west aisle and the side walls, parallel bays the one-way lanes, all on a power-trowelled concrete floor with painted bays, numbers and arrows, rubber wheel stops, the level\'s blue band on walls and columns, LED battens on drop rods, jet fans and a red sprinkler grid under the beams. The mall\'s two lifts open onto the west lane and run to every floor up to the food court and cinema; a stair rises to the entrance lobby, with fire stairs at two corners.',
      ['One-way IN and OUT ramps from the rear portals, 3.6 m, 1:6', 'Two-way ramp to B2, 5.4 m', 'Two mall lifts to every floor; a stair to the entrance lobby; two fire stairs', 'Three EV charging bays; two accessible bays by the stair']),
    basementArea(mallLevels.B2, -2, [144, 170], 31,
      'The lower basement, reached by the two-way ramp from B1, laid out like the level above with its own green band and level markings. Lanes run where the ramps from the ground stand on B1; the fire pump room and the sump are here.',
      ['Two-way ramp up to B1', 'Fire pump room', 'Mall lifts and two fire stairs']),
    ...units,
  ]
  return {
    id: 'p_kalakal_mall', slug: 'kalakal-mall', name: 'Terranova Mall', type: 'commercial', location: 'Kallakal, NH-44',
    tagline: 'A G+4 luxury shopping mall in a faceted skin, on the HMDA road frontage',
    thumbnailUrl: placeholderImage('Terranova Mall', 210, 800, 500),
    stats: [{ label: 'Plot', value: '3,704 sq yd' }, { label: 'Floors', value: 'B2 + G + 4' }, { label: 'Facing', value: 'East' }],
    description:
      'A shopping mall on commercial Plot A-02 in Kallakal, facing east onto the 250 ft HMDA master plan road. Two blocks wrapped in a skin of faceted aluminium and dark glass meet at a double-height glazed entrance under a white canopy; the south block carries the name and the north block a curved media screen. Inside, five floors of galleries ring a skylit atrium crossed by escalators: luxury brands and cafés on the ground, premium fashion on the first, lifestyle and electronics on the second, one open gaming and bowling hall on the third, and the food court and a two-screen luxury cinema on the fourth. Two lifts run from the basement car park to the top; three fire stairs run from top to bottom. A raised forecourt, drop-off and visitor parking lie in front, with loading bays and fire-access drives behind and to either side.',
    highlights: {
      Plot: 'A-02 · 222′3″ × 150′ (3,704 sq yd)', Facing: 'East, onto the 250 ft HMDA road', Structure: '2 basements + ground + 4 upper floors',
      Height: 'Roof at 26.25 m; skin crown to 29.2 m', Envelope: '36.7 m frontage × 39.5 m deep', 'Façade': 'Faceted perforated aluminium and solar-control glass',
      'Vertical circulation': 'Eight escalators in the atrium; two 16-person lifts, B2 to 4; three fire stairs',
      Setbacks: 'Front 20.4 m · sides 4.5 m · rear 7.9 m', Parking: '63 bays on B1 and B2 + 11 visitor bays',
    },
    model: { kind: 'furnished', design: 'kalakal-mall' }, floors: [...upper, ...mallLevels.floors], rooms,
    // Camera positions in scene metres: +z east (the HMDA road), +x north.
    presets: [
      { id: 'street', name: 'From the road', position: [-17, 2.2, 57], target: [-1, 9.5, 12], fov: 50 },
      { id: 'front', name: 'East elevation', position: [0, 9, 64], target: [0, 8.5, 10], fov: 42 },
      { id: 'elevation', name: 'Straight-on elevation', position: [0, 9.5, 150], target: [0, 9.5, 12], fov: 15 },
      { id: 'southeast', name: 'South-east corner', position: [-40, 14, 50], target: [0, 7, 4], fov: 40 },
      { id: 'northeast', name: 'North-east corner', position: [42, 14, 48], target: [2, 7, 4], fov: 40 },
      { id: 'south', name: 'South side (avenue)', position: [-62, 9, 2], target: [0, 8, -2] },
      { id: 'north', name: 'North side', position: [58, 9, 0], target: [0, 8, -2] },
      { id: 'rear', name: 'Rear, service road and basement portals', position: [-10, 14, -70], target: [0, 5, -12] },
      { id: 'aerial', name: 'Aerial', position: [50, 64, 74], target: [0, 2, 0] },
      { id: 'entrance', name: 'Entrance, eye level', position: [-3, 1.7, 31], target: [-1, 6, 10], fov: 55 },
      { id: 'parking', name: 'Visitor parking, eye level', position: [11, 1.6, 39], target: [5, 2.2, 27], fov: 50 },
      { id: 'top', name: 'Plan view', position: [0, 150, -0.01], target: [0, 0, 0] },
      { id: 'atrium', name: 'Arrival lobby & atrium, eye level', position: [-0.6, 1.9, 8.6], target: [2.2, 1.2, -3.0], fov: 62 },
      { id: 'atrium-high', name: 'Atrium from the second floor', position: [9.2, 12.8, 6.8], target: [1.2, 9.6, -2.4], fov: 64 },
      { id: 'gallery-1', name: 'First floor gallery & atrium', position: [9.4, 7.6, 7.2], target: [0.5, 6.6, -3.2], fov: 62 },
      { id: 'lift-lobby', name: 'Lift lobby, first floor', position: [-3.9, 7.5, -8.4], target: [-6.4, 6.7, -13.4], fov: 60 },
      { id: 'lounge-1', name: 'Atrium lounge, first floor', position: [7.3, 7.5, -7.1], target: [1.6, 6.3, -4.4], fov: 60 },
      { id: 'lounge-2', name: 'Atrium lounge, second floor', position: [7.6, 12.3, 7.7], target: [1.8, 11.0, 4.9], fov: 60 },
      { id: 'crown', name: 'Atrium crown chandelier, fourth floor', position: [8.8, 23.6, 7.0], target: [2.0, 22.4, -1.0], fov: 64 },
      { id: 'food-court', name: 'Food court, fourth floor', position: [-4.4, 22.4, 9.6], target: [-10.6, 20.9, 0.0], fov: 62 },
      { id: 'escalators-1', name: 'Escalators arriving, first floor', position: [5.9, 7.9, 9.0], target: [5.9, 4.2, 0.0], fov: 58 },
      { id: 'g-plan', name: 'Ground floor · plan', position: [10, 44, 34], target: [0, 0.45, -6], level: 0 },
      { id: '1-plan', name: 'First floor · plan', position: [10, 49, 34], target: [0, 5.85, -6], level: 1 },
      { id: '2-plan', name: 'Second floor · plan', position: [10, 54, 34], target: [0, 10.65, -6], level: 2 },
      { id: '3-plan', name: 'Third floor · gaming hall', position: [10, 59, 34], target: [0, 15.45, -6], level: 3 },
      { id: '4-plan', name: 'Fourth floor · food court & cinema', position: [10, 64, 34], target: [0, 20.25, -6], level: 4 },
      { id: 'b1', name: 'B1 · overview', position: [36, 24, 30], target: [0, -3.3, -7], level: -1 },
      { id: 'b1-ramp', name: 'B1 · down the IN ramp', position: [2, 1.9, -23.6], target: [2, -2.6, -4], fov: 60, level: -1 },
      { id: 'b1-aisle', name: 'B1 · west aisle, eye level', position: [-13.9, -1.75, -24], target: [-13.9, -2.2, 10], fov: 60, level: -1 },
      { id: 'b1-lifts', name: 'B1 · mall lifts', position: [-3.4, -1.75, -6.0], target: [-6.6, -2.2, -13.5], fov: 58, level: -1 },
      { id: 'b2', name: 'B2 · overview', position: [36, 21, 30], target: [0, -6.6, -7], level: -2 },
      { id: 'b2-aisle', name: 'B2 · west aisle, eye level', position: [-13.9, -5.05, 10], target: [-13.9, -5.5, -24], fov: 60, level: -2 },
      { id: 'b2-ramp', name: 'B2 · up the ramp to B1', position: [7.75, -4.9, 7], target: [7.75, -5.2, -20], fov: 60, level: -2 },
    ],
    media: [],
  }
}

/**
 * Terranova Hotel on commercial Plot A-04, Kallakal: the client's two references (the curved glass
 * hotel, its towers taken off, and the Starbucks coffee cup that completes its north end), modelled in
 * 3D (features/property/scene/furnished/kalakalHotel) as an exterior with its grounds, the pool
 * deck behind it and two basement parking levels under it. Areas map to the model's amenity_*
 * hotspots; the basement levels to the basement's own.
 */
function kalakalHotel(): Property {
  const area = (name: string, meshName: string, [lengthFt, widthFt]: [number, number], description: string, specs: string[], amenities: string[] = []): Room => ({
    id: id('room'), name, kind: 'outdoor', meshName, floorId: null,
    dimensions: { length: lengthFt, width: widthFt, unit: 'ft' }, areaSqft: Math.round(lengthFt * widthFt), description, specs, amenities, media: [],
  })
  const levels = basementFloors()
  // The Phase 1 space plan's levels on the rail (see kalakalHotel/program.ts): choosing one cuts
  // the building open above its partitions and shows that floor's zoning, labelled and dimensioned.
  const body: [number, number, number, number] = [-17.5, -26.0, 14.4, 34.6]
  const tower: [number, number, number, number] = [-12.0, 6.0, 14.4, 37.0]
  levels.G.name = HOTEL_LEVELS[0].title
  levels.G.cutY = HOTEL_LEVELS[0].cutY
  levels.G.focus = body
  const upper: Floor[] = HOTEL_LEVELS.slice(1).map((lv) => ({
    id: id('floor'), name: lv.title, level: lv.level, groupName: `floor_${lv.label}`, cutY: lv.cutY, focus: lv.level >= 4 ? tower : body,
  }))
  const rooms: Room[] = [
    area('Main Entrance & Grand Lobby', 'amenity_entrance', [52, 46],
      'The drop-off under the deep, curved canopy, its silver blade edged in warm LED light on three brushed stainless columns, and behind the storefront the Grand Lobby: one room in which the double-height hall, the lobby lounge and the lobby bar run together. A polished cream marble floor framed in a dark inlay runs through all of it. On the hall\'s north side the reference\'s feature wall rises 6.6 m — book-matched marble in a bronze reveal, fluted walnut either side, the TERRANOVA monogram and name in lit channel letters — with a 4.7 m reception desk of dark veined marble before it on a lit plinth. The doors face the lift wall: two guest lifts, running from B2 to the fourth floor, and the stair to the parking, each in a bronze architrave with a lit onyx reveal, under a long warm line and a band of fluted walnut. Over a long cream sofa and a pair of bouclé tub chairs on a pale wool rug hangs a cascade of five lit brass rings, under a soffit with light slots round a recessed ceiling field. Through a colonnade of dark marble piers, under the first floor\'s gallery, the lounge and bar: a stone bar before back-lit onyx shelves of bottles, five leather stools, a second seating group facing the glass, a pair of tub chairs in the rounded corner, drapes over sheers at the windows. Ficus trees in dark planters stand against the piers.',
      ['Canopy 15 m wide, up to 8.6 m deep, soffit at 5.7 m', 'Hall 8.0 × 7.4 m, 7.5 m to the ceiling; lounge and bar 7.9 × 9.4 m, 3.3 m clear', 'Polished cream marble floor with a dark marble inlay', 'Feature wall 5.2 × 6.6 m in book-matched marble, lit channel-letter name', 'Reception desk 4.7 m in dark veined marble', 'Two guest lifts, B2 to the fourth floor, and the stair to B1 and B2, in bronze portals', 'Chandelier of five lit brass rings, 3.4 m across', 'Bar 4.7 m with five stools; two lounge seating groups'],
      ['Drop-off under cover', 'Reception and concierge', 'Lobby lounge', 'Lobby bar', 'Guest lifts']),
    area('Starbucks Coffee', 'amenity_starbucks', [29, 29],
      'Starbucks\' giant coffee cup at the north end of the front, from the second reference, set into a notch in the hotel\'s main block so the block wraps round behind it: a glazed café on bronze mullions with its doors on the axis, the sleeve band in board-formed concrete, a tall glazed upper café with the green siren on its right, the top band lettered STARBUCKS COFFEE in raised letters, and the white lid\'s rim and domed top. Inside, two floors of café joined by a stair round the glass: the coffee bar below, and above it a tall lounge before a wall of walnut fins and the lit siren — each a room of its own in the space plan.',
      ['9.2 m across at the ground, 12 m across the lid, 18.75 m high', 'Glazed ground floor and 7 m high upper café', 'Board-formed concrete sleeve and top band', 'Siren emblem 3.4 m across', 'Two floors, entered from the forecourt'],
      ['Café on two floors', 'Seating by the glass']),
    area('Pool Deck', 'amenity_pool', [122, 84],
      'Behind the hotel, the pool deck: honed ivory travertine from the hotel\'s back to pale stone boundary walls, with raised travertine planters along them of coconut palms, paddle-leaved tropicals and flowering shrubs, uplit at night. The 18 × 7.2 m pool runs parallel to the building in pale aqua glass mosaic with a deep blue waterline band under a limestone coping; a dark basalt water wall on its far side pours three sheets of water into it; a sun shelf with two in-water loungers at its south end, steps at its north end, and beside it a raised round spa with a basalt rim. Slatted teak loungers with thick white cushions and rolled towels, in pairs under square canvas umbrellas with stone-topped side tables; a canopied daybed with sheer curtains in each far corner; a teak lounge on a woven rug with a lantern at each end by the hotel; small trees in round travertine planters.',
      ['Pool 18 × 7.2 m, 1.2 to 1.6 m deep, sun shelf 0.3 m', 'Basalt water wall with three water blades', 'Raised spa, 3.4 m across', 'Glass mosaic, limestone coping, travertine deck', '10 teak loungers, 2 in-water loungers, 5 umbrellas, 2 daybeds, 2 lounges', 'Palms and tropical planting in raised planters', 'Underwater, step, uplight and lantern lighting'],
      ['Swimming pool', 'Spa', 'Cabana daybeds', 'Poolside lounges']),
    area('Basement Ramp & Lanes', 'amenity_parking', [21, 75],
      'All parking is below ground. Cars come in off the HMDA road by the two-way south lane: straight on and down the ramp beside the south block to the basements, its mouth open between granite walls under a striped height bar and the parking sign, the rest of it covered by rendered walls and a planted roof; or right, across the forecourt under the canopy to drop guests at the lobby and out by the north lane.',
      ['Two-way ramp, 5.8 m clear, 1:6, 2.4 m headroom', 'Covered over its length beyond the mouth', 'Drop-off across the forecourt, out by the north lane', 'No parking above ground'], ['Basement parking', 'Drop-off at the canopy']),
    area('Service & Fire Lane', 'amenity_service', [13, 254],
      'The north lane carries on past the hotel\'s north side as the service and fire lane, as far as the pool deck. The transformer and DG set are in the second basement; nothing stands in a yard above ground. The back wall runs unbroken across the plot, with no way through to the cross road.',
      ['4 m service and fire lane', 'Transformer and DG set in B2', 'Unbroken back wall, no rear access'], ['Service access']),
    basementArea(levels.B1, -1, [121, 163], 22,
      'The upper basement under the podium and the forecourt. The ramp from the south lane lands in the back cross aisle; from there two-way aisles 6 m wide run towards the road either side of a double row of 90° bays, crossed by an aisle before the lifts and another along the front. Parallel bays line the ramp to B2, which runs along the north wall from the back aisle; the LT electrical and HVAC plant rooms stand beyond it. Painted bays, numbers and arrows on trowelled concrete, the blue level band, LED battens, jet fans and sprinklers overhead. Two lifts and a stair rise from the middle cross aisle to the lobby; the lifts carry on to the fourth floor.',
      ['Two-way ramp from the south lane, 5.8 m, 1:6', 'Two-way ramp to B2 along the north wall', 'Two lifts and a stair up to the lobby, the lifts on to the fourth floor', 'LT electrical and HVAC plant rooms']),
    basementArea(levels.B2, -2, [121, 163], 33,
      'The lower basement, reached by the ramp along the north wall and laid out like B1, with its green level band; where the ramp from the ground stands on B1, B2 has a row of bays along the south wall. The fire pump room and the DG set and transformer room are in the north-west corner.',
      ['Two-way ramp up to B1', 'Fire pump room', 'DG set and transformer room', 'Two lifts and a stair to the lobby, the lifts on to the fourth floor']),
  ]
  /*
   * The fitted-out guest rooms. The deluxe rooms are the first of the Phase 2 interiors: six
   * identical rooms in the second floor's rear north band (kalakalHotel/rooms), each with its own
   * bathroom. Opening one puts the camera inside it, at the end of the dressing passage.
   */
  /*
   * Phase 4: the ground floor's back of house and the Grand Ballroom (kalakalHotel/ground), fitted
   * out and walkable from the lobby. Each opens in the room viewer on a composed view.
   */
  const groundRoom = (name: string, key: string, [lengthM, widthM]: [number, number], description: string, specs: string[], amenities: string[]): Room => ({
    id: id('room'), name, kind: 'room', meshName: `room_hotel_0_${key}`, floorId: levels.G.id,
    dimensions: { length: Math.round(lengthM * 32.808) / 10, width: Math.round(widthM * 32.808) / 10, unit: 'ft' }, areaSqft: Math.round(lengthM * widthM * 10.7639), description, specs, amenities, media: [],
  })
  rooms.push(
    groundRoom('The Grand Ballroom', 'banquet', [24.0, 20.5],
      'The banquet and event hall, with the former pre-function foyer as its entrance zone, set for a wedding of 180 at eighteen rounds of ten. Twelve coffers in the ceiling, each lit by a continuous warm cove and hung with a tiered crystal chandelier, a thirteenth over the entrance; champagne silk wall panels in bronze reveals with crystal sconces, a lit crown cove and amber uplights; the lobby\'s polished cream marble with a herringbone oak dance floor in a brass border. On the north wall a 0.6 m stage: an LED video wall between two walls of white and blush roses, silk drapes, the couple\'s loveseat, the lectern and floral urns, under a lighting truss, with line-array speakers and subwoofers either side. Guests arrive by their own panelled gallery through double doors to the registration desk, the seating plan and a floral pedestal; the buffet and beverage line stands along the kitchen side, fed through the servery doors; two service doors open from the service corridor; the front-of-house desk is at the back of the room; the west end is glass onto the pool deck in sheers and drapes.',
      ['24.0 × 20.5 m, 492 m² including the entrance zone', 'Ceiling 3.2 m, coffers to 3.5 m (the first floor\'s slab is kept)', '180 at rounds of ten; 450 in theatre layout', '13 crystal chandeliers, cove and uplighting', 'Stage 9.0 × 3.3 m with a 4.0 × 2.25 m LED wall', 'Line arrays, subwoofers, ceiling speakers, FOH desk', 'Herringbone oak dance floor 3.9 × 7.0 m'],
      ['Wedding and gala dinners', 'Conferences', 'Stage and LED wall', 'Buffet and beverage service', 'Pool deck access']),
    groundRoom('Bridal Suite & VIP Green Room', 'bridal', [8.6, 6.9],
      'Straight across the service corridor from the ballroom\'s service doors, so a bride, a performer or a keynote speaker reaches the stage unseen. Three make-up stations under mirrors ringed with daylight bulbs, a round dressing platform before a three-way gilt mirror with the gown on its form, a brass rail of garment bags, a lounge of an ivory sofa and two silk tub chairs with champagne on ice, a private powder room, silk-panelled walls and a crystal chandelier in a lit tray.',
      ['8.6 × 6.9 m', '3 make-up stations, dressing platform, three-way mirror', 'Lounge for 4, private powder room'],
      ['Bridal preparation', 'VIP and performer green room', 'Private powder room']),
    groundRoom('Terranova Café & Pâtisserie', 'cafe', [10.8, 8.0],
      'The lobby café, in the bow of the front beside the Starbucks cup, with its own glass door onto the forecourt. A herringbone oak floor in a marble border; a curved wall of white marble with gilt fins round the cup, and against it a long emerald velvet banquette with bistro tables and cane chairs; a second banquette along the lobby\'s fluted walnut wall; a lounge of a curved bouclé sofa, velvet tub chairs and a marble drum table under an oval lit dome. At the north end the counter: a fluted walnut front, a lit pastry case of croissants, tarts, éclairs, macarons and cake, and behind it an onyx wall with brass shelves, the espresso machine, two grinders, a batch brewer, under-counter fridges and drawers, under a row of globe pendants. Olive trees in black planters.',
      ['10.8 × 8.0 m within the curved front', 'Ceiling 3.2 m, oval dome to 3.48 m', 'About 34 seats: banquettes, bistro tables, lounge', 'Lit pastry case, espresso bar, onyx backbar'],
      ['Coffee and pâtisserie', 'Lounge seating', 'Own door to the forecourt terrace']),
    groundRoom('Starbucks · Coffee Bar', 'starbucks', [9.4, 9.4],
      'The ground floor of the Starbucks in the cup, through its sliding doors from the forecourt onto a coir well in a brass frame. A counter sweeps round the back of the cup in hand-glazed house-green tile under a dark honed marble top, a line of light under its lip and a brass foot rail. Along it come the curved-glass pastry case, the order point (till, customer display and card terminal), two super-automatic espresso machines with their green faces to the room, and the hand-off under its lit Pick Up sign. Behind it, the back bar in walnut and white marble against green tile holds the retail grinder, hand sink, twin batch brewer, nitro cold brew taps, syrups, two blenders over the milk fridges and the cup stacks. Oak shelves of mugs, tumblers and beans run above it under five lit menu boards priced in rupees. A merchandise wall and a Grab & Go chiller close the counter\'s north end. Four high stools line an oak window bar on the north glass, and a round high table stands in the middle. Amber glass cloches hang under a ceiling of radial oak slats round a lit drum. On the south side the stair winds up round the glass, with a walnut-panelled dry store under its low end and a lit plinth of the holiday collection under its high end.',
      ['Ø 9.4 m inside the glass, 3.78 m clear to the slats', 'Terrazzo floor; green tile, oak, blackened steel, bronze', 'Counter ~4.5 m on its arc: pastry case, order point, 2 espresso machines, hand-off', 'Back bar: grinder, batch brewer, nitro cold brew, 2 blenders, 4 fridges', 'Seats 8: window bar for 4, high table for 4', '5 lit menu boards on their own display circuit'],
      ['Order and pay at the counter', 'Grab & Go chiller', 'Retail coffee and merchandise', 'Power at the window bar', 'Stair to the upper lounge']),
    groundRoom('Café Terrace · Forecourt Seating', 'terrace', [6.6, 5.5],
      'Outdoor seating under the canopy, south of the entrance path, so the drive and the doors stay clear: a travertine deck edged in bronze; a teak sofa and two rope lounge chairs round a stone-topped table with lanterns; rope chairs at a round table; a bistro set for four; a curved teak bench round the canopy column; olive trees and bronze planters of clipped box, lit from below at dusk.',
      ['6.6 × 5.5 m under the canopy', 'About 14 seats', 'Lanterns, uplit planters'],
      ['Outdoor coffee', 'Lounge and bistro seating']),
    groundRoom('All-Day Restaurant', 'restaurant', [10.4, 5.6],
      'Breakfast, lunch and dinner, open to the café through a bronze and frosted screen and to the north corridor, where the kitchen\'s route ends. Couples\' tables along a leather banquette under brass linear pendants; family four-tops in emerald velvet; a round table for eight under a crystal chandelier; the waiters\' station on the west wall with cutlery and linen drawers, a coffee machine and juice dispensers. In the annex, the buffet: a marble island of brass roll-top chafing dishes and chilled wells under a sneeze glass, the juice, fruit and cereal counter, and a live station of three induction hobs under a bronze hood. Lit coffers, drapes at the north glass, every table laid.',
      ['Main room 10.4 × 5.6 m, buffet annex 4.9 × 4.4 m', 'Ceiling 3.2 m with lit coffers', 'About 30 seats: 3 two-tops, 2 four-tops, a round of eight, banquette', 'Buffet island, juice counter, live cooking station'],
      ['Breakfast buffet', 'À la carte lunch and dinner', 'Live cooking', 'Group dining']),
    groundRoom('Core B · Guest Lifts', 'coreb', [5.0, 2.1],
      'Two passenger lifts from the ground floor to the fourth, at the north end of the cross corridor, behind a portal of dark marble with bronze reveals and a lit name. Call buttons that light, doors that slide open only when the car stands level and hold while someone is in the doorway, displays that count the floors, a car panel for every stop: a walker presses the call, steps in, chooses a floor and rides. On each floor above, a small lift lobby of marble and walnut with a bench.',
      ['2 × 13 persons, 1000 kg, 1.5 m/s', 'Stops G, 1, 2, 3, 4', 'Lift lobby on every floor'],
      ['Guest lifts to all floors', 'Accessible']),
    groundRoom('Main Stair', 'main_stair', [3.1, 5.15],
      'Core A\'s main stair, from the ground to the sixth floor, entered off the lounge passage just inside its portal. A dog-leg with a landing at every floor and a half landing between: white marble treads with brass nosings, brass handrails on bronze posts both sides, plaster walls, a lit cove over each landing and the floor\'s name on its wall. With the service stair in core C it is the second protected escape stair for every floor; its fire doors open the way one escapes.',
      ['3.1 × 5.15 m enclosure, G → 6th floor', 'Risers about 170 mm', 'Fire-rated, self-closing doors'],
      ['Guest stair', 'Escape stair']),
    groundRoom('Staff Cafeteria & Rest Room', 'staff_cafeteria', [8.8, 3.8],
      'At the service corridor\'s end beside the staff changing rooms. A self-service hot counter of four bain-marie wells under a heat lamp and sneeze glass, a tray slide, a tea and coffee urn and a chilled-water dispenser, two glass-door fridges, a microwave counter with a sink and cupboards; three walnut tables for four with emerald chairs; and a rest corner with a bouclé sofa, a leather armchair, a low table and a television. An oak floor, a walnut dado, a staff notice board.',
      ['8.8 × 3.8 m', '12 dining seats, rest corner for 4', 'Hot counter, beverages, fridges, microwaves'],
      ['Staff meals', 'Rest area', 'Television']),
    groundRoom('Risers, Pantry & Staff WC', 'services', [3.3, 9.0],
      'Between the two guest corridors. An electrical riser (busbar, cable ladder, the ground floor\'s distribution board) and a plumbing and HVAC riser (water, fire main, drainage, fresh-air duct) behind fire-rated steel doors off the south corridor; the floor pantry off the north corridor, where room service and the restaurant\'s waiters set up (walnut cupboards and drawers, a sink, a bean-to-cup machine, a fridge, an ice machine, two laid trolleys); and an accessible staff WC with grab rails, a basin within reach, soap, a hand dryer and an emergency pull cord.',
      ['3.3 × 9.0 m in four rooms', 'Risers: 2 h fire-rated', 'Accessible WC'],
      ['Floor pantry', 'Staff WC', 'Building services']),
    groundRoom('Wine Cellar & Tasting Room', 'wine', [8.6, 5.9],
      'A climate-controlled cellar of about 1,400 bottles racked in walnut behind a glass wall, its rarest vintages stood on a stone plinth, and before it a tasting room panelled in fluted walnut: a solid walnut table for ten under three pendants, set for a guided tasting, and the sommelier\'s marble counter with a glass-fronted wine fridge and stemware racked overhead.',
      ['Cellar at 13 °C, 70 % humidity', 'Tasting table for 10', "Sommelier's counter with wine fridge"],
      ['Private tastings', 'Wine dinners', 'Banquet wine pairing']),
    groundRoom('Staff Changing & Washroom · Ladies', 'staff_ladies', [8.6, 3.9],
      'Walnut full-height lockers numbered in brass down both walls, each with a hanging rail and shelf, a walnut bench between them, a grooming mirror by the door; behind a partition, two vanities under lit mirrors, two WC cubicles and two stone showers.',
      ['Lockers, bench, 2 WCs, 2 showers, 2 basins'], ['Staff lockers', 'Staff washroom', 'Showers']),
    groundRoom('Staff Changing & Washroom · Gents', 'staff_gents', [8.6, 3.9],
      'As the ladies\' room: walnut lockers, a bench, a grooming mirror, and behind the partition two vanities, two WC cubicles and two stone showers.',
      ['Lockers, bench, 2 WCs, 2 showers, 2 basins'], ['Staff lockers', 'Staff washroom', 'Showers']),
    groundRoom('Main Kitchen, Receiving & Waste', 'kitchen', [17.9, 9.8],
      'The hotel\'s main kitchen block, laid out so food moves one way: deliveries in from the north service lane by a roller shutter to the receiving bay (platform scale, inspection table, hand-wash), along the goods passage to the dry store and the walk-in chiller and freezer; preparation on the veg and cold benches and the butchery and pastry island; cooking on the back-to-back island suite under one extraction canopy, with combi ovens, a blast chiller and reach-in fridges and freezer on the north wall; plates checked at the heated pass and out through the servery doors to the ballroom. Dirty ware comes back along the servers\' aisle to the soiled table, hood dishwasher, clean table and pot wash; waste leaves by the waste room\'s own door to the lane.',
      ['Main kitchen 8.9 × 9.8 m', 'Island suite: 2 ranges with ovens, chargrill, fryers, bratt pan, woks, planchas, pasta boiler, bain-marie', 'Walk-in chiller +3 °C and freezer −20 °C', 'Receiving bay and waste room on the service lane', 'Extraction canopy with fire suppression'],
      ['Banquet and room-service kitchen', 'Receiving and waste', 'Cold rooms and dry store']),
    groundRoom('Banquet Furniture & Equipment Store', 'banquet_store', [8.8, 9.0],
      'The L-shaped store behind the ballroom: chiavari chairs nested ten high on dollies, round table tops on edge in their trolleys, trestle tables on a cart, linen cupboards of cloths and napkins, a heavy-duty rack of chafing dishes, urns, candelabra and vases, stage decks on their trolley, the lectern, backdrop frames, carpet runners and the heated hot-box trolleys.',
      ['Off the service corridor by double doors', 'Chairs, tables, linen, staging, catering equipment and décor'],
      ['Banquet storage']),
    groundRoom('Guest Washrooms', 'washrooms', [4.0, 9.0],
      'Ladies and Gents side by side off the north corridor, each lined in book-matched marble over a dark stone skirting, with full-height walnut cubicles (and an accessible one with grab rails and an outward-opening door), a floating dark-marble vanity with brass touch taps under a back-lit mirror, soap dispensers, a hand dryer and bin; urinals behind a modesty screen in the Gents.',
      ['Ladies 4.0 × 4.2 m, Gents 4.0 × 4.8 m', 'Accessible cubicle in each', 'Marble, walnut and brushed brass'],
      ['Ladies', 'Gents', 'Accessible cubicles']),
    groundRoom('Administration & Accounts', 'admin', [8.8, 4.6],
      'The administration and accounts office off the south corridor: a bench of four walnut workstations with task chairs and screens, the head of accounts\' desk by the door with visitors\' chairs, filing cabinets, cupboards of box files and open document shelving, a multifunction copier and the cash safe, glazed to the south behind roller blinds.',
      ['8.8 × 4.6 m', '5 workstations', 'Filing, cupboards, copier, safe'],
      ['Administration', 'Accounts']),
    groundRoom("General Manager's Office", 'gm', [8.8, 4.4],
      'The General Manager\'s cabin: a dark-marble executive desk on a walnut pedestal with a high-back leather chair and two bouclé visitors\' chairs on a wool rug, a walnut credenza under the window, a library wall of walnut shelving over cupboards, a round marble meeting table for four, a framed landscape, a floor lamp and a lit ceiling tray.',
      ['8.8 × 4.4 m', 'Executive desk, meeting table for 4, library wall'],
      ['Executive office', 'Meeting table']),
  )
  /*
   * The first floor's recreation, dining, meeting and spa rooms (kalakalHotel/first), fitted out
   * and walkable. Each opens in the room viewer on a composed view.
   */
  const firstFloor = upper.find((fl) => fl.level === 1)!
  const firstRoom = (name: string, key: string, [lengthM, widthM]: [number, number], description: string, specs: string[], amenities: string[]): Room => ({
    ...groundRoom(name, key, [lengthM, widthM], description, specs, amenities), meshName: `room_hotel_1_${key}`, floorId: firstFloor.id,
  })
  rooms.push(
    firstRoom('Luxury Gym', 'gym', [14.0, 9.0],
      'The hotel\'s fitness centre in the first floor\'s north-west corner, glass on two sides over the pool deck and the lane, laid out in bands from the glass: the cardio line facing the pool (four treadmills, two cross-trainers, a stair climber) with the safety zone behind the belts kept clear; upright and recumbent bikes, an air bike and a walnut water rower; three selectorised strength stations and a dual-pulley cable trainer; free weights before a mirror wall (dumbbells to 35 kg, benches, plates, barbells); and a functional corner with a rig, suspension straps, kettlebells, medicine balls, plyo boxes and mats. By the door, a welcome station with towels, chilled water and fruit, and a bank of day lockers. Charcoal rubber sports flooring, oak slats on black felt, three long lit coffers.',
      ['14.0 × 9.0 m, ceiling 3.3 m', '4 treadmills, 2 cross-trainers, stair climber, 4 bikes, rower', '3 selectorised stations, cable trainer, dumbbells to 35 kg', 'Functional zone with rig and suspension straps', 'Rubber sports flooring, thicker under the weights'],
      ['Cardio', 'Strength', 'Free weights', 'Functional training', 'Towels and chilled water', 'Day lockers']),
    firstRoom('Indoor Games Area', 'games', [9.0, 9.0],
      'A private members\' games room with glass to the north: an 8-ft walnut billiards table under a three-shade pendant and a walnut-lined coffer, which converts to table tennis from a wall cabinet beside it; air hockey and foosball; two walnut arcade cabinets by the door; a console lounge with a 75" screen, a cognac leather sofa and an oxblood armchair; and a games table set for chess, backgammon or cards, with the board-game library beside it. Club carpet, a walnut dado under acoustic taupe felt. Everything plays: the billiards balls run on a physics model, the tables play to a score, the screens run their games.',
      ['9.0 × 9.0 m, ceiling 3.2 m', '8-ft billiards table with table-tennis conversion', 'Air hockey, foosball, 2 arcade cabinets', '75" console lounge', 'Games table and board-game library'],
      ['Billiards', 'Table tennis', 'Air hockey', 'Foosball', 'Arcade', 'Console gaming', 'Chess and board games']),
    firstRoom("Kids' Activity Area", 'kids', [9.0, 4.8],
      'A supervised kids\' club between the games room and the cross corridor, glass to the north, colourful but quiet in oak, cream, sage, terracotta, mustard, blush and sky. By the door shoe cubbies and the host\'s desk where children are signed in; a touch-screen learning station, a double easel, a drawing table with six small chairs, a block corner, toy bins in oak cubbies and a banquette for parents; on the glass, soft play on 40 mm safety mats inside a padded surround: a padded tower with a slide and a climbing face, and a ball pit. Cushioned vinyl floor, rounded corners, finger guards and a low vision panel on the door.',
      ['9.0 × 4.8 m, ceiling 3.0 m', 'Soft-play tower, slide, climbing face, ball pit', 'Learning station, easel, drawing table, block corner', 'Host desk with sign-in, first-aid cupboard'],
      ['Supervised play', 'Soft play', 'Arts and crafts', 'Learning games']),
    firstRoom('Private Dining Room', 'private_dining', [5.0, 4.4],
      'Dinner for eight at one book-matched walnut table under a crystal chandelier in a lit tray, its door off the private dining foyer, glass to the north behind a sheer and heavy drapes. Eight places laid with charger, plates, three glasses, silver and a named card, low roses and hurricane candles down the middle, bouclé chairs. Walnut boiserie with silk panels in bronze reveals and sconces; a walnut credenza with a stone top, a wine fridge, the coffee service and decanters, a painting over it.',
      ['5.0 × 4.4 m, ceiling 3.05 m, tray to 3.42 m', 'Table 2.6 × 1.2 m for 8', 'Wine fridge and service credenza'],
      ['Private dining for 8', 'Wine service', 'Set menus']),
    firstRoom('Starbucks · Upper Lounge', 'starbucks_upper', [9.5, 9.5],
      'The upper floor of the Starbucks in the cup: one tall room, 7.4 m to its ribbed walnut ceiling and lit oculus, glazed from sill height all round its front, reached by the café\'s own stair. The back is a full-height wall of walnut fins on deep green plaster with the siren lit in a brass ring and STARBUCKS COFFEE in brass beneath it. At its foot runs a channel-tufted green leather banquette with three round marble tables. In the middle stands a 2.5 m oak community table with power down its spine, under a cluster of twenty-one hand-blown amber globes. Two pairs of leather club chairs sit on wool rugs at the front glass, and an oak laptop bar for three on the north glass has green-shaded desk lamps and sockets. Behind the feature wall, through a Staff Only door, is the café\'s back room: store, three-bowl sink, hand sink, glasswasher and ice maker.',
      ['Ø 9.5 m inside the glass, 7.4 m high', 'Wide oak planks; walnut, green plaster, brass, leather', 'Seats 19: banquette 6, community table 6, lounge 4, laptop bar 3', 'Back room (staff): store, sinks, glasswasher, ice maker', 'Glass-guarded stair opening'],
      ['Lounge and work seating', 'Power and USB at every work place', 'Free Wi-Fi', 'Views over the forecourt and the HMDA road']),
    firstRoom('Guest Washrooms', 'washrooms', [9.0, 4.0],
      'The recreation floor\'s washrooms off the north corridor, Ladies and Gents, in grey Bardiglio marble floor to ceiling with charcoal lacquer cubicles to full height, brushed-brass hardware and back-lit round mirrors. Ladies: a carved marble trough with two spouts, a powder counter with a lit mirror and a stool, two cubicles and an accessible one, a fold-down baby changer. Gents: two stone vessel basins on a walnut counter, two urinals with a divider, two cubicles and an accessible one. Hand dryers in both.',
      ['9.0 × 4.0 m, two rooms', 'Accessible cubicle in each', 'Baby changer in the Ladies'],
      ['Ladies', 'Gents', 'Accessible WC', 'Baby changing']),
    firstRoom('Meeting Room 1 · The Boardroom', 'meeting_1', [8.8, 4.6],
      'A boardroom off the south corridor, glass to the south behind sheers: a 5 m walnut table with leather inlays for eleven in high-back leather chairs on a dark carpet, an 86" display over a media credenza at the far end with a video-conferencing bar, ceiling microphone arrays in a slatted raft, felt acoustic panels between walnut fins. The display runs slides, a video call or a shared screen.',
      ['8.8 × 4.6 m, ceiling 3.0 m', 'Table for 11', '86" display, video conferencing, ceiling microphones'],
      ['Board meetings', 'Video conferencing', 'Presentations']),
    firstRoom('Meeting Room 2 · The Studio', 'meeting_2', [8.8, 4.4],
      'A collaborative room in oak and warm felt beside the boardroom: a rounded oak table for eight in task chairs, a 75" interactive whiteboard, a glass writing wall the length of the room, a lounge pair by the window and a coffee point, under felt drum pendants.',
      ['8.8 × 4.4 m, ceiling 3.05 m', 'Table for 8', '75" interactive whiteboard, glass writing wall'],
      ['Workshops', 'Brainstorming', 'Interactive whiteboard', 'Coffee point']),
    ...SUITES_1.map((st) => firstRoom(`${st.name} (${st.id})`, st.key, [8.8, st.z1 - st.z0],
      st.kind === 'couple'
        ? 'A couples\' treatment suite off the spa corridor. By the door, on travertine: robe hooks and slippers, an oak wardrobe with a safe, a glass rain shower and a stone vanity. Beyond, on warm oak under an oak-slatted cove: two electric massage tables (they rise and lower) with therapists\' stools, a curtain on a ceiling track between them, a treatment trolley with warmed oils and hot stones, and a back-lit honey-onyx wall with candles on a stone ledge, which the mood switch brings up with an “in treatment” light outside.'
        : 'The signature treatment suite off the spa corridor. By the door, on travertine: robe hooks and slippers, an oak wardrobe with a safe, a glass rain shower and a stone vanity. Beyond, on warm oak under an oak-slatted cove: one electric massage table, a carved stone soaking bath with a floor-standing filler, a daybed for resting after, a treatment trolley, and a back-lit honey-onyx wall with candles on a stone ledge, which the mood switch brings up with an “in treatment” light outside.',
      ['8.8 × 4.5 m, ceiling 3.0 m', st.kind === 'couple' ? 'Two electric treatment tables, dividing curtain' : 'One electric table, stone soaking bath, daybed', 'Rain shower and vanity in the suite', 'Back-lit onyx wall, mood lighting'],
      st.kind === 'couple' ? ['Couples\' treatments', 'Private shower', 'Mood lighting'] : ['Signature treatments', 'Soaking bath', 'Private shower', 'Mood lighting'])),
    firstRoom('Spa Changing · Ladies', 'spa_ladies', [8.8, 5.0],
      'The ladies\' spa changing room off the spa corridor, laid out from dry to wet. By the door, towel shelves and a hamper, and a seated dressing vanity in stone and oak under a full-width mirror with bouclé stools and wall-holstered hairdryers, and a basin. Then twenty oak lockers in two tiers with keypad locks either side of a teak bench on a limestone plinth, and a full-length mirror. Along the stone-lined outer wall, on an anti-slip honed floor behind a teak duckboard: three glass rain showers and two private changing cubicles.',
      ['8.8 × 5.0 m, ceiling 2.95 m', '20 lockers', '3 rain showers, 2 changing cubicles', 'Seated vanity with hairdryers'],
      ['Lockers', 'Showers', 'Changing cubicles', 'Vanity and hairdryers', 'Towels and robes']),
    firstRoom('Spa Changing · Gents', 'spa_gents', [8.8, 4.8],
      'The gents\' spa changing room off the spa corridor, laid out from dry to wet. By the door, towel shelves and a hamper, and a standing grooming vanity in stone and oak with two stone vessel basins and brass spouts, hairdryers and grooming kit. Then twenty oak lockers in two tiers with keypad locks either side of a teak bench on a limestone plinth, and a full-length mirror. Along the stone-lined outer wall, on an anti-slip honed floor behind a teak duckboard: three glass rain showers and a private changing cubicle.',
      ['8.8 × 4.8 m, ceiling 2.95 m', '20 lockers', '3 rain showers, 1 changing cubicle', 'Grooming vanity with two basins'],
      ['Lockers', 'Showers', 'Changing cubicle', 'Grooming vanity', 'Towels and robes']),
  )
  /*
   * The hotel's remaining service, wellness and circulation areas on L1–L3 (kalakalHotel/service),
   * fitted out and walkable; each opens in the room viewer.
   */
  const serviceRooms: [number, string, string, [number, number], string, string[]][] = [
    [1, 'escape_stair', 'Rear Escape Stair (1-01)', [4.5, 4.5], 'A protected fire-escape stair from the ground to the roof plant deck: four quarter-turn concrete flights a storey round an open well, anti-slip nosings, steel balustrade and wall rail, FD60 steel fire doors with vision panels, emergency lighting and exit signs.', ['G → roof deck', '170 mm risers, 300 mm goings']],
    [1, 'spa_linen', 'Spa Linen Store (1-02)', [4.3, 4.5], 'Clean spa linen on stainless shelving, a hot-towel cabinet, soiled-linen hampers, a folding bench and therapists\' lockers, with the marked escape route to the stair kept clear along one side.', ['Escape route 1.2 m clear']],
    [1, 'sauna', 'Sauna, Steam & Vitality Rooms (1-03)', [8.8, 6.0], 'A Finnish sauna in thermo-aspen with a stone heater, an aromatic steam room in sea-green mosaic with a star ceiling, and a vitality room with experience showers, an ice fountain, Kneipp foot baths and heated ceramic loungers. Heater, steam and showers run from their controls.', ['Sauna 80–90 °C, steam 45 °C', 'Experience showers, ice fountain']],
    [1, 'relax', 'Relaxation Lounge & Tea Room (1-07)', [11.5, 9.0], 'Five heated loungers facing the pool deck behind sheers, two canopied daybeds, a slatted oak ceiling and a tea bar with loose-leaf teas, infused waters and a hot-water urn, and a low tea table for four.', ['5 loungers, 2 daybeds', 'Tea bar']],
    [1, 'rear_corridor', 'Rear Cross Corridor (1-08)', [11.5, 2.6], 'The spa\'s quiet corridor between the spa corridor and the north corridor: limestone, oak battens, a stone console, and the relaxation lounge\'s doors.', ['2.6 m wide']],
    [1, 'spa_reception', 'Spa Reception & Retail (1-09)', [8.9, 6.4], 'A back-lit onyx reception desk under the spa\'s name on fluted oak, a waiting lounge, a lit retail wall of the spa\'s oils and skincare, and a tester table.', ['2 booking stations', 'Retail wall and display']],
    [1, 'salon', 'Salon & Beauty Services (1-10)', [8.9, 6.0], 'Four styling stations with lit mirrors and hydraulic chairs, two backwash units, a hood dryer, a pedicure throne and a manicure table, and a colour bar.', ['4 stations, 2 backwash', 'Nails and pedicure']],
    [1, 'linen_hk', 'Linen, Housekeeping & Risers (1-11)', [8.9, 4.0], 'Linen shelving, two housekeeping trolleys, a slop sink, the laundry chute, a COSHH cupboard, and the plumbing and electrical risers behind their own doors.', ['Risers: CHW, water, drainage, LV, data']],
    [1, 'plant', 'AHU & Plant Room (1-12)', [8.9, 5.8], 'Two air-handling units on plinths with a clear maintenance aisle, chilled-water pipework with valves, ductwork, a motor control panel and marked keep-clear zones.', ['AHU-1-01, AHU-1-02', 'MCC-1']],
    [1, 'yoga', 'Yoga, Pilates & Meditation Studio (1-15)', [9.0, 6.0], 'A sprung oak floor, a mirror wall with a barre, three Pilates reformers, six mats laid for a class, a meditation circle by the glass, prop cupboards and a dimmable slatted ceiling.', ['3 reformers, 6 mats', 'Meditation circle']],
    [2, 'hk_pantry', 'Housekeeping Pantry & Linen Store (2-13)', [8.9, 5.4], 'The floor\'s housekeeping base: linen and amenities on shelving, a pantry run, three trolleys and the supervisor\'s desk with the room-status board.', ['Par 3 sets a key']],
    [2, 'luggage', 'Luggage & Floor Store (2-14)', [8.9, 4.0], 'A marked luggage hold on two-tier racks, two bellman\'s carts, and the floor store: rollaways, cots, spare bedding and minibar stock.', ['Hold for ≈ 30 bags']],
    [2, 'elec', 'Electrical, IT & Riser Rooms (2-15)', [8.9, 3.5], 'An LV distribution board behind a marked working clearance, two network racks and a UPS, cable trays, the risers and FM-200 fire suppression.', ['DB-L2, 2 × 42U racks, 20 kVA UPS']],
    [2, 'svc_lobby', 'Service Lift Lobby & Staff WC (2-16)', [8.9, 3.9], 'The staff lobby on the line of core C\'s service lifts, with the call point and room-service trolleys, two staff WCs and a cleaner\'s cupboard.', ['2 staff WCs']],
    [2, 'plant', 'AHU & Plant Room (2-17)', [8.9, 5.4], 'A fresh-air AHU, a heat-recovery unit, booster pumps, chilled-water mains and ductwork, and the motor control panel.', ['AHU-2-01, HRW-2, MCC-2']],
    [2, 'north_r', 'North Corridor (2-18)', [2.6, 22.2], 'The guest corridor to the deluxe rooms: warm carpet on a stone border, silk wall panels in bronze reveals, coves and downlights, the staff doors flush in the panelling.', ['Rooms 2-19 – 2-24']],
    [2, 'south', 'South Corridor (2-28)', [2.6, 9.0], 'The corridor to the front premium rooms, in the floor\'s carpet and silk panelling, with a console and art.', ['Rooms 2-26, 2-27']],
    [2, 'risers', 'Risers, Floor Pantry & Staff WC (2-29)', [3.3, 9.0], 'Electrical and plumbing risers, the room-service floor pantry with coffee and ice machines, and a staff WC.', ['Ice 60 kg/day']],
    [2, 'north_f', 'North Corridor (2-30)', [2.6, 9.0], 'The corridor from the cross corridor to the floor lounge, past the pantry and the housekeeping lobby.', ['Rooms 2-33 – 2-39']],
    [2, 'hk_stair', 'Housekeeping, Risers & Stair Lobby (2-31)', [4.0, 4.6], 'A housekeeping satellite and riser in the lobby before core B\'s fire stair, the route to the stair marked and kept clear.', ['FD60 doors']],
    [2, 'lounge', 'Floor Lounge & Lift Lobby (2-35)', [4.5, 5.6], 'An inlaid marble lounge at core A\'s lifts: a ring chandelier in a coffered ceiling, silk panels, a bouclé sofa and leather armchairs on a wool rug, and a stone console.', ['Seats 4']],
    [3, 'sky', 'Sky Wing Corridor (3-01)', [2.0, 22.0], 'The sky wing\'s corridor along the glass under the rising shell, with planters at the sill and the floor\'s carpet and panelling.', ['Rooms 3-02, 3-05, 3-06']],
    [3, 'lift_lobby', 'Lift Lobby (3-03)', [2.4, 4.6], 'An inlaid marble lobby by core B with a brass ring pendant, a cushioned stone bench, the level directory and the fire-stair door.', ['Level directory']],
    [3, 'drum', 'The Drum · Specialty Restaurant & Bar (3-07)', [12.4, 12.0], 'The signature restaurant in the round: a chef\'s table under a crystal chandelier, eight tables round the glass, walnut fins radiating overhead, and on the back wall a back-lit onyx bar and a show kitchen with a robata grill and chef\'s counter.', ['38 covers + 9 counter seats']],
    [3, 'tower', 'Tower Corridor (3-09)', [2.6, 11.2], 'The corridor to the two tower suites, with a glass door at its end out onto the roof terrace.', ['Suites 3-10, 3-11']],
    [3, 'terrace', 'Roof Terrace & Sky Garden (3-12)', [13.5, 22.2], 'A rooftop retreat: composite deck and stone pavers, olive trees and grasses in stone planters behind a glass balustrade, a fire lounge under a pergola, a dining terrace with a stone bar, and a sun deck with loungers, daybeds and a lawn.', ['Seats ≈ 40', 'Fire table, parasols, pergola lights']],
    [3, 'plant_deck', 'Roof Plant Deck (3-13)', [13.5, 11.6], 'Two cooling towers, two rooftop fresh-air units, two GRP water tanks, condenser-water pumps and a pipe rack, exhaust fans, grating walkways and guard rails.', ['2 × CT, 2 × RTU, 2 × tanks']],
  ]
  for (const [lv, key, name, size, description, specs] of serviceRooms) {
    const fl = upper.find((u) => u.level === lv)!
    rooms.push({ ...groundRoom(name, key, size, description, specs, []), meshName: `room_hotel_${lv}_${key}`, floorId: fl.id })
  }
  const deluxeFloor = upper.find((fl) => fl.level === DELUXE_LEVEL)!
  rooms.push(...DELUXE_BAYS.map((bay, i) => ({
    id: id('room'), name: `Deluxe Room ${bay.id}`, kind: 'room' as const, meshName: DELUXE_MESH_NAMES[i], floorId: deluxeFloor.id,
    dimensions: { length: 29.5, width: 18.5, unit: 'ft' as const }, areaSqft: 546,
    description:
      'A deluxe king room on the second floor, 9.00 × 5.63 m, looking north over the service lane. Off the corridor a dressing passage runs between the bathroom and a wardrobe wall with an open niche, a luggage bench and a minibar cabinet, and opens into the room. The bed stands broadside against a floor-to-ceiling fluted walnut wall on a plinth lit beneath so it floats, under a channel-tufted headboard, with floating nightstands and an alabaster globe hanging over each, and a round landscape in a bronze frame on the wall beside it. Facing the foot of the bed, a warm stone wall carries a floating console under a television in a back-lit recess, with a lit display unit of open shelves beside it. At the end of the room a curved cream sofa on a round rug faces a wall of glass and the city beyond, with marble and timber tables at three heights before it, a swivel chair and its drum table, a writing console, a floor lamp and palms in the corners. Overhead, a layered cove tray: a plaster field of recessed downlights, a continuous warm LED line round a rounded rectangle, the tray below it, a second lit line, and a fibre-optic star panel recessed in the middle. The bathroom follows the room: marble, walnut and dark bronze, a walk-in rain shower behind frameless glass, a floating vanity under a back-lit mirror, and a wall-hung WC in its own screened bay. No bathtub.',
    specs: [
      '9.00 × 5.63 m, 50.7 m² (546 sq ft) including the bathroom',
      'Ceiling 3.05 m, with a two-step cove tray and a star panel',
      'King bed on a lit plinth, fluted walnut feature wall',
      'Wardrobe run with open niche, luggage bench and minibar',
      'Writing console, curved sofa and lounge chair at the glass',
      'Bathroom 3.00 × 3.15 m: walk-in shower, vanity, wall-hung WC, no bathtub',
      'Warm LED coves, downlights and hidden joinery lighting throughout',
    ],
    amenities: ['King bed', 'Lounge seating', 'Writing desk', 'Walk-in rain shower', 'Back-lit vanity mirror', 'Wardrobe and safe', 'Minibar', 'Smart television', 'City view'],
    media: [],
  })))
  // The Premium Rooms without Jacuzzi: one approved design (2-26) in all four, set out to each room's walls.
  const FLOOR_NAME = ['ground floor', 'first floor', 'second floor', 'third level']
  rooms.push(...PREMIUM_ROOMS.map(({ id: roomId, layout: L, facing }) => {
    const sp = PREMIUM_SPACES.find((s) => s.id === roomId)!
    const m2 = L.depth * L.width
    const sqft = Math.round(m2 * 10.7639)
    const size = `${L.depth.toFixed(2)} × ${L.width.toFixed(2)} m`
    return {
      id: id('room'), name: `Premium Room ${roomId}`, kind: 'room' as const, meshName: premiumMeshName(roomId), floorId: upper.find((fl) => fl.level === sp.level)!.id,
      dimensions: { length: Math.round(L.depth * 32.808) / 10, width: Math.round(L.width * 32.808) / 10, unit: 'ft' as const }, areaSqft: sqft,
      description:
        `A premium king room without a jacuzzi, ${size}, on the ${FLOOR_NAME[sp.level]}, its glass facing ${facing}. From the corridor the entry runs past a fluted-oak wardrobe with a lit open section and a minibar under a back-lit mirror, and opens into a pale, warm bedroom. The bed is centred on a floor-to-ceiling feature wall: a limewashed plaster panel carrying a large abstract canvas, flanked by plaster strips and fluted light oak, with warm LED in every joint and a wall-washer above. A cluster of slim brass tube pendants hangs over a cream upholstered bed with a two-panel headboard, white linen, taupe cushions and a taupe throw, with a bouclé bench and a fringed throw at its foot, two-drawer oak nightstands with ceramic lamps, and a large textured rug on wide pale oak boards. At the full-height black-framed glazing, hung with sheers, stand a bouclé lounge chair, a travertine drum table and an olive tree in a stone planter. The bathroom follows the room in cream stone, rift oak and polished brass: a walk-in rain shower behind a frameless screen, a floating vanity with a vessel basin under a back-lit mirror, a wall-hung WC and a heated towel ladder. No jacuzzi and no bathtub.`,
      specs: [
        `${size}, ${m2.toFixed(1)} m² (${sqft} sq ft) including the bathroom`,
        'Ceiling 3.05 m; the reference\'s double-height wall is taken to the full storey',
        'King bed centred on a plaster, fluted-oak and LED feature wall',
        'Brass tube-pendant cluster over the bed; lounge chair, drum table and olive tree at the glass',
        `Bathroom ${(L.bath.u1 - L.bath.u0).toFixed(2)} × ${(L.bath.v1 - L.bath.v0).toFixed(2)} m: walk-in shower, vanity, wall-hung WC, no bathtub or jacuzzi`,
      ],
      amenities: ['King bed', 'Lounge chair', 'Walk-in rain shower', 'Back-lit vanity mirror', 'Wardrobe with lit open shelving', 'Minibar', 'Garden view'],
      media: [],
    }
  }))
  // The Premium Rooms with Jacuzzi: bedroom phase, the approved 3-05 design in all three. The
  // bathroom (with the jacuzzi) keeps its allocated space and is fitted in the next phase.
  rooms.push(...JACUZZI_ROOMS.map(({ id: roomId, layout: L }) => {
    const sp = JACUZZI_SPACES.find((s) => s.id === roomId)!
    const m2 = L.depth * L.width
    const sqft = Math.round(m2 * 10.7639)
    return {
      id: id('room'), name: `Premium Room with Jacuzzi ${roomId}`, kind: 'room' as const, meshName: jacuzziMeshName(roomId), floorId: upper.find((fl) => fl.level === sp.level)!.id,
      dimensions: { length: Math.round(L.depth * 32.808) / 10, width: Math.round(L.width * 32.808) / 10, unit: 'ft' as const }, areaSqft: sqft,
      description:
        `A premium king room with a jacuzzi, ${L.depth.toFixed(2)} × ${L.width.toFixed(2)} m, ${sp.level === 3 ? 'in the sky wing on the third level' : 'on the second floor off the north corridor'}, its glass facing north. The room door opens into a lit walk-in closet — open shelving and hanging on two walls round a cream lacquer island dresser under white marble — which opens wide onto the bedroom between bronze-mirror pilasters. The bed stands against a wall of taupe upholstered panels with brass inlays, under a half-moon copper-and-cream roundel on a warm halo, with linked-ring LED sconces on brass strips either side and cream lacquer nightstands. It is a cream channel-tufted bed with white linen, taupe and cocoa cushions and a cocoa throw laid across its foot. Before it, on a large beige rug over herringbone oak, a curved cream velvet sofa wraps round a reeded drum coffee table with a white marble top, with a blush velvet tub chair and a slim brass side table; a looping three-ring LED chandelier hangs over the group. A cream vanity with a round back-lit mirror and an upholstered stool stands on the bathroom wall; sheers and taupe drapes hang at the glass. Overhead, a coffered ceiling with warm LED coves and downlights. The bathroom with the jacuzzi is the next phase.`,
      specs: [
        `${L.depth.toFixed(2)} × ${L.width.toFixed(2)} m, ${m2.toFixed(1)} m² (${sqft} sq ft) including the bathroom`,
        'Walk-in closet with island dresser, open to the bedroom',
        'Upholstered panel bed wall with roundel and linked-ring sconces',
        'Curved sofa, drum coffee table, tub chair and ring chandelier',
        `Jacuzzi bathroom ${(L.bath.u1 - L.bath.u0).toFixed(2)} × ${(L.bath.v1 - L.bath.v0).toFixed(2)} m: next phase`,
      ],
      amenities: ['King bed', 'Walk-in closet', 'Curved sofa lounge', 'Vanity', 'Jacuzzi (bathroom, next phase)'],
      media: [],
    }
  }))
  // The Luxury Suites with Jacuzzi: bedroom phase, the approved 2-11 design in all eleven, each
  // set out to the largest rectangle its own shell allows. The jacuzzi bathroom keeps its
  // allocated space and is fitted in the next phase.
  const WHERE: Record<string, string> = {
    '2-11': 'at the west end of the second floor, looking onto the pool deck',
    '2-37': "on the second floor's south-east front corner, under the drum",
    '3-10': 'in the tower block on the third level, facing west',
    '3-11': 'in the tower block on the third level, facing east',
    '4-08': 'in the tower block on the fourth level, facing west',
    '5-04': 'in the tower block on the fifth level, facing west',
    '6-02': "the penthouse, the west side of the tower block's top floor",
    '4-04': 'in the drum on the fourth level, facing west',
    '4-05': 'in the drum on the fourth level, facing east',
    '5-01': "the presidential suite, on the drum's fifth level",
    '4-03': 'the sky suite, under the rising shell on the fourth level',
  }
  rooms.push(...LUXURY_ROOMS.map(({ id: roomId, layout: L }) => {
    const sp = LUXURY_SPACES.find((s) => s.id === roomId)!
    const m2 = L.depth * L.width
    const sqft = Math.round(m2 * 10.7639)
    return {
      id: id('room'), name: `${roomId === '5-01' ? 'Presidential Suite' : roomId === '6-02' ? 'Penthouse Suite' : roomId === '4-03' ? 'Sky Suite' : 'Luxury Suite with Jacuzzi'} ${roomId}`, kind: 'room' as const, meshName: luxuryMeshName(roomId), floorId: upper.find((fl) => fl.level === sp.level)!.id,
      dimensions: { length: Math.round(L.width * 32.808) / 10, width: Math.round(L.depth * 32.808) / 10, unit: 'ft' as const }, areaSqft: sqft,
      description:
        `A luxury suite with a jacuzzi, ${L.width.toFixed(2)} × ${L.depth.toFixed(2)} m, ${WHERE[roomId] ?? 'in the hotel'}, with ${['', 'one', 'two', 'three', 'four'][L.windows.length]} arched French window${L.windows.length === 1 ? '' : 's'}. A white-and-gold French classical bedroom: ivory boiserie with moulded panels, fluted pilasters, a dado rail and a deep cornice; a recessed dome lit round its rim, with a carved medallion and a tiered crystal chandelier. The bed stands against the long wall, a camel-backed diamond-tufted ivory headboard in a carved gilt frame with a crest, ivory silk bedding with a gold-embroidered runner and three rows of shams and cushions, a tufted bench on gilt cabriole legs at its foot, black lacquer and gilt nightstands with porcelain lamps. A great gilt-framed oil hangs between candle sconces by the door, a portrait over a lacquer console by the glass. Champagne silk swags and tied-back drapes over sheers dress the windows; before them two ivory bergères, one with its ottoman, stand round a pedestal table of white flowers; a black lacquer commode with a great arrangement stands opposite the bed. A dark walnut herringbone floor under a large ivory-and-gold Persian rug. The jacuzzi bathroom is the next phase.`,
      specs: [
        `${L.width.toFixed(2)} × ${L.depth.toFixed(2)} m, ${m2.toFixed(1)} m² (${sqft} sq ft) including the bathroom`,
        'Recessed lit dome with medallion and crystal chandelier',
        'Tufted ivory bed in a carved gilt frame; tufted bench',
        `${['', 'One', 'Two', 'Three', 'Four'][L.windows.length]} arched French window${L.windows.length === 1 ? '' : 's'} with swags and tied drapes; two bergères`,
        `Jacuzzi bathroom ${(L.bath.u1 - L.bath.u0).toFixed(2)} × ${(L.bath.v1 - L.bath.v0).toFixed(2)} m: next phase`,
      ],
      amenities: ['King bed', 'Bergère seating', 'Crystal chandelier', 'Pool-deck view', 'Jacuzzi (bathroom, next phase)'],
      media: [],
    }
  }))
  // The Luxury Suites without Jacuzzi: one design, bedroom and bathroom together, in all five.
  const SUITE_WHERE: Record<string, string> = {
    '2-38': 'on the second floor over the lobby, facing the forecourt and the road',
    '2-39': 'on the second floor beside the Starbucks cup, which notches this corner',
    '4-09': 'in the tower block on the fourth level, facing east',
    '5-05': 'in the tower block on the fifth level, facing east',
    '6-03': "on the tower block's top floor, facing east",
  }
  rooms.push(...SUITE_ROOMS.map(({ id: roomId, layout: L }) => {
    const sp = SUITE_SPACES.find((s) => s.id === roomId)!
    const m2 = L.depth * L.width
    const sqft = Math.round(m2 * 10.7639)
    const bathA = (L.bath.u1 - L.bath.u0) * (L.bath.v1 - L.bath.v0)
    return {
      id: id('room'), name: `Luxury Suite ${roomId}`, kind: 'room' as const, meshName: suiteMeshName(roomId), floorId: upper.find((fl) => fl.level === sp.level)!.id,
      dimensions: { length: Math.round(L.depth * 32.808) / 10, width: Math.round(L.width * 32.808) / 10, unit: 'ft' as const }, areaSqft: sqft,
      description:
        `A luxury suite without a jacuzzi, ${L.depth.toFixed(2)} × ${L.width.toFixed(2)} m, ${SUITE_WHERE[roomId] ?? 'in the hotel'}. The bed stands in a tall arched alcove lined with blue-grey velvet in deep vertical channels, inside a cream surround with a slim gold reveal; a cream channel-tufted headboard, white linen, a blue-grey throw folded across the foot, and cream reeded night cabinets with gold pulls under slim gold-and-crystal pendants. A cream bouclé bench on gold legs stands at its foot. The exterior wall beside the bed is full-height curtain-wall glazing, with silver mullions and a horizontal transom matching the hotel façade; open blue-grey curtains frame the clear glass. A curved cream bouclé sofa, round white marble table and blue-grey velvet swivel chair sit by the glazing, with an olive tree in a pale planter beside the bed. Cream marble underfoot, a large blue-and-cream rug, quiet panelled walls, a deep cornice and a lit cove, and a tiered crystal chandelier over the room. The bathroom follows the bedroom in the same cream marble, reeded lacquer and soft gold: a walk-in shower behind a frameless screen, a floating vanity with a vessel basin under a lit mirror, a wall-hung WC and a heated towel bar. No bath and no jacuzzi.`,
      specs: [
        `${L.depth.toFixed(2)} × ${L.width.toFixed(2)} m, ${m2.toFixed(1)} m² (${sqft} sq ft) including the bathroom`,
        'Arched velvet alcove bed wall with a gold reveal',
        'Full-height exterior curtain wall with silver mullions and open blue-grey side curtains',
        'Tiered crystal chandelier and paired bedside pendants',
        `Bathroom ${(L.bath.u1 - L.bath.u0).toFixed(2)} × ${(L.bath.v1 - L.bath.v0).toFixed(2)} m (${bathA.toFixed(1)} m²): walk-in shower, vanity, WC — no bath`,
      ],
      amenities: ['King bed', 'Curved sofa lounge', 'Walk-in shower', 'Sea view', 'Crystal chandelier'],
      media: [],
    }
  }))
  // The Standard Rooms: one design, from the client's photograph, in all seven bays of the second floor's rear band.
  rooms.push(...STANDARD_ROOMS.map(({ id: roomId, layout: L }) => {
    const sp = STANDARD_SPACES.find((s) => s.id === roomId)!
    const m2 = L.depth * L.width
    const sqft = Math.round(m2 * 10.7639)
    const size = `${L.depth.toFixed(2)} × ${L.width.toFixed(2)} m`
    const bathA = (L.bath.u1 - L.bath.u0) * (L.bath.v1 - L.bath.v0)
    return {
      id: id('room'), name: `Standard Room ${roomId}`, kind: 'room' as const, meshName: standardMeshName(roomId), floorId: upper.find((fl) => fl.level === sp.level)!.id,
      dimensions: { length: Math.round(L.depth * 32.808) / 10, width: Math.round(L.width * 32.808) / 10, unit: 'ft' as const }, areaSqft: sqft,
      description:
        `A standard king room, ${size}, on the second floor, its full-height glass facing south over the rear of the plot. A cool greige-and-silver room: the bed stands against a full-height grey fabric panel in a slim nickel trim carrying a large silver-framed abstract, with strips of smoked mirror either side. A grey velvet headboard in vertical channels with rounded shoulders, white linen, a chunky grey knit throw laid across on the diagonal, reeded light-grey nightstands with crystal lamps under white drum shades, and a grey velvet channel bench with a fringed throw at the foot, on a grey-and-ivory abstract rug over pale washed-oak boards. A ring chandelier of crystal drops hangs in a white tray ceiling ringed with downlights. At the window, white sheers and grey drapes, a grey velvet tub chair, a small marble-and-nickel table with an orchid, and an olive tree in a white planter. Opposite the bed, a white lacquer dresser under a marble top with a wall television over it and a bouclé pouf beside it; a tall nickel-framed mirror; an entry with a wardrobe and a minibar with its fridge. The bathroom follows the room in grey-veined white marble, pale stone, grey lacquer and polished nickel: a walk-in shower behind a glass screen, a vanity under a mirror, a wall-hung WC and a towel ladder. No bathtub and no jacuzzi.`,
      specs: [
        `${size}, ${m2.toFixed(1)} m² (${sqft} sq ft) including the bathroom`,
        'Tray ceiling 3.05 m with downlights and a crystal ring chandelier',
        'King bed on a grey fabric, smoked-mirror and nickel feature wall',
        'Tub chair, side table and olive tree at the full-height glass',
        `Bathroom ${(L.bath.u1 - L.bath.u0).toFixed(2)} × ${(L.bath.v1 - L.bath.v0).toFixed(2)} m (${bathA.toFixed(1)} m²): walk-in shower, vanity, wall-hung WC, no bathtub or jacuzzi`,
      ],
      amenities: ['King bed', 'Tub chair', 'Walk-in shower', 'Wardrobe', 'Minibar', 'Smart television', 'Crystal chandelier'],
      media: [],
    }
  }))
  return {
    id: 'p_kalakal_hotel', slug: 'kalakal-hotel', name: 'Terranova Hotel', type: 'commercial', location: 'Kallakal, NH-44',
    tagline: 'A curved-glass hotel with its glass drum, Starbucks in a giant coffee cup, a pool deck and basement parking, on the HMDA road frontage',
    thumbnailUrl: placeholderImage('Terranova Hotel', 160, 800, 500),
    stats: [{ label: 'Plot', value: '4,676 sq yd' }, { label: 'Height', value: '26.9 m' }, { label: 'Facing', value: 'East' }],
    description:
      'A hotel on Plot A-04 in Kallakal, facing east onto the 250 ft HMDA master plan road, after the client\'s reference design. A podium of curved glass, a double-height ground floor and two more, runs back over most of the plot\'s depth: at the south end of the front a glass block with a rounded corner carrying a three-storey glass drum, its first floor set back, its roof sweeping down to the south in a silver blade; a silver band hugging the drum\'s foot with the name on it, rising gently past the lobby into the coffee cup; the double-height lobby behind a deep curved canopy edged in warm LED light on stainless columns; behind the cup, the main block\'s roof rising as a silver shell. Behind the drum, on the podium\'s roof, four more floors in a rounded block glazed and banded like the drum, its front reaching into the drum\'s back. At the north end of the front Starbucks\' giant coffee cup, from the second reference, is set into the main block, which wraps round behind it. All parking is in two basements under the building and the forecourt, reached by a covered two-way ramp down the south side; behind the hotel there is only the pool deck, with no lawns, trees or planting.',
    highlights: {
      Plot: 'A-04 · 124′3″ × 340′7″ (4,676 sq yd)', Facing: 'East, onto the 250 ft HMDA road', Structure: '2 basements + podium (ground + 2) + drum (3 floors) + 4 floors behind the drum',
      Height: 'Podium band 12.65 m, drum 23.1 m, roof shell 24.65 m, block behind the drum 26.15 m (parapet 26.9 m)', Plan: 'Podium up to 31.9 × 60.6 m; drum 14.4 m across; block behind it 15 × 17 m', 'Façade': 'Clear and back-painted curtain glass, silver aluminium bands, LED lines',
      Setbacks: 'South 7.0 m beside the ramp, 1.2 m behind it · north 4.5 m (service lane) · front 17 m to the glass · rear 25.7 m (pool deck)', Parking: '55 bays on B1 and B2; none above ground',
    },
    model: { kind: 'furnished', design: 'kalakal-hotel' }, floors: [...levels.floors, ...upper], rooms,
    // Camera positions in scene metres: +z east (the HMDA road), +x north. The lobby's doors are at (0, 33).
    presets: [
      { id: 'reference', name: 'As in the reference', position: [36, 20, 100], target: [-1, 12, 20], fov: 38 },
      { id: 'front', name: 'East elevation', position: [1, 16, 100], target: [1, 13, 10], fov: 40 },
      { id: 'street', name: 'From the road', position: [-8, 9, 92], target: [0, 12, 30], fov: 55 },
      { id: 'entrance', name: 'Canopy and lobby, eye level', position: [3, 1.7, 48], target: [-1.5, 2.4, 32], fov: 62 },
      { id: 'starbucks', name: 'Starbucks', position: [17, 7, 64], target: [9.8, 7, 35.4], fov: 50 },
      { id: 'drum', name: 'Drum, close-up', position: [-16, 18, 66], target: [-4, 18, 26], fov: 50 },
      { id: 'southeast', name: 'South-east corner', position: [-56, 22, 90], target: [-2, 12, 20], fov: 45 },
      { id: 'northeast', name: 'North-east corner', position: [52, 20, 86], target: [6, 12, 22], fov: 45 },
      { id: 'pool', name: 'Pool deck', position: [-24, 14, -60], target: [0, 1, -36], fov: 50 },
      { id: 'poolside', name: 'Poolside, eye level', position: [13, 1.7, -30.5], target: [-4, 1.2, -39], fov: 60 },
      { id: 'ramp', name: 'Basement ramp', position: [-15.4, 1.7, 40], target: [-15.4, 0.2, 20], fov: 55 },
      { id: 'rear', name: 'Rear', position: [-40, 26, -100], target: [0, 10, -10], fov: 50 },
      { id: 'aerial', name: 'Aerial', position: [80, 80, 110], target: [0, 5, 0] },
      { id: 'top', name: 'Plan view', position: [0, 240, -0.01], target: [0, 0, 0] },
      // The Phase 1 space plan, a floor at a time: looking down on the plan from the south-east.
      { id: 'g-space-plan', name: 'Ground floor · space plan', position: [22, 72, 58], target: [-1.5, 0.15, 3], fov: 42, level: 0 },
      { id: '1-space-plan', name: 'First floor · space plan', position: [22, 76, 58], target: [-1.5, 4.15, 3], fov: 42, level: 1 },
      { id: '2-space-plan', name: 'Second floor · space plan', position: [22, 80, 58], target: [-1.5, 8.15, 3], fov: 42, level: 2 },
      { id: '2-deluxe', name: 'Second floor · fitted deluxe rooms', position: [34, 30, -4], target: [9.9, 8.6, -9.1], fov: 46, level: 2 },
      { id: '3-space-plan', name: 'Third level · space plan', position: [22, 84, 58], target: [-1.5, 12.15, 3], fov: 42, level: 3 },
      { id: '4-space-plan', name: 'Fourth level · space plan', position: [26, 60, 62], target: [-2.0, 15.65, 20], fov: 40, level: 4 },
      { id: '5-space-plan', name: 'Fifth level · space plan', position: [26, 62, 62], target: [-2.0, 19.15, 20], fov: 40, level: 5 },
      { id: '6-space-plan', name: 'Sixth level · space plan', position: [26, 64, 62], target: [-4.0, 22.65, 16], fov: 40, level: 6 },
      { id: 'b1', name: 'B1 · overview', position: [36, 26, 66], target: [0, -3.3, 25], level: -1 },
      { id: 'b1-ramp', name: 'B1 · down the ramp', position: [-15.4, 1.0, 33], target: [-15.4, -3.0, 6], fov: 60, level: -1 },
      { id: 'b1-aisle', name: 'B1 · south aisle, eye level', position: [-9.25, -1.75, 46], target: [-9.25, -2.2, 10], fov: 60, level: -1 },
      { id: 'b1-lifts', name: 'B1 · lift lobby', position: [0, -1.75, 31], target: [0, -2.1, 24], fov: 58, level: -1 },
      { id: 'b2', name: 'B2 · overview', position: [36, 23, 66], target: [0, -6.6, 25], level: -2 },
      { id: 'b2-aisle', name: 'B2 · north aisle, eye level', position: [6.75, -5.05, 46], target: [6.75, -5.5, 10], fov: 60, level: -2 },
      { id: 'b2-ramp', name: 'B2 · up the ramp to B1', position: [15.35, -4.9, 42], target: [15.35, -5.2, 20], fov: 60, level: -2 },
    ],
    media: [],
  }
}

/**
 * Terranova Square on commercial Plot A-01, Kallakal: the existing exterior and site plan with a
 * conceptual G+4 commercial floor programme. Existing site amenities map to amenity_* hotspots;
 * planned interior zones are mapped by floor and remain fit-out free.
 */
function kalakalA01(): Property {
  const a01Levels = basementFloors()
  const plannedFloors = a01FloorRecords(id)
  const floors = [...plannedFloors, a01Levels.B1, a01Levels.B2]
  const area = (name: string, meshName: string, [lengthFt, widthFt]: [number, number], description: string, specs: string[], amenities: string[] = []): Room => ({
    id: id('room'), name, kind: 'outdoor', meshName, floorId: null,
    dimensions: { length: lengthFt, width: widthFt, unit: 'ft' }, areaSqft: Math.round(lengthFt * widthFt), description, specs, amenities, media: [],
  })
  const rooms: Room[] = [
    area('Existing Entrance & Ramp Drum', 'amenity_entrance', [20, 12],
      'Existing pedestrian entrance and glazed helical-ramp drum retained from the Terranova Square reference design. The entrance connects to the proposed ground-floor lobby; the vehicle ramp remains an existing constraint and is excluded from tenant area where it passes through upper levels.',
      ['Existing glazed drum, 14.8 m across', 'Existing helical ramp through the current decks', 'Ground-floor lobby allocation is conceptual'],
      ['Public entrance', 'Vertical circulation subject to access review']),
    area('Existing Ground-Level Frontage', 'amenity_shops', [45, 13],
      'The existing ground-level glazed frontage is retained in the exterior model. Its internal use is subject to the revised ground-floor lobby and facilities plan; no new shop interior or fit-out is included.',
      ['Existing façade retained', 'Internal planning shown separately by floor']),
    area('Forecourt & Lawns', 'amenity_forecourt', [136, 39],
      'The landscaped forecourt between the building and the road: flamed granite paving with an entrance walk straight to the drum\'s doors, between two lawns edged in granite and planted with neem and a rain tree, low hedges along the walk, benches and bollard lights.',
      ['Flamed granite paving', 'Granite-edged lawns with neem and rain trees', 'Bollard lighting along the walk', 'Stainless bollards on the road edge'], ['Seating', 'Shade trees']),
    area('Vehicle Entry & Exit', 'amenity_parking', [20, 32],
      'One way round the block: in off the HMDA road down a 5.7 m entry drive along the south boundary to the entry and exit portals in the block\'s south end, each under a striped height bar either side of a kerbed island with the parking sign; then across the connector behind the block and out up the 4.2 m exit road along the north boundary to a give-way line at the road.',
      ['Two portals, 3.6 m wide, 2.75 m clear', 'Height bars at 2.4 m', 'One-way 5.7 m entry drive and 4.2 m exit road', 'Speed tables at the way in and the way out', 'No access from the cross road'], ['Existing basement parking; capacity subject to revalidation', 'Drop-off on the entry drive']),
    area('Service Court & Utility Yard', 'amenity_service', [143, 37],
      'Behind the block: a 6.5 m connector from the entry drive to the exit road, past the roller-shuttered service rooms in the rear wall; beyond it a lawn with rain trees and the fenced substation and generator yard in the north-west corner, all closed off from the cross road by an unbroken boundary wall.',
      ['Service connector, one way, drive to exit road', 'Transformer and DG set in a fenced yard', 'Roller-shuttered stores at the rear', 'Unbroken rear boundary wall'], ['Substation', 'Service access']),
    basementArea(a01Levels.B1, -1, [159, 119], 28,
      'The upper basement under the block, the connector and the forecourt. 3.5 m inside the portals in the block\'s south end, behind the height bars, the one-way IN and OUT ramps fall north at 1:6 and land in a turning area by the east cross aisle; the two-way ramp to B2 runs along the back wall from the west cross aisle. Bays face the east wall and the north aisle, parallel bays line the rest, all on trowelled concrete with painted bays, numbers and arrows, the blue level band on walls and columns, LED battens, jet fans and sprinklers overhead. Two lifts and a stair rise from the north aisle to the drum lobby.',
      ['One-way IN and OUT ramps from the south portals, 3.2 m, 1:6', 'Two-way ramp to B2 along the back wall, 5.5 m', 'Two lifts and a stair up to the drum lobby; fire stairs north and south-west', 'EV charging and accessible bays']),
    basementArea(a01Levels.B2, -2, [159, 119], 31,
      'The lower basement, reached by the ramp along the back wall and laid out like B1, with its green level band; where the ramps from the ground stand on B1, B2 has a lane and a row of parallel bays. The fire pump room is in the north-west corner.',
      ['Two-way ramp up to B1', 'Fire pump room', 'Two lifts and a stair to the drum lobby']),
    ...a01PlannedRooms(plannedFloors, [0, 1, 2, 3, 4]),
  ]
  /*
   * The ground floor's interior (kalakalA01/ground), fitted out and walkable: each room opens in
   * the room viewer on a composed view.
   */
  const ground = plannedFloors.find((f) => f.level === 0)!
  const a01Room = (name: string, key: string, [lengthM, widthM]: [number, number], description: string, specs: string[], amenities: string[]): Room => ({
    id: id('room'), name, kind: 'room', meshName: `room_a01_0_${key}`, floorId: ground.id,
    dimensions: { length: Math.round(lengthM * 32.808) / 10, width: Math.round(widthM * 32.808) / 10, unit: 'ft' }, areaSqft: Math.round(lengthM * widthM * 10.7639), description, specs, amenities, media: [],
  })
  rooms.push(
    a01Room('Grand Lobby & Reception (G-01)', 'lobby', [14.8, 8.6],
      'The glazed drum\'s front half under a 3.6 m ceiling: polished cream marble with an emperador border and a brass-inlaid medallion under a three-ring brass chandelier, a back wall of book-matched marble and fluted walnut carrying TERRANOVA SQUARE in brass, the reception desk on the axis of the doors with the visitor self check-in beside it, and a lounge in the curve of the glass on either side.',
      ['About 112 m², ceiling 3.6 m, coffer 3.84 m', 'Reception for two, visitor self check-in', 'Two lounges of four', 'Portals to the visitor lounge and Café Brew'], ['Reception', 'Visitor sign-in and day passes', 'Lounge seating', 'Parking lifts to B1 · B2']),
    a01Room('Café Brew (G-02)', 'cafe', [7.7, 5.9],
      'The coffee bar behind the south shopfront, open to the street and to the lobby: a fluted walnut counter under white quartz with a pastry case, a three-group espresso machine on the back bar, marble bistro tables, a window bar, a cognac leather banquette, a retail wall of beans and cups, under an oak-slat ceiling.',
      ['Seats 18', 'Herringbone oak floor', 'Own street door'], ['Espresso and filter', 'Bakes and lunch', 'Retail beans']),
    a01Room('Visitor Lounge (G-03)', 'lounge', [12.9, 5.9],
      'Along the north glass between the lobby and the gates: the building\'s digital directory on a fluted walnut wall, a bouclé sofa and velvet chairs on a wool rug under a lit coffer, a six-seat oak work table, an acoustic phone booth, drinking water, and the washrooms off it.',
      ['Marble floor, ceiling 3.12 m', 'Digital directory', 'Phone booth'], ['Visitor waiting', 'Touch-down work', 'Wi-Fi']),
    a01Room('Security Control (G-SEC)', 'security', [2.7, 3.2],
      'The glazed command post watching the gates and the street: a CCTV wall, the access-control and building-management screens, two operator places, the fire-alarm panel.',
      ['Staffed 24 × 7', '64 cameras', 'Fire alarm and PA'], ['CCTV', 'Access control', 'Fire alarm panel']),
    a01Room('Office Lift Lobby (G-LL)', 'lift_lobby', [4.6, 5.9],
      'Behind three lanes of glass speed gates: two passenger lifts in bronze portals either side of fluted walnut, a backlit onyx wall, walnut on the lift core, the stair to every floor and the tenants\' own street door.',
      ['2 × 13-person lifts', 'Speed gates, one 900 mm lane', 'Stair ST-1'], ['Lifts', 'Stair', 'Tenant entrance']),
    a01Room('Ladies (G-WL)', 'ladies', [3.2, 3.4],
      'Charcoal porcelain floor, warm porcelain walls to the ceiling, three floor-to-ceiling walnut cubicles, a quartz vanity with two basins and brass sensor taps under a backlit mirror, a hand dryer.',
      ['3 cubicles', '2 basins'], ['Sensor taps', 'Hand dryer']),
    a01Room('Gents (G-WG)', 'gents', [3.25, 3.4],
      'As the Ladies: two walnut cubicles, three urinals behind walnut screens, a two-basin quartz vanity under a backlit mirror.',
      ['2 cubicles, 3 urinals', '2 basins'], ['Sensor taps', 'Hand dryer']),
    a01Room('Accessible WC (G-WA)', 'accessible', [2.05, 3.4],
      'A wheelchair-accessible WC off the corridor to the business centre: a 1.5 m turning circle, fixed and hinged grab rails, a basin reachable from the seat, an alarm cord to Security, baby changing.',
      ['Turning circle 1.5 m', 'Alarm to Security'], ['Accessible', 'Baby changing']),
    a01Room('Meeting Room (G-MR)', 'meeting', [4.4, 3.4],
      'An eight-seat meeting room: an oak table, black leather chairs, a 65″ screen for video calls over a walnut credenza, acoustic panels, booking at the door.',
      ['8 seats', '65″ screen, video calls'], ['Bookable', 'Video conferencing']),
    a01Room('Boardroom (G-BR)', 'boardroom', [4.3, 3.4],
      'A ten-seat boardroom: a walnut table with a stone inlay on a bronze plinth, cognac leather chairs, an 85″ screen with a room camera, walnut and linen-wrapped acoustic walls, a linear bronze pendant.',
      ['10 seats', '85″ screen, room camera'], ['Bookable', 'Catering from Café Brew']),
    a01Room('Building Management Office (G-BMO)', 'bmo', [3.25, 6.75],
      'Where the building is run: two engineers\' workstations on the BMS and CCTV, the facility manager\'s desk, files, the key cabinet, and the north fire exit.',
      ['3 work places', 'BMS, CCTV, access control'], ['Tenant help desk', 'Fire exit']),
    a01Room('Staff Pantry (G-PN)', 'pantry', [3.25, 2.2],
      'For the building\'s own staff: a kitchenette with sink, microwave, coffee machine and a tall fridge, wall cupboards, a table for two.',
      ['Kitchenette', 'Table for two'], ['Fridge', 'Microwave', 'Coffee']),
    a01Room('AHU & Janitor (G-AHU · G-JR)', 'plant', [4.7, 2.2],
      'The ground floor\'s air-handling unit drawing fresh air through the rear louvre, and the janitor\'s room with its mop sink, cleaning trolley and supplies; the service lobby to goods-in beside them.',
      ['AHU 12,000 m³/h', 'Mop sink'], ['Plant', 'Housekeeping']),
    a01Room('Electrical Room (G-ER)', 'electrical', [3.45, 2.2],
      'The LT switchboard, the changeover to the generators, distribution and the UPS, behind the second rear louvre.',
      ['1,600 A incomer', 'UPS 2 × 40 kVA'], ['Restricted access']),
    a01Room('IT & Comms Room (G-IT)', 'it', [2.6, 2.2],
      'Two network racks with dual fibre, the CCTV recorders and the access-control server, in-row cooling and gas suppression.',
      ['2 × 42U racks', 'Gas suppression'], ['Restricted access']),
    a01Room('Goods-in & Mail Room (G-GI)', 'goods', [7.6, 2.4],
      'Behind the ramp tunnel off the rear shutter: the building\'s deliveries, forty tenant pigeonholes, parcel shelving, the mail desk, a pallet truck and roll cages.',
      ['Rear roller shutter', '40 pigeonholes'], ['Deliveries', 'Mail']),
    a01Room('Facility Store & Waste (G-FS · G-WR)', 'store', [8.2, 2.4],
      'Racking of the building\'s spares, and the waste room behind its own shutter with wet, dry and reject bins collected nightly.',
      ['Racking 2.5 m', '3 × 1,100 L bins'], ['Storage', 'Waste']),
    a01Room('Parking Control (G-PC)', 'parking', [6.8, 2.4],
      'The car park\'s control room, its door onto the exit portal: number-plate cameras, barriers, pay stations and the intercoms, a cash safe and staff lockers.',
      ['ANPR at both portals', 'Space guidance B1 · B2'], ['Car park office']),
  )
  /*
   * The first floor's interior (kalakalA01/first): the multi-tenant office floor, fitted out within
   * its planning and walkable; each room opens in the room viewer on a composed view.
   */
  const first = plannedFloors.find((f) => f.level === 1)!
  const a01First = (name: string, key: string, [lengthM, widthM]: [number, number], description: string, specs: string[], amenities: string[]): Room => ({
    id: id('room'), name, kind: 'room', meshName: `room_a01_1_${key}`, floorId: first.id,
    dimensions: { length: Math.round(lengthM * 32.808) / 10, width: Math.round(widthM * 32.808) / 10, unit: 'ft' }, areaSqft: Math.round(lengthM * widthM * 10.7639), description, specs, amenities, media: [],
  })
  rooms.push(
    a01First('Lift Lobby (1-LL)', 'lift_lobby', [4.6, 3.2],
      'Out of the lifts onto polished cream marble with an emperador band and brass lines, under a lit coffer: fluted walnut and travertine round the bronze lift portals, the floor directory on its touch screen with a wayfinding sign whose every line takes you to the room it names, the fire door to the stair beside it.',
      ['Two passenger lifts, call buttons and car controls', 'Touch-screen floor directory', 'Stair to every floor'], ['Lifts', 'Directory and wayfinding']),
    a01First('Reception & Waiting (1-RC)', 'reception', [5.05, 2.35],
      'The floor\'s shared reception behind glass doors off the gallery: a fluted walnut wall lettered TERRANOVA SQUARE in brass, a walnut and stone desk with a visitor sign-in, a bouclé sofa, a coffee table and a tree by the south glass.',
      ['Oak floor, 2.72 m ceiling with a cove', 'Visitor sign-in', 'Shared by all four suites'], ['Reception', 'Waiting']),
    a01First('Meeting Room (1-MR)', 'meeting', [5.05, 2.9],
      'A six-seat room off the reception, glass on two façades with blinds that run down: a walnut table with a stone inlay under pendants, a walnut wall with a 65″ screen that switches on, a credenza, a booking panel at the door.',
      ['Seats 6', '65″ screen, camera, speakerphone', 'Corner glazing, motorised blinds'], ['Bookable']),
    a01First('Discussion Room (1-DR)', 'discussion', [3.75, 2.9],
      'An informal room for four off the gallery: lounge chairs round a round stone table, a sage felt wall with a screen, glass to the gallery with a frosted band, a blind on the façade.',
      ['Seats 4', 'Screen, wireless casting'], ['Bookable']),
    a01First('Conference Room (1-CR)', 'conference', [3.8, 2.9],
      'An eight-seat conference room: a long walnut table under a linear pendant, a walnut screen wall with a 75″ screen and camera, acoustic panels, glass to the gallery, blinds on the façade.',
      ['Seats 8', '75″ screen, 4K camera, ceiling mics', 'Acoustic panels'], ['Bookable', 'Video conferencing']),
    a01First('Gents (1-WG)', 'gents', [3.4, 2.9],
      'Book-matched marble to the ceiling, walnut cubicles whose doors open, two urinals, a quartz vanity with sensor taps under backlit mirrors, hand dryer, frosted glass to the street.',
      ['2 WCs, 2 urinals, 2 basins'], ['Washroom']),
    a01First('Ladies (1-WL)', 'ladies', [3.4, 2.9],
      'Book-matched marble to the ceiling, three walnut cubicles whose doors open, a quartz vanity with sensor taps under backlit mirrors, hand dryer, frosted glass to the street.',
      ['3 WCs, 2 basins'], ['Washroom']),
    a01First('Suite 101 · Halden & Rao (101)', 'small', [5.05, 9.15],
      'A small advocates\' practice: a fluted walnut reception counter before the firm\'s name, the senior partner\'s glass corner office with a walnut desk and leather chairs, three associates\' desks along the wall, a law library of walnut cases round a table for four; glass on two façades with blinds.',
      ['About 46 m²', 'Partner\'s office, 3 desks, library table', 'Corner glazing, blinds'], ['Reception', 'Private office', 'Meeting table']),
    a01First('Suite 102 · Studio Verde (102)', 'medium_w', [7.7, 9.15],
      'An architects\' studio: the director\'s glass office, a bench of six oak desks with twin screens down a sage felt spine, a crit table for six under three pendants beside a 3 m cork pin-up wall, a lounge by the door, the material library and a massing model under acrylic.',
      ['About 70 m²', '6 + 1 desks, crit table for 6', 'Pin-up wall, sketch board'], ['Private office', 'Open studio', 'Lounge']),
    a01First('Suite 103 · Meridian Capital (103)', 'large', [10.4, 9.15],
      'A wealth-advisory office: a dark emperador reception counter before a full-height fluted walnut wall lettered in brass, a client lounge, a glass client room for five, two partners\' corner offices, an analysts\' bench of six with twin screens, files and a phone booth.',
      ['About 95 m²', '2 partner offices, 6 desks, client room', 'Phone booth'], ['Reception', 'Private offices', 'Meeting room']),
    a01First('Suite 104 · Kinetic Labs (104)', 'medium_e', [7.0, 9.15],
      'A software team\'s floor: a single bench of eight white sit-stand desks with twin screens, bookable from the panel; the CTO\'s glass office in the corner, a glass huddle room with a screen, a phone booth, a lounge by the sprint board.',
      ['About 62 m²', '8 + 1 desks, huddle room for 4', 'Phone booth'], ['Private office', 'Open plan', 'Huddle room']),
    a01First('Pantry & Break-out (1-PN)', 'pantry', [4.5, 7.2],
      'The tenants\' shared pantry off the gallery: a walnut and white quartz kitchen with a bean-to-cup coffee machine, a sink, an oven and microwave, a full-height fridge and cupboards that open; an island with stools, two oak tables for four under pendants and a counter along the rear glass.',
      ['Seats 17', 'Coffee, filtered water, fridge', 'Shared by all four suites'], ['Pantry', 'Dining']),
    a01First('Electrical & Data Room (1-ED)', 'electrical', [3.65, 5.4],
      'The floor\'s power and network off the pantry: a sub-metered distribution board for each suite, two network racks on a UPS, cable ladders overhead.',
      ['4 tenant DBs, smart sub-meters', '2 × 42U racks, UPS 10 kVA'], ['Restricted access']),
    a01First('Housekeeping (1-HK)', 'housekeeping', [3.65, 5.15],
      'The floor\'s cleaning store off the pantry: a mop sink with hot and cold water, shelves of supplies and colour-coded cloths, the trolley and a vacuum.',
      ['Mop sink', 'Supplies shelving'], ['Staff only']),
  )
  /*
   * The second floor's interior (kalakalA01/second): planned as the first is, its core built the
   * same way, its shared rooms and four suites its own.
   */
  const second = plannedFloors.find((f) => f.level === 2)!
  const a01Second = (name: string, key: string, [lengthM, widthM]: [number, number], description: string, specs: string[], amenities: string[]): Room => ({
    id: id('room'), name, kind: 'room', meshName: `room_a01_2_${key}`, floorId: second.id,
    dimensions: { length: Math.round(lengthM * 32.808) / 10, width: Math.round(widthM * 32.808) / 10, unit: 'ft' }, areaSqft: Math.round(lengthM * widthM * 10.7639), description, specs, amenities, media: [],
  })
  rooms.push(
    a01Second('Lift Lobby (2-LL)', 'lift_lobby', [4.6, 3.2],
      'Out of the lifts onto polished cream marble with an emperador band and brass lines, under a lit coffer: fluted walnut and travertine round the bronze lift portals, the second floor\'s directory on its touch screen with a wayfinding sign to every room, the fire door to the stair beside it.',
      ['Two passenger lifts, call buttons and car controls', 'Touch-screen floor directory', 'Stair to every floor'], ['Lifts', 'Directory and wayfinding']),
    a01Second('Reception & Waiting (2-RC)', 'reception', [5.05, 2.35],
      'The floor\'s shared reception behind glass doors off the gallery: a single travertine block desk facing the doors with a bronze shadow gap lit at its foot, a travertine wall ribbed in bronze and lettered TERRANOVA SQUARE, a bouclé sofa, a leather lounge chair and a stone table on the south glass.',
      ['Travertine floor, 2.72 m ceiling with a cove', 'Visitor sign-in with QR passes', 'Shared by all four suites'], ['Reception', 'Waiting']),
    a01Second('Meeting Room (2-MR)', 'meeting', [5.05, 2.9],
      'A seven-seat room off the reception: a racetrack table in light oak with a taupe leather inlay on bronze pedestals, a navy felt wall with an oak-framed 65″ screen, glass on two façades with blinds, a booking panel at the door.',
      ['Seats 7', '65″ screen, camera, speakerphone', 'Corner glazing, blinds'], ['Bookable']),
    a01Second('Discussion Room (2-DR)', 'discussion', [3.75, 2.9],
      'A stand-up room for short meetings: a high oak table with six leather stools, a whiteboard the width of the room with pens on a bronze ledge, a screen on a sage felt wall, glass to the gallery, a blind on the façade.',
      ['6 standing or perched', '2.5 m whiteboard, 50″ screen'], ['Bookable by 15 or 30 minutes']),
    a01Second('Conference Room (2-CR)', 'conference', [3.8, 2.9],
      'An eight-seat conference room: a light oak table with a taupe leather inlay under an oak slatted raft lit at its edge, a navy fabric wall with a 75″ screen and camera, oak acoustic slats on the opposite wall, blinds on the façade.',
      ['Seats 8', '75″ screen, camera, ceiling mics', 'Oak acoustic slats and raft'], ['Bookable', 'Video conferencing']),
    a01Second('Gents (2-WG)', 'gents', [3.4, 2.9],
      'Book-matched marble to the ceiling, walnut cubicles whose doors open, two urinals, a quartz vanity with sensor taps under backlit mirrors, hand dryer, frosted glass to the street.',
      ['2 WCs, 2 urinals, 2 basins'], ['Washroom']),
    a01Second('Ladies (2-WL)', 'ladies', [3.4, 2.9],
      'Book-matched marble to the ceiling, three walnut cubicles whose doors open, a quartz vanity with sensor taps under backlit mirrors, hand dryer, frosted glass to the street.',
      ['3 WCs, 2 basins'], ['Washroom']),
    a01Second('Suite 201 · Iyer & Menon (201)', 'small', [5.05, 9.15],
      'A chartered accountants\' practice: a sage front-office counter beside the firm\'s name on oak, the partner\'s glass office in the north corner, four audit desks by the south glass, a wall of oak records cupboards, a client table for four under a pendant.',
      ['About 46 m²', 'Partner\'s office, 4 desks, client table', 'Records wall'], ['Reception', 'Private office', 'Meeting table']),
    a01Second('Suite 202 · Kestrel Films (202)', 'medium_w', [7.7, 9.15],
      'A film and media studio: a screening room in glass with its blinds down, a 98″ screen and a velvet sofa; three edit bays on black acoustic panels with twin screens of the timeline; a production table for six under the shoot board; a lounge of camera cases, a tripod and film posters by the door.',
      ['About 70 m²', 'Screening room, 3 edit bays', 'Production table for 6'], ['Screening room', 'Edit suites', 'Lounge']),
    a01Second('Suite 203 · Arcadia Infra (203)', 'large', [10.4, 9.15],
      'A developer\'s office: a travertine reception counter before a travertine wall lettered in bronze, a 1:1000 model of the masterplan under acrylic, a glass boardroom for nine, the managing director\'s corner office, a project bench of six with twin screens, plan chests, files and a phone booth.',
      ['About 95 m²', 'Boardroom for 9, MD\'s office, 6 desks', 'Masterplan model, phone booth'], ['Reception', 'Boardroom', 'Private office']),
    a01Second('Suite 204 · Maison Sutra (204)', 'medium_e', [7.0, 9.15],
      'A fashion house: a showroom on the corridor with the season on two bronze rails, a full-height mirror and a bouclé pouf; the atelier behind it with a white cutting table, dress forms, a fabric library of sixteen bolts, three designers\' desks and the creative director\'s glass office with the moodboard.',
      ['About 62 m²', 'Showroom, atelier, 3 + 1 desks', 'Cutting table, fabric library'], ['Showroom', 'Atelier', 'Private office']),
    a01Second('Pantry & Break-out (2-PN)', 'pantry', [4.5, 7.2],
      'The tenants\' shared pantry off the gallery: a walnut and white quartz kitchen with a bean-to-cup coffee machine, a sink, an oven and microwave, a full-height fridge and cupboards that open; an island with stools, two oak tables for four under pendants and a counter along the rear glass.',
      ['Seats 17', 'Coffee, filtered water, fridge', 'Shared by all four suites'], ['Pantry', 'Dining']),
    a01Second('Electrical & Data Room (2-ED)', 'electrical', [3.65, 5.4],
      'The floor\'s power and network off the pantry: a sub-metered distribution board for each suite, two network racks on a UPS, cable ladders overhead.',
      ['4 tenant DBs, smart sub-meters', '2 × 42U racks, UPS 10 kVA'], ['Restricted access']),
    a01Second('Housekeeping (2-HK)', 'housekeeping', [3.65, 5.15],
      'The floor\'s cleaning store off the pantry: a mop sink with hot and cold water, shelves of supplies and colour-coded cloths, the trolley and a vacuum.',
      ['Mop sink', 'Supplies shelving'], ['Staff only']),
  )
  /*
   * The third floor's interior (kalakalA01/third): the whole floor is one company's head office,
   * Halcyon Group's, fitted within the space plan made for it.
   */
  const third = plannedFloors.find((f) => f.level === 3)!
  const a01Third = (name: string, key: string, [lengthM, widthM]: [number, number], description: string, specs: string[], amenities: string[]): Room => ({
    id: id('room'), name, kind: 'room', meshName: `room_a01_3_${key}`, floorId: third.id,
    dimensions: { length: Math.round(lengthM * 32.808) / 10, width: Math.round(widthM * 32.808) / 10, unit: 'ft' }, areaSqft: Math.round(lengthM * widthM * 10.7639), description, specs, amenities, media: [],
  })
  rooms.push(
    a01Third('Lift Lobby (3-LL)', 'lift_lobby', [4.6, 3.2],
      'Out of the lifts into Halcyon Group\'s floor: cream marble under a lit coffer, the bronze lift portals, the floor directory with every department on its touch screen, the two executive cabins\' doors facing the lifts, the fire door to the stair.',
      ['Two passenger lifts', 'Touch-screen directory and wayfinding'], ['Lifts', 'Directory']),
    a01Third('Reception (3-RC)', 'reception', [4.35, 2.35],
      'Halcyon Group\'s reception, open to the hall: a fluted walnut desk with a travertine ledge before a wall of backlit onyx in a bronze frame, HALCYON GROUP in brass over it; a bouclé sofa, a stone table and a floor lamp by the glass for visitors.',
      ['Backlit onyx feature wall', 'Visitor sign-in and passes'], ['Reception', 'Waiting']),
    a01Third('Meeting Room (3-MR)', 'meeting', [4.35, 2.9],
      'A six-seat room behind the reception: an oak table with a taupe leather inlay, moss velvet chairs, a 55″ screen on a smoked-oak wall, a credenza, glass to the road with a blind.',
      ['Seats 6', '55″ screen, video calls'], ['Bookable']),
    a01Third('Boardroom (3-CR)', 'conference', [4.2, 2.9],
      'The company\'s boardroom off the hall: a walnut table with a dark emperador inlay for eight in black leather, a bronze linear light over it, a 75″ screen with a room camera at its head, a walnut credenza, glass to the hall with a frosted band and blinds to the road.',
      ['Seats 8', '75″ screen, camera, ceiling mics'], ['Bookable', 'Video conferencing']),
    a01Third('Managing Director (3-MD)', 'ceo', [2.9, 2.9],
      'The managing director\'s cabin: a walnut desk with a black leather inlay facing the door, a high-back leather chair, two cognac chairs for visitors, a walnut credenza topped with onyx, fluted walnut on one wall, the road behind a blind.',
      ['1,600 × 800 walnut desk', 'Private, blinds'], ['Private office']),
    a01Third('Executive Cabins (3-EX)', 'executive', [2.9, 2.9],
      'Two cabins side by side off the lift lobby for the chief financial officer and the chief operating officer: a compact oak desk with a leather inlay each, a chair for a visitor, a shelf of books, the road behind a blind.',
      ['2 cabins', 'Vision-panel walnut doors'], ['Private offices']),
    a01Third('Team Room (3-TR)', 'team_room', [5.05, 5.25],
      'The company\'s room for workshops and reviews at the south-east corner: a 3.2 m oak table on bronze for nine in sage felt chairs, a 65″ screen and a whiteboard on a sage felt wall, a sofa and a leather chair by the glass, a bookcase; glass on two façades with blinds, a pair of glass doors.',
      ['Seats 9 + 3 in the lounge', '65″ screen, whiteboard'], ['Bookable', 'Workshops']),
    a01Third('Finance & Accounts (3-OW)', 'open_west', [7.25, 9.15],
      'The finance department at the south-west corner: the financial controller\'s glass office, a bench of six with twin screens, the team lead\'s desk, a round huddle table by the south glass, the files, stationery and the printer by the door.',
      ['About 66 m²', '6 + 1 desks, controller\'s office', 'Huddle table for 4'], ['Open office', 'Private office']),
    a01Third('Projects & Operations (3-OC)', 'open_centre', [9.0, 9.15],
      'The projects and operations team: two oak benches of eight with navy felt spines and twin screens, two phone booths on the rear glass, a 65″ operations dashboard and the planning wall with a stand-up table; a glass wall with a pair of doors to Finance.',
      ['About 82 m²', '16 desks, 2 phone booths', 'Live operations dashboard'], ['Open office', 'Phone booths']),
    a01Third('Strategy & Legal (3-DO)', 'department', [9.0, 9.15],
      'Strategy and the legal team: the general counsel\'s and the head of strategy\'s glass offices in the corners, an oak project table for six on the glass between them, a bench of six analysts, the legal library in walnut cupboards that lock, the deal board; the door to HR.',
      ['About 82 m²', '2 offices, 6 desks, project table for 6', 'Legal library'], ['Open office', 'Private offices']),
    a01Third('HR & Administration (3-HR)', 'hr', [4.7, 4.85],
      'HR and administration behind its own door off Strategy & Legal: the HR manager\'s walnut desk, two administrators\' desks, a round interview table by the door, the personnel files under lock, the people dashboard on the wall, blinds on the rear glass.',
      ['About 23 m²', 'Manager + 2 desks, interview table'], ['Private office', 'Interviews']),
    a01Third('Gents (3-WG)', 'gents', [4.35, 4.3],
      'Book-matched marble to the ceiling, three walnut cubicles whose doors open, two urinals behind a walnut screen, a quartz vanity with two sensor taps under a backlit mirror, a hand dryer.',
      ['3 WCs, 2 urinals, 2 basins'], ['Washroom']),
    a01Third('Ladies (3-WL)', 'ladies', [3.55, 2.35],
      'Behind the lift shafts, off the passage: marble to the ceiling, two walnut cubicles whose doors open, a quartz vanity with two basins under a backlit mirror, a full-length mirror, a hand dryer.',
      ['2 WCs, 2 basins'], ['Washroom']),
    a01Third('Pantry (3-PN)', 'pantry', [4.7, 4.85],
      'The company\'s own pantry on the rear glass, down a passage beside the gents: a kitchen in deep green lacquer under honed travertine with brass pulls and open oak shelves, an espresso bar, a fridge and larder; two oak tables for four under pendants and a travertine counter on the glass.',
      ['Seats 13', 'Espresso, filtered water, dishwasher'], ['Pantry', 'Dining']),
    a01Third('Electrical & Data Room (3-ED)', 'electrical', [3.65, 4.25],
      'The floor\'s power and network off the pantry: a sub-metered board for each part of the floor, network racks on a UPS, cable ladders overhead.',
      ['4 area DBs, smart sub-meters', '2 × 42U racks, UPS 10 kVA'], ['Restricted access']),
    a01Third('Housekeeping (3-HK)', 'housekeeping', [3.65, 2.95],
      'The floor\'s cleaning store off the pantry: a mop sink, shelves of supplies, the trolley and a vacuum.',
      ['Mop sink', 'Supplies shelving'], ['Staff only']),
  )
  /*
   * The fourth floor's interior (kalakalA01/fourth): the food court, fitted as the Terranova Food
   * Hall within the space plan made for it.
   */
  const fourth = plannedFloors.find((f) => f.level === 4)!
  const a01Fourth = (name: string, key: string, [lengthM, widthM]: [number, number], description: string, specs: string[], amenities: string[]): Room => ({
    id: id('room'), name, kind: 'room', meshName: `room_a01_4_${key}`, floorId: fourth.id,
    dimensions: { length: Math.round(lengthM * 32.808) / 10, width: Math.round(widthM * 32.808) / 10, unit: 'ft' }, areaSqft: Math.round(lengthM * widthM * 10.7639), description, specs, amenities, media: [],
  })
  rooms.push(
    a01Fourth('Lift Lobby (4-LL)', 'lift_lobby', [4.6, 3.2],
      'Out of the lifts into the Terranova Food Hall: cream marble under a lit coffer, the bronze lift portals, the floor directory with every kitchen on its touch screen, open onto the dining and the window bar.',
      ['Two passenger lifts', 'Touch-screen directory and wayfinding'], ['Lifts', 'Directory']),
    a01Fourth('Sarhad Grill (4-01)', 'outlet_1', [7.05, 4.25],
      'Frontier grills and breads: two clay tandoors and a curry line under a stainless canopy, tiled in oxblood; the pass with its heat lamps, a walnut-and-stone counter with its menu lit over it. Order at the counter and take a number.',
      ['Two charcoal tandoors', 'Order & pay at the counter'], ['North Indian', 'Grills']),
    a01Fourth('Kaveri Mess (4-02)', 'outlet_2', [7.0, 4.25],
      'South Indian tiffin: dosas off a 1.7 m tawa, idli from a four-tier steamer, filter coffee from a brass urn, in a kitchen tiled in deep green.',
      ['1.7 m dosa tawa, idli steamer', 'Order & pay at the counter'], ['South Indian', 'Vegetarian']),
    a01Fourth("Nizam's Deg (4-03)", 'outlet_3', [7.0, 4.25],
      'Hyderabadi dum biryani from copper degs sealed on a charcoal dum range, kebabs off the char grill, the degs opened at a navy-and-brass counter.',
      ['Three copper degs on dum', 'Char grill'], ['Hyderabadi', 'Biryani']),
    a01Fourth('Paper Lantern (4-04)', 'outlet_4', [7.0, 4.25],
      'A pan-Asian kitchen round a three-burner wok range and a five-tier bamboo steamer, red lanterns hung over a black counter.',
      ['Three-burner wok range', 'Dim sum steamers'], ['Pan-Asian', 'Wok & dim sum']),
    a01Fourth('Ember & Crust (4-05)', 'outlet_5', [6.6, 4.25],
      'Neapolitan-style pizza from a tiled wood-fired dome in ninety seconds, fresh pasta, a chilled topping rail and espresso at the counter.',
      ['Wood-fired dome oven', 'Two-group espresso machine'], ['Italian', 'Pizza & pasta']),
    a01Fourth('Service Concourse (4-SC)', 'concourse', [34.65, 1.9],
      'The ordering frontage along the five kitchens, in dark terrazzo between brass lines, with the "now serving" screens hung over its edge; staff use it to the dishwash room, the dry store and the waste room.',
      ['1.9 m clear', 'Two now-serving screens'], ['Ordering', 'Service route']),
    a01Fourth('Dining Hall (4-DH)', 'dining_main', [16.35, 5.2],
      'The common dining area: two high-backed teal velvet booths on the south glass, eight oak-and-stone four-tops, and a ten-seat communal oak table under brass ring pendants, oak slat rafts overhead.',
      ['Seats 50', 'Power at the communal table'], ['Dining', 'Group seating']),
    a01Fourth('Dining & Flexible Seating (4-DS)', 'dining_east', [11.7, 5.2],
      'Three four-tops and four tables for two under an oak raft, and a lounge against the oak wall — a terracotta leather sofa and two velvet chairs round a low table.',
      ['Seats 25', 'Lounge for 5'], ['Dining', 'Lounge']),
    a01Fourth('Front Dining & Lounge (4-DF)', 'dining_front', [5.05, 5.35],
      'The south-east corner of the glass: an L-shaped terracotta banquette with three tables, and a pair of lounge chairs by the drum\'s return.',
      ['Seats 9 + 2 lounge', 'Views south and east'], ['Dining', 'Lounge']),
    a01Fourth('Flexible Seating (4-FS)', 'dining_front_east', [5.6, 2.9],
      'Beside the lifts: a green-stone bar on the road glass with six stools, and two tables for two.',
      ['Seats 10', 'Power under the ledge'], ['Window bar']),
    a01Fourth('Corridor (4-CR)', 'corridor', [10.45, 2.45],
      'From the lifts to the dining in pale terrazzo with a brass line, the washrooms\' doors in travertine on one side and the water station on the other.',
      ['2.45 m wide'], ['Circulation']),
    a01Fourth('Water & Tray Return (4-WS)', 'water', [2.7, 2.2],
      'Filtered still and sparkling water on tap with glasses, waste sorting, and the tray-return hatch straight into the dishwashing room.',
      ['Still and sparkling taps', 'Tray-return hatch'], ['Drinking water', 'Tray return']),
    a01Fourth('Dishwash (4-DW)', 'dishwash', [2.7, 3.0],
      'The shared dishwashing room: a landing table under the hatch, a pre-rinse sink, a hood dishwasher whose hood lifts, a clean table and racks, white tile to two metres.',
      ['Hood dishwasher, 60 racks/h', 'Pre-rinse spray'], ['Staff only']),
    a01Fourth('Dry Store (4-ST)', 'storage', [3.35, 1.05],
      'The shared dry store behind the lift shafts: five-tier steel shelving of sacks, tins, takeaway boxes, cups and napkins.',
      ['Five-tier shelving'], ['Staff only']),
    a01Fourth('Gents (4-WG)', 'gents', [4.35, 2.9],
      'Book-matched marble to the ceiling, three walnut cubicles whose doors open, two urinals behind walnut screens, a quartz vanity with two basins under a backlit mirror, frosted glass to the road.',
      ['3 WCs, 2 urinals, 2 basins'], ['Washroom']),
    a01Fourth('Ladies (4-WL)', 'ladies', [4.4, 2.9],
      'Marble to the ceiling, four walnut cubicles whose doors open, a quartz vanity with two basins under a backlit mirror, frosted glass to the road.',
      ['4 WCs, 2 basins'], ['Washroom']),
    a01Fourth('Waste Room (4-WR)', 'waste', [3.65, 5.2],
      'Off the north end of the concourse: wheeled bins sorted wet, dry, recycling and glass, a chilled wet-waste store, the used-oil drum, a weighing platform and a wash-down point.',
      ['Sorted at source, weighed per outlet', 'Chilled wet-waste store'], ['Staff only']),
    a01Fourth('Electrical & Data Room (4-ED)', 'electrical', [3.65, 1.9],
      'The floor\'s power and network: a sub-metered board for each part of the food hall, network racks on a UPS, cable ladders overhead.',
      ['4 area DBs, smart sub-meters', '2 × 42U racks, UPS 10 kVA'], ['Restricted access']),
  )
  return {
    id: 'p_kalakal_a01', slug: 'kalakal-a01', name: 'Terranova Square', type: 'commercial', location: 'Kallakal, NH-44',
    tagline: 'A proposed G+4 commercial office and food-court plan on Plot A-01',
    thumbnailUrl: placeholderImage('Terranova Square', 160, 800, 500),
    stats: [{ label: 'Plot', value: '3,022 sq yd' }, { label: 'Floors', value: 'B2 + G + 4 (proposed)' }, { label: 'Facing', value: 'East' }],
    description:
      'Terranova Square, Plot A-01, is planned as a ground-floor entrance and shared-facilities level, two multi-tenant office floors, one dedicated floor for Company A, and a fourth-floor food court. The Company B floor has been removed. The existing exterior, footprint, glazed ramp drum, stair and lift core, plot circulation and site layout are retained. One upper level is a conceptual addition: the building structure, foundations, lifts, services, fire strategy, accessible routes, egress and permitted height have not been verified for G+4. The ground floor is designed and fitted out — a grand lobby and reception in the drum, Café Brew, a visitor lounge, security and speed gates, the office lift lobby, washrooms, a meeting room and boardroom, the building management office and the back of house — and can be walked. The first floor is designed and fitted out too — four tenant suites (an advocates\' practice, an architects\' studio, a wealth-advisory office and a software team), a shared reception, meeting, discussion and conference rooms, washrooms, the lift lobby with its directory, a pantry and break-out, and the service rooms — and can be walked. The second floor is fitted out the same way for its own four tenants — a chartered accountants\' practice, a film studio with a screening room and edit bays, a developer\'s office with a masterplan model and boardroom, and a fashion house\'s showroom and atelier — with its own reception, meeting, stand-up discussion and conference rooms; the third floor is fitted out as Company A\'s head office (shown as Halcyon Group) — a reception before a backlit onyx wall, a boardroom, the managing director\'s and two executive cabins, a team room, finance, projects and operations, strategy and legal, and HR offices, washrooms and the company\'s own pantry; and the fourth floor is fitted out as the Terranova Food Hall — five kitchens (Sarhad Grill, Kaveri Mess, Nizam\'s Deg, Paper Lantern and Ember & Crust) ordered from a concourse along their counters, about a hundred seats in booths, four-tops, a communal table, a corner banquette, a lounge and a window bar, a water station and tray return, the dishwashing room, a dry store, washrooms and a waste room.',
    highlights: {
      Plot: 'A-01 · 166′1″ × 165′5″ (3,022 sq yd)', Facing: 'East, onto the 250 ft HMDA road', Structure: 'Existing 2 basements + G+3; one upper floor proposed',
      'Proposed programme': 'Ground lobby · multi-tenant offices on 1–2 · Company A on 3 · food court on 4',
      Height: 'Proposed parapet 18.35 m; drum crown 19.95 m', Plan: 'Block 38.8 × 17.2 m; existing ramp drum 14.8 m across', 'Façade': 'Existing timber-screen, composite panels and glazing retained',
      Setbacks: 'South 6.7 m (entry drive) · north 5.1 m (exit road) · rear 12.8 m · front 20.4 m', Parking: 'Existing basement parking provisionally retained; capacity to be revalidated after reprogramming',
    },
    model: { kind: 'furnished', design: 'kalakal-a01' }, floors, rooms,
    // Camera positions in scene metres: +z east (the HMDA road), +x north. The drum is centred at (-5.6, 6.6).
    presets: [
      { id: 'reference', name: 'As in the reference', position: [-13, 1.7, 40], target: [2, 7, 3], fov: 52 },
      { id: 'street', name: 'From the road', position: [-6, 2, 44], target: [0, 7, 2], fov: 50 },
      { id: 'front', name: 'East elevation', position: [1.5, 9, 70], target: [1.5, 8, 0], fov: 42 },
      { id: 'elevation', name: 'Straight-on elevation', position: [1.5, 8.5, 160], target: [1.5, 8.5, 0], fov: 16 },
      { id: 'northeast', name: 'North-east corner', position: [42, 14, 40], target: [2, 7, 0], fov: 40 },
      { id: 'southeast', name: 'South-east corner', position: [-40, 14, 42], target: [0, 7, 0], fov: 40 },
      { id: 'south', name: 'South side (drive and portals)', position: [-58, 9, 4], target: [-12, 5, -4], fov: 45 },
      { id: 'north', name: 'North side (exit road)', position: [48, 9, -2], target: [0, 8, -3] },
      { id: 'rear', name: 'Rear and service court', position: [-6, 16, -60], target: [1, 6, -6] },
      { id: 'aerial', name: 'Aerial', position: [45, 55, 60], target: [1, 3, 0] },
      { id: 'entrance', name: 'Entrance, eye level', position: [-3, 1.6, 24], target: [-5.6, 4, 10], fov: 55 },
      { id: 'drum', name: 'Ramp drum, close-up', position: [3, 2, 22], target: [-5.6, 8.5, 6], fov: 45 },
      { id: 'screen', name: 'Timber screen, close-up', position: [14, 3, 14], target: [10, 8.5, 5], fov: 45 },
      { id: 'g-lobby', name: 'Ground floor: grand lobby', position: [-5.6, 1.8, 13.2], target: [-5.6, 1.4, 6.0], fov: 60 },
      { id: 'g-lounge', name: 'Ground floor: visitor lounge', position: [0.4, 1.8, 3.7], target: [8, 1.1, 1.0], fov: 60 },
      { id: 'top', name: 'Plan view', position: [0, 130, -0.01], target: [0, 0, 0] },
      { id: 'g-space-plan', name: 'Ground floor · space plan', position: [2, 42, 18], target: [0, 0.15, -3.8], fov: 42, level: 0 },
      { id: '1-space-plan', name: 'First floor · multi-tenant plan', position: [2, 44, 18], target: [0, 4.35, -3.8], fov: 42, level: 1 },
      { id: '2-space-plan', name: 'Second floor · multi-tenant plan', position: [2, 46, 18], target: [0, 7.55, -3.8], fov: 42, level: 2 },
      { id: '3-space-plan', name: 'Third floor · Company A plan', position: [2, 48, 18], target: [0, 10.75, -3.8], fov: 42, level: 3 },
      { id: '4-space-plan', name: 'Fourth floor · food court plan', position: [2, 50, 18], target: [0, 13.95, -3.8], fov: 42, level: 4 },
      { id: 'b1', name: 'B1 · overview', position: [38, 22, 26], target: [0, -3.3, -6], level: -1 },
      { id: 'b1-ramp', name: 'B1 · down the IN ramp', position: [-14.4, 1.7, -7.7], target: [5, -3.0, -7.7], fov: 60, level: -1 },
      { id: 'b1-aisle', name: 'B1 · north aisle, eye level', position: [-14, -1.75, 6.3], target: [12, -2.2, 6.3], fov: 60, level: -1 },
      { id: 'b1-lifts', name: 'B1 · lift lobby', position: [14.2, -1.75, -5.5], target: [19.3, -2.1, 2], fov: 58, level: -1 },
      { id: 'b2', name: 'B2 · overview', position: [38, 19, 26], target: [0, -6.6, -6], level: -2 },
      { id: 'b2-aisle', name: 'B2 · south aisle, eye level', position: [-14, -5.05, -15.3], target: [12, -5.5, -15.3], fov: 60, level: -2 },
      { id: 'b2-ramp', name: 'B2 · up the ramp to B1', position: [12.6, -4.9, -21.25], target: [-8, -5.2, -21.25], fov: 60, level: -2 },
    ],
    media: [],
  }
}

/**
 * The Kallakal clubhouse: the client's reference design, a cluster of laterite and glass pavilions
 * under steep terracotta gables round a courtyard, entered from the south through a laterite portal,
 * modelled in 3D (features/property/scene/furnished/kalakalClubhouse) as an exterior with its
 * grounds. Areas map to the model's amenity_* hotspots.
 */
function kalakalClubhouse(): Property {
  const area = (name: string, meshName: string, [lengthFt, widthFt]: [number, number], description: string, specs: string[], amenities: string[] = []): Room => ({
    id: id('room'), name, kind: 'outdoor', meshName, floorId: null,
    dimensions: { length: lengthFt, width: widthFt, unit: 'ft' }, areaSqft: Math.round(lengthFt * widthFt), description, specs, amenities, media: [],
  })
  const rooms: Room[] = [
    area('Entrance Portal', 'amenity_entrance', [28, 26],
      'The clubhouse is entered from the south through a portal under the entrance gable: a wall of laterite block on two piers, pierced by a wide segmental arch, with box sconces in dark bronze on the piers and one high on the gable. The deep white fascia of the 47° roof frames it. The portal is open at its sides on laterite posts, a drive-through for dropping off; inside, the white soffit rises to the ridge, and the lobby\'s glass wall with its double doors looks straight through to the courtyard.',
      ['Gable 10 m across the fascia, ridge 10.5 m; side eaves run 8 m out from the wings', 'Segmental arch 6.2 m wide, crown 5.25 m', 'Laterite block, 400 × 200 mm, stretcher bond', 'Bronze box sconces with frosted glass'], ['Covered entrance', 'Drop-off on the forecourt']),
    area('Forecourt & Entrance Island', 'amenity_forecourt', [69, 70],
      'The forecourt before the entrance, laid in grey circle-and-fan concrete pavers from the road to the building. In front of the portal a kerbed island: a footpath in warm grey stone on a bull-nosed kerb, and behind it a charcoal planter the length of the island with a clipped hedge, broad tropical leaves rising behind its middle and a tall cypress at each end. A jacaranda stands at the forecourt\'s road edge; a drive runs up the west side for cars, a red-paved garden path up the east side.',
      ['Circle-and-fan concrete pavers', 'Island footpath 19 m long, warm grey stone', 'Charcoal planter with clipped hedge', 'Two cypresses, 7.6 m'], ['Drop-off', 'Parking on the west drive']),
    area('Lounge Wings', 'amenity_lounge', [112, 28],
      'Either side of the lobby, the 34 m entrance block\'s wings: glass from floor to soffit front and back between slim black mullions, under 50° terracotta gables whose white fascias run the length of the front. The gable ends are laterite. Inside, pale honed stone floors and white ceilings with downlights; from the forecourt you look straight through them to the gardens behind.',
      ['Full-height glazing, black aluminium frames', 'Ceiling 4.9 m', 'Clay tile roofs, eaves 4.5 m, ridge 10.5 m'], ['Lounge', 'Café and reading room']),
    area('Courtyard', 'amenity_courtyard', [31, 52],
      'The courtyard at the heart of the clubhouse, enclosed by the entrance block, the tall west pavilion with its full-height glass, the lower east pavilion and the north block\'s verandah of teak posts. Its centre is an 11 m lap pool lined in sea-green glass mosaic, with a sun shelf and entry steps at the lobby end, underwater lights and a wide pale-stone deck with recessed step lights. Teak loungers and a side table sit on the east lawn among shrubs, tropical clumps and a small tree, and stepping stones lead to the pavilions\' doors.',
      ['Sandstone path, granite edged', 'White pebble beds', 'Teak verandah, 2.5 m deep'], ['Landscaped courtyard', 'Verandah seating']),
  ]
  return {
    id: 'p_kalakal_clubhouse', slug: 'kalakal-clubhouse', name: 'Terranova Clubhouse', type: 'commercial', location: 'Kallakal',
    tagline: 'Laterite and glass pavilions under terracotta gables, round a garden courtyard',
    thumbnailUrl: placeholderImage('Terranova Clubhouse', 18, 800, 500),
    stats: [{ label: 'Plot', value: '3,678 sq yd' }, { label: 'Storey', value: 'Single' }, { label: 'Facing', value: 'South' }],
    description:
      'The Kallakal clubhouse: four single-storey pavilions of laterite block and glass under steep terracotta gables that lean out to their peaks over deep white soffits, set round a landscaped courtyard. The 34 m entrance block faces south, its glass-walled wings either side of a taller gable that runs out over a laterite portal pierced by a segmental arch. Behind it the tall west pavilion and the lower east pavilion are glazed full height to the courtyard, and the long north block opens onto it through a verandah of teak posts. In front, a forecourt of grey circle-and-fan pavers surrounds a kerbed island with a charcoal planter, a clipped hedge and two tall cypresses.',
    highlights: {
      Plot: '3,678.19 sq yd · N 150.3 ft · S 150 ft · E 225.9 ft · W 215.3 ft', Facing: 'South (main entrance)', Structure: 'Ground floor, four pavilions round a courtyard',
      Roofs: 'Clay tiles; all four buildings to one height, eaves 4.5 m and ridges 10.5 m',
      'Façade': 'Laterite block, full-height glass in black frames, white fascias and soffits', Landscape: 'Fan-pattern pavers, hedged planter island, cypresses, courtyard garden',
    },
    model: { kind: 'furnished', design: 'kalakal-clubhouse' }, floors: [], rooms,
    // Camera positions in scene metres: +x east, +z south (the entrance road). The portal's face is at z = 14.9.
    presets: [
      { id: 'reference', name: 'South elevation (reference view)', position: [0, 1.6, 34.5], target: [0, 3.15, 16.5], fov: 48.5 },
      { id: 'east', name: 'East side of the entrance block', position: [22, 1.6, 22], target: [6, 4.6, 6], fov: 60 },
      { id: 'west', name: 'West side of the entrance block', position: [-22, 1.6, 22], target: [-6, 4.6, 6], fov: 60 },
      { id: 'aerial', name: 'Aerial (reference view)', position: [-21, 36, 42], target: [3, 0, -4], fov: 42 },
      { id: 'front', name: 'Straight-on elevation', position: [0, 5.2, 110], target: [0, 5.2, 8], fov: 14 },
      { id: 'portal', name: 'Portal, close up', position: [11, 1.6, 19], target: [0, 3.6, 10.5], fov: 55 },
      { id: 'southwest', name: 'South-west corner', position: [-32, 9, 42], target: [-4, 4, 4], fov: 45 },
      { id: 'southeast', name: 'South-east corner', position: [32, 9, 42], target: [4, 4, 4], fov: 45 },
      { id: 'courtyard', name: 'Courtyard from above', position: [1, 22, 10], target: [1.5, 0, -9], fov: 50 },
      { id: 'top', name: 'Plan view', position: [0, 150, 0.01], target: [0, 0, 0] },
    ],
    media: [],
  }
}

/**
 * Terranova International School on commercial Plot A-03, Kallakal: the B2 + G + 3 building first
 * modelled as a hospital, given a school's identity outside and modelled in 3D
 * (features/property/scene/furnished/kalakalHospital) with its grounds. All four school floors
 * are fitted out to the approved plan. Areas map to the model's amenity_* hotspots (their ids kept
 * from the hospital).
 */
function kalakalHospital(): Property {
  const hospitalLevels = basementFloors()
  // The floors over the ground: each cut away to look into it from the level rail, framed on the
  // building's plan. The approved room schedule and dimensions remain unchanged.
  const body: [number, number, number, number] = [-11.8, -26, 13.9, 15]
  hospitalLevels.G.name = SCHOOL_LEVELS[0].title
  hospitalLevels.G.cutY = SCHOOL_LEVELS[0].cutY
  hospitalLevels.G.focus = body
  const upperFloors: Floor[] = SCHOOL_LEVELS.slice(1).map((lv) => ({
    id: id('floor'), name: lv.title, level: lv.level, groupName: `floor_${lv.label}`, cutY: lv.cutY, focus: body,
  }))

  const area = (name: string, meshName: string, [lengthFt, widthFt]: [number, number], description: string, specs: string[], amenities: string[] = []): Room => ({
    id: id('room'), name, kind: 'outdoor', meshName, floorId: null,
    dimensions: { length: lengthFt, width: widthFt, unit: 'ft' }, areaSqft: Math.round(lengthFt * widthFt), description, specs, amenities, media: [],
  })
  const rooms: Room[] = [
    area('Main Entrance & Drop-off', 'amenity_entrance', [46, 43],
      'The main entrance at the foot of the curtain wall, under a thin white porte-cochère that reaches out over the drop-off lane on slim round columns: automatic sliding doors into the ground floor, the school\'s name board in navy and brass on the canopy\'s front edge, a warm timber soffit with downlights, timber-clad piers framing the doors, and a zebra with tactile paving straight across the lane to the entrance walk.',
      ['Porte-cochère 12.6 × 13 m, 4.25 m clear', 'Automatic sliding doors, 2.6 m clear', 'Flush kerbs and tactile paving at the crossing', 'One-way drop-off lane, 6.5 m'],
      ['Covered drop-off', 'School name board']),
    area('Student Drop-off', 'amenity_emergency', [16, 33],
      'The student drop-off in the north wing\'s side, on the exit road: a drive-through bay under a canopy that spans the road from the building to the boundary, so cars and school vans pull in nose to the road, set children down at the side doors and leave without reversing. STUDENT DROP-OFF in navy letters on both of the canopy\'s fascias and on the wing above it, a flush kerb with tactile paving at the automatic doors, and the school\'s crest on the wing\'s end facing the road.',
      ['Drive-through bay, 4.1 × 10 m, 4.1 m clear', 'Separate from the main drop-off', 'Lit navy signage'], ['Morning drop-off and home-time pick-up', 'School van bay']),
    area('Junior School Entrance', 'amenity_outpatient', [31, 20],
      'The junior school\'s own entrance at the foot of the south tower, under a flat white canopy with a timber soffit on tension rods and JUNIOR SCHOOL on the fascia above: a glazed front with automatic doors, and a paved terrace before it with benches where parents wait at home time.',
      ['Glazed front, automatic doors', 'Canopy on stainless tension rods, timber soffit', 'Terrace with benches and planters'], ['Junior school entrance', 'Parents\' waiting terrace']),
    area('Garden & Entrance Walk', 'amenity_garden', [84, 59],
      'The garden between the drop-off lane and the road: lawns edged in granite with neem, rain and mast Ashoka trees, a seating court round a raised bed, low hedges along the entrance walk from the road to the main doors, bollard lights, the wayfinding monolith with the school\'s crest at the way in, and the national flag on its pole on the north lawn.',
      ['Granite-edged lawns and shade trees', 'Seating court with teak benches', 'Bollard lighting along the walk', 'Wayfinding monolith at the gate', 'National flag pole'], ['Garden', 'Seating', 'Flag pole']),
    area('Parking & Basement Ramp', 'amenity_parking', [64, 55],
      'Behind the building: the covered ramp down to the two basement parking levels, its mouth on the entry drive under a lit sign and a height bar, its roof planted; a row of bays along the back wall; and the aisle that carries the traffic round from the entry drive to the exit road. The back is walled off from the cross road, with no gate.',
      ['Covered ramp to two basement levels, 2.2 m headroom', 'Seven surface bays with wheel stops', 'One-way loop: entry drive, aisle, exit road', 'Continuous boundary wall at the back'], ['Basement parking', 'Staff parking']),
    area('Utility Yard', 'amenity_service', [41, 30],
      'The fenced utility yard at the back, between the parking bays and the exit road: the transformer and the standby generator in its acoustic enclosure, near the service court and the stores\' roller shutters in the back wall.',
      ['Transformer and standby generator', 'Service court with loading shutters'], ['Standby power']),
    basementArea(hospitalLevels.B1, -1, [122, 215], 52,
      'The upper basement, under the ward block, the rear yard and the drop-off lane. The covered ramp from the drive falls east at 1:6, two-way, and lands in the east cross aisle; from there the ramp to B2 starts under the drop-off lane. Bays run in bands across the plot between the west and east cross aisles, with parallel bays along the east wall, all on power-trowelled concrete with painted bays, numbers and arrows, rubber wheel stops, and the level\'s blue band on walls and columns; LED battens hang on drop rods under deep beams, with jet fans, an exhaust duct, a cable tray and the red sprinkler grid. A bed lift and a stair rise from the front aisle to the back of the main entrance lobby, two accessible bays beside them; a fire stair at the back.',
      ['Two-way ramp from the drive, 5.5 m, 1:6, under cover for 18 m', 'Two-way ramp to B2, 5.5 m', 'Bed lift and stair to the main lobby; fire stair at the back', 'Main block lift shaft off the middle cross aisle (closed, to be fitted)', 'LT electrical room']),
    basementArea(hospitalLevels.B2, -2, [122, 215], 59,
      'The lower basement, reached by the ramp from the front of B1 and laid out like the level above with its own green band; where the entry ramp stands on B1 there is another row of bays. The fire pump room is at the back by the stair.',
      ['Two-way ramp up to B1', 'Fire pump room', 'Bed lift and stair to the main lobby', 'Main block lift shaft (closed, to be fitted)']),
  ]
  /*
   * The ground floor's interior (kalakalHospital/ground), fitted out to the approved space plan and
   * walkable: each room opens in the room viewer on a composed view.
   */
  const schoolRoom = (name: string, key: string, [lengthM, widthM]: [number, number], description: string, specs: string[], amenities: string[]): Room => ({
    id: id('room'), name, kind: 'room', meshName: `room_school_0_${key}`, floorId: hospitalLevels.G.id,
    dimensions: { length: Math.round(lengthM * 32.808) / 10, width: Math.round(widthM * 32.808) / 10, unit: 'ft' }, areaSqft: Math.round(lengthM * widthM * 10.7639), description, specs, amenities, media: [],
  })
  rooms.push(
    schoolRoom('Entrance Lobby & Reception (G-01)', 'lobby', [7.6, 3.9],
      'The main doors open into a double-height-feeling lobby in large-format porcelain under an oak baffle ceiling: the school\'s crest in brass on navy over an oak reception desk, a fluted oak wall round the basement lift and stair, a parents\' lounge in the glazed link with a trophy cabinet, and the fee counter beside it.',
      ['7.6 × 3.9 m plus the link lounge', 'Ceiling 3.6 m, oak baffles', 'Reception for two, parents\' lounge'], ['Reception', 'Parents\' lounge', 'Trophy cabinet', 'Fee counter']),
    schoolRoom('Admissions Office (G-02)', 'admissions', [3.0, 3.85],
      'A glass-fronted office off the lobby where families meet the admissions counsellor: an oak desk, two visitor chairs, the prospectus and a cupboard of forms on a soft carpet.',
      ['3.0 × 3.85 m', 'Glass front and door'], ['Admissions counselling']),
    schoolRoom("Principal's Office (G-03)", 'principal', [4.0, 6.75],
      'The principal\'s office in walnut-toned oak and navy: an executive desk with the national flag, a meeting table, a sofa for parents, a library wall of books and the school\'s awards.',
      ['4.0 × 6.75 m', 'Desk, meeting table, lounge'], ['Executive office', 'Parent meetings']),
    schoolRoom('Administration & Accounts (G-04)', 'accounts', [5.9, 3.6],
      'The school office and accounts: a cashier\'s desk at the fee hatch to the lobby, two workstations, filing cupboards and the safe.',
      ['5.9 × 3.6 m', 'Fee hatch, 3 workstations, safe'], ['Fee collection', 'Administration']),
    schoolRoom("Vice-Principal's Office (G-05)", 'vp', [3.0, 5.0],
      'The vice-principal\'s office on the front corridor: a desk, visitor chairs, a cupboard and the term\'s timetable on the wall.',
      ['3.0 × 5.0 m'], ['Office']),
    schoolRoom('Medical & First-Aid Room (G-06)', 'medical', [2.9, 5.0],
      'The nurse\'s room: an examination couch behind a curtain that draws, a basin, a locked medicine cabinet, a vaccine fridge and an eye chart, on a clinical vinyl floor.',
      ['2.9 × 5.0 m', 'Couch with privacy curtain, basin, medicine cabinet'], ['First aid', 'Health checks']),
    schoolRoom('Student Drop-off Entrance (G-07)', 'dropoff', [4.0, 5.8],
      'The students\' own way in from the drive-through drop-off bay on the north side: a terrazzo vestibule with a bench and the day\'s notices, opening onto the front corridor.',
      ['4.0 × 5.8 m'], ['Student entrance']),
    schoolRoom('Junior School Entrance (G-08)', 'junior_entrance', [9.4, 3.2],
      'The pre-primary wing\'s entrance under the south tower: a bright porcelain hall with a bench and cubbies where parents hand over their children.',
      ['9.4 × 3.2 m'], ['Junior entrance', 'Parent handover']),
    schoolRoom('Nursery (G-09)', 'nursery', [6.9, 6.1],
      'The nursery in oak-look acoustic vinyl and sky blue: round birch tables at a three-year-old\'s height, a circle-time rug before the low whiteboard and a 75-inch interactive panel, a role-play kitchen, a reading corner of forward-facing books and cushions, cubbies and the children\'s paintings.',
      ['6.9 × 6.1 m, ceiling 3.2 m', '3 round tables, 14 seats', 'Interactive panel, role-play kitchen, reading corner'], ['Circle time', 'Role play', 'Reading corner']),
    schoolRoom('LKG (G-10)', 'lkg', [6.9, 6.1],
      'Lower kindergarten in sand and oak: three tables for six in birch at 530 mm with moulded chairs, a low whiteboard and an interactive panel under the alphabet frieze, a circle-time rug, 30 cubbies, the teacher\'s desk and cupboard.',
      ['6.9 × 6.1 m, ceiling 3.2 m', '18 seats at 3 group tables', 'Interactive panel'], ['Group tables', 'Circle time', 'Interactive panel']),
    schoolRoom('UKG (G-11)', 'ukg', [4.9, 9.6],
      'Upper kindergarten in sage: four tables for six, a whiteboard and interactive panel, a reading corner, cubbies and the teacher\'s desk.',
      ['4.9 × 9.6 m, ceiling 3.2 m', '24 seats at 4 group tables'], ['Group tables', 'Reading corner', 'Interactive panel']),
    schoolRoom('Pre-Primary Washrooms (G-12)', 'junior_wc', [4.9, 4.8],
      'Child-height washrooms: four cubicles with half-height doors a teacher sees over, a long trough basin at 550 mm with sensor taps and mirrors at a child\'s height.',
      ['4.9 × 4.8 m', '4 child WCs, trough with 3 taps'], ['Child-height fittings']),
    schoolRoom('Multipurpose Hall (G-13)', 'hall', [12.4, 11.2],
      'Assemblies, annual day, music and indoor PE: a sprung maple floor, an oak dado under navy and grey acoustic panels, a 10 m oak stage with a velvet front curtain that draws, a projection screen that drops, stage lights, a lectern with the crest, an upright piano and ninety chairs set for an assembly.',
      ['12.4 × 11.2 m, ceiling 4.1 m', 'Stage 10.3 × 2.9 m at 750 mm', '90 seats; projector and screen'], ['Assembly', 'Stage and curtain', 'Projection', 'Piano']),
    schoolRoom('Canteen (G-14)', 'canteen', [6.0, 14.6],
      'Terrazzo, porcelain to dado height and a warm clay wall: a stainless servery with five hot wells at the kitchen hatch, the week\'s menu over it, a dish-return station, eight tables for six under linear pendants and a hand-wash trough by the door.',
      ['6.0 × 14.6 m, ceiling 3.3 m', '48 seats', 'Servery with 5 hot wells'], ['Hot meals', 'Hand-wash station']),
    schoolRoom('Kitchen & Store (G-15)', 'kitchen', [8.8, 5.4],
      'A commercial kitchen in stainless steel: bulk ranges and a griddle under an extraction canopy, a prep island, the pass to the servery, a three-bowl sink and hood dishwasher, two upright fridges and racks, deliveries through the roller shutters.',
      ['8.8 × 5.4 m', 'Extraction canopy 4 m'], ['Cooking line', 'Wash-up', 'Cold store']),
    schoolRoom('Electrical Room (G-16)', 'electrical', [3.0, 5.4],
      'The LT switchboard, the UPS and the distribution board behind a locked door off the hall\'s back.',
      ['3.0 × 5.4 m'], ['LT panel', 'UPS']),
    schoolRoom('Washrooms & Drinking Water', 'washrooms', [10.0, 3.4],
      'Off the front corridor: the staff washroom, the boys\' (with urinals) and the girls\' washrooms in compact laminate and white tile with sensor taps, and between them the drinking-water point, an RO purifier and chiller with four taps.',
      ['Staff 2 WCs, boys 3 WCs + 3 urinals, girls 4 WCs', 'RO + UV water, 4 taps'], ['Washrooms', 'Drinking water']),
  )
  const firstRoom = (key: string, description: string, specs: string[], amenities: string[]): Room => {
    const layout = FIRST_ROOM_AREAS.find((candidate) => candidate.key === key)
    if (!layout) throw new Error(`Missing first-floor room metadata: ${key}`)
    const [long, wide] = layout.dimensionsM
    return {
      id: id('room'),
      name: `${layout.name} (${layout.id})`,
      kind: 'room',
      meshName: layout.zone,
      floorId: upperFloors[0].id,
      dimensions: { length: Math.round(Math.max(long, wide) * 32.808) / 10, width: Math.round(Math.min(long, wide) * 32.808) / 10, unit: 'ft' },
      areaSqft: Math.round(layout.areaM2 * 10.7639),
      description,
      specs,
      amenities,
      media: [],
    }
  }
  rooms.push(
    firstRoom('grade_1', 'A bright primary classroom with acoustic oak-look flooring, warm white walls and restrained sage accents. Individual two-seat desks face a teaching wall with a writable board and interactive display; low book storage and lockable teacher storage sit clear of circulation.',
      ['20 student places', 'Interactive teaching display', 'Low-reflection board and acoustic ceiling'], ['Class teaching', 'Shared readers', 'Teacher workstation']),
    firstRoom('grade_2', 'A daylight classroom finished in a calm sand palette, with correctly scaled student desks in clear rows, a teacher workstation and lockable resource storage. The board and interactive display are positioned at the front of the room.',
      ['Up to 20 student places', 'Interactive teaching display', 'Oak-look acoustic floor'], ['Class teaching', 'Teacher workstation', 'Teaching storage']),
    firstRoom('grade_3', 'A primary classroom with durable oak-look acoustic flooring, a sage-toned teaching wall and an interactive lesson display. Furniture is arranged in small desk groups with an unobstructed central teaching aisle.',
      ['Up to 20 student places', 'Interactive teaching display', 'Daylight from the perimeter windows'], ['Class teaching', 'Teacher workstation', 'Class library']),
    firstRoom('grade_4', 'A generously proportioned classroom with orderly paired desks, an oak teacher desk, writable teaching wall and quiet book storage. The layout retains clear routes to the classroom door and perimeter glazing.',
      ['Up to 20 student places', 'Writable board and digital panel', 'Lockable teaching supplies'], ['Class teaching', 'Teacher workstation', 'Class library']),
    firstRoom('grade_5', 'A calm, well-lit upper-primary classroom with paired desks, an interactive teaching wall and a low-glare writable board. Subtle navy and oak finishes carry the school identity without crowding the teaching space.',
      ['Up to 20 student places', 'Interactive teaching display', 'Teacher workstation and storage'], ['Class teaching', 'Project work', 'Class library']),
    firstRoom('store', 'A compact primary-level resource store with open birch shelving on one side, lockable supply cupboards on the other and a clear central aisle for staff access.',
      ['Open class-set shelving', 'Lockable supply cupboards', 'Clear central access aisle'], ['Books', 'Stationery', 'Teaching resources']),
    firstRoom('computer_lab', 'A supervised digital-learning suite below the central podium, laid out without screen glare. Eight networked workstations are arranged in two clear rows with a dedicated teacher console and managed cable routes.',
      ['8 student workstations', 'Dedicated teacher console', 'Low-glare controlled lighting'], ['Computing', 'Digital learning', 'Teacher supervision']),
    firstRoom('indoor_games', 'A dedicated indoor recreation room with a regulation table-tennis setup and separate carrom and chess tables. The arrangement preserves safe play clearance and quieter games are kept away from the table-tennis edges.',
      ['Regulation-size table tennis', 'Separate carrom and chess tables', 'Clear play aisles'], ['Table tennis', 'Chess', 'Carrom']),
    firstRoom('activity', 'A flexible primary activity room for guided projects and small-group work, with a central birch activity table, an accessible teaching board and lockable storage for art and learning resources.',
      ['Small-group activity table', 'Writable board and interactive display', 'Lockable activity storage'], ['Project work', 'Small-group learning', 'Creative activities']),
    firstRoom('coordinator', 'A private academic coordination office with a full-size oak-look desk, visitor seating and lockable records storage, positioned on the floor’s front circulation route.',
      ['Visitor seating', 'Lockable academic records', 'Staff workstation'], ['Primary coordination', 'Teacher and parent meetings']),
    firstRoom('staff', 'The primary staff room combines two individual planning workstations, a compact meeting table and upholstered lounge seating. Oak, warm neutral upholstery and durable acoustic flooring create a quiet place to prepare lessons and meet colleagues.',
      ['Two teacher workstations', 'Informal meeting table', 'Upholstered break seating'], ['Lesson planning', 'Staff meetings', 'Staff lounge']),
    firstRoom('staff_wc', 'A private staff washroom with compact-laminate cubicles, porcelain fittings, a solid-surface vanity, mirror and easy-clean slip-resistant floor.',
      ['2 WC cubicles', 'Sensor taps and mirror', 'Slip-resistant porcelain'], ['Staff washroom']),
    firstRoom('boys_wc', 'The boys’ washroom has compact-laminate WC cubicles, wall-mounted urinals, privacy screens and a ceramic vanity with sensor taps and a full-width mirror.',
      ['2 WC cubicles and 2 urinals', 'Compact-laminate privacy partitions', 'Sensor taps'], ['Student washroom']),
    firstRoom('girls_wc', 'The girls’ washroom has compact-laminate WC cubicles, a solid-surface vanity, ceramic basins and a full-width mirror, all finished for straightforward cleaning and maintenance.',
      ['3 WC cubicles', 'Sensor taps and full-width mirror', 'Slip-resistant porcelain'], ['Student washroom']),
    firstRoom('water', 'A dedicated drinking-water point on the front corridor with chilled RO/UV-filtered water, a bottle filler and a lower accessible-height basin.',
      ['RO + UV filtration', 'Bottle-filling spout', 'Accessible-height drinking point'], ['Filtered drinking water']),
  )
  const secondRoom = (key: string, description: string, specs: string[], amenities: string[]): Room => {
    const layout = SECOND_ROOM_AREAS.find((candidate) => candidate.key === key)
    if (!layout) throw new Error(`Missing second-floor room metadata: ${key}`)
    const [long, wide] = layout.dimensionsM
    return {
      id: id('room'),
      name: `${layout.name} (${layout.id})`,
      kind: 'room',
      meshName: layout.zone,
      floorId: upperFloors[1].id,
      dimensions: { length: Math.round(Math.max(long, wide) * 32.808) / 10, width: Math.round(Math.min(long, wide) * 32.808) / 10, unit: 'ft' },
      areaSqft: Math.round(layout.areaM2 * 10.7639),
      description,
      specs,
      amenities,
      media: [],
    }
  }
  rooms.push(
    secondRoom('grade_6', 'A well-lit middle-school classroom with individually paired desks, an oak teacher workstation, interactive teaching display and low-glare writable board. The layout preserves a clear central aisle and direct access to the scheduled corridor door.',
      ['Paired student desks', 'Interactive teaching display', 'Teacher workstation and lockable storage'], ['Grade 6 teaching', 'Class library', 'Daylight']),
    secondRoom('grade_7', 'A calm Grade 7 classroom in durable oak-look acoustic flooring, warm neutral walls and restrained navy accents. Paired desks face the teaching wall, with a clear route between the classroom door and perimeter glazing.',
      ['Paired student desks', 'Writable board and digital panel', 'Acoustic ceiling finish'], ['Grade 7 teaching', 'Project work', 'Class library']),
    secondRoom('grade_8', 'A daylight classroom for Grade 8 with adult-proportioned desks and chairs, a full teacher workstation, writable display wall and accessible shared reference shelving.',
      ['Paired student desks', 'Interactive teaching display', 'Teacher workstation and storage'], ['Grade 8 teaching', 'Class library', 'Daylight']),
    secondRoom('grade_9', 'A secondary classroom arranged for focused subject teaching, with paired desks, a clear teaching aisle, an oak teacher desk and lockable class-resource storage.',
      ['Paired student desks', 'Digital teaching display', 'Lockable teaching supplies'], ['Grade 9 teaching', 'Subject learning', 'Class library']),
    secondRoom('grade_10', 'A senior-grade classroom with adult-scale furniture, a low-reflection teaching wall and managed storage. The arrangement maintains unobstructed access from the room entrance to the teaching area.',
      ['Paired student desks', 'Interactive teaching display', 'Teacher workstation and storage'], ['Grade 10 teaching', 'Exam preparation', 'Project work']),
    secondRoom('counselling', 'A private student-support room with a counsellor workstation and lockable records cabinet, plus a separate upholstered conversation area for confidential student and family meetings.',
      ['Counsellor workstation and visitor seats', 'Separate two-seat conversation area', 'Lockable confidential-records storage'], ['Student wellbeing', 'Private consultations', 'Pastoral support']),
    secondRoom('coordinator', 'A professional middle-school coordinator office with a full-size oak desk, task chair, two visitor seats, lockable academic-records cabinet and open curriculum-reference shelving.',
      ['Staff workstation', 'Two visitor seats', 'Lockable academic records'], ['Grade coordination', 'Teacher and parent meetings', 'Curriculum references']),
    secondRoom('store', 'A staff-controlled resource store with open birch shelving, full-height lockable supply cupboards and a clear central access aisle.',
      ['Open adjustable shelving', 'Lockable supply cupboards', 'Clear central access aisle'], ['Class sets', 'Books', 'Teaching supplies']),
    secondRoom('staff', 'The middle and secondary staff room combines individual teacher-planning workstations, a compact four-seat meeting table and a separate upholstered break area in warm oak and durable neutral finishes.',
      ['Two teacher workstations', 'Four-seat meeting table', 'Sofa and companion armchairs'], ['Lesson planning', 'Staff meetings', 'Staff lounge']),
    secondRoom('staff_wc', 'A private staff washroom with commercial-grade wall-hung WCs, compact-laminate cubicles, a solid-surface vanity, mirror and slip-resistant porcelain finishes.',
      ['2 WC cubicles', 'Sensor taps and mirror', 'Slip-resistant porcelain'], ['Staff washroom']),
    secondRoom('boys_wc', 'The boys’ washroom is fitted with compact-laminate WC cubicles, wall-mounted urinals and privacy screens, plus a ceramic vanity and full-width mirror.',
      ['2 WC cubicles and 2 urinals', 'Compact-laminate privacy partitions', 'Sensor taps'], ['Student washroom']),
    secondRoom('girls_wc', 'The girls’ washroom has compact-laminate cubicles, a solid-surface vanity, ceramic basins and a full-width mirror, all finished for straightforward cleaning and maintenance.',
      ['3 WC cubicles', 'Sensor taps and full-width mirror', 'Slip-resistant porcelain'], ['Student washroom']),
    secondRoom('water', 'A dedicated corridor drinking-water point with chilled RO/UV-filtered water, a bottle-filling spout and a lower accessible-height basin.',
      ['RO + UV filtration', 'Bottle-filling spout', 'Accessible-height drinking point'], ['Filtered drinking water']),
  )
  const thirdRoom = (key: string, description: string, specs: string[], amenities: string[]): Room => {
    const layout = THIRD_ROOM_AREAS.find((candidate) => candidate.key === key)
    if (!layout) throw new Error(`Missing third-floor room metadata: ${key}`)
    const [long, wide] = layout.dimensionsM
    return {
      id: id('room'),
      name: `${layout.name} (${layout.id})`,
      kind: 'room',
      meshName: layout.zone,
      floorId: upperFloors[2].id,
      dimensions: { length: Math.round(Math.max(long, wide) * 32.808) / 10, width: Math.round(Math.min(long, wide) * 32.808) / 10, unit: 'ft' },
      areaSqft: Math.round(layout.areaM2 * 10.7639),
      description,
      specs,
      amenities,
      media: [],
    }
  }
  rooms.push(
    thirdRoom('grade_11', 'A senior-secondary classroom in warm oak-look acoustic flooring, low-glare teaching finishes and restrained navy accents. Adult-proportion paired desks face a writable board and interactive lesson display, with a teacher workstation and class resources arranged outside the clear circulation route.',
      ['Paired student desks and ergonomic chairs', 'Interactive teaching display and writable board', 'Teacher workstation and lockable storage'], ['Grade 11 teaching', 'Exam preparation', 'Daylight']),
    thirdRoom('library', 'The approved south tower library is arranged as a quiet senior reading room with a staffed catalogue point, low subject stacks, collaborative study tables and a separate upholstered reading nook. The low shelving keeps perimeter glazing and natural daylight open.',
      ['Staffed catalogue desk and terminal', 'Low open subject shelving', 'Study tables and reading lounge'], ['Senior collection', 'Quiet study', 'Natural daylight']),
    thirdRoom('science_lab', 'A supervised senior science laboratory with a solid-surface demonstration bench, student seating, wet bench and enclosed extraction hood. Its teaching aisle and both scheduled door connections remain clear.',
      ['Chemical-resistant work surfaces', 'Sink, chrome tap and base storage', 'Glazed extraction hood with task light'], ['Supervised science practicals', 'Student workstations', 'Lab safety']),
    thirdRoom('lab_prep', 'A compact preparation room directly connected to the science laboratory and its corridor. A wipe-clean worktop, open shelving and lockable storage provide a practical staff-controlled staging area.',
      ['Specimen preparation worktop', 'Lockable controlled-access cabinet', 'Open resource shelving'], ['Teacher preparation', 'Controlled lab supplies']),
    thirdRoom('grade_12', 'An adult-scale Grade 12 classroom with paired desks, a low-reflection interactive display, teacher workstation and lockable teaching storage. The layout preserves the approved room boundary and direct corridor access.',
      ['Paired student desks and ergonomic chairs', 'Interactive teaching display', 'Teacher workstation and storage'], ['Grade 12 teaching', 'Exam preparation', 'Daylight']),
    thirdRoom('coordinator', 'A private senior-school coordination office with an oak workstation, task chair, two visitor seats, lockable academic records and open curriculum-reference shelving.',
      ['Staff workstation and visitor seating', 'Lockable academic records', 'Curriculum reference shelving'], ['Senior-school coordination', 'Teacher and parent meetings']),
    thirdRoom('exams', 'A secure examination and records office with a dedicated administration workstation, low-glare terminal, visitor chair and lockable full-height archive cabinet.',
      ['Examinations administration workstation', 'Secure lockable archive', 'Authorised records terminal'], ['Examination scheduling', 'Protected student records']),
    thirdRoom('store', 'A compact senior resource store fitted within the approved footprint, with open birch shelving opposite a lockable supply cabinet and a clear central access aisle.',
      ['Open adjustable shelving', 'Lockable teaching-supply cabinet', 'Clear central access aisle'], ['Senior class sets', 'Books and stationery']),
    thirdRoom('staff', 'The senior staff room combines individual planning workstations, a compact meeting setting and upholstered break seating in oak, warm neutrals and durable acoustic flooring.',
      ['Two teacher workstations', 'Four-seat meeting table', 'Sofa and companion armchairs'], ['Lesson planning', 'Staff meetings', 'Staff lounge']),
    thirdRoom('staff_wc', 'A private staff washroom with compact-laminate cubicles, wall-hung porcelain WCs, a solid-surface vanity, sensor taps and slip-resistant porcelain finishes.',
      ['2 WC cubicles', 'Sensor taps and mirror', 'Slip-resistant porcelain'], ['Staff washroom']),
    thirdRoom('boys_wc', 'The boys’ washroom has compact-laminate cubicles, wall-mounted urinals with privacy screens, porcelain fittings and a ceramic vanity with sensor taps.',
      ['2 WC cubicles and 2 urinals', 'Compact-laminate privacy partitions', 'Sensor taps'], ['Student washroom']),
    thirdRoom('girls_wc', 'The girls’ washroom has compact-laminate cubicles, porcelain fittings, a solid-surface vanity and full-width mirror, all finished for straightforward cleaning and maintenance.',
      ['3 WC cubicles', 'Sensor taps and full-width mirror', 'Slip-resistant porcelain'], ['Student washroom']),
    thirdRoom('water', 'A dedicated corridor drinking-water point with chilled RO/UV-filtered water, a bottle-filling spout and a lower accessible-height basin.',
      ['RO + UV filtration', 'Bottle-filling spout', 'Accessible-height drinking point'], ['Filtered drinking water']),
  )
  return {
    id: 'p_kalakal_hospital', slug: 'kalakal-hospital', name: 'Terranova International School', type: 'commercial', location: 'Kallakal, NH-44',
    tagline: 'A modern international school with finished interiors across all four school floors',
    thumbnailUrl: placeholderImage('Terranova International School', 205, 800, 500),
    stats: [{ label: 'Plot', value: '4,090 sq yd' }, { label: 'Floors', value: 'B2 + G + 3' }, { label: 'Facing', value: 'East' }],
    description:
      'Terranova International School on Plot A-03 in Kallakal, the east-facing corner plot on the HMDA master-plan road. Its approved exterior remains unchanged: an ivory tower over the junior entrance, a glazed link, a curtain-wall main block framed in ivory and the north wing’s ribbon glazing. The main doors sit beneath a timber-soffit porte-cochère, with the school crest and name in brass on navy. All four school floors are furnished and walkable: entrance, administration, pre-primary, hall and canteen below; Grades 1 to 5 and primary facilities on the first floor; Grades 6 to 10, counselling, staff support and student services on the second; and senior classrooms, a library, science laboratory, preparation room, records office and staff facilities on the third. The building’s stairs, lifts, light court, room dimensions and circulation follow the approved plan. Site traffic remains one-way, with separate student drop-off, the basement ramp and rear service yard.',
    highlights: {
      Plot: 'A-03 · 125′ × 294′6″ (4,090 sq yd)', Facing: 'East, onto the 250 ft HMDA road; 60 ft avenue to the north', Structure: '2 basements + ground + 3 floors',
      Height: 'Parapet 18.75 m; name band 20.25 m', Identity: 'Crest and name in brushed brass on navy: the top band, the entrance name board, the gate monolith', Plan: 'Body 25.7 × 41 m round a 12 × 12 m light court', 'Façade': 'Ivory GRC cladding and composite bands, charcoal-bronze frames and window surrounds, neutral grey curtain wall, timber at the entrances',
      Setbacks: 'South 7.25 m (entry drive) · north 5.15 m (exit road) · rear 18.9 m · front 30 m', Access: 'One way: in on the south side, out on the north; no access at the back',
      Parking: '111 bays on B1 and B2 + 7 surface bays',
      Interior: 'Ground through third floors fitted out and walkable to the approved room schedule',
      Circulation: 'Three stair cores, three lifts, a light court and connected school corridors',
    },
    model: { kind: 'furnished', design: 'kalakal-hospital' }, floors: [...upperFloors, ...hospitalLevels.floors], rooms,
    // Camera positions in scene metres: +z east (the HMDA road), +x north. The main doors are at (6.1, 13).
    // The controls keep the camera from looking upwards (polar angle ≤ 86°), so every view looks level or down.
    presets: [
      { id: 'reference', name: 'As in the reference', position: [-12, 10, 50], target: [4, 6.5, 6], fov: 50 },
      { id: 'street', name: 'From the road', position: [8, 5.5, 50], target: [5, 1.8, 10], fov: 62 },
      { id: 'front', name: 'East elevation', position: [2.5, 10, 80], target: [2.5, 9, 0], fov: 42 },
      { id: 'elevation', name: 'Straight-on elevation', position: [2.5, 10, 180], target: [2.5, 10, 0], fov: 18 },
      { id: 'northeast', name: 'North-east, from the avenue', position: [46, 16, 50], target: [3, 12, 0], fov: 42 },
      { id: 'southeast', name: 'South-east corner', position: [-44, 16, 52], target: [2, 12, 0], fov: 42 },
      { id: 'north', name: 'North side, along the avenue', position: [58, 14, -6], target: [6, 14, -6] },
      { id: 'south', name: 'South side (the drive)', position: [-56, 12, -4], target: [-8, 12, -4] },
      { id: 'rear', name: 'Rear, ramp and yard', position: [-4, 20, -82], target: [3, 8, -28] },
      { id: 'aerial', name: 'Aerial', position: [58, 78, 72], target: [2, 8, -6] },
      { id: 'entrance', name: 'Main entrance, eye level', position: [6.1, 1.7, 34], target: [6.1, 0.2, 14], fov: 58 },
      { id: 'emergency', name: 'Student drop-off', position: [16.3, 1.7, 20], target: [16, 0.6, 1], fov: 55 },
      { id: 'outpatient', name: 'Junior school entrance', position: [-5, 1.7, 24], target: [-7.1, 0.7, 12], fov: 58 },
      { id: 'court', name: 'Light court from above', position: [1.5, 36, 2], target: [1.5, 9, -12], fov: 50 },
      { id: 'top', name: 'Plan view', position: [0, 200, -0.01], target: [0, 0, 0] },
      { id: '1-plan', name: 'First floor · plan', position: [10, 49, 34], target: [0, 5.85, -6], level: 1 },
      { id: '1-core', name: 'First floor · lift lobby & main stair', position: [11, 10, 17], target: [6.2, 5.8, 7], fov: 62, level: 1 },
      { id: '2-plan', name: 'Second floor · plan', position: [10, 53, 34], target: [0, 10.05, -6], level: 2 },
      { id: '2-core', name: 'Second floor · lift lobby & main stair', position: [11, 14, 17], target: [6.2, 10.0, 7], fov: 62, level: 2 },
      { id: 'b1', name: 'B1 · overview', position: [36, 26, 24], target: [0, -3.3, -12], level: -1 },
      { id: 'b1-ramp', name: 'B1 · down the entry ramp', position: [-12.4, 1.7, -31], target: [6, -3.0, -31], fov: 60, level: -1 },
      { id: 'b1-aisle', name: 'B1 · driving aisle, eye level', position: [-11.5, -1.75, -20.05], target: [8, -2.2, -20.05], fov: 60, level: -1 },
      { id: 'b1-lifts', name: 'B1 · main block lift shaft', position: [5, -1.75, -5.2], target: [-1.5, -2.1, -1.05], fov: 58, level: -1 },
      { id: 'b2', name: 'B2 · overview', position: [36, 23, 24], target: [0, -6.6, -12], level: -2 },
      { id: 'b2-aisle', name: 'B2 · driving aisle, eye level', position: [8, -5.05, -4.05], target: [-12, -5.5, -4.05], fov: 60, level: -2 },
      { id: 'b2-ramp', name: 'B2 · up the ramp to B1', position: [-16.2, -4.9, 6.9], target: [2, -5.2, 6.9], fov: 60, level: -2 },
    ],
    media: [],
  }
}

export const properties: Property[] = [nyshasHaven(), kalakalD65(), kalakalMall(), kalakalHotel(), kalakalA01(), kalakalHospital(), kalakalClubhouse()]
