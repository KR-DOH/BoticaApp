import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Avatar, IconButton, Divider } from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { COLORS } from '../constants';

const publicNavigationItems = [
  { name: 'Landing', label: 'Inicio', icon: 'home-outline' },
  { name: 'PublicCatalog', label: 'Catálogo de productos', icon: 'pill' },
  { name: 'About', label: 'Nosotros', icon: 'information-outline' },
  { name: 'Contact', label: 'Contacto', icon: 'phone-outline' },
];

const clientNavigationItems = [
  { name: 'Home', label: 'Mi inicio', icon: 'view-dashboard-outline' },
  { name: 'PublicCatalog', label: 'Catálogo de productos', icon: 'pill' },
  { name: 'Sales', label: 'Mis compras', icon: 'cart-outline' },
  { name: 'Recipes', label: 'Mis recetas', icon: 'file-document-outline' },
  { name: 'Profile', label: 'Mi perfil', icon: 'account-circle-outline' },
];

const staffNavigationItems = [
  { name: 'Home', label: 'Dashboard Principal', icon: 'view-dashboard-outline' },
  { name: 'Products', label: 'Catálogo e Inventario', icon: 'pill' },
  { name: 'Sales', label: 'Punto de Venta (POS)', icon: 'cart-outline' },
  { name: 'Recipes', label: 'Recetas Médicas', icon: 'file-document-outline' },
  { name: 'Suppliers', label: 'Proveedores', icon: 'truck-delivery-outline' },
  { name: 'Reports', label: 'Reportes y Analítica', icon: 'chart-box-outline' },
  { name: 'Landing', label: 'Portal Informativo', icon: 'web' },
  { name: 'Profile', label: 'Mi Perfil', icon: 'account-circle-outline' },
];

export default function CustomDrawer({ navigation, state }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { items: cartItems } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const activeRouteName = state?.routes[state?.index]?.name;
  const navigationItems = !isAuthenticated
    ? publicNavigationItems
    : user?.rol === 'cliente'
      ? clientNavigationItems
      : staffNavigationItems;

  const handleLogout = () => {
    dispatch(logout());
    navigation.navigate('Login');
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return COLORS.accent;
      case 'farmaceutico':
        return COLORS.secondary;
      default:
        return COLORS.primary;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Profile Section */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Avatar.Icon
            size={56}
            icon={isAuthenticated ? 'account' : 'medical-bag'}
            style={styles.avatar}
            color="#FFFFFF"
          />
          <View style={styles.userInfo}>
            <Text style={styles.userName} numberOfLines={1}>
              {user ? user.nombre : 'Boticas San Juan'}
            </Text>
            <Text style={styles.userEmail} numberOfLines={1}>
              {user ? user.email : 'Sistema Farmacéutico'}
            </Text>
            {user && (
              <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(user.rol) }]}>
                <Text style={styles.roleText}>
                  {user.rol ? user.rol.toUpperCase() : 'INVITADO'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Navigation Items */}
      <ScrollView style={styles.navList} showsVerticalScrollIndicator={false}>
        {navigationItems.map((item) => {
          const isActive = activeRouteName === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.navItem, isActive && styles.navItemActive]}
              onPress={() => navigation.navigate(item.name)}
              activeOpacity={0.7}
            >
              <IconButton
                icon={item.icon}
                size={22}
                iconColor={isActive ? COLORS.primary : COLORS.textSecondary}
                style={styles.navIcon}
              />
              <Text style={[styles.navText, isActive && styles.navTextActive]}>
                {item.label}
              </Text>
              {item.name === 'Sales' && cartItems.length > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Footer / Auth Action */}
      <View style={styles.footer}>
        <Divider style={styles.divider} />
        {isAuthenticated ? (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <IconButton icon="logout" size={20} iconColor={COLORS.error} />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <IconButton icon="login" size={20} iconColor={COLORS.primary} />
            <Text style={styles.loginText}>Iniciar Sesión</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 50,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  userInfo: {
    marginLeft: 14,
    flex: 1,
  },
  userName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  userEmail: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 6,
  },
  roleText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  navList: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginVertical: 3,
  },
  navItemActive: {
    backgroundColor: COLORS.primaryLight,
  },
  navIcon: {
    margin: 0,
    marginRight: 10,
  },
  navText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  navTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  cartBadge: {
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  footer: {
    padding: 16,
    paddingBottom: 24,
  },
  divider: {
    marginBottom: 12,
    backgroundColor: '#E2E8F0',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  logoutText: {
    color: COLORS.error,
    fontSize: 14,
    fontWeight: '700',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  loginText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
});
