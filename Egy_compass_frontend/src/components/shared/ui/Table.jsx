import * as React from "react"
import { cn } from "@/src/utils/cn"

const Table = React.forwardRef(({ className, wrapperClassName, ...props }, ref) => (
  <div className={cn("w-full overflow-x-auto pb-4 custom-scrollbar lg:overflow-x-visible", wrapperClassName)}>
    <table
      ref={ref}
      className={cn("w-full text-start border-collapse table-auto sm:table-fixed caption-bottom text-sm", className)}
      {...props}
    />
  </div>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("bg-surface-container font-mono text-[9px] sm:text-[10px] text-on-surface/50 uppercase tracking-widest border-b border-outline-variant/10", className)} {...props} />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("divide-y divide-outline-variant/5", className)}
    {...props}
  />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("border-t bg-surface-container/50 font-medium [&>tr]:last:border-b-0", className)}
    {...props}
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef(({ className, isClickable, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "group transition-colors",
      isClickable ? "cursor-pointer hover:bg-surface-container-high/50" : "hover:bg-surface-container/10",
      className
    )}
    {...props}
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "py-3 px-2 sm:px-4 md:px-6 font-medium whitespace-nowrap text-start align-middle [&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props}
  />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn("py-3 sm:py-4 px-2 sm:px-4 md:px-6 align-middle [&:has([role=checkbox])]:pr-0", className)}
    {...props}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-sm text-on-surface/50", className)}
    {...props}
  />
))
TableCaption.displayName = "TableCaption"

Table.Header = TableHeader
Table.Body = TableBody
Table.Footer = TableFooter
Table.Row = TableRow
Table.Head = TableHead
Table.Cell = TableCell
Table.Caption = TableCaption

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
}
