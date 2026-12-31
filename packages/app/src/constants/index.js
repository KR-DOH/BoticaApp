export const COLORS = {
  primary: '#15803D', // Verde farmacia accesible (WCAG AA/AAA)
  primaryDark: '#14532D',
  primaryLight: '#DCFCE7',
  secondary: '#0369A1', // Azul clínico de confianza
  secondaryDark: '#075985',
  secondaryLight: '#E0F2FE',
  accent: '#0369A1', // Acento coherente con identidad clínica
  accentLight: '#E0F2FE',
  background: '#F4FBF6', // Fondo limpio y sereno
  surface: '#FFFFFF', // Superficie blanca
  surfaceVariant: '#E8F0F1',
  text: '#14532D', // Texto principal de alto contraste
  textSecondary: '#475569', // Texto secundario legible (Slate 600)
  textMuted: '#64748B',
  border: '#BBF7D0',
  
  // Estados y alertas
  success: '#15803D', // Verde éxito accesible
  successLight: '#DCFCE7',
  error: '#DC2626', // Rojo error accesible
  errorLight: '#FEE2E2',
  warning: '#B45309', // Ámbar de alto contraste
  warningLight: '#FEF3C7',
  info: '#0369A1', // Azul información
  infoLight: '#E0F2FE',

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
  gradientPrimary: ['#14532D', '#15803D', '#0369A1'],
  gradientSuccess: ['#15803D', '#14532D'],
  gradientWarning: ['#B45309', '#92400E'],
  gradientDanger: ['#DC2626', '#B91C1C'],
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