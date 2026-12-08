import { LinearGradient } from 'expo-linear-gradient';
import { ErrorBoundaryProps, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import GoldButton from '@/components/GoldButton';
import usePassengerProfile from '@/hooks/usePassengerProfile';

const dash = (v?: string | number | null) =>
  v === undefined || v === null || v === '' ? '—' : String(v);

function Row({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{dash(value)}</Text>
    </View>
  );
}

// Shows the real error instead of a white screen.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.center}>
      <Text style={styles.msg}>Something went wrong</Text>
      <Text style={[styles.msg, { fontSize: 11, color: '#F6D78B' }]}>
        {String(error?.message || error)}
      </Text>
      <GoldButton title="Try again" onPress={retry} />
    </View>
  );
}

export default function PassengerScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const [typedId, setTypedId] = useState('');
  const [lookupId, setLookupId] = useState<string | undefined>(undefined);

  const { loading, error, missionCode, passenger, missionCount, reload } =
    usePassengerProfile(slug, lookupId);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#F6D78B" size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>{error}</Text>
        <GoldButton title="Try again" onPress={reload} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.mission}>{dash(missionCode)}</Text>

      {passenger ? (
        <>
          <LinearGradient
            colors={['rgba(24,58,86,0.2)', 'rgba(63,125,139,0.2)', 'rgba(24,58,86,0.2)']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.card}
          >
            <Text style={styles.name}>
              {passenger.first_name} {passenger.last_name}
            </Text>
            <Text style={styles.sub}>
              NASA ID: {passenger.nasa_id}
              {passenger.call_sign ? `  •  ${passenger.call_sign}` : ''}
            </Text>
          </LinearGradient>

          <View style={styles.card}>
            <Text style={styles.section}>Trip</Text>
            <Row label="Status" value={passenger.trip_status} />
            <Row label="Launch" value={passenger.launch_date} />
            <Row label="Return" value={passenger.return_date} />
            <Row label="Tier" value={passenger.tier} />
            <Row label="Gift ticket" value={passenger.gift_ticket} />
          </View>

          <View style={styles.card}>
            <Text style={styles.section}>Points</Text>
            <Row label="Earned" value={passenger.points_earned} />
            <Row label="Adjustment" value={passenger.adjustment} />
            <Row label="Total" value={passenger.total_points} />
          </View>

          <View style={styles.card}>
            <Text style={styles.section}>Profile</Text>
            <Row label="Email" value={passenger.email} />
            <Row label="Birthday" value={passenger.birthday} />
            <Row
              label="Location"
              value={[passenger.city, passenger.state, passenger.country]
                .filter(Boolean)
                .join(', ')}
            />
            <Row label="Instagram" value={passenger.instagram_handle} />
            <Row label="Discord" value={passenger.discord_username} />
            <Row label="NFT minted" value={passenger.nft_minted} />
          </View>
        </>
      ) : (
        <View style={styles.card}>
          <Text style={styles.msg}>
            No passenger with this NASA ID was found in {dash(missionCode)}
            {missionCount ? ` (${missionCount} passengers on this mission)` : ''}.
          </Text>
          <TextInput
            value={typedId}
            onChangeText={setTypedId}
            placeholder="Enter NASA ID (e.g. G-01210)"
            placeholderTextColor="#7f98a8"
            autoCapitalize="characters"
            autoCorrect={false}
            style={styles.input}
          />
          <GoldButton
            title="Find my profile"
            onPress={() => setLookupId(typedId.trim())}
            disabled={!typedId.trim()}
          />
        </View>
      )}
    </ScrollView>
  );
}

const F = 'Audiowide_400Regular';
const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 120, gap: 16, width: '100%', maxWidth: 520, alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  mission: { color: '#F6D78B', fontFamily: 'Audiowide_400Regular', fontSize: 22, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 2 },
  card: { borderWidth: 1, borderColor: '#658187', borderRadius: 10, padding: 18, gap: 10, backgroundColor: 'rgba(12,32,70,0.35)' },
  name: { color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 22, textAlign: 'center' },
  sub: { color: '#CCF6FF', fontFamily: 'Audiowide_400Regular', fontSize: 12, textAlign: 'center' },
  section: { color: '#00DDF1', fontFamily: 'Audiowide_400Regular', fontSize: 14, textTransform: 'uppercase', marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { color: '#9fb6c3', fontFamily: 'Audiowide_400Regular', fontSize: 12 },
  value: { color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 12, flexShrink: 1, textAlign: 'right' },
  msg: { color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 14, textAlign: 'center', lineHeight: 22 },
  input: { borderWidth: 1, borderColor: '#658187', borderRadius: 6, color: '#fff', fontFamily: 'Audiowide_400Regular', padding: 12 },
});
