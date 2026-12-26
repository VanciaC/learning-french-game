/** Un mot peut avoir plusieurs natures : « cafard » est un nom et un adjectif. */
export type Entry = [nature: string, senses: string[]]

type Bucket = {
  entries: Record<string, Entry[]>
  /** De « broie » à « broyer ». */
  forms: Record<string, string[]>
  /** De « noir » à « broyer du noir ». */
  expressions: Record<string, string[]>
}

const BUCKETS = 512
const cache = new Map<number, Promise<Bucket>>()

/** Le même calcul est fait dans scripts/build-dictionary.py : un mot tombe toujours dans le même fichier. */
export function getBucketNumber(key: string): number {
  let result = 0
  for (const letter of key) result = (result * 31 + letter.codePointAt(0)!) % BUCKETS

  return result
}

async function fetchBucket(number: number): Promise<Bucket> {
  const response = await fetch(`/dictionary/${number}.json`)
  if (!response.ok) throw new Error('Le dictionnaire ne répond pas')

  return response.json()
}

/** Chaque fichier n'est demandé qu'une fois. Un échec n'est pas gardé : on pourra réessayer. */
export function loadBucket(key: string): Promise<Bucket> {
  const number = getBucketNumber(key)
  let bucket = cache.get(number)
  if (!bucket) {
    bucket = fetchBucket(number)
    bucket.catch(() => cache.delete(number))
    cache.set(number, bucket)
  }

  return bucket
}
