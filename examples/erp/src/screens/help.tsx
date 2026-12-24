import {
  BookOpen,
  CreditCard,
  Database,
  Rocket,
  ShieldCheck,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react"
import { useState } from "react"

import { ActionTile } from "@/components/action-tile"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { foldText } from "@/lib/form-values"
import { notify } from "@/lib/notify"

import { useText } from "@/app/context"
import { SearchBox } from "./parts"
import { accountText } from "./text/account"
import { shellText } from "@/app/shell-text"

const TOPICS = {
  start: Rocket,
  account: UserCog,
  money: CreditCard,
  team: Users,
  data: Database,
  security: ShieldCheck,
} satisfies Record<string, LucideIcon>
type Topic = keyof typeof TOPICS

export function HelpPage() {
  const t = useText(accountText)
  const { pages } = useText(shellText)
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useState<Topic | null>(null)
  const filtering = query.trim() !== "" || topic !== null
  const found = t.articles.filter(
    (article) =>
      (topic === null || article.topic === topic) &&
      foldText(`${article.title} ${article.hint}`).includes(
        foldText(query.trim())
      )
  )
  const clear = () => {
    setQuery("")
    setTopic(null)
  }
  return (
    <div className="grid gap-6 [&>*]:min-w-0">
      <PageHeader title={pages["/help"]} description={t.helpHint} />
      <SearchBox
        data-testid="help-search"
        label={t.searchHelp}
        value={query}
        onChange={setQuery}
        className="w-full max-w-xl"
      />
      {!filtering && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(TOPICS) as Topic[]).map((name) => (
            <ActionTile
              data-testid={`action-${name}`}
              key={name}
              icon={TOPICS[name]}
              title={t.topics[name][0]}
              description={t.topics[name][1]}
              meta={t.articleCount(
                t.articles.filter((article) => article.topic === name).length
              )}
              onClick={() => setTopic(name)}
            />
          ))}
        </div>
      )}
      <section className="grid gap-3">
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
          <h2 aria-live="polite" className="font-medium">
            {topic && `${t.topics[topic][0]}: `}
            {filtering ? t.results(found.length) : t.popular}
          </h2>
          {filtering && (
            <Button
              data-testid="help-all-topics"
              variant="ghost"
              onClick={clear}
            >
              {t.allTopics}
            </Button>
          )}
        </div>
        {found.length === 0 ? (
          <EmptyState title={t.noArticles} description={t.noArticlesHint} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {found.map((article) => (
              <ActionTile
                data-testid={`article-${t.articles.indexOf(article) + 1}`}
                key={article.title}
                icon={BookOpen}
                title={article.title}
                description={article.hint}
                meta={t.minutes(article.minutes)}
                onClick={() => notify.info(t.articleSample)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
