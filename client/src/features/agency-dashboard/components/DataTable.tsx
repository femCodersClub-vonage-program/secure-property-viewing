import type { ReactNode } from 'react'

export type Column<Row> = {
  header: string
  cell: (row: Row) => ReactNode
  align?: 'start' | 'end'
}

type DataTableProps<Row> = {
  caption: string
  columns: Column<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string | number
  /** Row to tint as the most relevant one. Its cells must also say why in text */
  highlightedRowKey?: string | number
  /**
   * From xl, every column gets the same width, so the spacing is even across the row.
   * Use it with every column aligned to the start
   */
  evenColumns?: boolean
}

function alignClass(align: Column<unknown>['align']) {
  return align === 'end' ? 'md:text-right tabular-nums' : ''
}

function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowKey,
  highlightedRowKey,
  evenColumns = false,
}: DataTableProps<Row>) {
  return (
    // Only from xl: below it the side navigation leaves little room, and the columns follow their content
    <table className={`w-full text-left ${evenColumns ? 'xl:table-fixed' : ''}`}>
      <caption className="sr-only">{caption}</caption>
      <thead className="hidden md:table-header-group">
        <tr className="border-b border-border">
          {columns.map((column) => (
            <th
              key={column.header}
              scope="col"
              className={`px-4 py-3 text-sm font-bold text-text-muted ${alignClass(column.align)}`}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const key = getRowKey(row)
          const highlightClass = key === highlightedRowKey ? 'bg-dashboard-highlight/15' : ''

          return (
            <tr
              key={key}
              className={`block border-b border-border py-3 md:table-row md:py-0 ${highlightClass}`}
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={`flex justify-between gap-4 px-4 py-1 md:table-cell md:py-3 ${alignClass(column.align)}`}
                >
                  <span className="text-sm font-bold text-text-muted md:hidden">
                    {column.header}
                  </span>{' '}
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export default DataTable
