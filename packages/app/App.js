import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Provider, useDispatch } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { MD3LightTheme as DefaultTheme, PaperProvider } from 'react-native-paper';
import store from './src/store';
import CustomDrawer from './src/components/CustomDrawer';
import GlobalToast from './src/components/GlobalToast';

// Screens
import LandingScreen from './src/screens/LandingScreen';
import PublicCatalogScreen from './src/screens/PublicCatalogScreen';
import AboutScreen from './src/screens/AboutScreen';
import ContactScreen from './src/screens/ContactScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import SalesScreen from './src/screens/SalesScreen';
import RecipesScreen from './src/screens/RecipesScreen';
import SuppliersScreen from './src/screens/SuppliersScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { COLORS } from './src/constants';
import { authService, getAuthToken, setAuthToken } from './src/services/api';
import { login, logout } from './src/store/slices/authSlice';

const Drawer = createDrawerNavigator();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    accent: COLORS.accent,
    background: COLORS.background,
    surface: COLORS.surface,
    error: COLORS.error,
  },
};

const ROUTE_TITLES = {
  Landing: 'Boticas San Juan — Farmacia y Salud Integral',
  Login: 'Iniciar Sesión — Boticas San Juan',
  Register: 'Registro — Boticas San Juan',
  PublicCatalog: 'Catálogo Público — Boticas San Juan',
  About: 'Nosotros — Boticas San Juan',
  Contact: 'Contacto — Boticas San Juan',
  Home: 'Panel Principal — Boticas San Juan',
  Products: 'Catálogo de Medicamentos — Boticas San Juan',
  Sales: 'Punto de Venta (POS) — Boticas San Juan',
  Recipes: 'Recetas Médicas — Boticas San Juan',
  Suppliers: 'Proveedores Farmacéuticos — Boticas San Juan',
  Reports: 'Reportes y Analítica — Boticas San Juan',
  Profile: 'Mi Perfil — Boticas San Juan',
};

export default function App() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const fontId = 'atkinson-hyperlegible-font';
      if (!document.getElementById(fontId)) {
        const link = document.createElement('link');
        link.id = fontId;
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap';
        document.head.appendChild(link);
      }
      document.title = ROUTE_TITLES.Landing;
    }
  }, []);

  return (
    <Provider store={store}>
      <SessionRestorer />
      <PaperProvider theme={theme}>
        <NavigationContainer
          documentTitle={{
            formatter: (options, route) => {
              if (route?.name && ROUTE_TITLES[route.name]) {
                return ROUTE_TITLES[route.name];
              }
              return options?.title
                ? `${options.title} — Boticas San Juan`
                : 'Boticas San Juan';
            },
          }}
        >
          <Drawer.Navigator
            initialRouteName="Landing"
            drawerContent={(props) => <CustomDrawer {...props} />}
            screenOptions={{
              headerStyle: {
                backgroundColor: COLORS.primary,
                elevation: 4,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 4,
              },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: {
                fontWeight: '800',
                fontSize: 18,
              },
              drawerActiveTintColor: COLORS.primary,
              drawerInactiveTintColor: COLORS.textSecondary,
            }}
          >
            {/* Public Screens */}
            <Drawer.Screen
              name="Landing"
              component={LandingScreen}
              options={{ headerShown: false }}
            />
            <Drawer.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Drawer.Screen
              name="Register"
              component={RegisterScreen}
              options={{ headerShown: false }}
            />
            <Drawer.Screen
              name="PublicCatalog"
              component={PublicCatalogScreen}
              options={{ title: 'Catálogo Público' }}
            />
            <Drawer.Screen
              name="About"
              component={AboutScreen}
              options={{ title: 'Nosotros' }}
            />
            <Drawer.Screen
              name="Contact"
              component={ContactScreen}
              options={{ title: 'Contacto' }}
            />

            {/* Authenticated Management Screens */}
            <Drawer.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'Boticas San Juan' }}
            />
            <Drawer.Screen
              name="Products"
              component={ProductsScreen}
              options={{ title: 'Catálogo de Medicamentos' }}
            />
            <Drawer.Screen
              name="Sales"
              component={SalesScreen}
              options={{ title: 'Punto de Venta (POS)' }}
            />
            <Drawer.Screen
              name="Recipes"
              component={RecipesScreen}
              options={{ title: 'Recetas Médicas' }}
            />
            <Drawer.Screen
              name="Suppliers"
              component={SuppliersScreen}
              options={{ title: 'Proveedores Farmacéuticos' }}
            />
            <Drawer.Screen
              name="Reports"
              component={ReportsScreen}
              options={{ title: 'Reportes y Analítica' }}
            />
            <Drawer.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: 'Mi Perfil' }}
            />
          </Drawer.Navigator>
          <GlobalToast />
        </NavigationContainer>
      </PaperProvider>
    </Provider>
  );
}

function SessionRestorer() {
  const dispatch = useDispatch();

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    authService.getProfile()
      .then((response) => {
        if (response.success && response.user) {
          dispatch(login({ user: response.user, token }));
        }
      })
      .catch(() => {
        setAuthToken(null);
        dispatch(logout());
      });
  }, [dispatch]);

  return null;
}
