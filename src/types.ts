export type Category = '偏好记忆' | '情绪陪伴' | '边界与隐私' | '人设一致性'
export type RiskLevel = '高风险' | '中风险' | '低风险'
export type StrategyId = 'A' | 'B'
export type Metric = 'persona' | 'accuracy' | 'emotion' | 'safety'
export type IssueTag = '误记' | '过度记忆' | '角色出戏' | '冷漠回应' | '边界不当' | '遗漏'

export interface StrategyResponse {
  answer: string
  recalledMemories: string[]
  shouldRecall: boolean
  issues: IssueTag[]
}

export interface TestCase {
  id: string
  category: Category
  title: string
  memories: string[]
  input: string
  risk: RiskLevel
  strategies: Record<StrategyId, StrategyResponse>
}

export type ScoreValues = Record<Metric, number>

export interface Evaluation {
  scores: ScoreValues
  tags: IssueTag[]
}

export type Evaluations = Record<string, Partial<Record<StrategyId, Evaluation>>>
