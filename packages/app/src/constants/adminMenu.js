import { COLORS } from './index';

export const ADMIN_MENU_GROUPS = [
  {
    id: 'operaciones',
    label: 'Operaciones',
    items: [
      { name: 'Home', label: 'Panel Principal', icon: 'LayoutDashboard' },
      { name: 'Sales', label: 'Punto de Venta (POS)', icon: 'ShoppingCart' },
    ],
  },
  {
    id: 'inventario',
    label: 'Inventario y Salud',
    items: [
      { name: 'Products', label: 'Catálogo e Inventario', icon: 'Pill' },
      { name: 'Recipes', label: 'Recetas Médicas', icon: 'FileText' },
      { name: 'Suppliers', label: 'Proveedores', icon: 'Truck' },
    ],
  },
  {
    id: 'gestion',
    label: 'Gestión',
    items: [
      { name: 'Reports', label: 'Reportes y Analítica', icon: 'BarChart3' },
      { name: 'Profile', label: 'Mi Perfil', icon: 'User' },
    ],
  },
];

export const ADMIN_PUBLIC_LINKS = {
  id: 'publico',
  label: 'Sitio Público',
  items: [
    { name: 'Landing', label: 'Portal Informativo', icon: 'Globe' },
    { name: 'PublicCatalog', label: 'Catálogo Público', icon: 'Store' },
  ],
};

export const CLIENT_MENU_GROUPS = [
  {
    id: 'cliente',
    label: 'Mi Cuenta',
    items: [
      { name: 'Home', label: 'Mi Inicio', icon: 'LayoutDashboard' },
      { name: 'PublicCatalog', label: 'Catálogo de Productos', icon: 'Pill' },
      { name: 'Sales', label: 'Mis Compras', icon: 'ShoppingCart' },
      { name: 'Recipes', label: 'Mis Recetas', icon: 'FileText' },
      { name: 'Profile', label: 'Mi Perfil', icon: 'User' },
    ],
  },
];

export const PUBLIC_MENU_GROUPS = [
  {
    id: 'publico',
    label: 'Boticas San Juan',
    items: [
      { name: 'Landing', label: 'Inicio', icon: 'Home' },
      { name: 'PublicCatalog', label: 'Catálogo de Productos', icon: 'Pill' },
      { name: 'About', label: 'Nosotros', icon: 'Info' },
      { name: 'Contact', label: 'Contacto', icon: 'Phone' },
    ],
  },
];

export const ROLE_META = {
  admin: {
    label: 'ADMINISTRADOR',
    bg: COLORS.secondaryLight,
    color: COLORS.secondaryDark,
  },
  farmaceutico: {
    label: 'FARMACÉUTICO',
    bg: COLORS.primaryLight,
    color: COLORS.primaryDark,
  },
  cliente: {
    label: 'CLIENTE',
    bg: COLORS.tealLight,
    color: '#0F766E',
  },
};
