import React, { useContext } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const AttendanceSelector = ({handleDiaCompleto, handleMedioDia, handleAusente}: {handleDiaCompleto: (date: any) => void, handleMedioDia: (date: any) => void, handleAusente: (date: any) => void}) => {
  const { theme } = useContext(ThemeContext);
  return (
    <View style={[styles.container, theme === 'dark' && styles.darkContainer]}>
      <Text style={[styles.text, theme === 'dark' && styles.darkText]}>Selecciona el tipo de asistencia:</Text>
      <View style={styles.buttonGroup}>
        <View style={styles.buttonWrapper}>
          <Button title="Día completo" onPress={handleDiaCompleto} color={theme === 'dark' ? '#1976d2' : '#2196f3'} />
        </View>
        <View style={styles.buttonWrapper}>
          <Button title="Medio día" onPress={handleMedioDia} color={theme === 'dark' ? '#c62828' : '#f44336'} />
        </View>
        <View style={styles.buttonWrapper}>
          <Button title="Ausente" onPress={handleAusente} color={theme === 'dark' ? '#757575' : '#bdbdbd'} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  darkContainer: {
    backgroundColor: '#333',
  },
  text: {
    fontSize: 16,
    marginBottom: 12,
    color: '#222',
    textAlign: 'center',
  },
  darkText: {
    color: '#fff',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  buttonWrapper: {
    flex: 1,
    marginHorizontal: 4,
  },
});

export default AttendanceSelector; 