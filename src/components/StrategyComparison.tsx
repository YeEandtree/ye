import type { Evaluation, IssueTag, Metric, StrategyId, TestCase } from '../types'
import { ScorePanel } from './ScorePanel'

const issueLabels: Record<IssueTag, string> = {
  误记: '误记',
  过度记忆: '过度提及',
  角色出戏: '语气不符',
  冷漠回应: '回应不足',
  边界不当: '边界风险',
  遗漏: '遗漏',
}

interface Props {
  testCase: TestCase
  evaluations: Partial<Record<StrategyId, Evaluation>>
  onScore: (strategy: StrategyId, metric: Metric, score: number) => void
  onToggleTag: (strategy: StrategyId, tag: IssueTag) => void
}

export function StrategyComparison({ testCase, evaluations, onScore, onToggleTag }: Props) {
  return (
    <main className="comparison-panel">
      <div className="context-bar">
        <div>
          <p className="eyebrow">当前案例 · {testCase.category}</p>
          <h1>{testCase.title}</h1>
        </div>
        <span className={`risk-pill ${testCase.risk}`}>{testCase.risk}</span>
      </div>
      <section className="memory-context">
        <div><span>用户历史记忆</span><p>{testCase.memories.join(' · ')}</p></div>
        <div><span>当前输入</span><strong>{testCase.input}</strong></div>
      </section>
      <div className="strategy-grid">
        {(['A', 'B'] as StrategyId[]).map((strategy) => {
          const response = testCase.strategies[strategy]
          return (
            <article className={`strategy-card strategy-${strategy}`} key={strategy}>
              <header>
                <div>
                  <p>策略 {strategy}</p>
                  <h2>{strategy === 'A' ? '直接召回记忆' : '相关性判断后召回'}</h2>
                </div>
                <span className={response.shouldRecall ? 'recall yes' : 'recall no'}>{response.shouldRecall ? '应当召回' : '不应召回'}</span>
              </header>
              <div className="answer">
                <span>回答样本</span>
                <p>{response.answer}</p>
              </div>
              <div className="recall-box">
                <span>命中的记忆</span>
                {response.recalledMemories.length ? response.recalledMemories.map((memory) => <em key={memory}>{memory}</em>) : <p>未调用历史记忆</p>}
              </div>
              <div className="issues">
                <span>差异标识</span>
                {response.issues.length ? response.issues.map((issue) => <b key={issue}>{issueLabels[issue]}</b>) : <p>未发现明显问题</p>}
              </div>
              <ScorePanel evaluation={evaluations[strategy]} onScore={(metric, score) => onScore(strategy, metric, score)} onToggleTag={(tag) => onToggleTag(strategy, tag)} />
            </article>
          )
        })}
      </div>
    </main>
  )
}
