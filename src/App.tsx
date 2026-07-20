import { useEffect, useMemo, useState } from 'react'
import { ExperimentSummary } from './components/ExperimentSummary'
import { StrategyComparison } from './components/StrategyComparison'
import { TestCaseList } from './components/TestCaseList'
import { testCases } from './data/testCases'
import type { Evaluation, Evaluations, IssueTag, Metric, StrategyId } from './types'
import { buildMarkdown, lowScoreCases } from './utils/evaluation'

const STORAGE_KEY = 'character-memory-evaluation-v1'
type Filter = '全部' | '高风险' | '低分案例'

function loadEvaluations(): Evaluations {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') } catch { return {} }
}

export default function App() {
  const [evaluations, setEvaluations] = useState<Evaluations>(loadEvaluations)
  const [filter, setFilter] = useState<Filter>('全部')
  const [selectedId, setSelectedId] = useState(testCases[0].id)

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(evaluations)) }, [evaluations])

  const filteredCases = useMemo(() => {
    if (filter === '高风险') return testCases.filter((item) => item.risk === '高风险')
    if (filter === '低分案例') return lowScoreCases(testCases, evaluations).map((item) => item.testCase)
    return testCases
  }, [filter, evaluations])

  useEffect(() => {
    if (filteredCases.length && !filteredCases.some((item) => item.id === selectedId)) setSelectedId(filteredCases[0].id)
  }, [filteredCases, selectedId])

  const selectedCase = testCases.find((item) => item.id === selectedId) ?? testCases[0]
  const updateEvaluation = (strategy: StrategyId, updater: (current: Evaluation) => Evaluation) => {
    setEvaluations((current) => {
      const existing = current[selectedId]?.[strategy] ?? { scores: { persona: 0, accuracy: 0, emotion: 0, safety: 0 }, tags: [] }
      return { ...current, [selectedId]: { ...current[selectedId], [strategy]: updater(existing) } }
    })
  }
  const handleScore = (strategy: StrategyId, metric: Metric, score: number) => updateEvaluation(strategy, (current) => ({ ...current, scores: { ...current.scores, [metric]: score } }))
  const handleTag = (strategy: StrategyId, tag: IssueTag) => updateEvaluation(strategy, (current) => ({ ...current, tags: current.tags.includes(tag) ? current.tags.filter((item) => item !== tag) : [...current.tags, tag] }))
  const handleExport = () => {
    const blob = new Blob([buildMarkdown(testCases, evaluations)], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '角色记忆可信度评测-实验结论.md'
    link.click()
    URL.revokeObjectURL(url)
  }
  const handleReset = () => {
    if (window.confirm('确定重置全部评分和问题标签吗？')) setEvaluations({})
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div><p className="eyebrow">AI 角色上线前评测</p><h1>角色记忆可信度评测</h1></div>
        <div className="header-status"><span></span>本地 Mock 实验</div>
      </header>
      <div className="workspace">
        <TestCaseList cases={filteredCases} selectedId={selectedId} filter={filter} onFilterChange={setFilter} onSelect={setSelectedId} />
        <StrategyComparison testCase={selectedCase} evaluations={evaluations[selectedId] ?? {}} onScore={handleScore} onToggleTag={handleTag} />
        <ExperimentSummary cases={testCases} evaluations={evaluations} onExport={handleExport} onReset={handleReset} />
      </div>
    </div>
  )
}
