export const TOKEN_KEY = 'code-connect:token'

/** Guarda o JWT da API no navegador. */
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY),
  /** "Lembrar-me" mantém o token após fechar o navegador; sem ele, o token dura a aba. */
  set(token: string, remember: boolean) {
    tokenStore.clear()
    ;(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  },
}
