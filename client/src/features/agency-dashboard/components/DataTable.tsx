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
   * For a table with many columns, such as those in D5: the rows stay stacked until xl, where the side
   * navigation leaves room, and from xl every column gets the same width. Use it with every column aligned to the start
   */
  wide?: boolean
}

// Tailwind only finds whole class names, so each layout spells out its own classes
const layouts = {
  // Stacked rows below md, a table from md
  default: {
    table: '',
    head: 'hidden md:table-header-group',
    row: 'md:table-row md:py-0',
    cell: 'md:table-cell md:py-3',
    label: 'md:hidden',
    end: 'md:text-right tabular-nums',
  },
  // Stacked rows below xl, a table with even columns from xl
  wide: {
    table: 'xl:table-fixed',
    head: 'hidden xl:table-header-group',
    row: 'xl:table-row xl:py-0',
    cell: 'xl:table-cell xl:py-3',
    label: 'xl:hidden',
    end: 'xl:text-right tabular-nums',
  },
}

function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowKey,
  highlightedRowKey,
  wide = false,
}: DataTableProps<Row>) {
  const layout = wide ? layouts.wide : layouts.default

  return (
    <table className={`w-full text-left ${layout.table}`}>
      <caption className="sr-only">{caption}</caption>
      <thead className={layout.head}>
        <tr className="border-b border-border">
          {columns.map((column) => (
            <th
              key={column.header}
              scope="col"
              className={`px-4 py-3 text-sm font-bold text-text-muted ${column.align === 'end' ? layout.end : ''}`}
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
              className={`block border-b border-border py-3 ${layout.row} ${highlightClass}`}
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={`flex justify-between gap-4 px-4 py-1 ${layout.cell} ${column.align === 'end' ? layout.end : ''}`}
                >
                  {/* shrink-0: the label keeps its words whole and the value takes the rest of the line */}
                  <span className={`shrink-0 text-sm font-bold text-text-muted ${layout.label}`}>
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
