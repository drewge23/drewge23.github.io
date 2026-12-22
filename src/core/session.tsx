import { createContext, useContext, useState, type ReactNode } from 'react'
import { load, save } from './storage'

export type Role = 'visitor' | 'owner'

/**
 * "Me" mode exists only when the site runs on Andrei's own computer (npm run dev).
 * The published site has no such mode and no private data, so there is nothing to log in to.
 */
export const CAN_EDIT = import.meta.env.DEV

const Ctx = createContext<{ role: Role; setRole: (r: Role) => void } | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [role, set] = useState<Role>(() => (CAN_EDIT ? load<Role>('previewRole', 'visitor') : 'visitor'))
  const setRole = (r: Role) => {
    if (!CAN_EDIT) return
    set(r)
    save('previewRole', r)
  }
  return <Ctx.Provider value={{ role, setRole }}>{children}</Ctx.Provider>
}

export const useSession = () => useContext(Ctx)!
