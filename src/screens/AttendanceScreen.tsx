import React, { useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import CalendarComponent from '../components/CalendarComponent';
import AttendanceSelector from '../components/AttendanceSelector';
import { AttendanceContext } from '../context/AttendanceContext';
import { ThemeContext } from '../context/ThemeContext';

const AttendanceScreen = () => {
  const { markedDates, selectedDate, setSelectedDate, updateDay } = useContext(AttendanceContext);
  const { theme } = useContext(ThemeContext);

  const handleDiaCompleto = () => {
    updateDay(selectedDate, 'completo');
  };
  const handleMedioDia = () => {
    updateDay(selectedDate, 'medio');
  };
  const handleAusente = () => {
    updateDay(selectedDate, 'ausente');
  };

  return (
    <View style={[styles.container, theme === 'dark' && styles.darkContainer]}>
      <CalendarComponent />
      <AttendanceSelector handleDiaCompleto={handleDiaCompleto} handleMedioDia={handleMedioDia} handleAusente={handleAusente}/>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  darkContainer: {
    backgroundColor: '#222',
  },
});

export default AttendanceScreen; 