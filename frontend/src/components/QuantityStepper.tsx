import { Icon } from './Icon';

interface Props {
  value: number;
  max: number;
  onChange(value: number): void;
  size?: 'sm' | 'md';
  label?: string;
}

export function QuantityStepper({ value, max, onChange, size = 'md', label = 'Quantité' }: Props) {
  return (
    <div className={`stepper stepper--${size}`} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Diminuer la quantité">
        <Icon name="minus" size={16} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Augmenter la quantité">
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
