export const COLORS = {
  primary: '#00A86B', // Verde farmacia profesional (Emerald)
  primaryDark: '#007A4D',
  primaryLight: '#E8F8F2',
  secondary: '#007BFF', // Azul confiable (Royal Blue)
  secondaryDark: '#0056B3',
  secondaryLight: '#E3F2FD',
  accent: '#FF6B35', // Naranja coral para destacar
  accentLight: '#FFF0EA',
  background: '#F8F9FA', // Fondo claro y limpio
  surface: '#FFFFFF', // Superficie blanca
  surfaceVariant: '#F1F5F9',
  text: '#1E293B', // Texto oscuro pizarra (Slate 800)
  textSecondary: '#64748B', // Texto secundario (Slate 500)
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  
  // Estados y alertas
  success: '#10B981', // Verde éxito
  successLight: '#D1FAE5',
  error: '#EF4444', // Rojo error
  errorLight: '#FEE2E2',
  warning: '#F59E0B', // Ámbar advertencia
  warningLight: '#FEF3C7',
  info: '#3B82F6', // Azul información
  infoLight: '#DBEAFE',

  // Colores adicionales para UI moderna y decorativa
  teal: '#0D9488',
  tealLight: '#CCFBF1',
  orange: '#F97316',
  pink: '#EC4899',
  pinkLight: '#FCE7F3',
  purple: '#8B5CF6',
  purpleLight: '#EDE9FE',
  indigo: '#6366F1',
  indigoLight: '#E0E7FF',
  
  // Neutros
  lightBlue: '#E3F2FD',
  lightGreen: '#E8F5E9',
  lightGray: '#F1F5F9',
  mediumGray: '#CBD5E1',
  darkGray: '#475569',
  dark: '#0F172A',
  
  // Gradientes
  gradientPrimary: ['#00A86B', '#007BFF'],
  gradientSuccess: ['#10B981', '#059669'],
  gradientWarning: ['#F59E0B', '#D97706'],
  gradientDanger: ['#EF4444', '#DC2626'],
  gradientDark: ['#1E293B', '#0F172A'],

  // Tarjetas y elevación
  cardBg: '#FFFFFF',
  cardBorder: '#E2E8F0',
  
  // Sombras
  shadowLight: 'rgba(0, 0, 0, 0.05)',
  shadowMedium: 'rgba(0, 0, 0, 0.1)',
  shadowDark: 'rgba(0, 0, 0, 0.2)',
};

export const TYPOGRAPHY = {
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    display: 38,
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 9999,
};

export const API_BASE_URL = 'http://localhost:3000';
export const API_BASE_URL_ANDROID = 'http://10.0.2.2:3000';

export const ROUTES = {
  LANDING: 'Landing',
  LOGIN: 'Login',
  REGISTER: 'Register',
  HOME: 'Home',
  PRODUCTS: 'Products',
  SALES: 'Sales',
  RECIPES: 'Recipes',
  SUPPLIERS: 'Suppliers',
  REPORTS: 'Reports',
  PROFILE: 'Profile',
};