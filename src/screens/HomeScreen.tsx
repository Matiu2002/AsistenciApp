import React, { useContext } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import { RetencionContext } from '../context/RetencionContext';

const HomeScreen = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { retencion } = useContext(RetencionContext);
  const retencionTexto = (retencion * 100).toFixed(2).replace(/0$/, '').replace('.', ',');

  return (
    <View style={[styles.container, theme === 'dark' && styles.darkContainer]}>
      <Text style={[styles.title, theme === 'dark' && styles.darkText]}>Bienvenido a la app de Asistencia y Pagos</Text>
      <Text style={[styles.info, theme === 'dark' && styles.darkText]}>
        • Valor del impuesto (boleta de honorarios): {retencionTexto}%
      </Text>
      <Text style={[styles.info, theme === 'dark' && styles.darkText]}>
        • Esta app te permite registrar tu asistencia diaria, calcular tu pago mensual y ver el monto bruto sin impuestos para ingresar en la boleta de honorarios.
      </Text>
      <Text style={[styles.info, theme === 'dark' && styles.darkText]}>
        • Marca tus días trabajados (completo o medio día) y consulta el resumen y cálculo en la sección de pagos.
      </Text>
      <View style={styles.themeContainer}>
        <Button
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          onPress={toggleTheme}
        />
        <Text style={[styles.info, theme === 'dark' && styles.darkText]}>
          Modo actual: {theme === 'dark' ? 'Oscuro' : 'Claro'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  darkContainer: {
    backgroundColor: '#222',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#222',
    textAlign: 'center',
  },
  info: {
    fontSize: 16,
    marginBottom: 10,
    color: '#333',
    textAlign: 'center',
  },
  darkText: {
    color: '#fff',
  },
  themeContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
});

export default HomeScreen; 