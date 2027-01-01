import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Avatar, Button, TextInput } from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';
import { logout, updateUser } from '../store/slices/authSlice';
import { authService, setAuthToken } from '../services/api';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../constants';

const getInitials = (name) => {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
};

export default function ProfileScreen({ navigation }) {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [isEditing, setIsEditing] = useState(false);
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [direccion, setDireccion] = useState(user?.direccion || '');
  const [saving, setSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);

  const handleToggleEdit = () => {
    if (isEditing) {
      setNombre(user?.nombre || '');
      setTelefono(user?.telefono || '');
      setDireccion(user?.direccion || '');
    }
    setProfileMessage(null);
    setIsEditing(!isEditing);
  };

  const handleSave = async () => {
    if (!nombre.trim()) {
      setProfileMessage({ type: 'error', text: 'El nombre completo es obligatorio.' });
      return;
    }

    try {
      setSaving(true);
      setProfileMessage(null);
      const res = await authService.updateProfile({ nombre, telefono, direccion });
      if (res.success && res.user) {
        dispatch(updateUser(res.user));
        setIsEditing(false);
        setProfileMessage({ type: 'success', text: 'Perfil actualizado correctamente.' });
        Alert.alert('Éxito', 'Perfil actualizado correctamente');
      }
    } catch (err) {
      const msg = err.message || 'No se pudo actualizar el perfil';
      setProfileMessage({ type: 'error', text: msg });
      Alert.alert('Error', msg);
    } finally {
      setSaving(false);
    }
  };

  const [savingPassword, setSavingPassword] = useState(false);

  const handlePasswordSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({
        type: 'error',
        text: 'Complete todos los campos de contraseña para continuar.',
      });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage({
        type: 'error',
        text: 'La nueva contraseña debe tener al menos 6 caracteres.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: 'error',
        text: 'La confirmación no coincide con la nueva contraseña.',
      });
      return;
    }

    try {
      setSavingPassword(true);
      setPasswordMessage(null);
      const res = await authService.updateProfile({ currentPassword, newPassword });
      if (res.success) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordMessage({
          type: 'success',
          text: 'Contraseña actualizada correctamente.',
        });
      }
    } catch (err) {
      setPasswordMessage({
        type: 'error',
        text: err?.message || 'No se pudo actualizar la contraseña.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const performLogout = () => {
    setAuthToken(null);
    dispatch(logout());
    navigation.navigate('Login');
  };

  const handleLogout = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function') {
      if (window.confirm('¿Está seguro de salir de su cuenta?')) {
        performLogout();
      }
      return;
    }

    Alert.alert('Cerrar Sesión', '¿Está seguro de salir de su cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar Sesión',
        style: 'destructive',
        onPress: performLogout,
      },
    ]);
  };

  const roleLabel = user?.rol ? user.rol.toUpperCase() : 'CLIENTE';
  const initials = getInitials(user?.nombre);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.innerWrapper}>
        {/* Identity Header */}
        <View style={styles.headerCard}>
          <View style={styles.identityRow}>
            {initials ? (
              <Avatar.Text
                size={68}
                label={initials}
                style={styles.avatar}
                color={COLORS.surface}
                labelStyle={styles.avatarLabel}
              />
            ) : (
              <Avatar.Icon
                size={68}
                icon="account"
                style={styles.avatar}
                color={COLORS.surface}
              />
            )}

            <View style={styles.identityCopy}>
              <Text style={styles.userName}>{user ? user.nombre : 'Usuario Invitado'}</Text>
              <Text style={styles.userEmail}>{user ? user.email : 'invitado@botica.com'}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{roleLabel}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Profile Information Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.cardTitle}>Información de la Cuenta</Text>
              <Text style={styles.cardSubtitle}>Datos personales y de contacto registrados</Text>
            </View>
            <Button
              mode={isEditing ? 'text' : 'outlined'}
              icon={isEditing ? 'close' : 'pencil-outline'}
              textColor={isEditing ? COLORS.textSecondary : COLORS.primary}
              onPress={handleToggleEdit}
              style={isEditing ? styles.textActionBtn : styles.editActionBtn}
              compact
            >
              {isEditing ? 'Cancelar' : 'Editar'}
            </Button>
          </View>

          {profileMessage && (
            <View
              style={[
                styles.feedbackBanner,
                profileMessage.type === 'success' ? styles.feedbackSuccess : styles.feedbackError,
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  profileMessage.type === 'success'
                    ? styles.feedbackTextSuccess
                    : styles.feedbackTextError,
                ]}
              >
                {profileMessage.text}
              </Text>
            </View>
          )}

          {isEditing ? (
            <View style={styles.formSection}>
              <TextInput
                label="Nombre Completo"
                value={nombre}
                onChangeText={setNombre}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.text}
                style={styles.input}
              />
              <TextInput
                label="Teléfono"
                value={telefono}
                onChangeText={setTelefono}
                mode="outlined"
                keyboardType="phone-pad"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.text}
                style={styles.input}
              />
              <TextInput
                label="Dirección"
                value={direccion}
                onChangeText={setDireccion}
                mode="outlined"
                outlineColor={COLORS.cardBorder}
                activeOutlineColor={COLORS.primary}
                textColor={COLORS.text}
                style={styles.input}
              />
              <Button
                mode="contained"
                onPress={handleSave}
                loading={saving}
                disabled={saving}
                buttonColor={COLORS.primary}
                textColor={COLORS.surface}
                style={styles.primaryBtn}
                contentStyle={styles.btnContent}
                icon="content-save-outline"
              >
                Guardar Cambios
              </Button>
            </View>
          ) : (
            <View style={styles.infoList}>
              <View style={styles.infoRow}>
                <View style={styles.infoIconBox}>
                  <Avatar.Icon size={24} icon="card-account-details-outline" style={styles.transparentBg} color={COLORS.primary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Nombre Completo</Text>
                  <Text style={styles.infoVal}>{user?.nombre || 'N/A'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoIconBox}>
                  <Avatar.Icon size={24} icon="email-outline" style={styles.transparentBg} color={COLORS.primary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Correo Electrónico</Text>
                  <Text style={styles.infoVal}>{user?.email || 'N/A'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoIconBox}>
                  <Avatar.Icon size={24} icon="phone-outline" style={styles.transparentBg} color={COLORS.primary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Teléfono de Contacto</Text>
                  <Text style={styles.infoVal}>{user?.telefono || 'No registrado'}</Text>
                </View>
              </View>

              <View style={[styles.infoRow, styles.lastRow]}>
                <View style={styles.infoIconBox}>
                  <Avatar.Icon size={24} icon="map-marker-outline" style={styles.transparentBg} color={COLORS.primary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Dirección</Text>
                  <Text style={styles.infoVal}>{user?.direccion || 'No registrada'}</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Password Change Form Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.cardTitle}>Cambio de Contraseña</Text>
              <Text style={styles.cardSubtitle}>Actualice su clave de acceso periódicamente</Text>
            </View>
            <Button
              mode="text"
              icon={showPasswords ? 'eye-off-outline' : 'eye-outline'}
              textColor={COLORS.secondary}
              onPress={() => setShowPasswords(!showPasswords)}
              compact
            >
              {showPasswords ? 'Ocultar' : 'Mostrar'}
            </Button>
          </View>

          {passwordMessage && (
            <View
              style={[
                styles.feedbackBanner,
                passwordMessage.type === 'error' ? styles.feedbackError : styles.feedbackInfo,
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  passwordMessage.type === 'error'
                    ? styles.feedbackTextError
                    : styles.feedbackTextInfo,
                ]}
              >
                {passwordMessage.text}
              </Text>
            </View>
          )}

          <View style={styles.formSection}>
            <TextInput
              label="Contraseña actual"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              mode="outlined"
              secureTextEntry={!showPasswords}
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.text}
              style={styles.input}
            />
            <TextInput
              label="Nueva contraseña"
              value={newPassword}
              onChangeText={setNewPassword}
              mode="outlined"
              secureTextEntry={!showPasswords}
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.text}
              style={styles.input}
            />
            <TextInput
              label="Confirmar nueva contraseña"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              mode="outlined"
              secureTextEntry={!showPasswords}
              outlineColor={COLORS.cardBorder}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.text}
              style={styles.input}
            />
            <Button
              mode="outlined"
              onPress={handlePasswordSubmit}
              textColor={COLORS.primary}
              style={styles.secondaryActionBtn}
              contentStyle={styles.btnContent}
              icon="lock-reset"
            >
              Validar Cambio de Contraseña
            </Button>
          </View>
        </View>

        {/* System Security & Role Permissions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Seguridad y Nivel de Acceso</Text>
          <View style={styles.securityList}>
            <View style={styles.securityRow}>
              <Text style={styles.securityLabel}>Rol Asignado</Text>
              <Text style={styles.securityVal}>{roleLabel}</Text>
            </View>
            <View style={styles.securityRow}>
              <Text style={styles.securityLabel}>Autenticación</Text>
              <Text style={styles.securityVal}>JWT Token Seguro (7 días)</Text>
            </View>
            <View style={[styles.securityRow, styles.lastRow]}>
              <Text style={styles.securityLabel}>Módulos Habilitados</Text>
              <Text style={styles.securityVal}>Catálogo, POS, Recetas, Proveedores, Reportes</Text>
            </View>
          </View>
        </View>

        {/* Logout Action */}
        <View style={styles.logoutContainer}>
          <Button
            mode="outlined"
            textColor={COLORS.error}
            icon="logout"
            onPress={handleLogout}
            style={styles.logoutBtn}
            contentStyle={styles.btnContent}
          >
            Cerrar Sesión Segura
          </Button>
        </View>

        <View style={styles.bottomSpacer} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    alignItems: 'center',
  },
  innerWrapper: {
    width: '100%',
    maxWidth: 760,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: COLORS.primary,
    marginRight: SPACING.md,
  },
  avatarLabel: {
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    fontSize: TYPOGRAPHY.fontSize.xl,
  },
  identityCopy: {
    flex: 1,
  },
  userName: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.extrabold,
    color: COLORS.text,
  },
  userEmail: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.secondaryLight,
    paddingHorizontal: SPACING.md - 4,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.sm,
  },
  roleText: {
    color: COLORS.secondaryDark,
    fontSize: 11,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    letterSpacing: 0.4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sectionTitleWrap: {
    flex: 1,
  },
  cardTitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.text,
  },
  cardSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  editActionBtn: {
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
  },
  textActionBtn: {
    borderRadius: BORDER_RADIUS.sm,
  },
  feedbackBanner: {
    marginTop: SPACING.md - 4,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md - 4,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
  },
  feedbackSuccess: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.success,
  },
  feedbackError: {
    backgroundColor: COLORS.errorLight,
    borderColor: COLORS.error,
  },
  feedbackInfo: {
    backgroundColor: COLORS.infoLight,
    borderColor: COLORS.info,
  },
  feedbackText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    lineHeight: 18,
  },
  feedbackTextSuccess: {
    color: COLORS.primaryDark,
  },
  feedbackTextError: {
    color: COLORS.error,
  },
  feedbackTextInfo: {
    color: COLORS.secondaryDark,
  },
  infoList: {
    marginTop: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md - 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  lastRow: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  infoIconBox: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md - 4,
  },
  transparentBg: {
    backgroundColor: 'transparent',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  infoVal: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.text,
    marginTop: 2,
  },
  formSection: {
    marginTop: SPACING.md,
  },
  input: {
    marginBottom: SPACING.md - 4,
    backgroundColor: COLORS.surface,
  },
  primaryBtn: {
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.xs,
    elevation: 0,
  },
  secondaryActionBtn: {
    borderRadius: BORDER_RADIUS.md,
    borderColor: COLORS.primary,
    marginTop: SPACING.xs,
  },
  btnContent: {
    minHeight: 44,
  },
  securityList: {
    marginTop: SPACING.md - 4,
  },
  securityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
    gap: SPACING.md,
  },
  securityLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  securityVal: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.text,
    maxWidth: '58%',
    textAlign: 'right',
  },
  logoutContainer: {
    marginTop: SPACING.xs,
  },
  logoutBtn: {
    borderColor: COLORS.error,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
  },
  bottomSpacer: {
    height: SPACING.xl,
  },
});
