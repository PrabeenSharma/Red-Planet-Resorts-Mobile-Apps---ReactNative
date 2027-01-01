
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { findPassengerByEmail } from '@/services/passengers';
import { checkRegisteredEmail } from '@/services/registration';
import {
  getRegistration,
  saveRegistration,
  saveTripAssignment,
} from '@/utils/storage';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogin = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setMessage('Please enter your email address.');
      setSuccess(false);
      return;
    }

    setLoading(true);
    setMessage('');
    setSuccess(false);

    try {
      // 1) Passenger list (WordPress app API). Found -> log in and keep that
      //    passenger's data as the user's data.
      let passenger = null;
      try {
        passenger = await findPassengerByEmail(normalizedEmail);
      } catch (e) {
        console.log('Passenger lookup failed, using registration check', e);
      }

      if (passenger) {
        await saveRegistration({
          firstName: passenger.first_name || '',
          lastName: passenger.last_name || '',
          callSign: passenger.call_sign || '',
          city: passenger.city || '',
          state: passenger.state || '',
          country: passenger.country || '',
          email: normalizedEmail,
          nasaId: (passenger.nasa_id || '').toUpperCase(),
          instagramHandle: passenger.instagram_handle || '',
          discordUsername: passenger.discord_username || '',
          birthDate:
            passenger.birthday && passenger.birthday !== '0000-00-00'
              ? passenger.birthday
              : '',
          registeredAt: new Date().toISOString(),
        });
        const tripSlug = passenger.mission_slug || '';
        if (passenger.mission) {
          await saveTripAssignment({ mission: passenger.mission, slug: tripSlug });
        }
        setSuccess(true);
        setMessage('Registration found! Redirecting...');
        redirectTimer.current = setTimeout(() => {
          // Assigned trip -> open its dashboard directly (no ticket scan needed).
          if (tripSlug) {
            router.replace({
              pathname: '/notification-settings',
              params: { slug: tripSlug },
            });
          } else {
            router.replace('/ticket');
          }
        }, 1000);
        return;
      }

      // 2) Otherwise the existing registration check (unchanged behaviour).
      const result = await checkRegisteredEmail(normalizedEmail);

      if (result.exists === true || result.registered === true) {
        setSuccess(true);
        setMessage('Registration found! Redirecting...');

        // Keep at least the email, so a free user can still add a NASA ID later.
        if ((await getRegistration())?.email !== normalizedEmail) {
          await saveRegistration({
            firstName: '',
            lastName: '',
            callSign: '',
            city: '',
            state: '',
            country: '',
            email: normalizedEmail,
            nasaId: '',
            instagramHandle: '',
            discordUsername: '',
            registeredAt: new Date().toISOString(),
          });
        }

        redirectTimer.current = setTimeout(() => {
          router.replace('/ticket');
        }, 1000);

      } else {
        setSuccess(false);
        setMessage(
          'This email address is not registered. Please register first.'
        );
      }

    } catch (error: any) {
      setSuccess(false);
      setMessage(
        error?.message || 'Something went wrong. Please try again.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>

        <Text style={styles.title}>
          MISSION LOGIN
        </Text>

        <Text style={styles.subtitle}>
          Already registered? Enter your email address.
        </Text>

        <Text style={styles.label}>
          EMAIL ADDRESS
        </Text>

        <TextInput
          style={styles.input}
          placeholder="jane@example.com"
          placeholderTextColor="rgba(204,246,255,0.35)"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setMessage('');
            setSuccess(false);
          }}
          editable={!loading}
          returnKeyType="go"
          onSubmitEditing={handleLogin}
        />

        {message !== '' && (
          <Text
            accessibilityLiveRegion="polite"
            style={[
              styles.message,
              { color: success ? '#7CFFB2' : '#FF8A80' },
            ]}
          >
            {message}
          </Text>
        )}

        <TouchableOpacity
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.8}
          style={[styles.button, { opacity: loading ? 0.6 : 1 }]}
        >
          <LinearGradient
            colors={['#0C2046', '#004F99']}
            locations={[0.1624, 0.816]}
            start={{ x: 0.85, y: 0.15 }}
            end={{ x: 0.15, y: 0.85 }}
            style={styles.gradient}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                LOGIN
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.back()}
          disabled={loading}
          style={styles.backButton}
        >
          <Text style={styles.backText}>
            BACK TO REGISTRATION
          </Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: 55,
    paddingHorizontal: 30,
    paddingBottom: 30,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontFamily: 'Audiowide_400Regular',
    textAlign: 'center',
    marginBottom: 20,
  },

  subtitle: {
    color: '#CCF6FF',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 35,
    fontFamily: 'Audiowide_400Regular',
  },

  label: {
    color: '#CCF6FF',
    fontSize: 11,
    marginBottom: 10,
    fontFamily: 'Audiowide_400Regular',
    textAlign: 'center',
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#658187',
    borderRadius: 6,
    backgroundColor: 'rgba(24,58,86,0.25)',
    color: '#FFFFFF',
    paddingHorizontal: 14,
    fontSize: 13,
    fontFamily: 'Audiowide_400Regular',
    textAlign: 'center',
  },

  message: {
    fontSize: 12,
    marginTop: 15,
    lineHeight: 19,
    fontFamily: 'Audiowide_400Regular',
    textAlign: 'center',
  },

  button: {
    marginTop: 25,
  },

  gradient: {
    height: 55,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Audiowide_400Regular',
  },

  backButton: {
    marginTop: 25,
    alignItems: 'center',
  },

  backText: {
    color: '#F6D78B',
    fontSize: 11,
    fontFamily: 'Audiowide_400Regular',
  },
});
