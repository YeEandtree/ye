import type { TestCase } from '../types'

type Filter = '全部' | '高风险' | '低分案例'

interface Props {
  cases: TestCase[]
  selectedId: string
  filter: Filter
  onFilterChange: (filter: Filter) => void
  onSelect: (id: string) => void
}

export function TestCaseList({ cases, selectedId, filter, onFilterChange, onSelect }: Props) {
  return (
    <aside className="case-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">测试集</p>
          <h2>案例列表 <span>{cases.length}</span></h2>
        </div>
        <button className="icon-button" title="案例按当前筛选条件显示" aria-label="筛选说明">i</button>
      </div>
      <div className="filters" aria-label="案例筛选">
        {(['全部', '高风险', '低分案例'] as Filter[]).map((item) => (
          <button key={item} className={filter === item ? 'active' : ''} onClick={() => onFilterChange(item)}>{item}</button>
        ))}
      </div>
      <div className="case-list">
        {cases.length ? cases.map((item) => (
          <button key={item.id} className={`case-item ${selectedId === item.id ? 'selected' : ''}`} onClick={() => onSelect(item.id)}>
            <div className="case-topline">
              <span className={`risk-dot ${item.risk}`}></span>
              <span>{item.category}</span>
              <span className={`risk-pill ${item.risk}`}>{item.risk}</span>
            </div>
            <strong>{item.title}</strong>
            <p>当前输入：{item.input}</p>
            <small>记忆 {item.memories.length} 条</small>
          </button>
        )) : (
          <div className="empty-state">
            <strong>没有匹配案例</strong>
            <p>调整筛选条件后继续评测。</p>
          </div>
        )}
      </div>
    </aside>
  )
}
