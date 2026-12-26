type FilterRowProps<Id> = {
  label: string
  options: { id: Id; name: string; count: number }[]
  selectedId: Id
  onSelect: (id: Id) => void
}

function FilterRow<Id extends string | null>({ label, options, selectedId, onSelect }: FilterRowProps<Id>) {
  return (
    <div className="filter-row" role="group" aria-label={label}>
      {options.map(({ id, name, count }) => (
        <button
          key={name}
          type="button"
          className={id ? `filter-${id}` : undefined}
          aria-pressed={id === selectedId}
          onClick={() => onSelect(id)}
        >
          {name} <small>{count}</small>
        </button>
      ))}
    </div>
  )
}

export default FilterRow
