import { site, whatsappLink } from '@/lib/site';
import { Icon } from './Icon';

/** Labelled floating WhatsApp / call controls; only rendered when real contact details are configured. */
export function FloatingContact() {
  if (!site.whatsapp && !site.phoneLink) return null;
  return (
    <div className="float-contact" aria-label="Quick contact">
      {site.whatsapp && (
        <a className="float-btn wa" href={whatsappLink()} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp (opens in a new tab)">
          <Icon name="whatsapp" size={20} /> WhatsApp
        </a>
      )}
      {site.phoneLink && (
        <a className="float-btn" href={`tel:${site.phoneLink}`} aria-label={`Call us on ${site.phone}`}>
          <Icon name="call" size={20} /> Call
        </a>
      )}
    </div>
  );
}
