import type { ReactNode } from 'react'
import './RuleList.css'

type RuleListProps = {
  rules: string[]
  /** Ce qui se passe au bout : les sous, la note… */
  children?: ReactNode
}

function RuleList({ rules, children }: RuleListProps) {
  return (
    <div className="rule-list">
      <ol>
        {rules.map((rule) => <li key={rule}>{rule}</li>)}
      </ol>
      {children && <div className="rule-reward">{children}</div>}
    </div>
  )
}

export default RuleList
