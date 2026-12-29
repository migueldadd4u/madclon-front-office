// React Imports
import { useMemo } from 'react'

// Third-party Imports
import { useCookie } from 'react-use'

const parseJson = <T,>(valor: string): T => JSON.parse(valor) as T

export const useObjectCookie = <T>(
  key: string,
  fallback?: T | null,
  interpretar: (valor: string) => T = parseJson,
  dias?: number
): [T, (newVal: T) => void] => {
  // Hooks
  const [valStr, updateCookie] = useCookie(key)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo<T>(() => {
    try {
      return valStr ? interpretar(valStr) : (fallback as T)
    } catch {
      return fallback as T
    }
  }, [valStr, fallback, interpretar])

  const updateValue = (newVal: T) => {
    // Sin `dias` dura lo que dure el navegador abierto.
    updateCookie(JSON.stringify(newVal), { expires: dias, sameSite: 'lax', secure: location.protocol === 'https:' })
  }

  return [value, updateValue]
}
