import React, { useContext } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/DashboardScreen';
import AttendanceScreen from '../screens/AttendanceScreen';
import PaymentScreen from '../screens/PaymentScreen';
import EmailScreen from '../screens/EmailScreen';
import { ThemeContext } from '../context/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';

const Stack = createBottomTabNavigator();

const AppNavigator = () => {
  const { theme } = useContext(ThemeContext);
  return (
    <NavigationContainer theme={theme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack.Navigator initialRouteName="Home" screenOptions= {({route}) => ({
         tabBarIcon: ({ focused, color, size }) => {
          let iconName;
    
          if (route.name === 'Home') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          } else if (route.name === 'Attendance') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Payment') {
            iconName = focused ? 'cash' : 'cash-outline';
          } else if (route.name === 'Email') {
            iconName = focused ? 'mail' : 'mail-outline';
          }
    
          // You can return any component that you like here!
          return <Ionicons name={iconName} size={size} color={color} />;
        }
      })}>
        <Stack.Screen name="Home" component={DashboardScreen} options={{ title: 'Dashboard' }} />
        <Stack.Screen name="Attendance" component={AttendanceScreen} options={{ title: 'Asistencia' }} />
        <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Cálculo de Pago' }} />
        <Stack.Screen name="Email" component={EmailScreen} options={{ title: 'Enviar Resumen' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator; 