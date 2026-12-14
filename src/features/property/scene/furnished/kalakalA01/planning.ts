import { BoxGeometry, CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D } from 'three'
import type { Floor, Room } from '../../../../../api/types'
import { BLOCK, DRUM, GL, L1, L2, L3, L4 } from './plan'

type Rect = [x0: number, x1: number, z0: number, z1: number]
type Category = 'tenant' | 'shared' | 'circulation' | 'service' | 'food'
type Entry = 'north' | 'south' | 'east' | 'west'

interface Space {
  key: string
  name: string
  use: string
  rect: Rect
  category: Category
  entry?: Entry | Entry[]
  open?: boolean
  visual?: boolean
  description: string
  amenities?: string[]
}

interface PlannedFloor {
  level: number
  label: string
  title: string
  y: number
  cutY: number
  spaces: Space[]
  ramp?: boolean
}

const existingCore: Space = {
  key: 'existing-stair-lift-core',
  name: 'Existing Lift & Stair Core · Egress Review Required',
  use: 'Existing passenger lift and stair core / exit route',
  rect: [16.35, 20, -1.6, 5.1],
  category: 'circulation',
  visual: false,
  description: 'Existing lift and stair core retained from the reference building. The current model shows one stair; required exit count, capacity, separation, travel distances and fire strategy must be verified before occupation.',
  amenities: ['Existing lift core', 'Existing stair', 'Egress and fire-life-safety review required'],
}

const officeFloor = (level: 1 | 2): PlannedFloor => {
  const second = level === 2
  const spaces: Space[] = [
    { key: 'office-small-west', name: 'Small Office Suite · West', use: 'Enclosed independent office unit, approximately 460 sq ft', rect: [-18.2, -13.4, -12, -3], category: 'tenant', entry: 'north', description: 'Small independent office unit with a separate entry opening to the shared circulation spine. Final net area is subject to measured survey and core coordination.' },
    { key: 'office-medium-west', name: 'Medium Office Suite · West', use: 'Enclosed independent office unit, approximately 720 sq ft', rect: [-13.2, -5.7, -12, -3], category: 'tenant', entry: 'north', description: 'Medium independent office unit, bounded separately from neighbouring suites and reached from the common corridor.' },
    { key: 'office-large-centre', name: 'Large Office Suite · Centre', use: 'Enclosed independent office unit, approximately 980 sq ft', rect: [-5.5, 4.7, -12, -3], category: 'tenant', entry: 'north', description: 'Large flexible office unit planned as a clear tenant area. Its internal subdivision can be adjusted later without changing the building structure.' },
    { key: 'office-medium-east', name: 'Medium Office Suite · East', use: 'Enclosed independent office unit, approximately 650 sq ft', rect: [4.9, 11.7, -12, -3], category: 'tenant', entry: 'north', description: 'Medium independent office unit with a separate corridor entrance.' },
    { key: 'pantry-refreshment', name: 'Staff Pantry & Refreshment Area', use: 'Shared staff pantry / refreshment area', rect: [11.9, 16.25, -12, -3], category: 'service', entry: 'north', description: 'Shared pantry and staff refreshment zone beside the core. Equipment, finishes and furniture are outside the current planning scope.' },
    { key: 'shared-corridor', name: 'Shared Office Circulation', use: 'Continuous common corridor connecting suites, lift lobby and stair', rect: [-18.2, 16.25, -3, -0.8], category: 'circulation', description: 'Shared, unobstructed circulation spine. Clear width and door swings require code and measured-core verification.' },
    { key: 'front-corridor', name: 'Lift Lobby Approach', use: 'Common circulation between tenant suites, shared rooms and vertical core', rect: [2, 16.25, -0.8, 1.7], category: 'circulation', description: 'Clear common circulation linking the office corridor, shared rooms, washrooms and lift / stair lobby.' },
    { key: 'meeting-west', name: 'Shared Meeting Room', use: 'Bookable meeting room', rect: [-18.2, -13.4, 1.7, 4.35], category: 'shared', entry: 'south', description: 'Shared meeting room for the floor, accessed from the common corridor. No furniture or interior fit-out is included in this planning stage.' },
    { key: 'conference-east', name: 'Shared Conference Room', use: 'Shared conference / meeting room', rect: [5.8, 9.4, 1.7, 4.35], category: 'shared', entry: 'south', description: 'Shared conference room planned for tenant use. Capacity and final room dimensions are to be confirmed against the building survey.' },
    { key: 'washroom-gents', name: 'Common Gents Washroom', use: 'Common gents washroom', rect: [9.6, 12.8, 1.7, 4.35], category: 'service', entry: 'south', description: 'Common gents washroom zone adjacent to the lift lobby. Fixture count, accessibility and plumbing locations require services coordination.' },
    { key: 'washroom-ladies', name: 'Common Ladies Washroom', use: 'Common ladies washroom', rect: [13, 16.25, 1.7, 4.35], category: 'service', entry: 'south', description: 'Common ladies washroom zone adjacent to the lift lobby. Fixture count, accessibility and plumbing locations require services coordination.' },
    { key: 'reception-waiting', name: 'Shared Reception & Visitor Waiting', use: 'Common reception and visitor waiting area', rect: [-18.2, -13.4, -0.6, 1.55], category: 'shared', entry: 'south', description: 'Shared visitor reception and waiting zone for the multi-tenant floor; counter and seating are intentionally not designed or placed.' },
    { key: 'pantry-discussion', name: 'Discussion Room', use: 'Bookable discussion / interview room', rect: [2, 5.6, 1.7, 4.35], category: 'shared', entry: 'south', description: 'Small bookable discussion room beside the shared circulation route.' },
  ]
  if (second) {
    spaces[0] = { ...spaces[0], name: 'Small Office Suite · South-west', use: 'Enclosed independent office unit, approximately 460 sq ft' }
    spaces[2] = { ...spaces[2], name: 'Large Office Suite · Centre', use: 'Enclosed independent office unit, approximately 980 sq ft' }
  }
  return {
    level,
    label: String(level),
    title: `${second ? 'Second' : 'First'} Floor · Multi-tenant Offices`,
    y: level === 1 ? L1 : L2,
    cutY: (level === 1 ? L1 : L2) + 2.65,
    spaces: [...spaces, existingCore],
    ramp: true,
  }
}

const companyFloor = (): PlannedFloor => {
  const company = 'Company A'
  const y = L3
  const spaces: Space[] = [
    { key: 'open-office-west', name: 'Open Office Area · West', use: 'Employee open-office / workstation zone', rect: [-18.2, -11.2, -12, -3], category: 'tenant', entry: 'north', description: 'Flexible open office area for employee workstations. Workstations, chairs and detailed interior design are not included.' },
    { key: 'open-office-centre', name: 'Open Office Area · Centre', use: 'Employee open-office / workstation zone', rect: [-11, -2.2, -12, -3], category: 'tenant', entry: 'north', description: 'Primary open office zone for the company, kept clear for a later workplace fit-out.' },
    { key: 'department-office', name: 'Departmental Office Area', use: 'Department offices / enclosed team area', rect: [-2, 6.8, -12, -3], category: 'tenant', entry: 'north', description: 'Flexible departmental office area, independently bounded from the open work areas.' },
    { key: 'hr-admin', name: 'HR & Administration', use: 'Human resources and administration offices', rect: [7, 11.5, -12, -7.4], category: 'tenant', entry: 'north', description: 'Dedicated HR and administration area within the company’s private floor.' },
    { key: 'pantry', name: 'Staff Pantry & Refreshment Area', use: 'Company staff pantry / refreshment area', rect: [11.7, 16.25, -12, -7.4], category: 'service', entry: 'north', description: 'Staff-only pantry and refreshment area. Service points and equipment are to be coordinated later.' },
    { key: 'shared-corridor', name: 'Company Internal Circulation', use: 'Internal circulation connecting work areas, meeting rooms and core', rect: [-18.2, 16.25, -3, -0.8], category: 'circulation', description: 'Private internal circulation for Company A, separate from the shared multi-tenant office floors.' },
    { key: 'team-room-west', name: 'Discussion / Team Room', use: 'Private discussion and team meeting room', rect: [-18.2, -13.4, -0.6, 4.35], category: 'shared', entry: 'south', description: 'Private discussion room for the company, separated from public visitor circulation.' },
    { key: 'visitor-reception', name: 'Main Reception & Visitor Waiting', use: 'Company reception and visitor waiting area', rect: [2, 6.2, -0.6, 1.55], category: 'shared', entry: 'south', description: `Independent ${company} reception and visitor waiting area. A reception counter and seating are not part of this space-planning model.` },
    { key: 'front-corridor', name: 'Company Visitor & Internal Circulation', use: 'Private circulation between company reception, meeting rooms and core', rect: [6.4, 16.25, -0.8, 1.7], category: 'circulation', description: 'Internal circulation connecting the company reception, meeting rooms, washrooms and vertical core.' },
    { key: 'conference', name: 'Conference Room', use: 'Private conference / meeting room', rect: [6.4, 10.4, 1.7, 4.35], category: 'shared', entry: 'south', description: 'Dedicated conference room for the company, accessed from its internal circulation.' },
    { key: 'ceo', name: 'Managing Director / CEO Cabin', use: 'Private Managing Director / CEO office', rect: [10.6, 13.3, 1.7, 4.35], category: 'tenant', entry: 'south', description: `Private Managing Director / CEO office for ${company}, positioned near the reception and conference area.` },
    { key: 'executive-cabins', name: 'Executive Cabins', use: 'Private executive cabins', rect: [13.5, 16.25, 1.7, 4.35], category: 'tenant', entry: 'south', description: 'Private executive cabin zone for the dedicated company floor.' },
    { key: 'washroom-gents', name: 'Company Gents Washroom', use: 'Dedicated gents washroom', rect: [7, 11.5, -7.2, -3.2], category: 'service', entry: 'north', description: 'Dedicated washroom zone for the company floor, adjacent to the core and service route.' },
    { key: 'washroom-ladies', name: 'Company Ladies Washroom', use: 'Dedicated ladies washroom', rect: [11.7, 16.25, -7.2, -3.2], category: 'service', entry: 'north', description: 'Dedicated washroom zone for the company floor, adjacent to the core and service route.' },
    { key: 'meeting', name: 'Small Meeting Room', use: 'Private meeting room', rect: [2, 6.2, 1.7, 4.35], category: 'shared', entry: 'south', description: 'Private meeting room for the company’s staff and visitors.' },
  ]
  return {
    level: 3,
    label: '3',
    title: `Third Floor · ${company} Dedicated Office`,
    y,
    cutY: y + 2.65,
    spaces: [...spaces, existingCore],
    ramp: true,
  }
}

const foodCourt: PlannedFloor = {
  level: 4,
  label: '4',
  title: 'Fourth Floor · Food Court',
  y: L4,
  cutY: L4 + 2.65,
  spaces: [
    { key: 'outlet-1', name: 'Food Outlet 1 · Order, Billing & Preparation', use: 'Independent restaurant outlet with separate preparation / service zone and customer ordering frontage', rect: [-18.2, -11.4, -12, -8], category: 'food', entry: 'north', description: 'Leasable restaurant outlet. Its customer-facing edge is reserved for ordering and billing; food preparation and service stay within the outlet. Equipment and counters are intentionally not modelled.' },
    { key: 'outlet-2', name: 'Food Outlet 2 · Order, Billing & Preparation', use: 'Independent restaurant outlet with separate preparation / service zone and customer ordering frontage', rect: [-11.2, -4.4, -12, -8], category: 'food', entry: 'north', description: 'Independent restaurant outlet with an allocated preparation / service zone and a customer-facing edge reserved for ordering and billing.' },
    { key: 'outlet-3', name: 'Food Outlet 3 · Order, Billing & Preparation', use: 'Independent restaurant outlet with separate preparation / service zone and customer ordering frontage', rect: [-4.2, 2.6, -12, -8], category: 'food', entry: 'north', description: 'Independent restaurant outlet with an allocated preparation / service zone and a customer-facing edge reserved for ordering and billing.' },
    { key: 'outlet-4', name: 'Food Outlet 4 · Order, Billing & Preparation', use: 'Independent restaurant outlet with separate preparation / service zone and customer ordering frontage', rect: [2.8, 9.6, -12, -8], category: 'food', entry: 'north', description: 'Independent restaurant outlet with an allocated preparation / service zone and a customer-facing edge reserved for ordering and billing.' },
    { key: 'outlet-5', name: 'Food Outlet 5 · Order, Billing & Preparation', use: 'Independent restaurant outlet with separate preparation / service zone and customer ordering frontage', rect: [9.8, 16.25, -12, -8], category: 'food', entry: 'north', description: 'Independent restaurant outlet with an allocated preparation / service zone and a customer-facing edge reserved for ordering and billing.' },
    { key: 'service-corridor', name: 'Food Court Service Circulation', use: 'Dedicated staff / service circulation route', rect: [-18.2, 16.25, -7.8, -6.2], category: 'circulation', description: 'Staff circulation route behind the outlet line. Goods movement and lift capacity require confirmation against the existing core.' },
    { key: 'dishwash', name: 'Shared Dishwashing & Cleaning', use: 'Shared dishwashing, cleaning and janitorial room', rect: [9.8, 12.8, -6, -3.2], category: 'service', entry: 'north', description: 'Shared back-of-house dishwashing and cleaning zone for food outlets; drainage, grease management and ventilation need services design.' },
    { key: 'waste', name: 'Waste Collection & Holding', use: 'Separated waste collection and temporary holding area', rect: [13.1, 16.25, -3, -0.8], category: 'service', entry: 'north', description: 'Enclosed waste holding area positioned by the service route. Collection access and fire separation require review.' },
    { key: 'dining-main', name: 'Common Dining Area', use: 'Shared dining zone for restaurant customers', rect: [-18.2, -2.2, -5.8, -1], category: 'food', open: true, description: 'Main shared dining zone. A preliminary planning target of approximately 80–100 seats across the whole food court is subject to detailed aisle, egress and accessibility review. No furniture is placed.', amenities: ['2-person seating zone', '4-person seating zone', 'Group seating zone', 'Lounge-style seating zone', 'Indicative food-court target: 80–100 seats'] },
    { key: 'dining-east', name: 'Dining & Flexible Seating Area', use: 'Shared dining and flexible seating zone', rect: [-1.8, 9.6, -5.8, -1], category: 'food', open: true, description: 'Shared dining area with space reserved for mixed seating arrangements. Seating count and clear aisles are to be verified during detailed code review.', amenities: ['2-person seating zone', '4-person seating zone', 'Group seating zone'] },
    { key: 'water-station', name: 'Drinking Water Station', use: 'Common drinking-water point', rect: [9.8, 12.8, -2.8, -0.8], category: 'service', entry: 'north', description: 'Shared drinking-water point adjacent to the dining area.' },
    { key: 'storage', name: 'Food Court Storage', use: 'Common dry storage and utility room', rect: [13.1, 16.25, -6, -3.2], category: 'service', entry: 'north', description: 'Common storage and utility zone for the food court.' },
    { key: 'washroom-gents', name: 'Food Court Gents Washroom', use: 'Dedicated gents washroom', rect: [2, 6.2, 1.7, 4.35], category: 'service', entry: 'south', description: 'Public gents washroom for food-court visitors. Fixture count and accessible provision require code review.' },
    { key: 'washroom-ladies', name: 'Food Court Ladies Washroom', use: 'Dedicated ladies washroom', rect: [6.4, 10.6, 1.7, 4.35], category: 'service', entry: 'south', description: 'Public ladies washroom for food-court visitors. Fixture count and accessible provision require code review.' },
    { key: 'customer-corridor', name: 'Customer Circulation & Lift Lobby Approach', use: 'Customer circulation between dining, washrooms and vertical core', rect: [2, 16.25, -0.8, 1.55], category: 'circulation', description: 'Customer circulation zone linking dining, washrooms, water points and the lift / stair lobby.' },
    { key: 'dining-front', name: 'Front Dining & Lounge Zone', use: 'Shared dining / lounge-style seating zone', rect: [-18.2, -13.4, -0.6, 4.35], category: 'food', open: true, description: 'Flexible front dining zone. Lounge-style seating is reserved as a use only; no furniture or interior fit-out is included.', amenities: ['Lounge-style seating zone', 'Group seating zone'] },
    { key: 'dining-front-east', name: 'Front Dining & Flexible Seating Zone', use: 'Shared dining and flexible seating zone', rect: [10.8, 16.25, 1.7, 4.35], category: 'food', open: true, description: 'Open dining and flexible seating zone beside the lift and stair lobby. Maintain accessible clear paths to the vertical core.', amenities: ['2-person seating zone', '4-person seating zone', 'Group seating zone', 'Lounge-style seating zone'] },
    existingCore,
  ],
  ramp: false,
}

export const A01_PLANNED_FLOORS: PlannedFloor[] = [
  {
    level: 0,
    label: 'G',
    title: 'Ground Floor · Grand Lobby, Café & Business Centre',
    y: GL,
    cutY: GL + 2.65,
    spaces: [
      { key: 'main-lobby', name: 'Main Entrance Lobby & Reception', use: 'Primary public entrance, reception and visitor waiting', rect: [-13, 2.2, -0.5, 4.35], category: 'shared', entry: ['north', 'east', 'west'], description: 'Main entrance lobby reached from the existing glazed drum. Reception, visitor waiting and the lift lobby are planned as public ground-floor functions; no counters or furniture are modelled.' },
      { key: 'security', name: 'Security & Visitor Management', use: 'Security and visitor-management room', rect: [9.8, 13.1, 1.7, 4.35], category: 'service', entry: 'south', description: 'Enclosed security and visitor-management room beside the public lobby and vertical circulation.' },
      { key: 'lift-lobby', name: 'Lift & Stair Lobby', use: 'Shared vertical-circulation lobby', rect: [13.3, 16.25, -1, 1.7], category: 'circulation', description: 'Shared lift and stair lobby serving the office and food-court floors. Existing core capacity and accessible egress require engineering review.' },
      { key: 'visitor-waiting', name: 'Visitor Waiting Area', use: 'Public visitor waiting zone', rect: [2.2, 9.6, 1.7, 4.35], category: 'shared', entry: 'south', description: 'Public visitor waiting zone adjoining the main entrance and reception.' },
      { key: 'public-corridor', name: 'Public Lobby Circulation', use: 'Accessible public circulation between entrance, reception and vertical core', rect: [2.2, 13.3, -1, 1.7], category: 'circulation', description: 'Public circulation route linking the entrance, security room, lift lobby and stair.' },
      { key: 'washroom-gents', name: 'Ground Floor Gents Washroom', use: 'Public gents washroom', rect: [2.2, 5.6, -4.8, -1], category: 'service', entry: 'north', description: 'Ground-floor public gents washroom zone. Final fixture layout and accessibility provisions need code and services review.' },
      { key: 'washroom-ladies', name: 'Ground Floor Ladies Washroom', use: 'Public ladies washroom', rect: [5.8, 9.2, -4.8, -1], category: 'service', entry: 'north', description: 'Ground-floor public ladies washroom zone. Final fixture layout and accessibility provisions need code and services review.' },
      { key: 'electrical', name: 'Electrical & Utility Room', use: 'Electrical / building utility room', rect: [9.4, 12.7, -4.8, -1], category: 'service', entry: 'north', description: 'Ground-floor electrical and building-utility room, to be coordinated with existing service risers and fire separation.' },
      { key: 'drinking-water', name: 'Drinking Water Point', use: 'Public drinking-water point', rect: [13.3, 16.25, 1.7, 4.35], category: 'circulation', description: 'Public drinking-water point in the entrance and lift-lobby zone.' },
      { key: 'service-room', name: 'Building Services & Storage', use: 'Common storage and facilities-management room', rect: [-18.2, -13.4, -12, -7.8], category: 'service', entry: 'north', description: 'Common facilities-management and storage room, kept separate from public circulation.' },
      { key: 'service-corridor', name: 'Staff / Service Circulation', use: 'Back-of-house staff circulation', rect: [-18.2, 16.25, -7.8, -6], category: 'circulation', description: 'Staff and service circulation route, to be coordinated with existing service access and the building core.' },
      { key: 'lobby-side', name: 'Lobby & Waiting Extension', use: 'Public lobby spill-out and waiting area', rect: [-18.2, -13, -0.6, 4.35], category: 'circulation', description: 'Secondary public lobby zone beside the entrance. No furniture or interior decoration is included.' },
      existingCore,
    ],
  },
  officeFloor(1),
  officeFloor(2),
  companyFloor(),
  foodCourt,
]

const colors: Record<Category, string> = {
  tenant: '#d8e2e8',
  shared: '#e8e2d4',
  circulation: '#d7d9d8',
  service: '#e5d9d3',
  food: '#e5ddc8',
}
const zoneMaterials: Record<Category, MeshStandardMaterial> = {
  tenant: new MeshStandardMaterial({ color: colors.tenant, roughness: 0.92 }),
  shared: new MeshStandardMaterial({ color: colors.shared, roughness: 0.92 }),
  circulation: new MeshStandardMaterial({ color: colors.circulation, roughness: 0.92 }),
  service: new MeshStandardMaterial({ color: colors.service, roughness: 0.92 }),
  food: new MeshStandardMaterial({ color: colors.food, roughness: 0.92 }),
}
const wallMaterial = new MeshStandardMaterial({ color: '#b8b8b3', roughness: 0.9 })
const baseMaterial = new MeshStandardMaterial({ color: '#eeeeea', roughness: 0.95 })
const reservedMaterial = new MeshStandardMaterial({ color: '#aeb2b1', roughness: 0.9, transparent: true, opacity: 0.35, depthWrite: false })
const hotspotMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
const WALL_HEIGHT = 2.5
const WALL_THICKNESS = 0.12

function box(parent: Object3D, size: [number, number, number], position: [number, number, number], material: MeshStandardMaterial, name: string) {
  const mesh = new Mesh(new BoxGeometry(...size), material)
  mesh.position.set(...position)
  mesh.name = name
  parent.add(mesh)
}

function addWall(parent: Object3D, x0: number, x1: number, z0: number, z1: number, y: number, name: string) {
  if (x1 - x0 < 0.08 || z1 - z0 < 0.08) return
  box(parent, [x1 - x0, WALL_HEIGHT, z1 - z0], [(x0 + x1) / 2, y + WALL_HEIGHT / 2 + 0.08, (z0 + z1) / 2], wallMaterial, name)
}

function room(floor: PlannedFloor, floorId: string, space: Space, index: number): Room {
  const [x0, x1, z0, z1] = space.rect
  const widthFt = (x1 - x0) * 3.28084
  const lengthFt = (z1 - z0) * 3.28084
  return {
    id: `room_a01_${floor.label}_${space.key}`,
    name: space.name,
    kind: 'room',
    meshName: `room_a01_${floor.label}_${space.key}`,
    floorId,
    dimensions: { length: Math.round(lengthFt * 10) / 10, width: Math.round(widthFt * 10) / 10, unit: 'ft' },
    areaSqft: Math.round((x1 - x0) * (z1 - z0) * 10.7639),
    description: space.description,
    specs: [`Planning zone ${index + 1}`, `Approx. ${Math.round((x1 - x0) * (z1 - z0) * 10) / 10} m² gross zone area`, `Level ${floor.label}; final dimensions subject to measured survey and code review`],
    amenities: space.amenities ?? [space.use],
    media: [],
  }
}

export function a01FloorRecords(id: (prefix: string) => string): Floor[] {
  const focus: [number, number, number, number] = [BLOCK.x0, BLOCK.z0, BLOCK.x1, BLOCK.z1]
  return A01_PLANNED_FLOORS.map((floor) => ({
    id: id('floor'),
    name: floor.title,
    level: floor.level,
    groupName: `floor_${floor.label}`,
    cutY: floor.cutY,
    focus,
  }))
}

/**
 * The planning zones as rooms. `fitted` lists the levels whose interiors are built (the ground
 * floor, ground/): their rooms come from the fit-out instead.
 */
export function a01PlannedRooms(floors: Floor[], fitted: number[] = []): Room[] {
  return A01_PLANNED_FLOORS.filter((planned) => !fitted.includes(planned.level)).flatMap((planned) => {
    const floor = floors.find((item) => item.level === planned.level)
    if (!floor) throw new Error(`Missing floor record for Terranova Square level ${planned.label}`)
    const spaces = planned.spaces.map((space, index) => room(planned, floor.id, space, index))
    if (!planned.ramp && planned.level !== 4) return spaces
    return [
      ...spaces,
      {
        id: `room_a01_${planned.label}_ramp-reserve`,
        name: planned.level === 4 ? 'Existing Ramp Drum / Void · Keep Clear' : 'Existing Helical Vehicle Ramp · Excluded',
        kind: 'room',
        meshName: `room_a01_${planned.label}_ramp-reserve`,
        floorId: floor.id,
        dimensions: { length: Math.round(DRUM.r * 2 * 3.28084 * 10) / 10, width: Math.round(DRUM.r * 2 * 3.28084 * 10) / 10, unit: 'ft' },
        areaSqft: Math.round(Math.PI * DRUM.r ** 2 * 10.7639),
        description: planned.level === 4
          ? 'Keep the existing glazed ramp-drum footprint and opening clear. The retained drum and the termination of the existing vehicle ramp require structural, access and fire-life-safety review before this level is finalized.'
          : 'Existing helical vehicle ramp occupies this area and is excluded from office tenant allocation. Its continued use, separation from occupants, access and fire-life-safety implications require professional review.',
        specs: ['Existing building constraint', 'Excluded from lettable / dining area', 'Verify by measured survey and engineering review'],
        amenities: ['Keep clear', 'No tenant allocation'],
        media: [],
      } satisfies Room,
    ]
  })
}

/**
 * The planning zones as floor groups (floor_G, floor_1 …), returned by level. A level in `fitted`
 * gets its group but no zones: its fit-out is added to it (see ground/).
 */
export function buildA01Planning(parent: Object3D, fitted: number[] = []) {
  const groups = new Map<number, Group>()
  for (const plan of A01_PLANNED_FLOORS) {
    const floor = new Group()
    floor.name = `floor_${plan.label}`
    parent.add(floor)
    groups.set(plan.level, floor)
    if (fitted.includes(plan.level)) continue
    const [x0, x1, z0, z1] = [BLOCK.x0 + 0.2, BLOCK.x1 - 0.2, BLOCK.z0 + 0.2, BLOCK.z1 - 0.3]
    const addBase = (a: number, b: number, c: number, d: number, suffix: string) => {
      if (b <= a || d <= c) return
      box(floor, [b - a, 0.14, d - c], [(a + b) / 2, plan.y + 0.06, (c + d) / 2], baseMaterial, `plan_base_${plan.label}_${suffix}`)
    }
    if (plan.ramp || plan.level === 4) {
      const rampX0 = DRUM.x - DRUM.r - 0.15
      const rampX1 = DRUM.x + DRUM.r + 0.15
      const rampZ0 = DRUM.z - DRUM.r - 0.15
      addBase(x0, x1, z0, rampZ0, 'rear')
      addBase(x0, rampX0, rampZ0, z1, 'west')
      addBase(rampX1, x1, rampZ0, z1, 'east')
    } else {
      addBase(x0, x1, z0, z1, 'full')
    }

    plan.spaces.forEach((space) => {
      const [sx0, sx1, sz0, sz1] = space.rect
      if (space.visual !== false) box(floor, [sx1 - sx0, 0.045, sz1 - sz0], [(sx0 + sx1) / 2, plan.y + 0.16, (sz0 + sz1) / 2], zoneMaterials[space.category], `plan_zone_${plan.label}_${space.key}`)
      if (space.visual !== false && space.category !== 'circulation' && !space.open) {
        const opening = 1.0
        const mx = (sx0 + sx1) / 2
        const mz = (sz0 + sz1) / 2
        const hasOpening = (side: Entry) => space.entry === side || (Array.isArray(space.entry) && space.entry.includes(side))
        if (!hasOpening('south')) addWall(floor, sx0, sx1, sz0, sz0 + WALL_THICKNESS, plan.y + 0.16, `plan_wall_${space.key}_south`)
        else {
          addWall(floor, sx0, mx - opening / 2, sz0, sz0 + WALL_THICKNESS, plan.y + 0.16, `plan_wall_${space.key}_south_a`)
          addWall(floor, mx + opening / 2, sx1, sz0, sz0 + WALL_THICKNESS, plan.y + 0.16, `plan_wall_${space.key}_south_b`)
        }
        if (!hasOpening('north')) addWall(floor, sx0, sx1, sz1 - WALL_THICKNESS, sz1, plan.y + 0.16, `plan_wall_${space.key}_north`)
        else {
          addWall(floor, sx0, mx - opening / 2, sz1 - WALL_THICKNESS, sz1, plan.y + 0.16, `plan_wall_${space.key}_north_a`)
          addWall(floor, mx + opening / 2, sx1, sz1 - WALL_THICKNESS, sz1, plan.y + 0.16, `plan_wall_${space.key}_north_b`)
        }
        if (!hasOpening('west')) addWall(floor, sx0, sx0 + WALL_THICKNESS, sz0, sz1, plan.y + 0.16, `plan_wall_${space.key}_west`)
        else {
          addWall(floor, sx0, sx0 + WALL_THICKNESS, sz0, mz - opening / 2, plan.y + 0.16, `plan_wall_${space.key}_west_a`)
          addWall(floor, sx0, sx0 + WALL_THICKNESS, mz + opening / 2, sz1, plan.y + 0.16, `plan_wall_${space.key}_west_b`)
        }
        if (!hasOpening('east')) addWall(floor, sx1 - WALL_THICKNESS, sx1, sz0, sz1, plan.y + 0.16, `plan_wall_${space.key}_east`)
        else {
          addWall(floor, sx1 - WALL_THICKNESS, sx1, sz0, mz - opening / 2, plan.y + 0.16, `plan_wall_${space.key}_east_a`)
          addWall(floor, sx1 - WALL_THICKNESS, sx1, mz + opening / 2, sz1, plan.y + 0.16, `plan_wall_${space.key}_east_b`)
        }
      }

      const hotspot = new Group()
      hotspot.name = `room_a01_${plan.label}_${space.key}`
      hotspot.userData.height = WALL_HEIGHT
      const hit = new Mesh(new BoxGeometry(sx1 - sx0, 0.02, sz1 - sz0), hotspotMaterial)
      hit.position.set((sx0 + sx1) / 2, plan.y + 0.19, (sz0 + sz1) / 2)
      hotspot.add(hit)
      floor.add(hotspot)
    })

    if (plan.ramp || plan.level === 4) {
      const reserve = new Group()
      reserve.name = `room_a01_${plan.label}_ramp-reserve`
      reserve.userData.height = 0.02
      const circle = new Mesh(new CircleGeometry(DRUM.r - 0.2, 64), plan.level === 4 ? reservedMaterial : hotspotMaterial)
      circle.rotation.x = -Math.PI / 2
      circle.position.set(DRUM.x, plan.y + 0.19, DRUM.z)
      reserve.add(circle)
      floor.add(reserve)
    }
  }
  return groups
}

export const A01_PLANNING_LEVELS = [GL, L1, L2, L3, L4]
