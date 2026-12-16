import { X } from 'lucide-react';

export default function Modal({ title, eyebrow, onClose, children, wide = false }) {
  return (
    <div className="overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`case-modal ${wide ? 'case-modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-topline">
          <span>{eyebrow}</span>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <h2>{title}</h2>
        {children}
      </section>
    </div>
  );
}
