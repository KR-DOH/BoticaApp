import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Avatar, Button, Card, TextInput, IconButton, Divider } from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';
import { logout, updateUser } from '../store/slices/authSlice';
import { authService } from '../services/api';
import { COLORS } from '../constants';

export default function ProfileScreen({ navigation }) {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [isEditing, setIsEditing] = useState(false);
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [direccion, setDireccion] = useState(user?.direccion || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await authService.updateProfile({ nombre, telefono, direccion });
      if (res.success && res.user) {
        dispatch(updateUser(res.user));
        setIsEditing(false);
        Alert.alert('Éxito', 'Perfil actualizado correctamente');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'No se pudo actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Cerrar Sesión', '¿Está seguro de salir de su cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar Sesión',
        style: 'destructive',
        onPress: () => {
          dispatch(logout());
          navigation.navigate('Login');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Profile Banner */}
      <View style={styles.header}>
        <Avatar.Icon
          size={76}
          icon="account"
          style={styles.avatar}
          color="#FFFFFF"
        />
        <Text style={styles.userName}>{user ? user.nombre : 'Usuario Invitado'}</Text>
        <Text style={styles.userEmail}>{user ? user.email : 'invitado@botica.com'}</Text>
        <View style={styles.roleChip}>
          <Text style={styles.roleText}>{user ? user.rol.toUpperCase() : 'CLIENTE'}</Text>
        </View>
      </View>

      {/* Account Info Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Información de la Cuenta</Text>
            <IconButton
              icon={isEditing ? 'close' : 'pencil'}
              size={20}
              iconColor={COLORS.primary}
              onPress={() => setIsEditing(!isEditing)}
            />
          </View>

          {isEditing ? (
            <View style={styles.editForm}>
              <TextInput
                label="Nombre Completo"
                value={nombre}
                onChangeText={setNombre}
                mode="outlined"
                style={styles.input}
              />
              <TextInput
                label="Teléfono"
                value={telefono}
                onChangeText={setTelefono}
                mode="outlined"
                keyboardType="phone-pad"
                style={styles.input}
              />
              <TextInput
                label="Dirección"
                value={direccion}
                onChangeText={setDireccion}
                mode="outlined"
                style={styles.input}
              />
              <Button
                mode="contained"
                onPress={handleSave}
                loading={saving}
                buttonColor={COLORS.primary}
                style={styles.saveBtn}
              >
                Guardar Cambios
              </Button>
            </View>
          ) : (
            <View style={styles.infoList}>
              <View style={styles.infoRow}>
                <Avatar.Icon size={32} icon="card-account-details-outline" style={styles.infoIcon} color={COLORS.primary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Nombre Completo</Text>
                  <Text style={styles.infoVal}>{user?.nombre || 'N/A'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Avatar.Icon size={32} icon="email-outline" style={styles.infoIcon} color={COLORS.primary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Correo Electrónico</Text>
                  <Text style={styles.infoVal}>{user?.email || 'N/A'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Avatar.Icon size={32} icon="phone-outline" style={styles.infoIcon} color={COLORS.primary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Teléfono de Contacto</Text>
                  <Text style={styles.infoVal}>{user?.telefono || 'No registrado'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Avatar.Icon size={32} icon="map-marker-outline" style={styles.infoIcon} color={COLORS.primary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Dirección</Text>
                  <Text style={styles.infoVal}>{user?.direccion || 'No registrada'}</Text>
                </View>
              </View>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* System Security & Role Permissions */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Seguridad y Nivel de Acceso</Text>
          <View style={styles.securityRow}>
            <Text style={styles.securityLabel}>Rol Asignado:</Text>
            <Text style={styles.securityVal}>{user?.rol?.toUpperCase() || 'CLIENTE'}</Text>
          </View>
          <View style={styles.securityRow}>
            <Text style={styles.securityLabel}>Autenticación:</Text>
            <Text style={styles.securityVal}>JWT Token Seguro (7 días)</Text>
          </View>
          <View style={styles.securityRow}>
            <Text style={styles.securityLabel}>Módulos Habilitados:</Text>
            <Text style={styles.securityVal}>Catálogo, POS, Recetas, Proveedores, Reportes</Text>
          </View>
        </Card.Content>
      </Card>

      {/* Logout Action */}
      <View style={styles.logoutContainer}>
        <Button
          mode="outlined"
          textColor={COLORS.error}
          icon="logout"
          onPress={handleLogout}
          style={styles.logoutBtn}
        >
          Cerrar Sesión Segura
        </Button>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 30,
    paddingBottom: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatar: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    marginBottom: 10,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  userEmail: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  roleChip: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 8,
  },
  roleText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  card: {
    marginHorizontal: 14,
    marginTop: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  infoList: {
    marginTop: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  infoIcon: {
    backgroundColor: COLORS.primaryLight,
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  infoVal: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  editForm: {
    marginTop: 10,
  },
  input: {
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  saveBtn: {
    borderRadius: 10,
    marginTop: 6,
  },
  securityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  securityLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  securityVal: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    maxWidth: '55%',
    textAlign: 'right',
  },
  logoutContainer: {
    padding: 20,
    marginTop: 10,
  },
  logoutBtn: {
    borderColor: COLORS.error,
    borderRadius: 12,
  },
  bottomSpacer: {
    height: 40,
  },
});
