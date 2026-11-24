import { BoxGeometry, CanvasTexture, CapsuleGeometry, Group, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry, SRGBColorSpace, type Material, type Object3D } from 'three'
import { rng } from '../../../textures'
import type { FloorCtx } from '../shell'
import { at, mesh, PI } from './kit'

/*
 * The books of FOLIO (2-05): fifty titles, each with its own cover and spine painted into one
 * atlas so every book in the shop shares a single material and merges; the page edges come from
 * the same atlas. Magazines and notebooks are cut the same way. Also the art-toy figures in their
 * acrylic cases.
 */

export type Genre = 'Fiction' | 'Indian Writing' | 'Non-fiction' | 'Science' | 'Business' | 'Technology' | 'Self-development' | 'Art & Design' | 'Photography' | 'Children' | 'Comics & Graphic Novels' | 'Academic' | 'Magazine' | 'Stationery'
export interface Title {
  title: string
  author: string
  genre: Genre
  publisher: string
  price: number
  blurb: string
  /** Cover width, height, thickness (m). */
  size: [number, number, number]
  /** Cover background, ink, accent. */
  col: [string, string, string]
  /** The cover's design. */
  look: 'type' | 'split' | 'circle' | 'stripes' | 'classic' | 'picture' | 'comic' | 'photo' | 'mag' | 'leather'
}

const PB: [number, number, number] = [0.129, 0.198, 0.024]
const HB: [number, number, number] = [0.153, 0.234, 0.034]
export const TITLES: Title[] = [
  // Fiction
  { title: 'Pride and Prejudice', author: 'Jane Austen', genre: 'Fiction', publisher: 'Penguin Classics', price: 399, blurb: 'Elizabeth Bennet and Mr Darcy, and the most famous misunderstanding in English literature.', size: [0.129, 0.198, 0.028], col: ['#1f3a2f', '#e9dcc0', '#c9a35f'], look: 'classic' },
  { title: '1984', author: 'George Orwell', genre: 'Fiction', publisher: 'Penguin Modern Classics', price: 299, blurb: 'Big Brother is watching: Orwell\'s dystopia of surveillance, doublethink and the Thought Police.', size: PB, col: ['#e8e2d4', '#b3261e', '#151515'], look: 'circle' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genre: 'Fiction', publisher: 'Penguin Classics', price: 250, blurb: 'Jay Gatsby\'s glittering parties and his doomed longing for Daisy Buchanan, on Long Island in 1922.', size: [0.129, 0.198, 0.014], col: ['#0f1c3a', '#e8c46a', '#3a6fb0'], look: 'stripes' },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', genre: 'Fiction', publisher: 'Arrow Books', price: 399, blurb: 'Scout Finch\'s childhood in Maycomb, Alabama, and her father\'s defence of a Black man accused of rape.', size: PB, col: ['#d9c49a', '#2a2118', '#7a3b22'], look: 'type' },
  { title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', publisher: 'HarperCollins', price: 350, blurb: 'Santiago, a shepherd boy, crosses the desert in search of treasure and finds his Personal Legend.', size: [0.129, 0.198, 0.016], col: ['#e3a23b', '#3b1f0e', '#fbe7b5'], look: 'circle' },
  { title: 'Norwegian Wood', author: 'Haruki Murakami', genre: 'Fiction', publisher: 'Vintage', price: 499, blurb: 'Toru Watanabe looks back on Tokyo in the late sixties, and on Naoko and Midori.', size: PB, col: ['#2f5d3a', '#f1ece1', '#b8332a'], look: 'split' },
  { title: 'The Midnight Library', author: 'Matt Haig', genre: 'Fiction', publisher: 'Canongate', price: 499, blurb: 'Between life and death there is a library, and every book is a life Nora Seed might have lived.', size: PB, col: ['#16213f', '#f2d27a', '#5b7fc4'], look: 'stripes' },
  { title: 'Klara and the Sun', author: 'Kazuo Ishiguro', genre: 'Fiction', publisher: 'Faber & Faber', price: 599, blurb: 'An Artificial Friend watches the world from a shop window, and learns what it is to love.', size: HB, col: ['#f0c63a', '#1a1a1a', '#e2582e'], look: 'circle' },
  // Indian writing
  { title: 'The God of Small Things', author: 'Arundhati Roy', genre: 'Indian Writing', publisher: 'Penguin India', price: 450, blurb: 'Twins Estha and Rahel in Ayemenem, Kerala, and the Love Laws that lay down who should be loved.', size: PB, col: ['#7d1f2b', '#f3e3c8', '#e3a93b'], look: 'type' },
  { title: 'Midnight\'s Children', author: 'Salman Rushdie', genre: 'Indian Writing', publisher: 'Vintage', price: 599, blurb: 'Saleem Sinai, born at the stroke of India\'s independence, handcuffed to history.', size: [0.129, 0.198, 0.04], col: ['#1d5c63', '#f6e8c8', '#e08e2b'], look: 'split' },
  { title: 'Train to Pakistan', author: 'Khushwant Singh', genre: 'Indian Writing', publisher: 'Penguin India', price: 299, blurb: 'Partition comes to the border village of Mano Majra in the summer of 1947.', size: [0.129, 0.198, 0.014], col: ['#c9b48a', '#2b2b2b', '#8a2b1f'], look: 'stripes' },
  { title: 'Wings of Fire', author: 'A. P. J. Abdul Kalam', genre: 'Indian Writing', publisher: 'Universities Press', price: 325, blurb: 'The autobiography of the boy from Rameswaram who became India\'s missile man and President.', size: PB, col: ['#ea7a1f', '#ffffff', '#1d3a6b'], look: 'type' },
  { title: 'The White Tiger', author: 'Aravind Adiga', genre: 'Indian Writing', publisher: 'HarperCollins', price: 399, blurb: 'Balram Halwai, a driver from the Darkness, tells how he became an entrepreneur.', size: PB, col: ['#efe9dc', '#151515', '#c87a1d'], look: 'stripes' },
  // Non-fiction & science
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'Non-fiction', publisher: 'Vintage', price: 599, blurb: 'A brief history of humankind, from the cognitive revolution to the present.', size: [0.129, 0.198, 0.032], col: ['#f2efe8', '#151515', '#c4372b'], look: 'circle' },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genre: 'Non-fiction', publisher: 'Penguin', price: 599, blurb: 'The two systems that drive the way we think, and the biases that lead us astray.', size: [0.129, 0.198, 0.034], col: ['#f5f4ef', '#1d1d1d', '#e6b822'], look: 'type' },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', genre: 'Science', publisher: 'Bantam', price: 499, blurb: 'From the Big Bang to black holes: the nature of space and time, for the general reader.', size: PB, col: ['#0b0d1c', '#f2f2f2', '#5f8ad6'], look: 'circle' },
  { title: 'Cosmos', author: 'Carl Sagan', genre: 'Science', publisher: 'Ballantine', price: 699, blurb: 'Fifteen billion years of cosmic evolution, and our place in it.', size: HB, col: ['#101633', '#e9d58a', '#7a4fb3'], look: 'split' },
  { title: 'The Selfish Gene', author: 'Richard Dawkins', genre: 'Science', publisher: 'Oxford University Press', price: 550, blurb: 'Evolution seen from the gene\'s point of view.', size: PB, col: ['#d7262e', '#ffffff', '#151515'], look: 'type' },
  // Business & technology
  { title: 'Atomic Habits', author: 'James Clear', genre: 'Self-development', publisher: 'Random House Business', price: 799, blurb: 'Tiny changes, remarkable results: an easy and proven way to build good habits and break bad ones.', size: HB, col: ['#f4f1ea', '#1b1b1b', '#c99a2e'], look: 'type' },
  { title: 'The Psychology of Money', author: 'Morgan Housel', genre: 'Business', publisher: 'Jaico', price: 399, blurb: 'Timeless lessons on wealth, greed and happiness, in nineteen short stories.', size: PB, col: ['#e9e4da', '#14294d', '#2f7a46'], look: 'circle' },
  { title: 'Zero to One', author: 'Peter Thiel', genre: 'Business', publisher: 'Virgin Books', price: 499, blurb: 'Notes on start-ups, or how to build the future.', size: [0.129, 0.198, 0.018], col: ['#1c6ad6', '#ffffff', '#0e2a5c'], look: 'split' },
  { title: 'The Lean Startup', author: 'Eric Ries', genre: 'Business', publisher: 'Portfolio Penguin', price: 599, blurb: 'How constant innovation creates radically successful businesses.', size: PB, col: ['#ffffff', '#151515', '#e26d2c'], look: 'stripes' },
  { title: 'Clean Code', author: 'Robert C. Martin', genre: 'Technology', publisher: 'Pearson', price: 899, blurb: 'A handbook of agile software craftsmanship.', size: [0.178, 0.234, 0.026], col: ['#262b33', '#f2f2f2', '#3d8bd9'], look: 'photo' },
  { title: 'Deep Work', author: 'Cal Newport', genre: 'Self-development', publisher: 'Piatkus', price: 499, blurb: 'Rules for focused success in a distracted world.', size: PB, col: ['#efe8da', '#1a2b45', '#d0a234'], look: 'type' },
  { title: 'Ikigai', author: 'Héctor García & Francesc Miralles', genre: 'Self-development', publisher: 'Hutchinson', price: 450, blurb: 'The Japanese secret to a long and happy life.', size: [0.13, 0.19, 0.016], col: ['#f7f2e8', '#c4302b', '#1e1e1e'], look: 'circle' },
  // Art, design, photography
  { title: 'The Story of Art', author: 'E. H. Gombrich', genre: 'Art & Design', publisher: 'Phaidon', price: 2995, blurb: 'The best-known introduction to art ever written, from cave paintings to the modern day.', size: [0.18, 0.246, 0.046], col: ['#e9e4d8', '#151515', '#a23a2c'], look: 'photo' },
  { title: 'Ways of Seeing', author: 'John Berger', genre: 'Art & Design', publisher: 'Penguin Modern Classics', price: 399, blurb: 'Seven essays that changed the way we look at pictures.', size: [0.129, 0.198, 0.01], col: ['#b3261e', '#ffffff', '#151515'], look: 'type' },
  { title: 'The Design of Everyday Things', author: 'Don Norman', genre: 'Art & Design', publisher: 'Basic Books', price: 1299, blurb: 'Why some products satisfy and others frustrate: the psychology of design.', size: [0.14, 0.21, 0.026], col: ['#f2c12e', '#151515', '#ffffff'], look: 'circle' },
  { title: 'On Photography', author: 'Susan Sontag', genre: 'Photography', publisher: 'Penguin Modern Classics', price: 450, blurb: 'Six essays on the photograph and what it does to the way we see.', size: [0.129, 0.198, 0.014], col: ['#1a1a1a', '#f2f2f2', '#8a8a8a'], look: 'photo' },
  { title: 'Interiors Now', author: 'Folio Editions', genre: 'Art & Design', publisher: 'Folio Editions', price: 3495, blurb: 'Fifty homes from Mumbai to Copenhagen, photographed for the first time.', size: [0.24, 0.3, 0.032], col: ['#d9cdb8', '#2a2520', '#8c6a46'], look: 'photo' },
  // Children & comics
  { title: 'The Gruffalo', author: 'Julia Donaldson & Axel Scheffler', genre: 'Children', publisher: 'Macmillan Children\'s', price: 399, blurb: 'A mouse took a stroll through the deep dark wood...', size: [0.25, 0.25, 0.008], col: ['#7cb342', '#4a2a12', '#f6d04d'], look: 'picture' },
  { title: 'Where the Wild Things Are', author: 'Maurice Sendak', genre: 'Children', publisher: 'Red Fox', price: 450, blurb: 'Max sails off to where the wild things are, and is made king of them all.', size: [0.25, 0.22, 0.008], col: ['#e9dcb0', '#2b4a2a', '#c75b2b'], look: 'picture' },
  { title: 'The Very Hungry Caterpillar', author: 'Eric Carle', genre: 'Children', publisher: 'Puffin', price: 499, blurb: 'One sunny Sunday a tiny caterpillar hatches, and is very hungry.', size: [0.22, 0.16, 0.012], col: ['#ffffff', '#2f9e44', '#e03131'], look: 'picture' },
  { title: 'Maus', author: 'Art Spiegelman', genre: 'Comics & Graphic Novels', publisher: 'Penguin', price: 1099, blurb: 'A survivor\'s tale: the Holocaust told as a graphic novel, Jews as mice and Nazis as cats.', size: [0.155, 0.235, 0.03], col: ['#d9d2c0', '#151515', '#b3261e'], look: 'comic' },
  { title: 'Persepolis', author: 'Marjane Satrapi', genre: 'Comics & Graphic Novels', publisher: 'Vintage', price: 799, blurb: 'Growing up in Tehran during the Islamic Revolution, in stark black and white.', size: [0.152, 0.23, 0.024], col: ['#151515', '#ffffff', '#d14b2b'], look: 'comic' },
  { title: 'Watchmen', author: 'Alan Moore & Dave Gibbons', genre: 'Comics & Graphic Novels', publisher: 'DC Comics', price: 1499, blurb: 'Who watches the Watchmen? The graphic novel that redefined the superhero.', size: [0.17, 0.26, 0.03], col: ['#f2d22e', '#151515', '#d1311e'], look: 'comic' },
  { title: 'Amar Chitra Katha: Ramayana', author: 'Anant Pai', genre: 'Comics & Graphic Novels', publisher: 'Amar Chitra Katha', price: 699, blurb: 'The epic in full colour, as generations of Indian children first read it.', size: [0.18, 0.26, 0.016], col: ['#f08c00', '#1b2a8a', '#d92020'], look: 'comic' },
  // Academic
  { title: 'Concepts of Physics Vol. 1', author: 'H. C. Verma', genre: 'Academic', publisher: 'Bharati Bhawan', price: 525, blurb: 'The physics text every Indian engineering aspirant knows.', size: [0.17, 0.24, 0.026], col: ['#1d4f91', '#ffffff', '#f1c40f'], look: 'stripes' },
  { title: 'Introduction to Algorithms', author: 'Cormen, Leiserson, Rivest & Stein', genre: 'Academic', publisher: 'MIT Press', price: 1995, blurb: 'The standard reference on algorithms: design, analysis and pseudocode.', size: [0.2, 0.235, 0.05], col: ['#e8e3d6', '#1d1d1d', '#2d6c8a'], look: 'photo' },
  { title: 'Principles of Economics', author: 'N. Gregory Mankiw', genre: 'Academic', publisher: 'Cengage', price: 1250, blurb: 'Ten principles of economics, and everything that follows from them.', size: [0.2, 0.25, 0.034], col: ['#2b6e3a', '#ffffff', '#e5b021'], look: 'split' },
  // Magazines
  { title: 'National Geographic', author: 'November issue', genre: 'Magazine', publisher: 'National Geographic Partners', price: 350, blurb: 'The monthly magazine of exploration, science and photography.', size: [0.178, 0.254, 0.006], col: ['#f2d230', '#151515', '#5b7a3a'], look: 'mag' },
  { title: 'The Economist', author: 'This week', genre: 'Magazine', publisher: 'The Economist Group', price: 400, blurb: 'The weekly on world news, politics, business and finance.', size: [0.2, 0.267, 0.005], col: ['#e3120b', '#ffffff', '#1d1d1d'], look: 'mag' },
  { title: 'Monocle', author: 'Issue 178', genre: 'Magazine', publisher: 'Winkreative', price: 1100, blurb: 'Global affairs, business, culture and design, ten issues a year.', size: [0.2, 0.27, 0.012], col: ['#f2efe8', '#151515', '#c9a35f'], look: 'mag' },
  { title: 'Kinfolk', author: 'Volume 54', genre: 'Magazine', publisher: 'Ouur', price: 1500, blurb: 'A slow-lifestyle quarterly of home, work and culture.', size: [0.21, 0.27, 0.014], col: ['#d8cfc0', '#2a2520', '#9a7a5a'], look: 'mag' },
  { title: 'Wired', author: 'December issue', genre: 'Magazine', publisher: 'Condé Nast', price: 600, blurb: 'How technology is changing every aspect of our lives.', size: [0.2, 0.27, 0.006], col: ['#151515', '#ffffff', '#3ee07a'], look: 'mag' },
  { title: 'Vogue India', author: 'December issue', genre: 'Magazine', publisher: 'Condé Nast India', price: 200, blurb: 'Fashion, beauty and culture from India and the world.', size: [0.21, 0.275, 0.008], col: ['#e8ddd2', '#151515', '#b02a4a'], look: 'mag' },
  // Stationery
  { title: 'Dot-Grid Journal A5', author: 'FOLIO Paper', genre: 'Stationery', publisher: 'FOLIO', price: 1450, blurb: '251 numbered pages of 80 gsm ivory paper, dot-grid, two ribbon markers, a back pocket.', size: [0.145, 0.21, 0.02], col: ['#1f3550', '#c9a35f', '#c9a35f'], look: 'leather' },
  { title: 'Linen Sketchbook A4', author: 'FOLIO Paper', genre: 'Stationery', publisher: 'FOLIO', price: 1650, blurb: '120 gsm cartridge paper bound in natural linen, lies flat.', size: [0.21, 0.297, 0.016], col: ['#c9b89a', '#4a3a28', '#4a3a28'], look: 'leather' },
  { title: 'Leather Notebook A6', author: 'FOLIO Paper', genre: 'Stationery', publisher: 'FOLIO', price: 1950, blurb: 'A pocket notebook in vegetable-tanned leather, ruled, with an elastic closure.', size: [0.105, 0.148, 0.018], col: ['#7a3e22', '#e6c48f', '#e6c48f'], look: 'leather' },
  { title: 'Reading Journal', author: 'FOLIO Paper', genre: 'Stationery', publisher: 'FOLIO', price: 1250, blurb: 'A guided journal for the books you read: lists, notes, quotes and ratings.', size: [0.145, 0.21, 0.018], col: ['#2f5a46', '#e9dcc0', '#e9dcc0'], look: 'leather' },
]
export const TITLE_INDEX = new Map(TITLES.map((t, i) => [t.title, i]))

/* ---------- the atlas ---------- */

const AW = 2048
const AH = 2048
const CW = 200
const CH = 300
const SPW = 40
const SERIF = '"Cormorant Garamond", Georgia, "Times New Roman", serif'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
/** Pixel rects in the atlas: [x, y, w, h]. */
const coverCell = (i: number): [number, number, number, number] => [(i % 10) * CW + 4, Math.floor(i / 10) * CH, CW - 8, CH]
const spineCell = (i: number): [number, number, number, number] => [i * SPW, 1500, SPW, CH]
const PAPER: [number, number, number, number] = [0, 1820, 128, 128]

/** Wraps text into lines of at most `max` px at the current font. */
function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const t = line ? `${line} ${w}` : w
    if (g.measureText(t).width > max && line) {
      lines.push(line)
      line = w
    } else line = t
  }
  if (line) lines.push(line)
  return lines
}

function paintCover(g: CanvasRenderingContext2D, t: Title, i: number, x: number, y: number, w: number, h: number) {
  const [bg, ink, acc] = t.col
  const r = rng(700 + i * 13)
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  g.fillStyle = bg
  g.fillRect(x, y, w, h)
  const cx = x + w / 2
  const title = (font: string, size: number, yy: number, colour = ink, max = w - 28, align: CanvasTextAlign = 'center') => {
    g.fillStyle = colour
    g.textAlign = align
    g.font = `${font.replace('#', String(size))}`
    let s = size
    let lines = wrap(g, t.title, max)
    while (lines.length > 3 && s > 12) {
      s -= 2
      g.font = font.replace('#', String(s))
      lines = wrap(g, t.title, max)
    }
    lines.forEach((l, k) => g.fillText(l, align === 'center' ? cx : x + 14, yy + k * s * 1.08))
    return yy + lines.length * s * 1.08
  }
  const author = (yy: number, colour = ink, size = 13) => {
    g.fillStyle = colour
    g.textAlign = 'center'
    g.font = `600 ${size}px ${SANS}`
    g.fillText(t.author.toUpperCase(), cx, yy, w - 20)
  }
  switch (t.look) {
    case 'classic': {
      g.strokeStyle = acc
      g.lineWidth = 2
      g.strokeRect(x + 10, y + 10, w - 20, h - 20)
      g.strokeRect(x + 15, y + 15, w - 30, h - 30)
      for (let k = 0; k < 2; k++) {
        g.beginPath()
        g.arc(cx, y + (k ? h - 60 : 60), 10, 0, PI * 2)
        g.stroke()
      }
      title(`italic 600 #px ${SERIF}`, 28, y + 120, acc)
      author(y + h - 95, acc)
      break
    }
    case 'type': {
      g.fillStyle = acc
      g.fillRect(x + 14, y + 22, 34, 4)
      title(`800 #px ${SANS}`, 30, y + 70, ink, w - 28, 'left')
      g.fillStyle = ink
      g.textAlign = 'left'
      g.font = `500 13px ${SANS}`
      g.fillText(t.author, x + 14, y + h - 24)
      break
    }
    case 'split': {
      g.fillStyle = acc
      g.fillRect(x, y + h * 0.55, w, h * 0.45)
      g.fillStyle = ink
      g.beginPath()
      g.arc(cx + (r() - 0.5) * 50, y + h * 0.55, 34 + r() * 20, PI, 0)
      g.fill()
      title(`700 #px ${SERIF}`, 30, y + 64)
      author(y + h - 26, bg)
      break
    }
    case 'circle': {
      g.fillStyle = acc
      g.beginPath()
      g.arc(cx + (r() - 0.5) * 30, y + h * 0.52, 52 + r() * 18, 0, PI * 2)
      g.fill()
      g.strokeStyle = ink
      g.lineWidth = 1.5
      g.beginPath()
      g.arc(cx, y + h * 0.52, 82, 0, PI * 2)
      g.stroke()
      title(`800 #px ${SANS}`, 26, y + 46)
      author(y + h - 20)
      break
    }
    case 'stripes': {
      for (let k = 0; k < 7; k++) {
        g.fillStyle = k % 2 ? acc : ink
        g.globalAlpha = 0.85
        g.fillRect(x, y + h * 0.36 + k * 11, w, 6)
      }
      g.globalAlpha = 1
      title(`700 #px ${SERIF}`, 28, y + 56)
      author(y + h - 26)
      break
    }
    case 'photo': {
      // A full-bleed "photograph": soft gradients of light and shadow, the title over it.
      const gr = g.createLinearGradient(x, y, x + w, y + h)
      gr.addColorStop(0, acc)
      gr.addColorStop(1, bg)
      g.fillStyle = gr
      g.fillRect(x, y + h * 0.18, w, h * 0.62)
      g.filter = 'blur(6px)'
      for (let k = 0; k < 8; k++) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.3)'
        g.beginPath()
        g.ellipse(x + r() * w, y + h * (0.2 + r() * 0.55), 14 + r() * 40, 8 + r() * 30, r() * 3, 0, PI * 2)
        g.fill()
      }
      g.filter = 'none'
      title(`700 #px ${SANS}`, 20, y + 30)
      author(y + h - 22)
      break
    }
    case 'picture': {
      // A children's book: a sky, hills, a sun, the title in rounded letters.
      g.fillStyle = acc
      g.beginPath()
      g.arc(x + w * 0.78, y + h * 0.36, 26, 0, PI * 2)
      g.fill()
      g.fillStyle = ink
      g.beginPath()
      g.moveTo(x, y + h)
      g.quadraticCurveTo(x + w * 0.3, y + h * 0.55, x + w * 0.6, y + h * 0.78)
      g.quadraticCurveTo(x + w * 0.85, y + h * 0.6, x + w, y + h * 0.72)
      g.lineTo(x + w, y + h)
      g.fill()
      for (let k = 0; k < 6; k++) {
        g.fillStyle = k % 2 ? '#ffffff' : acc
        g.beginPath()
        g.arc(x + 20 + r() * (w - 40), y + h * (0.7 + r() * 0.2), 4 + r() * 5, 0, PI * 2)
        g.fill()
      }
      title(`800 #px "Baloo 2", ${SANS}`, 30, y + 54, ink)
      author(y + 26, ink, 11)
      break
    }
    case 'comic': {
      // Panels of flat colour, the title in a bold band.
      const cols = [acc, ink, bg]
      for (let k = 0; k < 6; k++) {
        const px = x + 8 + (k % 2) * (w / 2 - 4)
        const py = y + 70 + Math.floor(k / 2) * 66
        g.fillStyle = cols[(k + i) % 3]
        g.fillRect(px, py, w / 2 - 12, 60)
        g.strokeStyle = ink
        g.lineWidth = 3
        g.strokeRect(px, py, w / 2 - 12, 60)
      }
      g.fillStyle = acc
      g.fillRect(x, y + 8, w, 54)
      title(`900 #px ${SANS}`, 26, y + 40, bg)
      author(y + h - 14, ink)
      break
    }
    case 'mag': {
      // A masthead, a cover image of soft colour, coverlines.
      const gr = g.createLinearGradient(x, y + 60, x, y + h)
      gr.addColorStop(0, acc)
      gr.addColorStop(1, bg)
      g.fillStyle = gr
      g.fillRect(x, y + 60, w, h - 60)
      g.filter = 'blur(5px)'
      g.fillStyle = 'rgba(0,0,0,.35)'
      g.beginPath()
      g.ellipse(cx, y + h * 0.62, 42, 90, 0, 0, PI * 2)
      g.fill()
      g.filter = 'none'
      if (t.title === 'National Geographic') {
        g.strokeStyle = acc === '#5b7a3a' ? '#f2d230' : acc
        g.fillStyle = '#f7f3e8'
        g.fillRect(x, y, w, h)
        g.fillStyle = gr
        g.fillRect(x + 12, y + 12, w - 24, h - 24)
        g.strokeStyle = '#f2d230'
        g.lineWidth = 10
        g.strokeRect(x + 6, y + 6, w - 12, h - 12)
      }
      g.fillStyle = t.title === 'The Economist' ? '#e3120b' : ink
      if (t.title === 'The Economist') g.fillRect(x + 10, y + 10, 92, 46)
      g.fillStyle = t.title === 'The Economist' ? '#ffffff' : ink
      g.textAlign = t.title === 'The Economist' ? 'left' : 'center'
      g.font = t.title === 'The Economist' ? `700 15px ${SERIF}` : `800 ${t.title.length > 10 ? 22 : 34}px ${t.title === 'Vogue India' ? SERIF : SANS}`
      g.fillText(t.title === 'The Economist' ? 'The' : t.title.toUpperCase(), t.title === 'The Economist' ? x + 16 : cx, y + (t.title === 'The Economist' ? 30 : 48), w - 16)
      if (t.title === 'The Economist') g.fillText('Economist', x + 16, y + 48)
      g.font = `600 11px ${SANS}`
      g.textAlign = 'left'
      g.fillStyle = '#ffffff'
      for (let k = 0; k < 3; k++) g.fillText(['THE STORIES OF THE YEAR', 'INSIDE: 24 PAGES', 'PLUS: WHAT COMES NEXT'][k], x + 14, y + h - 70 + k * 16)
      break
    }
    case 'leather': {
      // A bound notebook: grain, a blind-debossed mark, the elastic.
      for (let k = 0; k < 900; k++) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'
        g.fillRect(x + r() * w, y + r() * h, 2, 2)
      }
      g.strokeStyle = acc
      g.globalAlpha = 0.6
      g.lineWidth = 1
      g.strokeRect(x + 12, y + 12, w - 24, h - 24)
      g.globalAlpha = 1
      g.fillStyle = acc
      g.textAlign = 'center'
      g.font = `600 18px ${SERIF}`
      g.fillText('F O L I O', cx, y + h * 0.5)
      g.fillStyle = 'rgba(0,0,0,.35)'
      g.fillRect(x + w - 26, y, 8, h)
      break
    }
  }
  g.restore()
}

function paintSpine(g: CanvasRenderingContext2D, t: Title, i: number) {
  const [x, y, w, h] = spineCell(i)
  const [bg, ink, acc] = t.look === 'split' || t.look === 'comic' ? [t.col[2], t.col[0] === '#151515' ? '#ffffff' : t.col[1], t.col[0]] : t.col
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  g.fillStyle = t.look === 'mag' ? t.col[0] : bg
  g.fillRect(x, y, w, h)
  // Tooling bands on a classic; a coloured block on the rest.
  if (t.look === 'classic' || t.look === 'leather') {
    g.fillStyle = acc
    for (const yy of [16, 22, h - 26, h - 20]) g.fillRect(x + 4, y + yy, w - 8, 2)
  } else {
    g.fillStyle = acc
    g.fillRect(x, y + h - 52, w, 4)
  }
  g.translate(x + w / 2, y + 30)
  g.rotate(PI / 2)
  g.fillStyle = t.look === 'classic' || t.look === 'leather' ? acc : ink
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  let size = 17
  g.font = `700 ${size}px ${t.look === 'classic' || t.look === 'split' || t.look === 'stripes' ? SERIF : SANS}`
  while (g.measureText(t.title).width > h - 120 && size > 9) {
    size -= 1
    g.font = `700 ${size}px ${t.look === 'classic' || t.look === 'split' || t.look === 'stripes' ? SERIF : SANS}`
  }
  g.fillText(t.title, 0, -3)
  g.font = `500 10px ${SANS}`
  const a = t.author.split(' ').slice(-1)[0].toUpperCase()
  g.fillText(a, h - 110, -2, 70)
  g.restore()
  // The publisher's mark at the foot.
  g.fillStyle = ink
  g.beginPath()
  g.arc(x + w / 2, y + h - 20, 5, 0, PI * 2)
  g.fill()
}

let atlas: { mat: MeshStandardMaterial; page: MeshStandardMaterial; tex: CanvasTexture } | null = null
/** The shared book material (one atlas of every cover, spine and the paper edges). */
export function bookAtlas(e: FloorCtx) {
  if (atlas) return atlas
  const c = document.createElement('canvas')
  c.width = AW
  c.height = AH
  const g = c.getContext('2d')!
  g.fillStyle = '#ece6da'
  g.fillRect(0, 0, AW, AH)
  TITLES.forEach((t, i) => {
    const [x, y, w, h] = coverCell(i)
    paintCover(g, t, i, x, y, w, h)
    paintSpine(g, t, i)
  })
  // The page edges: fine horizontal lines of paper, a little uneven.
  {
    const [x, y, w, h] = PAPER
    g.fillStyle = '#efe8d8'
    g.fillRect(x, y, w, h)
    const r = rng(77)
    for (let k = 0; k < h; k += 1.5) {
      g.fillStyle = `rgba(120,105,80,${0.05 + r() * 0.1})`
      g.fillRect(x, y + k, w, 0.6)
    }
  }
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  const mat = new MeshStandardMaterial({ map: tex, roughness: 0.55, envMap: e.m.env, envMapIntensity: 0.25 })
  mat.userData.interior = true
  const page = mat
  atlas = { mat, page, tex }
  return atlas
}

/** Sets a BoxGeometry face's UVs to an atlas pixel rect. */
function faceUV(geo: BoxGeometry, face: number, [px, py, pw, ph]: [number, number, number, number], rotate = false) {
  const uv = geo.getAttribute('uv')
  const u0 = px / AW
  const u1 = (px + pw) / AW
  const v1 = 1 - py / AH
  const v0 = 1 - (py + ph) / AH
  for (let k = 0; k < 4; k++) {
    const i = face * 4 + k
    let u = uv.getX(i)
    let v = uv.getY(i)
    if (rotate) [u, v] = [v, 1 - u]
    uv.setXY(i, u0 + u * (u1 - u0), v0 + v * (v1 - v0))
  }
}

const geoCache = new Map<number, BoxGeometry>()
/**
 * One book's geometry, its origin at the middle of its foot: thickness along x, height along y,
 * the cover's width along z. The spine faces +z, the front cover +x, the back cover −x, the page
 * edges −z and top and bottom.
 */
export function bookGeometry(i: number) {
  let geo = geoCache.get(i)
  if (geo) return geo
  const t = TITLES[i]
  const [w, h, d] = t.size
  geo = new BoxGeometry(d, h, w)
  geo.translate(0, h / 2, 0)
  const [cx, cy, cw, ch] = coverCell(i)
  faceUV(geo, 0, coverCell(i))
  // The back cover: the plain ground at the cover's corner.
  faceUV(geo, 1, [cx + 4, cy + ch - 10, 6, 6])
  faceUV(geo, 2, PAPER)
  faceUV(geo, 3, PAPER)
  faceUV(geo, 4, spineCell(i))
  faceUV(geo, 5, PAPER, true)
  void cw
  geoCache.set(i, geo)
  return geo
}

/** A book at (x, y, z): 'spine' standing spine-out to local +z; 'face' standing cover-out to +z, leaning back a touch; 'flat' lying cover-up, its spine to +z. */
export function book(e: FloorCtx, p: Object3D, i: number, x: number, y: number, z: number, pose: 'spine' | 'face' | 'flat' = 'spine', yaw = 0, lean = 0) {
  const { mat } = bookAtlas(e)
  const g = at(p, x, y, z, yaw)
  const m = mesh(g, bookGeometry(i), mat, 0, 0, 0, true)
  const [w, , d] = TITLES[i].size
  if (pose === 'face') {
    m.rotation.y = -PI / 2
    m.rotation.x = -0.12
    m.position.z = -d / 2
  } else if (pose === 'flat') {
    // Cover up: the front cover (+x) turned to +y, the height laid along −x; centred on the origin.
    m.rotation.set(0, 0, PI / 2)
    m.position.set(TITLES[i].size[1] / 2, d / 2, 0)
  } else if (lean) {
    m.rotation.z = lean
  }
  void w
  return g
}

/* ---------- the art toys ---------- */

/** A designer vinyl figure, a round-eared bear on stubby legs, in a clear acrylic case on a black base. */
export function artToy(p: Object3D, body: Material, black: Material, acrylic: Material, x: number, y: number, z: number, yaw = 0) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.15, 0.02, 0.15), black, 0, 0.01, 0)
  const f = new Group()
  f.position.y = 0.02
  g.add(f)
  for (const sx of [-1, 1]) mesh(f, new CapsuleGeometry(0.018, 0.035, 4, 10), body, sx * 0.022, 0.035, 0)
  const torso = mesh(f, new CapsuleGeometry(0.035, 0.04, 6, 14), body, 0, 0.1, 0)
  torso.scale.z = 0.8
  for (const sx of [-1, 1]) {
    const arm = mesh(f, new CapsuleGeometry(0.012, 0.04, 4, 8), body, sx * 0.045, 0.1, 0.005)
    arm.rotation.z = sx * 0.35
  }
  const head = mesh(f, new SphereGeometry(0.045, 20, 14), body, 0, 0.18, 0)
  head.scale.set(1, 0.92, 0.9)
  for (const sx of [-1, 1]) {
    const ear = mesh(f, new SphereGeometry(0.017, 12, 8), body, sx * 0.034, 0.218, 0)
    ear.scale.z = 0.6
  }
  // The case.
  mesh(g, new BoxGeometry(0.14, 0.24, 0.14), acrylic, 0, 0.14, 0, false)
  return g
}
export function acrylicMat(e: FloorCtx) {
  const m = new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, transmission: 0, transparent: true, opacity: 0.16, depthWrite: false, envMap: e.m.env, envMapIntensity: 1.2 })
  m.userData.interior = true
  return m
}
