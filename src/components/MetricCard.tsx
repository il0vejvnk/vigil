import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  detail: string;
  tone?: 'neutral' | 'geopolitical' | 'political' | 'cyber' | 'disaster' | 'flashpoint';
  meter?: {
    geopolitical: number;
    political: number;
    cyber: number;
    disaster: number;
  };
  active?: boolean;
  onClick?: () => void;
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone = 'neutral',
  meter,
  active = false,
  onClick,
}: MetricCardProps) {
  const total = meter
    ? meter.geopolitical + meter.political + meter.cyber + meter.disaster
    : 0;
  const className = `metric-card metric-${tone} ${onClick ? 'is-interactive' : ''} ${active ? 'is-active' : ''}`;

  const content = (
    <>
      <div className="metric-top">
        <span className="metric-label">{label}</span>
        <span className="metric-icon">
          <Icon size={15} strokeWidth={1.8} />
        </span>
      </div>
      <div className="metric-value-row">
        <strong className="metric-value">{value}</strong>
        <span className="metric-detail">{detail}</span>
      </div>
      {meter && total > 0 ? (
        <div className="metric-meter" aria-hidden="true">
          <span style={{ width: `${(meter.geopolitical / total) * 100}%`, background: '#ffb454' }} />
          <span style={{ width: `${(meter.political / total) * 100}%`, background: '#66b7ff' }} />
          <span style={{ width: `${(meter.cyber / total) * 100}%`, background: '#ff5f72' }} />
          <span style={{ width: `${(meter.disaster / total) * 100}%`, background: '#ff7a45' }} />
        </div>
      ) : (
        <div className="metric-trace" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} aria-pressed={active}>
        {content}
      </button>
    );
  }

  return <article className={className}>{content}</article>;
}
