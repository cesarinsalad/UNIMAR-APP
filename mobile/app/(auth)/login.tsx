import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeSlash } from 'phosphor-react-native';

import { Card, TextField, ThemedButton, ThemedText } from '@/shared/ui';
import { colors, radius, spacing } from '@/shared/ui';
import { login as loginApi } from '@/features/identidad/api/auth.api';
import {
  leerUltimoPerfil,
  useSesionStore,
} from '@/features/identidad/store/sesion.store';
import { ApiError } from '@/shared/api/axios';
import LoginLogo from '../../assets/images/unimar/logo-vertical-color.png';

// El reseteo de contraseña se hace en la página web institucional, no en la app.
const URL_RESET_PASSWORD = 'https://www.unimar.edu.ve/login';

export default function LoginScreen() {
  const setSesion = useSesionStore((s) => s.setSesion);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    if (!email || !password) {
      setError('Ingresa correo y contraseña.');
      return;
    }
    const emailLimpio = email.trim().toLowerCase();
    if (!emailLimpio.endsWith('@unimar.edu.ve')) {
      setError('Usa tu correo institucional @unimar.edu.ve.');
      return;
    }
    setCargando(true);
    setError(null);
    try {
      const ultimoPerfilId = await leerUltimoPerfil(emailLimpio);
      const sesion = await loginApi(emailLimpio, password, {
        perfilId: ultimoPerfilId ?? undefined,
        soloWeb: Platform.OS === 'web',
      });
      await setSesion(sesion.token, null, sesion.perfiles, emailLimpio);
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 401) {
          setError('Credenciales inválidas.');
        } else if (e.status >= 500) {
          setError('El servidor no responde. Intenta de nuevo en unos minutos.');
        } else {
          setError(e.message);
        }
      } else {
        setError('Error de red. Verifica tu conexión.');
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding">
        <View style={styles.contenedor}>
          <Card elevationKey="lg" paddingH="lg" paddingV="md" style={styles.card}>
            {/* Sección 1: imagen */}
            <View style={styles.seccionLogo}>
              <Image
                source={LoginLogo}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            {/* Sección 2: textos */}
            <View style={styles.seccionTextos}>
              <ThemedText variant="title" weight="bold" style={styles.titulo}>
                Bienvenido, unimarista!
              </ThemedText>
              <ThemedText variant="bodySm" tone="secondary" style={styles.subtitulo}>
                Ingresa tus credenciales para continuar
              </ThemedText>
            </View>

            {/* Sección 3: campos */}
            <View style={styles.seccionCampos}>
              <TextField
                label="Correo electrónico"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="estudiante@unimar.edu.ve"
                editable={!cargando}
              />

              {/* No controlado a propósito: echoar `value` mata el reveal
                  transitorio de Android (bug RN 53696, fix solo en 0.87+). */}
              <TextField
                label="Contraseña"
                onChangeText={setPassword}
                secureTextEntry={!mostrarPassword}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="••••••••"
                editable={!cargando}
                rightElement={
                  <Pressable onPress={() => setMostrarPassword((v) => !v)} hitSlop={8}>
                    {mostrarPassword ? (
                      <EyeSlash size={20} color={colors.text.secondary} />
                    ) : (
                      <Eye size={20} color={colors.text.secondary} />
                    )}
                  </Pressable>
                }
              />
            </View>

            {/* Sección 4: acción reset */}
            <View style={styles.seccionReset}>
              <Pressable onPress={() => void Linking.openURL(URL_RESET_PASSWORD)} hitSlop={8}>
                <ThemedText variant="bodySm" weight="regular" style={styles.olvidaste}>
                  ¿Olvidaste tu contraseña?
                </ThemedText>
              </Pressable>
            </View>

            {/* Sección 5: acción principal */}
            <View style={styles.seccionBoton}>
              {error ? (
                <View style={styles.errorBox}>
                  <ThemedText variant="bodySm" tone="onPrimary" style={styles.errorTexto}>
                    {error}
                  </ThemedText>
                </View>
              ) : null}
              <ThemedButton
                title="Iniciar Sesión"
                onPress={() => void onSubmit()}
                loading={cargando}
                size="lg"
              />
            </View>
          </Card>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.primary },
  flex: { flex: 1 },
  contenedor: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  logo: { width: 120, height: 106 },
  card: {
    gap: spacing.md,
  },
  seccionLogo: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  seccionTextos: {
    gap: spacing.xs,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  seccionCampos: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  seccionReset: {
    alignItems: 'flex-end',
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  seccionBoton: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  titulo: { color: colors.brand.primary, textAlign: 'center' },
  subtitulo: { textAlign: 'center' },
  olvidaste: { color: colors.brand.primary },
  errorBox: {
    backgroundColor: colors.status.danger,
    padding: spacing.md,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  errorTexto: { textAlign: 'center' },
});
