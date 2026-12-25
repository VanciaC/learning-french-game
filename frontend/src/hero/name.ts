/** Les mêmes règles que l'API, pour prévenir avant d'envoyer. */
export const NAME_RULES = {
  required: true,
  maxLength: 20,
  pattern: "[\\p{L}\\p{M}\\p{N}'’ \\-]*",
  title: 'Des lettres, des chiffres, des espaces et des traits d’union',
  autoComplete: 'given-name',
}
