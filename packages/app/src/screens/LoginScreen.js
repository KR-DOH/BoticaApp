import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { TextInput, Avatar, IconButton, Button } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { login } from '../store/slices/authSlice';
import { authService, setAuthToken } from '../services/api';
import { COLORS } from '../constants';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const logoPulseAnim = useRef(new Animated.Value(1)).current;

  const dispatch = useDispatch();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(logoPulseAnim, {
          toValue: 1.06,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(logoPulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  const handleLogin = async (loginEmail, loginPass) => {
    const targetEmail = loginEmail || email;
    const targetPassword = loginPass || password;

    if (!targetEmail || !targetPassword) {
      setErrorMessage('Por favor ingrese su correo electrónico y contraseña.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await authService.login({
        email: targetEmail.trim(),
        password: targetPassword,
      });

      if (response.success && response.token) {
        setAuthToken(response.token);
        dispatch(login({ user: response.user, token: response.token }));
        navigation.navigate('Home');
      } else {
        setErrorMessage(response.message || 'Error al iniciar sesión');
      }
    } catch (error) {
      setErrorMessage(error.message || 'No se pudo iniciar sesión. Intente nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = (role) => {
    if (role === 'admin') {
      setEmail('admin@botica.com');
      setPassword('123456');
      handleLogin('admin@botica.com', '123456');
    } else {
      setEmail('farmaceutico@botica.com');
      setPassword('123456');
      handleLogin('farmaceutico@botica.com', '123456');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Background Accents */}
        <View style={[styles.decorCircle, styles.circleTopRight]} />
        <View style={[styles.decorCircle, styles.circleBottomLeft]} />

        <Animated.View
          style={[
            styles.cardContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Header Section */}
          <View style={styles.headerContainer}>
            <Animated.View
              style={[
                styles.logoContainer,
                { transform: [{ scale: logoPulseAnim }] },
              ]}
            >
              <View style={styles.logoBackground}>
                <Avatar.Icon size={58} icon="medical-bag" color="#FFFFFF" style={styles.logoIcon} />
              </View>
            </Animated.View>

            <Text style={styles.title}>Boticas San Juan</Text>
            <Text style={styles.subtitle}>Gestión Farmacéutica y Atención Integral</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.welcomeText}>Iniciar Sesión</Text>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <IconButton icon="alert-circle" size={20} iconColor={COLORS.error} style={styles.errorIcon} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <TextInput
              label="Correo Electrónico"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setErrorMessage('');
              }}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              left={<TextInput.Icon icon="email-outline" color={COLORS.primary} />}
              style={styles.input}
              outlineColor="#E2E8F0"
              activeOutlineColor={COLORS.primary}
            />

            <TextInput
              label="Contraseña"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setErrorMessage('');
              }}
              secureTextEntry={!showPassword}
              mode="outlined"
              autoCapitalize="none"
              left={<TextInput.Icon icon="lock-outline" color={COLORS.primary} />}
              right={
                <TextInput.Icon
                  icon={showPassword ? 'eye-off' : 'eye'}
                  onPress={() => setShowPassword(!showPassword)}
                  color={COLORS.textSecondary}
                />
              }
              style={styles.input}
              outlineColor="#E2E8F0"
              activeOutlineColor={COLORS.primary}
            />

            <Button
              mode="contained"
              onPress={() => handleLogin()}
              loading={isLoading}
              disabled={isLoading}
              buttonColor={COLORS.primary}
              style={styles.loginBtn}
              contentStyle={styles.btnContent}
              labelStyle={styles.btnLabel}
            >
              {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
            </Button>

            {/* Quick Demo Fill Buttons */}
            <View style={styles.demoSection}>
              <Text style={styles.demoTitle}>Acceso Rápido para Demostración</Text>
              <View style={styles.demoButtonsRow}>
                <TouchableOpacity
                  style={[styles.demoChip, { backgroundColor: COLORS.accentLight }]}
                  onPress={() => handleQuickDemoLogin('admin')}
                  disabled={isLoading}
                >
                  <Text style={[styles.demoChipText, { color: COLORS.accent }]}>
                    👤 Admin (demo)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.demoChip, { backgroundColor: COLORS.secondaryLight }]}
                  onPress={() => handleQuickDemoLogin('farmaceutico')}
                  disabled={isLoading}
                >
                  <Text style={[styles.demoChipText, { color: COLORS.secondary }]}>
                    💊 Farmacéutico (demo)
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Register Link */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerPrompt}>¿No tienes una cuenta registrada? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.registerLink}>Crear Cuenta</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.backToLanding}
              onPress={() => navigation.navigate('Landing')}
            >
              <Text style={styles.backToLandingText}>← Volver a la página principal</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F9F5',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 200,
    opacity: 0.15,
  },
  circleTopRight: {
    top: -80,
    right: -80,
    width: 250,
    height: 250,
    backgroundColor: COLORS.primary,
  },
  circleBottomLeft: {
    bottom: -60,
    left: -60,
    width: 220,
    height: 220,
    backgroundColor: COLORS.secondary,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoContainer: {
    marginBottom: 12,
  },
  logoBackground: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 4,
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  logoIcon: {
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.errorLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginBottom: 14,
  },
  errorIcon: {
    margin: 0,
    marginRight: 6,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  input: {
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
  },
  loginBtn: {
    borderRadius: 12,
    marginTop: 6,
    elevation: 4,
  },
  btnContent: {
    paddingVertical: 8,
  },
  btnLabel: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  demoSection: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    alignItems: 'center',
  },
  demoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  demoButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  demoChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    flex: 1,
    alignItems: 'center',
  },
  demoChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  registerPrompt: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  registerLink: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  backToLanding: {
    marginTop: 16,
    alignItems: 'center',
  },
  backToLandingText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});