interface PaginationProps {
  currentPage: number
  totalItems: number
  itemsPerPage: number
  onPageChange: (page: number) => void
  itemName: string
}

export function Pagination({ currentPage, totalItems, itemsPerPage, onPageChange, itemName }: PaginationProps) {
  const startItem = ((currentPage - 1) * itemsPerPage) + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)
  const hasNext = currentPage * itemsPerPage < totalItems
  const hasPrev = currentPage > 1

  return (
    <div className="flex items-center justify-between px-6 py-3 bg-gray-50">
      <div className="text-sm text-gray-700">
        Showing {startItem} to {endItem} of {totalItems} {itemName}
      </div>
      <div className="flex space-x-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!hasPrev}
          className="px-3 py-1 text-sm border rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span className="px-3 py-1 text-sm">{currentPage}</span>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!hasNext}
          className="px-3 py-1 text-sm border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  )
}