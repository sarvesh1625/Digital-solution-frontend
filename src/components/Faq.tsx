import { JsonLd } from './JsonLd';

export function Faq({ items, withSchema = false }: { items: { q: string; a: string }[]; withSchema?: boolean }) {
  return (
    <div className="faq">
      {withSchema && (
        <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }} />
      )}
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <div className="answer">{f.a}</div>
        </details>
      ))}
    </div>
  );
}
