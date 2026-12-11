import axios from "axios"

export function getApiErrorMessage(
  err: unknown,
  fallback = "Erro ao salvar usuário."
): string {
  if (axios.isAxiosError<{ message?: string | string[] }>(err)) {
    const backendMessage = err.response?.data?.message

    if (Array.isArray(backendMessage) && backendMessage.length > 0) {
      return backendMessage[0]
    }
    if (typeof backendMessage === "string" && backendMessage.trim()) {
      return backendMessage
    }
    if (err.response?.status === 409) {
      return "Já existe um usuário cadastrado com esse e-mail."
    }
    if (err.response?.status === 400) {
      return "Dados inválidos. Revise os campos informados."
    }
  }

  if (err instanceof Error && err.message) {
    return err.message
  }

  return fallback
}