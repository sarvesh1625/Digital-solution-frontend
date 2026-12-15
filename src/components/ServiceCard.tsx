import Link from 'next/link';
import type { Service } from '@/lib/services';
import { Icon } from './Icon';

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link href={`/${service.slug}/`} className="card card-link service-card">
      <span className="icon-badge"><Icon name={service.icon} /></span>
      <h3>{service.cardTitle}</h3>
      <p className="muted">{service.cardText}</p>
      <span className="arrow">
        {service.name} <Icon name="arrow" size={18} />
      </span>
    </Link>
  );
}
