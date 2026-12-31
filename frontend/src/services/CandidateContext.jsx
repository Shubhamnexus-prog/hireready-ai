import { createContext, useContext, useEffect, useState } from 'react'

const Ctx = createContext(null)

export function CandidateProvider({ children }) {
  const [data, setData] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('candidate')) || {} }
    catch { return {} }
  })

  useEffect(() => {
    sessionStorage.setItem('candidate', JSON.stringify(data))
  }, [data])

  const update = (key, value) => setData((d) => ({ ...d, [key]: value }))

  return <Ctx.Provider value={{ data, update }}>{children}</Ctx.Provider>
}

export const useCandidate = () => useContext(Ctx)
