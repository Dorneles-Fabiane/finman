export type UserRole = "ADMIN" | "STORE" | "TECHNICIAN" | "BILLING"
export type AllowedUserRole = Exclude<UserRole, "ADMIN">

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador",
  STORE: "Loja",
  TECHNICIAN: "Técnico",
  BILLING: "Faturamento"
}

export const EDITABLE_ROLE_OPTIONS: { value: AllowedUserRole; label: string }[] = [
  { value: "STORE", label: USER_ROLE_LABELS.STORE },
  { value: "TECHNICIAN", label: USER_ROLE_LABELS.TECHNICIAN },
  { value: "BILLING", label: USER_ROLE_LABELS.BILLING }
]

export function getUserRoleLabel(role: UserRole): string {
  return USER_ROLE_LABELS[role] ?? role
}