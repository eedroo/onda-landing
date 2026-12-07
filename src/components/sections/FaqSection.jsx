import FaqAccordion from '../ui/FaqAccordion.jsx'

// Par "heading + FaqAccordion" repetido identicamente em Home e Software.
export default function FaqSection({ id, label, title, items }) {
  return (
    <section id={id}>
      <div className="fade-in">
        <p className="section-label">{label}</p>
        <h2 className="section-title">{title}</h2>
      </div>
      <FaqAccordion items={items} />
    </section>
  )
}
