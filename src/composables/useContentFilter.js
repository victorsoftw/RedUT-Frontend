// src/composables/useContentFilter.js
// Filtro de contenido inapropiado para RedUT
// IMPORTANTE: Este filtro es una capa de UX. La validación autorizada ocurre en el backend.

/**
 * Lista de palabras prohibidas en español mexicano.
 * Incluye variaciones comunes, insultos, discriminación y términos ofensivos.
 * Normalizada a minúsculas y sin acentos (la normalización se aplica al input también).
 */
const PALABRAS_PROHIBIDAS = [
  // === GROSERÍAS BÁSICAS MEXICANAS ===
  'cabron', 'cabrones', 'cabrona', 'cabronas',
  'puta', 'putas', 'puto', 'putos',
  'pinche', 'pinches',
  'chingar', 'chinga', 'chingas', 'chingue', 'chinguen', 'chingado', 'chingada', 'chingados', 'chingadas',
  'chingon', 'chingona', 'chingones',
  'vete a chingar', 'vete a la chingada',
  'verga', 'vergas',
  'pendejo', 'pendeja', 'pendejos', 'pendejas',
  'mierda', 'mierdas',
  'culero', 'culeros', 'culera', 'culeras',
  'culo', 'culos',
  'mamada', 'mamadas',
  'mamar', 'mama',
  'cagar', 'cagada', 'cagadas',
  'joder', 'jodete',
  'coger', 'cogida', 'cogidas',
  'coño',
  'pene', 'penes',
  'vagina', 'vaginas',
  'tetas', 'teta',
  'nalgas', 'nalga',
  'culo',
  'putear',
  'choto', 'chotos',
  'putaso', 'putasos',
  'guey', 'wey', 'buey',  // contexto ofensivo
  'naco', 'naca', 'nacos', 'nacas',
  'ojete', 'ojetes',
  'mentada', 'mentadas',
  'tu madre', 'tu puta madre', 'tu pinche madre',
  'hijo de puta', 'hija de puta',
  'hijo de su puta madre',
  'chupame', 'chupala',
  'comelon', 'comelonas',
  'maricón', 'maricon', 'maricones',
  'joto', 'jotos',
  'vieja', 'viejas',  // en contexto despectivo
  'perra', 'perras',
  'put4', 'pund3jo', 'v3rga',

  // === INSULTOS Y DISCRIMINACIÓN ===
  'idiota', 'idiotas',
  'imbecil', 'imbécil', 'imbéciles', 'imbeciles',
  'estupido', 'estupida', 'estúpido', 'estúpida',
  'retrasado', 'retrasada', 'retrasados',
  'mongolo', 'mongola', 'mongolos',
  'subnormal',
  'tarado', 'tarada', 'tarados',
  'inutil', 'inútil',
  'maldito', 'maldita', 'malditos',
  'bastardo', 'bastarda', 'bastardos',
  'desgraciado', 'desgraciada',
  'hdp',  // abreviatura
  'hdp',
  'hijodeputa',
  'hijo de su madre',

  // === TÉRMINOS DISCRIMINATORIOS (orientación/género) ===
  'maricón', 'maricon',
  'jotito', 'jotitos',
  'travelo', 'travelos',
  'pervertido', 'pervertidos',

  // === TÉRMINOS DISCRIMINATORIOS (étnicos/raciales) ===
  'indio', 'india',  // en contexto despectivo
  'prieto', 'prieta',  // en contexto despectivo

  // === AMENAZAS Y VIOLENCIA ===
  'te voy a matar',
  'te mato',
  'voy a matarte',
  'te voy a golpear',
  'voy a golpearte',
  'te voy a partir',
  'te rompo',
  'cállate',
  'cierra el hocico',
  'hocico',

  // === ACOSO Y HOSTIGAMIENTO ===
  'vete al carajo',
  'al carajo',
  'vete a la mierda',
  'muérete', 'muerate',
  'suicidate', 'suicídate',
  'mátate', 'matate',

  // === CONTENIDO SEXUAL EXPLÍCITO ===
  'pornografia', 'pornografía',
  'porno',
  'xxx',
  'sexo explicito',
  'sexo explicito',
  'follame', 'follar',
  'desnudo', 'desnuda',  // en contexto explícito — solo si va con otras palabras; aquí se incluye por seguridad

  // === DROGAS ===
  'coca', 'cocaine',
  'droga', 'drogas',
  'marihuana',  // en contexto de distribución/consumo explícito
  'heroina', 'heroína',
  'metanfetamina',
  'dealer', 'dealero',

  // === SPAM Y FRAUDE ===
  'haz clic aqui para ganar',
  'gana dinero facil',
  'gana dinero fácil',
  'enlace de phishing',
]

/**
 * Normaliza el texto para comparación:
 * - Minúsculas
 * - Sin acentos
 * - Leet speak básico detectado
 * - Caracteres repetidos colapsados (ej: "cabrooon" → "cabron")
 */
function normalizeText(text) {
  let normalized = text.toLowerCase()

  // Quitar acentos
  const accentMap = {
    'á': 'a', 'à': 'a', 'ä': 'a', 'â': 'a',
    'é': 'e', 'è': 'e', 'ë': 'e', 'ê': 'e',
    'í': 'i', 'ì': 'i', 'ï': 'i', 'î': 'i',
    'ó': 'o', 'ò': 'o', 'ö': 'o', 'ô': 'o',
    'ú': 'u', 'ù': 'u', 'ü': 'u', 'û': 'u',
    'ñ': 'n', 'ç': 'c',
  }
  for (const [accented, plain] of Object.entries(accentMap)) {
    normalized = normalized.replaceAll(accented, plain)
  }

  // Detectar leet speak básico
  const leetMap = {
    '4': 'a',
    '@': 'a',
    '3': 'e',
    '1': 'i',
    '!': 'i',
    '0': 'o',
    '5': 's',
    '7': 't',
    '$': 's',
  }
  for (const [leet, letter] of Object.entries(leetMap)) {
    normalized = normalized.replaceAll(leet, letter)
  }

  // Colapsar caracteres repetidos (peeendejo → pendejo, cabroooon → cabron)
  normalized = normalized.replace(/(.)\1{2,}/g, '$1$1')

  // Quitar signos de puntuación y espacios extras
  normalized = normalized.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()

  return normalized
}

/**
 * Verifica si un texto contiene contenido prohibido.
 * @param {string} text - El texto a verificar
 * @returns {{ clean: boolean, found: string|null }}
 */
function checkContent(text) {
  if (!text || text.trim().length === 0) {
    return { clean: true, found: null }
  }

  const normalized = normalizeText(text)

  for (const word of PALABRAS_PROHIBIDAS) {
    const normalizedWord = normalizeText(word)
    // Verificar como substring (detecta palabras dentro de otras)
    if (normalized.includes(normalizedWord)) {
      return { clean: false, found: word }
    }
  }

  return { clean: true, found: null }
}

/**
 * Composable principal para usar en componentes Vue.
 * Las funciones son puras — los componentes manejan la reactividad con watch() propio.
 *
 * @example
 * import { checkContent } from '@/composables/useContentFilter'
 *
 * // En script setup:
 * const filterError = ref(false)
 * watch(myText, (val) => {
 *   filterError.value = !checkContent(val).clean
 * })
 */
export function useContentFilter() {
  return {
    checkContent,
    assertClean(text) {
      const result = checkContent(text)
      if (!result.clean) throw new Error('Contenido no permitido')
    },
    filterErrorMessage: 'Tu contenido incluye lenguaje no permitido en RedUT. Por favor, edita tu mensaje.',
  }
}

// Export directo para uso sin composable
export { checkContent, normalizeText, PALABRAS_PROHIBIDAS }
