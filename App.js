import React, { useRef, useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeProvider, useTheme } from './theme/ThemeContext';
import { SubscriptionProvider } from './utils/SubscriptionContext';

import HomeScreen from './screens/HomeScreen';
import ScanScreen from './screens/ScanScreen';
import InsightsScreen from './screens/InsightsScreen';
import SettingsScreen from './screens/SettingsScreen';
import AddSubscriptionScreen from './screens/AddSubscriptionScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Futuristic SVG-style tab icons using unicode/text
const TAB_CONFIG = {
  Home:     { active: '⌂',  inactive: '⌂',  label: 'HOME' },
  Scan:     { active: '◎',  inactive: '◎',  label: 'SCAN' },
  Insights: { active: '▲',  inactive: '▲',  label: 'DATA' },
  Settings: { active: '✦',  inactive: '✦',  label: 'SYS' },
};

const HomeStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={HomeScreen} />
      <Stack.Screen
        name="AddSubscription"
        component={AddSubscriptionScreen}
        options={{ presentation: 'modal', headerShown: false }}
      />
    </Stack.Navigator>
  );
};

const TabIcon = ({ name, focused, theme }) => {
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (focused) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.4, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      glowAnim.setValue(0);
    }
  }, [focused]);

  const icons = TAB_CONFIG[name];

  return (
    <Animated.View
      style={[
        tabStyles.iconWrapper,
        focused && {
          backgroundColor: theme.accentLight,
          shadowColor: theme.neonCyan,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: glowAnim,
          shadowRadius: 10,
          elevation: 8,
        },
      ]}
    >
      <Text
        style={[
          tabStyles.iconText,
          { color: focused ? theme.neonCyan : theme.textMuted },
          focused && tabStyles.iconTextFocused,
        ]}
      >
        {focused ? icons.active : icons.inactive}
      </Text>
    </Animated.View>
  );
};

const TabLabel = ({ name, focused, theme }) => (
  <Text
    style={[
      tabStyles.label,
      { color: focused ? theme.neonCyan : theme.textMuted },
      focused && tabStyles.labelFocused,
    ]}
  >
    {TAB_CONFIG[name].label}
  </Text>
);

const AppNavigator = () => {
  const { theme, isDark } = useTheme();

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: theme.background,
      card: theme.tabBar,
      border: theme.tabBarBorder,
      text: theme.text,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={theme.statusBar} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: true,
          tabBarStyle: {
            backgroundColor: theme.tabBar,
            borderTopColor: theme.tabBarBorder,
            borderTopWidth: 1,
            height: 80,
            paddingBottom: 14,
            paddingTop: 8,
            shadowColor: theme.neonCyan,
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.3,
            shadowRadius: 20,
            elevation: 20,
          },
          tabBarIcon: ({ focused }) => (
            <TabIcon name={route.name} focused={focused} theme={theme} />
          ),
          tabBarLabel: ({ focused }) => (
            <TabLabel name={route.name} focused={focused} theme={theme} />
          ),
        })}
      >
        <Tab.Screen name="Home" component={HomeStack} />
        <Tab.Screen name="Scan" component={ScanScreen} />
        <Tab.Screen name="Insights" component={InsightsScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

const tabStyles = StyleSheet.create({
  iconWrapper: {
    width: 44,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  iconText: {
    fontSize: 20,
    opacity: 0.5,
  },
  iconTextFocused: {
    opacity: 1,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  labelFocused: {
    fontWeight: '900',
  },
});

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <SubscriptionProvider>
          <AppNavigator />
        </SubscriptionProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
