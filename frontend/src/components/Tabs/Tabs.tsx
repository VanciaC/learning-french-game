import './Tabs.css'

type TabsProps<Id extends string> = {
  label: string
  options: { id: Id; name: string }[]
  selectedId: Id
  onSelect: (id: Id) => void
}

function Tabs<Id extends string>({ label, options, selectedId, onSelect }: TabsProps<Id>) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {options.map(({ id, name }) => (
        <button key={id} type="button" aria-pressed={id === selectedId} onClick={() => onSelect(id)}>
          {name}
        </button>
      ))}
    </div>
  )
}

export default Tabs