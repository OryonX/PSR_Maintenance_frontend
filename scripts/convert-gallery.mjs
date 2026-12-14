/**
 * Convert source images to WebP for the gallery.
 *
 * Usage:
 *   node scripts/convert-gallery.mjs <source-folder>
 *
 * The source folder should contain files named in order.
 * The script maps them to album filenames based on MAPPING below.
 *
 * Full images  → public/img/gallery/<album>-NN.webp   (max 1600px wide, q82)
 * Thumbnails   → public/img/gallery/thumbs/<album>-NN.webp (600×800, q75)
 */

import sharp from 'sharp'
import { readdir, mkdir } from 'fs/promises'
import { join, resolve } from 'path'

const ROOT = resolve(import.meta.dirname, '..')
const GALLERY = join(ROOT, 'public', 'img', 'gallery')
const THUMBS = join(GALLERY, 'thumbs')

// Map source files (sorted alphabetically) to album names.
// Order must match the order the user saved them.
// Kitchen: 7 photos, Staircase: 5 photos = 12 total
const MAPPING = [
  // Kitchen (images 1-7)
  'kitchen-renovation-01',
  'kitchen-renovation-02',
  'kitchen-renovation-03',
  'kitchen-renovation-04',
  'kitchen-renovation-05',
  'kitchen-renovation-06',
  'kitchen-renovation-07',
  // Staircase (images 8-12)
  'staircase-renovation-01',
  'staircase-renovation-02',
  'staircase-renovation-03',
  'staircase-renovation-04',
  'staircase-renovation-05',
]

async function main() {
  const srcDir = process.argv[2]
  if (!srcDir) {
    console.error('Usage: node scripts/convert-gallery.mjs <source-folder>')
    process.exit(1)
  }

  await mkdir(THUMBS, { recursive: true })

  const files = (await readdir(srcDir))
    .filter(f => /\.(jpe?g|png|webp)$/i.test(f))
    .sort()

  if (files.length !== MAPPING.length) {
    console.warn(`Warning: found ${files.length} images but expected ${MAPPING.length}`)
  }

  for (let i = 0; i < Math.min(files.length, MAPPING.length); i++) {
    const src = join(srcDir, files[i])
    const name = MAPPING[i] + '.webp'
    const fullOut = join(GALLERY, name)
    const thumbOut = join(THUMBS, name)

    // Full-size: max 1600px wide, quality 82
    await sharp(src)
      .rotate() // auto-rotate based on EXIF
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(fullOut)

    // Thumbnail: 600×800, cover crop, quality 75
    await sharp(src)
      .rotate()
      .resize({ width: 600, height: 800, fit: 'cover' })
      .webp({ quality: 75 })
      .toFile(thumbOut)

    console.log(`✓ ${files[i]} → ${name}`)
  }

  console.log(`\nDone! ${Math.min(files.length, MAPPING.length)} images converted.`)
}

main().catch(err => { console.error(err); process.exit(1) })
