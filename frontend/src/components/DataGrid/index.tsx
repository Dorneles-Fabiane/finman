import { type ReactNode } from "react"
import {
  GridCell,
  GridContainer,
  GridHeader,
  GridRow,
  HeaderCell,
  StatusBox
} from "./styles"

export type GridColumn<T> = {
  key: string
  header: string
  width: string
  align?: "left" | "center" | "right"
  hideHeaderOnMobile?: boolean
  hideOnMobile?: boolean
  mobileSlot?: "primary" | "secondary" | "meta"
  render: (item: T) => ReactNode
}

type DataGridProps<T> = {
  items: T[]
  columns: GridColumn<T>[]
  getRowKey: (item: T) => string | number
  isLoading?: boolean
  error?: string | null
  loadingMessage?: string
  emptyMessage?: string
  ariaLabel?: string
}

const buildTemplateColumns = <T,>(columns: GridColumn<T>[]) =>
  columns.map((col) => col.width).join(" ")

export function DataGrid<T>({
  items,
  columns,
  getRowKey,
  isLoading = false,
  error = null,
  loadingMessage = "Carregando...",
  emptyMessage = "Nenhum registro encontrado.",
  ariaLabel = "Lista de itens"
}: DataGridProps<T>) {
  if (isLoading) {
    return (
      <StatusBox role="status" aria-live="polite">
        {loadingMessage}
      </StatusBox>
    )
  }

  if (error) {
    return <StatusBox role="alert">{error}</StatusBox>
  }

  if (items.length === 0) {
    return <StatusBox role="status">{emptyMessage}</StatusBox>
  }

  const columnsTemplate = buildTemplateColumns(columns)

  return (
    <GridContainer role="region" aria-label={ariaLabel}>
      <GridHeader $columnsTemplate={columnsTemplate}>
        {columns.map((col) => (
          <HeaderCell key={col.key} $align={col.align}>
            {col.hideHeaderOnMobile ? "" : col.header}
          </HeaderCell>
        ))}
      </GridHeader>

      {items.map((item) => (
        <GridRow key={getRowKey(item)} $columnsTemplate={columnsTemplate}>
          {columns.map((col, index) => (
            <GridCell
              key={col.key}
              $align={col.align}
              $mobileSlot={col.mobileSlot}
              $hideOnMobile={col.hideOnMobile}
              $colIndex={index}
              $isLastCol={index === columns.length - 1}
            >
              {col.render(item)}
            </GridCell>
          ))}
        </GridRow>
      ))}
    </GridContainer>
  )
}