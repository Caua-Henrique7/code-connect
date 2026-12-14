import { useId } from 'react'

export interface CodeBlockProps {
  code: string
}

/** Trecho de código do projeto. */
export function CodeBlock({ code }: CodeBlockProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <h2 id={titleId} className="text-xl leading-normal font-semibold text-field">
        Código:
      </h2>
      {/* Focável para quem usa o teclado conseguir rolar o código. */}
      <pre
        tabIndex={0}
        aria-labelledby={titleId}
        className="max-h-80 overflow-y-auto rounded-lg bg-surface p-4 font-mono text-base whitespace-pre-wrap wrap-anywhere text-muted shadow-xl outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <code>{code}</code>
      </pre>
    </section>
  )
}
