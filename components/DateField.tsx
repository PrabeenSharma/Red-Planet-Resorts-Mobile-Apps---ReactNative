import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type DateFieldProps = {
  label: string;
  value: string; // YYYY-MM-DD or ''
  onChange: (value: string) => void;
  error?: string;
  editable?: boolean;
};

// Local date parts on purpose: toISOString() can shift the day by time zone.
const toText = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const toDate = (v: string) => {
  const [y, m, d] = v.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : new Date(2000, 0, 1);
};

export default function DateField({ label, value, onChange, error, editable = true }: DateFieldProps) {
  const [open, setOpen] = useState(false);

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    // Android shows a dialog that must be closed by us; iOS stays until DONE.
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'set' && date) onChange(toText(date));
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.input, !!error && styles.inputError]}
        onPress={() => setOpen(true)}
        disabled={!editable}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Text style={[styles.value, !value && styles.placeholder]}>{value || 'Select date'}</Text>
      </TouchableOpacity>
      {open && (
        <DateTimePicker
          value={toDate(value)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          themeVariant="dark"
          minimumDate={new Date(1900, 0, 1)}
          maximumDate={new Date()}
          onChange={handleChange}
        />
      )}
      {open && Platform.OS === 'ios' && (
        <TouchableOpacity
          onPress={() => {
            // Scrolling not needed if the shown date is already right.
            if (!value) onChange(toText(toDate(value)));
            setOpen(false);
          }}
        >
          <Text style={styles.done}>DONE</Text>
        </TouchableOpacity>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 16 },
  label: { color: '#CCF6FF', fontFamily: 'Audiowide_400Regular', fontSize: 11, marginBottom: 8, textTransform: 'uppercase' },
  input: { minHeight: 48, borderRadius: 6, borderWidth: 1, borderColor: '#658187', backgroundColor: 'rgba(24, 58, 86, 0.25)', justifyContent: 'center', paddingHorizontal: 14 },
  inputError: { borderColor: '#FF6B6B' },
  value: { color: '#fff', fontSize: 12, fontFamily: 'Audiowide_400Regular' },
  placeholder: { color: 'rgba(204, 246, 255, 0.35)' },
  done: { color: '#00DDF1', textAlign: 'right', padding: 10, fontFamily: 'Audiowide_400Regular', fontSize: 12 },
  error: { color: '#FF8A80', fontSize: 12, marginTop: 6, fontFamily: 'Audiowide_400Regular' },
});
