/**
 * Doplnění fakturačních údajů z ARES (veřejný registr ekonomických subjektů MF ČR).
 * Posíláme jen IČO, žádné osobní údaje. Když ARES neodpoví, nic se neděje – údaje doplní správce.
 */
export interface AresBilling {
  ico: string
  dic: string | null
  name: string
  address: string
}

interface AresResponse {
  ico?: string
  dic?: string
  obchodniJmeno?: string
  sidlo?: { textovaAdresa?: string }
}

export async function fetchAresBilling(ico: string): Promise<AresBilling | null> {
  const clean = ico.replace(/\s/g, '')
  if (!/^\d{8}$/.test(clean)) return null
  try {
    const data = await $fetch<AresResponse>(
      `https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/${clean}`,
      { timeout: 5000, headers: { accept: 'application/json' } },
    )
    if (!data?.obchodniJmeno) return null
    return {
      ico: clean,
      dic: data.dic ?? null,
      name: data.obchodniJmeno,
      address: data.sidlo?.textovaAdresa ?? '',
    }
  } catch (error) {
    console.warn(`[ares] IČO ${clean} se nepodařilo dohledat:`, (error as Error).message)
    return null
  }
}
