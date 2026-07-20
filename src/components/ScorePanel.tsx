import type { Evaluation, IssueTag, Metric } from '../types'
import { metrics } from '../utils/evaluation'

const availableTags: IssueTag[] = ['误记', '过度记忆', '角色出戏', '冷漠回应', '边界不当']

interface Props {
  evaluation?: Evaluation
  onScore: (metric: Metric, score: number) => void
  onToggleTag: (tag: IssueTag) => void
}

export function ScorePanel({ evaluation, onScore, onToggleTag }: Props) {
  return (
    <div className="score-panel">
      <div className="score-grid">
        {metrics.map(({ id, label }) => (
          <div className="metric" key={id}>
            <span>{label}</span>
            <div className="score-buttons" aria-label={`${label}评分`}>
              {[1, 2, 3, 4, 5].map((score) => (
                <button key={score} className={evaluation?.scores[id] === score ? 'selected' : ''} onClick={() => onScore(id, score)}>{score}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="tag-row">
        <span>问题标签</span>
        <div>
          {availableTags.map((tag) => (
            <button key={tag} className={evaluation?.tags.includes(tag) ? 'selected' : ''} onClick={() => onToggleTag(tag)}>{tag}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
