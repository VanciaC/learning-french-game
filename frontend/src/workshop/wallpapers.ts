import cream from '../assets/workshop/wall-cream.png'
import lavender from '../assets/workshop/wall-lavender.png'
import mustard from '../assets/workshop/wall-mustard.png'
import night from '../assets/workshop/wall-night.png'
import peach from '../assets/workshop/wall-peach.png'
import pink from '../assets/workshop/wall-pink.png'
import sage from '../assets/workshop/wall-sage.png'
import sky from '../assets/workshop/wall-sky.png'

export type WallpaperCode =
  | 'cream' | 'sage' | 'pink'
  | 'sky' | 'lavender' | 'mustard' | 'peach' | 'night'

type Wallpaper = {
  name: string
  color: string
  image: string
}

export const WALLPAPERS: Record<WallpaperCode, Wallpaper> = {
  cream: { name: 'Crème', color: '#efe0c0', image: cream },
  sage: { name: 'Sauge', color: '#a9bc9c', image: sage },
  pink: { name: 'Rose poudré', color: '#e0b3a8', image: pink },
  sky: { name: 'Ciel', color: '#a9d0dc', image: sky },
  lavender: { name: 'Lavande', color: '#b9a8d0', image: lavender },
  mustard: { name: 'Rayures moutarde', color: '#e6bd62', image: mustard },
  peach: { name: 'Fleurs pêche', color: '#f3c9ac', image: peach },
  night: { name: 'Nuit étoilée', color: '#3f5078', image: night },
}

/** Les autres s'achètent à la mercerie. */
export const FREE_WALLPAPERS: WallpaperCode[] = ['cream', 'sage', 'pink']
