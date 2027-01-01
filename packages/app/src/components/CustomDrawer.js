import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import {
  Cross,
  LayoutDashboard,
  ShoppingCart,
  Pill,
  FileText,
  Truck,
  BarChart3,
  User,
  Globe,
  Store,
  Home,
  Info,
  Phone,
  LogOut,
  LogIn,
} from 'lucide-react-native';
import { logout } from '../store/slices/authSlice';
import { setAuthToken } from '../services/api';
import { COLORS } from '../constants';
import {
  ADMIN_MENU_GROUPS,
  ADMIN_PUBLIC_LINKS,
  CLIENT_MENU_GROUPS,
  PUBLIC_MENU_GROUPS,
  ROLE_META,
} from '../constants/adminMenu';

const ICON_MAP = {
  LayoutDashboard,
  ShoppingCart,
  Pill,
  FileText,
  Truck,
  BarChart3,
  User,
  Globe,
  Store,
  Home,
  Info,
  Phone,
};

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'BS';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function CustomDrawer({ navigation, state }) {
  const { user, isAuthenticated } = useSelector((authState) => authState.auth);
  const { items: cartItems } = useSelector((cartState) => cartState.cart);
  const dispatch = useDispatch();

  const activeRouteName = state?.routes[state?.index]?.name;

  const menuGroups = !isAuthenticated
    ? PUBLIC_MENU_GROUPS
    : user?.rol === 'cliente'
      ? CLIENT_MENU_GROUPS
      : [...ADMIN_MENU_GROUPS, ADMIN_PUBLIC_LINKS];

  const roleInfo = user?.rol ? ROLE_META[user.rol] || ROLE_META.cliente : null;

  const handleLogout = () => {
    setAuthToken(null);
    dispatch(logout());
    navigation.navigate('Login');
  };

  return (
    <View style={styles.container}>
      {/* Brand Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Cross size={20} color="#FFFFFF" strokeWidth={2.5} />
          </View>
          <View style={styles.brandTextWrap}>
            <Text style={styles.brandTitle} numberOfLines={1}>
              Boticas San Juan
            </Text>
            <Text style={styles.brandSubtitle} numberOfLines={1}>
              Sistema Farmacéutico
            </Text>
          </View>
        </View>

        {isAuthenticated && user && (
          <View style={styles.userCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(user.nombre)}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName} numberOfLines={1}>
                {user.nombre}
              </Text>
              <Text style={styles.userEmail} numberOfLines={1}>
                {user.email}
              </Text>
              {roleInfo && (
                <View style={[styles.roleBadge, { backgroundColor: roleInfo.bg }]}>
                  <Text style={[styles.roleText, { color: roleInfo.color }]}>
                    {roleInfo.label}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Grouped Navigation */}
      <ScrollView
        style={styles.navScroll}
        contentContainerStyle={styles.navContent}
        showsVerticalScrollIndicator={false}
      >
        {menuGroups.map((group, groupIndex) => (
          <View
            key={group.id}
            style={[
              styles.group,
              groupIndex > 0 && styles.groupSpacing,
              group.id === 'publico' && isAuthenticated && user?.rol !== 'cliente'
                ? styles.publicGroupDivider
                : null,
            ]}
          >
            <Text style={styles.groupLabel}>{group.label}</Text>
            {group.items.map((item) => {
              const isActive = activeRouteName === item.name;
              const IconComponent = ICON_MAP[item.icon] || LayoutDashboard;
              const showCartBadge = item.name === 'Sales' && cartItems.length > 0;

              return (
                <TouchableOpacity
                  key={item.name}
                  style={[styles.navItem, isActive && styles.navItemActive]}
                  onPress={() => navigation.navigate(item.name)}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected: isActive }}
                >
                  <IconComponent
                    size={19}
                    color={isActive ? COLORS.primary : COLORS.textSecondary}
                    strokeWidth={isActive ? 2.3 : 1.9}
                  />
                  <Text
                    style={[styles.navText, isActive && styles.navTextActive]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                  {showCartBadge && (
                    <View
                      style={styles.cartBadge}
                      accessibilityLabel={`${cartItems.length} productos en el carrito`}
                    >
                      <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </ScrollView>

      {/* Footer / Auth Action */}
      <View style={styles.footer}>
        {isAuthenticated ? (
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Cerrar sesión"
          >
            <LogOut size={18} color={COLORS.error} strokeWidth={2.1} />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Iniciar sesión"
          >
            <LogIn size={18} color="#FFFFFF" strokeWidth={2.1} />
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
    backgroundColor: COLORS.surface,
    borderRightWidth: 1,
    borderRightColor: COLORS.cardBorder,
  },
  header: {
    backgroundColor: COLORS.primaryDark,
    paddingTop: 40,
    paddingBottom: 18,
    paddingHorizontal: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTextWrap: {
    marginLeft: 12,
    flex: 1,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  brandSubtitle: {
    fontSize: 12,
    color: 'rgba(220, 252, 231, 0.85)',
    marginTop: 1,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  userInfo: {
    marginLeft: 10,
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  userEmail: {
    fontSize: 12,
    color: 'rgba(220, 252, 231, 0.82)',
    marginTop: 1,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 6,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  navScroll: {
    flex: 1,
  },
  navContent: {
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  group: {
    gap: 2,
  },
  groupSpacing: {
    marginTop: 18,
  },
  publicGroupDivider: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  groupLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 12,
  },
  navItemActive: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  navText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    flex: 1,
  },
  navTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  cartBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    backgroundColor: COLORS.surface,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: COLORS.errorLight,
    gap: 8,
  },
  logoutText: {
    color: COLORS.error,
    fontSize: 14,
    fontWeight: '700',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    gap: 8,
  },
  loginText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
