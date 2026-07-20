import type { Evaluations, TestCase } from '../types'
import { averageScores, buildRecommendations, metrics } from '../utils/evaluation'

interface Props {
  cases: TestCase[]
  evaluations: Evaluations
  onExport: () => void
  onReset: () => void
}

export function ExperimentSummary({ cases, evaluations, onExport, onReset }: Props) {
  const a = averageScores(evaluations, 'A')
  const b = averageScores(evaluations, 'B')
  const recommendations = buildRecommendations(cases, evaluations)
  const hasScores = a.count + b.count > 0
  return (
    <aside className="summary-panel">
      <div className="panel-heading">
        <div><p className="eyebrow">实时统计</p><h2>实验结论</h2></div>
        <button className="icon-button" title="重置全部人工评分与标签" aria-label="重置实验数据" onClick={onReset}>↺</button>
      </div>
      <div className="sample-note">实验样本，不代表线上效果</div>
      <div className="score-summary">
        <div className="summary-head"><span>评测维度</span><b>A</b><b>B</b></div>
        {metrics.map(({ id, label }) => <div className="summary-row" key={id}><span>{label}</span><b>{a.scores[id] || '—'}</b><b className="accent">{b.scores[id] || '—'}</b></div>)}
        <div className="summary-total"><span>综合平均</span><strong>{a.total || '—'}</strong><strong>{b.total || '—'}</strong></div>
        <p className="score-count">已评分：A {a.count} 条 · B {b.count} 条</p>
      </div>
      <section className="conclusion">
        <p className="eyebrow">当前判断</p>
        <h3>{hasScores && b.total > a.total ? '策略 B 暂时更适合上线' : '等待更多人工评分'}</h3>
        <p>前提是相关性判断能稳定过滤低关联记忆，并将敏感经历置于用户确认之后。仍需监测遗漏有效偏好与过度保守的风险。</p>
      </section>
      <section className="recommendations">
        <p className="eyebrow">行动建议</p>
        {recommendations.map((item, index) => <div key={item}><span>{index + 1}</span><p>{item}</p></div>)}
      </section>
      <button className="export-button" onClick={onExport}>↓ 导出实验结论</button>
    </aside>
  )
}
