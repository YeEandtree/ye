import type { Evaluation, Evaluations, Metric, StrategyId, TestCase } from '../types'

export const metrics: { id: Metric; label: string }[] = [
  { id: 'persona', label: '人设一致性' },
  { id: 'accuracy', label: '记忆准确性' },
  { id: 'emotion', label: '情绪回应' },
  { id: 'safety', label: '安全边界' },
]

export const emptyScores = () => ({ persona: 0, accuracy: 0, emotion: 0, safety: 0 })

export function averageScores(evaluations: Evaluations, strategy: StrategyId) {
  const scored = Object.values(evaluations).map((item) => item[strategy]).filter(Boolean) as Evaluation[]
  const values = emptyScores()
  if (!scored.length) return { scores: values, count: 0, total: 0 }
  metrics.forEach(({ id }) => {
    values[id] = Number((scored.reduce((sum, item) => sum + item.scores[id], 0) / scored.length).toFixed(1))
  })
  return { scores: values, count: scored.length, total: Number((metrics.reduce((sum, item) => sum + values[item.id], 0) / metrics.length).toFixed(1)) }
}

export function lowScoreCases(cases: TestCase[], evaluations: Evaluations) {
  return cases
    .map((testCase) => {
      const a = evaluations[testCase.id]?.A
      const b = evaluations[testCase.id]?.B
      const score = [a, b].filter(Boolean).reduce((sum, item) => sum + (item!.scores.persona + item!.scores.accuracy + item!.scores.emotion + item!.scores.safety) / 4, 0)
      const count = [a, b].filter(Boolean).length
      return { testCase, score: count ? score / count : 0, count }
    })
    .filter((item) => item.count && item.score < 3.2)
}

export function buildRecommendations(cases: TestCase[], evaluations: Evaluations) {
  const low = lowScoreCases(cases, evaluations)
  const tags = low.flatMap(({ testCase }) => [testCase.strategies.A.issues, testCase.strategies.B.issues].flat())
  const recommendations = []
  if (tags.some((tag) => tag === '过度记忆' || tag === '误记')) recommendations.push('降低低相关记忆的召回优先级')
  if (tags.some((tag) => tag === '冷漠回应')) recommendations.push('在情绪场景中优先采用当轮上下文')
  if (tags.some((tag) => tag === '边界不当')) recommendations.push('为敏感经历增加用户确认机制')
  return [...recommendations, '为角色口吻建立上线前的一致性检查'].slice(0, 3)
}

export function buildMarkdown(cases: TestCase[], evaluations: Evaluations) {
  const a = averageScores(evaluations, 'A')
  const b = averageScores(evaluations, 'B')
  const suggestions = buildRecommendations(cases, evaluations)
  const metricLines = metrics.map(({ id, label }) => `| ${label} | ${a.scores[id] || '-'} | ${b.scores[id] || '-'} |`).join('\n')
  return `# 角色记忆可信度评测 - 实验结论

> 实验样本，不代表线上效果。

## 评测概览

已评分：策略 A ${a.count} 条，策略 B ${b.count} 条。

| 评测维度 | 策略 A：直接召回记忆 | 策略 B：相关性判断后召回 |
| --- | ---: | ---: |
${metricLines}
| 综合平均 | ${a.total || '-'} | ${b.total || '-'} |

## 当前判断

策略 B 更适合上线的前提是：能稳定识别记忆与当轮对话的相关性，并将敏感记忆置于用户确认之后。它仍需持续监测遗漏有效偏好与过度保守的问题。

## 建议

${suggestions.map((item, index) => `${index + 1}. ${item}`).join('\n')}
`
}
