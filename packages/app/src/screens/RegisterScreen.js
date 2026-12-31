import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { TextInput, Button, Checkbox, IconButton } from 'react-native-paper';
import { authService, setAuthToken } from '../services/api';
import { useDispatch } from 'react-redux';
import { login } from '../store/slices/authSlice';
import { COLORS } from '../constants';

export default function RegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    direccion: '',
    password: '',
    confirmPassword: '',
    rol: 'cliente',
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const dispatch = useDispatch();

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleRegister = async () => {
    const { nombre, email, password, confirmPassword, telefono, direccion, rol } = formData;

    if (!nombre.trim() || !email.trim() || !password) {
      setError('Por favor complete todos los campos obligatorios (*)');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (!acceptTerms) {
      setError('Debe aceptar los términos y condiciones');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await authService.register({
        nombre: nombre.trim(),
        email: email.trim().toLowerCase(),
        password,
        telefono,
        direccion,
        rol,
      });

      if (res.success && res.token) {
        setAuthToken(res.token);
        dispatch(login({ user: res.user, token: res.token }));
        navigation.navigate('Home');
      } else {
        navigation.navigate('Login');
      }
    } catch (err) {
      setError(err.message || 'Error al registrar usuario');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Crear Cuenta</Text>
            <Text style={styles.subtitle}>Únete a la plataforma de Boticas San Juan</Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <IconButton icon="alert-circle" size={20} iconColor={COLORS.error} style={styles.errorIcon} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TextInput
            label="Nombre Completo *"
            value={formData.nombre}
            onChangeText={(val) => handleChange('nombre', val)}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="account-outline" color={COLORS.primary} />}
          />

          <TextInput
            label="Correo Electrónico *"
            value={formData.email}
            onChangeText={(val) => handleChange('email', val)}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            left={<TextInput.Icon icon="email-outline" color={COLORS.primary} />}
          />

          <View style={styles.row}>
            <TextInput
              label="Teléfono"
              value={formData.telefono}
              onChangeText={(val) => handleChange('telefono', val)}
              mode="outlined"
              keyboardType="phone-pad"
              style={[styles.input, styles.halfInput]}
              left={<TextInput.Icon icon="phone-outline" color={COLORS.primary} />}
            />
            <TextInput
              label="Dirección"
              value={formData.direccion}
              onChangeText={(val) => handleChange('direccion', val)}
              mode="outlined"
              style={[styles.input, styles.halfInput]}
              left={<TextInput.Icon icon="map-marker-outline" color={COLORS.primary} />}
            />
          </View>

          <View style={styles.row}>
            <TextInput
              label="Contraseña *"
              value={formData.password}
              onChangeText={(val) => handleChange('password', val)}
              mode="outlined"
              secureTextEntry
              style={[styles.input, styles.halfInput]}
              left={<TextInput.Icon icon="lock-outline" color={COLORS.primary} />}
            />
            <TextInput
              label="Confirmar *"
              value={formData.confirmPassword}
              onChangeText={(val) => handleChange('confirmPassword', val)}
              mode="outlined"
              secureTextEntry
              style={[styles.input, styles.halfInput]}
              left={<TextInput.Icon icon="lock-check-outline" color={COLORS.primary} />}
            />
          </View>

          <Text style={styles.roleLabel}>Tipo de Cuenta / Rol:</Text>
          <View style={styles.rolesRow}>
            {['cliente', 'farmaceutico'].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleChip, formData.rol === r && styles.roleChipActive]}
                onPress={() => handleChange('rol', r)}
              >
                <Text style={[styles.roleChipText, formData.rol === r && styles.roleChipTextActive]}>
                  {r === 'cliente' ? '👤 Cliente' : '💊 Farmacéutico'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.termsRow}>
            <Checkbox
              status={acceptTerms ? 'checked' : 'unchecked'}
              onPress={() => setAcceptTerms(!acceptTerms)}
              color={COLORS.primary}
            />
            <Text style={styles.termsText}>
              Acepto los términos del servicio y políticas de privacidad farmacéutica.
            </Text>
          </View>

          <Button
            mode="contained"
            onPress={handleRegister}
            loading={isLoading}
            disabled={isLoading}
            buttonColor={COLORS.primary}
            style={styles.registerBtn}
            contentStyle={styles.btnContent}
          >
            {isLoading ? 'Registrando...' : 'Registrar Cuenta'}
          </Button>

          <View style={styles.loginLinkRow}>
            <Text style={styles.loginPrompt}>¿Ya tienes una cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Iniciar Sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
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
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  roleLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 6,
  },
  rolesRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  roleChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  roleChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  roleChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  roleChipTextActive: {
    color: COLORS.primary,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  termsText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
    marginLeft: 6,
  },
  registerBtn: {
    borderRadius: 12,
    marginTop: 8,
  },
  btnContent: {
    paddingVertical: 8,
  },
  loginLinkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  loginPrompt: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  loginLink: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
});