export const TOKEN_KEY = 'code-connect:token'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

/** Guarda o JWT da API no navegador. */
export const tokenStore = {
  /** Avisa quando o token muda, nesta aba ou em outra. Devolve a função que cancela a inscrição. */
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    window.addEventListener('storage', listener)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', listener)
    }
  },
  get: () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY),
  /** "Lembrar-me" mantém o token após fechar o navegador; sem ele, o token dura a aba. */
  set(token: string, remember: boolean) {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    ;(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
    notify()
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    notify()
  },
}
