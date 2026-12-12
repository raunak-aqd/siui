"use client"

import { useId, useRef, useState } from "react"
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ArrowDown, ChevronLeftIcon, ChevronRightIcon, CircleCheck, Clock3, FileText, Search } from "@/lib/icons"

import styles from "./data-table.module.css"

const stages = {
  "Needs review": { icon: FileText, variant: "outline" },
  "With counsel": { icon: Clock3, variant: "secondary" },
  "Notice sent": { icon: CircleCheck, variant: "neutral" },
} as const

type Renewal = {
  id: string
  agreement: string
  owner: string
  stage: keyof typeof stages
  due: string
}

const renewals: Renewal[] = [
  { id: "CTR-2048", agreement: "Cedar cloud hosting agreement", owner: "Maya Chen", stage: "Needs review", due: "2026-12-16" },
  { id: "CTR-2071", agreement: "Northline software licence", owner: "Omar Nasser", stage: "With counsel", due: "2026-12-18" },
  { id: "CTR-2029", agreement: "Alder House lease", owner: "Leila Haddad", stage: "Notice sent", due: "2026-12-21" },
  { id: "CTR-2083", agreement: "اتفاقية خدمات Atlas", owner: "Omar Nasser", stage: "Needs review", due: "2026-12-23" },
  { id: "CTR-2054", agreement: "Cedar data processing addendum", owner: "Maya Chen", stage: "With counsel", due: "2027-01-05" },
  { id: "CTR-1962", agreement: "Fieldwork records storage", owner: "Leila Haddad", stage: "Notice sent", due: "2027-01-08" },
  { id: "CTR-2112", agreement: "Juniper supplier framework", owner: "Maya Chen", stage: "Needs review", due: "2027-01-12" },
  { id: "CTR-1935", agreement: "Meridian outside counsel terms", owner: "Leila Haddad", stage: "With counsel", due: "2027-01-15" },
  { id: "CTR-2120", agreement: "Harbor facilities maintenance", owner: "Omar Nasser", stage: "Needs review", due: "2027-01-19" },
]

const pageSize = 4
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

// shadcn's Radix Data Table recipe composes the TanStack row models with SIUI Table.
const features = tableFeatures({
  columnFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { text: sortFn_text },
})

const column = createColumnHelper<typeof features, Renewal>()
const columns = column.columns([
  column.display({
    id: "select",
    header: ({ table }) => (
      <Checkbox
        aria-label="Select renewals on this page"
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
        disabled={table.getRowModel().rows.length === 0}
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
        className="mx-auto"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label={`Select ${row.original.agreement}`}
        checked={row.getIsSelected()}
        onCheckedChange={(checked) => row.toggleSelected(checked === true)}
        className="mx-auto"
      />
    ),
  }),
  column.accessor((renewal) => `${renewal.agreement} ${renewal.id}`, {
    id: "agreement",
    header: "Agreement",
    filterFn: "includesString",
    enableSorting: false,
    cell: ({ row: { original: renewal } }) => (
      <>
        <span className="block font-medium"><bdi>{renewal.agreement}</bdi></span>
        <span className="block font-mono text-xs/4 font-normal text-muted-foreground"><bdi dir="ltr">{renewal.id}</bdi></span>
      </>
    ),
  }),
  column.accessor("owner", {
    header: "Owner",
    cell: ({ getValue }) => <bdi>{getValue()}</bdi>,
    enableSorting: false,
  }),
  column.accessor("stage", {
    header: "Stage",
    enableSorting: false,
    cell: ({ getValue }) => {
      const stage = getValue()
      const { icon: Icon, variant } = stages[stage]
      return <Badge variant={variant}><Icon aria-hidden="true" />{stage}</Badge>
    },
  }),
  column.accessor("due", {
    header: ({ column, table }) => (
      <Button
        type="button"
        variant="ghost"
        className="-ms-2 px-2"
        onClick={() => {
          table.setPageIndex(0)
          column.toggleSorting(column.getIsSorted() === "asc")
        }}
      >
        Notice due
        <ArrowDown
          aria-hidden="true"
          data-sort={column.getIsSorted()}
          className="motion-safe:transition-[rotate] duration-(--siui-duration-normal) ease-siui-in-out data-[sort=asc]:rotate-180 motion-reduce:transition-none"
        />
      </Button>
    ),
    sortFn: "text",
    cell: ({ getValue }) => {
      const due = getValue()
      return <time dateTime={due}><bdi dir="ltr">{dateFormat.format(new Date(due))}</bdi></time>
    },
  }),
])

const quietUnavailable = "aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:focus-visible:opacity-100 aria-disabled:hover:bg-transparent dark:aria-disabled:hover:bg-transparent"

export default function DataTableSpecimen() {
  const titleId = useId()
  const filterId = useId()
  const filterInput = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  const [hasInteracted, setHasInteracted] = useState(false)
  const table = useTable({
    features,
    data: renewals,
    columns,
    getRowId: (renewal) => renewal.id,
    initialState: { sorting: [{ id: "due", desc: false }], pagination: { pageIndex: 0, pageSize } },
    autoResetPageIndex: false,
  })

  const { pageIndex } = table.state.pagination
  const rows = table.getRowModel().rows
  const resultCount = table.getFilteredRowModel().rows.length
  const selectionCount = table.getSelectedRowModel().rows.length
  const first = rows.length ? pageIndex * pageSize + 1 : 0
  const last = pageIndex * pageSize + rows.length
  const range = first === last ? first : `${first}–${last}`
  const resultsLabel = `${range} of ${resultCount}`
  const selectionLabel = `${selectionCount} selected`
  const pageLabel = resultCount ? `Page ${pageIndex + 1} of ${table.getPageCount()}` : "No pages"

  function filterAgreements(value: string) {
    setQuery(value)
    setHasInteracted(true)
    table.setPageIndex(0)
    table.getColumn("agreement")?.setFilterValue(value.trim())
  }

  return (
    <section
      aria-labelledby={titleId}
      className="@container min-w-0 rounded-xl border border-border bg-card text-card-foreground"
      data-renewals-interacted={hasInteracted ? "" : undefined}
      onClickCapture={() => setHasInteracted(true)}
    >
      <header className="grid gap-4 p-3 @min-[36rem]:grid-cols-[1fr_17rem] @min-[36rem]:items-end @min-[36rem]:p-5">
        <div>
          <h2 id={titleId} className="font-serif text-2xl leading-tight tracking-tight">Contract renewals</h2>
          <p className="mt-1 text-sm text-muted-foreground"><bdi>Track notice deadlines for automatic renewals.</bdi></p>
        </div>
        <div className="min-w-0 space-y-1.5">
          <label htmlFor={filterId} className="block text-xs font-medium">Filter agreements</label>
          <div className="flex items-center gap-1">
            <InputGroup className="flex-1">
              <InputGroupAddon aria-hidden="true"><Search /></InputGroupAddon>
              <InputGroupInput
                ref={filterInput}
                id={filterId}
                type="text"
                dir="auto"
                placeholder="Name or ID"
                value={query}
                onChange={(event) => filterAgreements(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && !event.nativeEvent.isComposing && query) filterAgreements("")
                }}
              />
            </InputGroup>
            <Button
              type="button"
              variant="ghost"
              disabled={!query}
              aria-label="Clear filter"
              onClick={() => {
                filterAgreements("")
                filterInput.current?.focus()
              }}
            >
              Clear
            </Button>
          </div>
          <p className="text-xs text-muted-foreground @min-[37rem]:hidden"><bdi>Scroll for more columns.</bdi></p>
        </div>
      </header>

      <Table
        className={`${styles.table} min-w-[37rem] table-fixed [&_th]:whitespace-normal [&_td]:whitespace-normal`}
        containerProps={{
          className: "@container border-y border-border focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          role: "region",
          "aria-label": "Scrollable contract renewals",
          tabIndex: 0,
        }}
      >
        <TableCaption className="sr-only">Contract renewals</TableCaption>
        <colgroup>
          <col className="w-12" />
          <col />
          <col className="w-26" />
          <col className="w-32" />
          <col className="w-32" />
        </colgroup>
        <TableHeader className="bg-muted/70 [&_th:has([role=checkbox])]:px-0">
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => {
                const sort = header.column.getIsSorted()
                return (
                  <TableHead key={header.id} scope="col" aria-sort={sort ? (sort === "asc" ? "ascending" : "descending") : undefined} className="h-11">
                    <table.FlexRender header={header} />
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody className="[&_td:has([role=checkbox])]:px-0">
          {rows.map((row) => (
            <TableRow key={row.id} className={styles.row} data-state={row.getIsSelected() ? "selected" : undefined}>
              {row.getAllCells().map((cell) => {
                const content = <table.FlexRender cell={cell} />
                if (cell.column.id === "agreement") {
                  return <TableHead key={cell.id} scope="row" className="px-2 py-1 leading-[1.125rem]"><div className={styles.result}>{content}</div></TableHead>
                }
                return (
                  <TableCell key={cell.id} className="py-1.5">
                    {cell.column.id === "select" ? content : <div className={styles.result}>{content}</div>}
                  </TableCell>
                )
              })}
            </TableRow>
          ))}
          {rows.length === 0 ? (
            <TableRow className={styles.emptyRow}>
              <TableCell colSpan={columns.length} className="p-0">
                <div className={styles.empty}>
                  <Search aria-hidden="true" className="mb-2 size-5 text-muted-foreground" />
                  <p className="font-medium">No matching renewals</p>
                  <p className="max-w-60 text-sm leading-snug text-muted-foreground"><bdi>Try another agreement name or file ID.</bdi></p>
                </div>
              </TableCell>
            </TableRow>
          ) : rows.length < pageSize && (
            <TableRow aria-hidden="true" className="hover:bg-transparent" style={{ height: `calc(var(--renewal-row-height) * ${pageSize - rows.length})` }}>
              <TableCell colSpan={columns.length} className="p-0" />
            </TableRow>
          )}
        </TableBody>
      </Table>

      <footer className="grid gap-x-4 gap-y-1 px-3 py-2 @min-[32rem]:grid-cols-[minmax(0,1fr)_auto] @min-[32rem]:items-center @min-[36rem]:px-5">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 @min-[32rem]:justify-start">
          <p role="status" aria-atomic="true" className="grid text-xs tabular-nums text-muted-foreground @min-[32rem]:block @min-[32rem]:w-44">
            <bdi key={resultsLabel} className={styles.feedback}>
              <span className="sr-only @min-[32rem]:not-sr-only">Showing </span>{resultsLabel}
            </bdi>
            <span className="sr-only">. </span>
            <span aria-hidden="true" className="hidden @min-[32rem]:inline"> · </span>
            <bdi key={selectionLabel} className={styles.feedback}>{selectionLabel}</bdi>
            <span className="sr-only">. {pageLabel}. Notice due {table.state.sorting[0]?.desc ? "latest" : "earliest"} first.</span>
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={`${quietUnavailable} h-auto min-h-8 max-w-full whitespace-normal wrap-anywhere`}
            aria-disabled={!selectionCount}
            onClick={() => { if (selectionCount) table.resetRowSelection() }}
          >
            Clear selection
          </Button>
        </div>
        <nav aria-label="Renewal pages" className="grid w-full min-w-0 max-w-40 grid-cols-[2rem_minmax(0,1fr)_2rem] items-center gap-1 justify-self-end">
          <Button type="button" variant="outline" size="icon" aria-label="Previous page" aria-disabled={!table.getCanPreviousPage()} className={quietUnavailable} onClick={() => { if (table.getCanPreviousPage()) table.previousPage() }}>
            <ChevronLeftIcon aria-hidden="true" className="rtl:rotate-180" />
          </Button>
          <bdi key={pageLabel} className={`${styles.feedback} text-center text-xs tabular-nums wrap-anywhere text-muted-foreground`}>{pageLabel}</bdi>
          <Button type="button" variant="outline" size="icon" aria-label="Next page" aria-disabled={!table.getCanNextPage()} className={quietUnavailable} onClick={() => { if (table.getCanNextPage()) table.nextPage() }}>
            <ChevronRightIcon aria-hidden="true" className="rtl:rotate-180" />
          </Button>
        </nav>
      </footer>
    </section>
  )
}
