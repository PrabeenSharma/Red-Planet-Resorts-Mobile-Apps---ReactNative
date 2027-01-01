import { createElement } from 'react';
import { Text, View } from 'react-native';

import type { DateFieldProps } from './DateField';

// The native picker has no web version, so use the browser's date input.
export default function DateField({ label, value, onChange, error, editable = true }: DateFieldProps) {
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ color: '#CCF6FF', fontFamily: 'Audiowide_400Regular', fontSize: 11, marginBottom: 8, textTransform: 'uppercase' }}>
        {label}
      </Text>
      {createElement('input', {
        type: 'date',
        value,
        min: '1900-01-01',
        max: today,
        disabled: !editable,
        'aria-label': label,
        onChange: (e: { target: { value: string } }) => onChange(e.target.value),
        style: {
          height: 48,
          borderRadius: 6,
          border: `1px solid ${error ? '#FF6B6B' : '#658187'}`,
          background: 'rgba(24, 58, 86, 0.25)',
          color: '#fff',
          colorScheme: 'dark',
          padding: '0 14px',
          fontFamily: 'Audiowide_400Regular',
          fontSize: 12,
        },
      })}
      {error ? (
        <Text style={{ color: '#FF8A80', fontSize: 12, marginTop: 6, fontFamily: 'Audiowide_400Regular' }}>{error}</Text>
      ) : null}
    </View>
  );
}
