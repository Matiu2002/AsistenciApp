import React, { useContext } from 'react';
import { AttendanceProvider } from './src/context/AttendanceContext';
import { ThemeProvider, ThemeContext } from './src/context/ThemeContext';
import { RetencionProvider } from './src/context/RetencionContext';
import { TarifaProvider } from './src/context/TarifaContext';
import AppNavigator from './src/navigation/AppNavigator';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

function MainApp() {
  const { theme } = useContext(ThemeContext);
  return (
    <>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme === 'dark' ? '#222' : '#fff'} />
      <RetencionProvider>
        <TarifaProvider>
          <AttendanceProvider>
            <AppNavigator />
          </AttendanceProvider>
        </TarifaProvider>
      </RetencionProvider>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
