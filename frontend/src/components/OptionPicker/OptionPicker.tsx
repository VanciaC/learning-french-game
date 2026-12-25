import type { ReactNode } from 'react'
import './OptionPicker.css'

type Option<T extends string> = { code: T; name: string; base: string }

type OptionPickerProps<T extends string> = {
  title: string
  options: readonly Option<T>[]
  selectedCode: T | null
  onSelect: (code: T) => void
  /** Un choix en plus, après les couleurs. */
  children?: ReactNode
}

/** Une rangée de pastilles de couleur. */
function OptionPicker<T extends string>({ title, options, selectedCode, onSelect, children }: OptionPickerProps<T>) {
  const selected = options.find(({ code }) => code === selectedCode)

  return (
    <section className="option-picker">
      <h3>{title} {selected && <small>{selected.name}</small>}</h3>
      <div className="option-dots">
        {options.map(({ code, name, base }) => (
          <button
            key={code}
            type="button"
            className="option-dot"
            aria-label={`${title} : ${name}`}
            aria-pressed={code === selectedCode}
            title={name}
            style={{ backgroundColor: base }}
            onClick={() => onSelect(code)}
          />
        ))}
        {children}
      </div>
    </section>
  )
}

export default OptionPicker
