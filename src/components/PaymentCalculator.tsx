import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { AttendanceContext } from '../context/AttendanceContext';
import { getDefaultMonth } from '../utils/attendanceUtils';
import { calcularPagoLiquido } from '../utils/paymentUtils';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../context/ThemeContext';
import { RetencionContext } from '../context/RetencionContext';

const DAILY_PAYMENT_KEY = 'dailyPayment';

const PaymentCalculator = () => {
  const { markedDates } = useContext(AttendanceContext);
  const { theme } = useContext(ThemeContext);
  const { retencion } = useContext(RetencionContext);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [dailyPayment, setDailyPayment] = useState('');
  const [totalPayment, setTotalPayment] = useState(0);

  useEffect(() => {
    setSelectedMonth(getDefaultMonth());
    // Cargar el pago del día guardado
    const loadDailyPayment = async () => {
      const value = await AsyncStorage.getItem(DAILY_PAYMENT_KEY);
      if (value) setDailyPayment(value);
    };
    loadDailyPayment();
  }, []);

  // Guardar el pago del día cada vez que cambie
  useEffect(() => {
    if (dailyPayment !== '') {
      AsyncStorage.setItem(DAILY_PAYMENT_KEY, dailyPayment);
    }
  }, [dailyPayment]);

  const calculatePayment = () => {
    if (!dailyPayment || !selectedMonth) return;
    const dailyValue = parseFloat(dailyPayment);
    let fullDays = 0;
    let halfDays = 0;
    for (const date in markedDates) {
      if (date.startsWith(selectedMonth)) {
        if (markedDates[date].dotColor === 'blue') {
          fullDays++;
        } else if (markedDates[date].dotColor === 'red') {
          halfDays++;
        }
      }
    }
    const total = (fullDays * dailyValue) + (halfDays * dailyValue / 2);
    setTotalPayment(total);
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    const [year, month] = selectedMonth.split('-');
    const currentDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    if (direction === 'prev') {
      currentDate.setMonth(currentDate.getMonth() - 1);
    } else {
      currentDate.setMonth(currentDate.getMonth() + 1);
    }
    const newMonth = String(currentDate.getMonth() + 1).padStart(2, '0');
    const newYear = currentDate.getFullYear();
    setSelectedMonth(`${newYear}-${newMonth}`);
  };

  useEffect(() => {
    calculatePayment();
  }, [selectedMonth, dailyPayment, markedDates]);

  const formatMonth = (monthString: string) => {
    const [year, month] = monthString.split('-');
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
  };

  return (
    <View style={[styles.container, theme === 'dark' && styles.darkContainer]}>
      <Text style={[styles.title, theme === 'dark' && styles.darkText]}>Cálculo de pago</Text>
      <View style={styles.monthSelector}>
        <Button title="<" onPress={() => changeMonth('prev')} />
        <Text style={[styles.monthText, theme === 'dark' && styles.darkText]}>{formatMonth(selectedMonth)}</Text>
        <Button title=">" onPress={() => changeMonth('next')} />
      </View>
      <View style={styles.inputContainer}>
        <Text style={[styles.label, theme === 'dark' && styles.darkText]}>Pago del día:</Text>
        <TextInput
          style={[styles.input, theme === 'dark' && styles.darkInput]}
          value={dailyPayment}
          onChangeText={setDailyPayment}
          placeholder="Ingresa el valor del día"
          keyboardType="numeric"
          placeholderTextColor={theme === 'dark' ? '#aaa' : '#888'}
        />
      </View>
      <View style={[styles.summary, theme === 'dark' && styles.darkSummary]}>
        <Text style={[styles.summaryText, theme === 'dark' && styles.darkText]}>
          Días completos: {Object.keys(markedDates).filter(date => 
            date.startsWith(selectedMonth) && markedDates[date].dotColor === 'blue'
          ).length}
        </Text>
        <Text style={[styles.summaryText, theme === 'dark' && styles.darkText]}>
          Medios días: {Object.keys(markedDates).filter(date => 
            date.startsWith(selectedMonth) && markedDates[date].dotColor === 'red'
          ).length}
        </Text>
      </View>
      <View style={[styles.totalContainer, theme === 'dark' && styles.darkTotalContainer]}>
        <Text style={[styles.totalLabel, theme === 'dark' && styles.darkText]}>Pago total del mes:</Text>
        <Text style={[styles.totalAmount, theme === 'dark' && styles.darkText]}>${totalPayment.toLocaleString('es-CL')}</Text>
      </View>
      <View style={[styles.totalContainer, theme === 'dark' && styles.darkTotalContainer]}>
        <Text style={[styles.totalLabel, theme === 'dark' && styles.darkText]}>Monto bruto (boleta de honorarios):</Text>
        <Text style={[styles.totalAmount, theme === 'dark' && styles.darkText]}>${calcularPagoLiquido(totalPayment, retencion).toLocaleString('es-CL')}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flex: 1,
  },
  darkContainer: {
    backgroundColor: '#222',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#222',
  },
  darkText: {
    color: '#fff',
  },
  monthSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  monthText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    fontSize: 16,
    color: '#222',
    backgroundColor: '#fff',
  },
  darkInput: {
    backgroundColor: '#333',
    color: '#fff',
    borderColor: '#555',
  },
  summary: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
  },
  darkSummary: {
    backgroundColor: '#333',
  },
  summaryText: {
    fontSize: 16,
    marginBottom: 5,
    color: '#333',
  },
  totalContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#e8f5e8',
    borderRadius: 10,
    marginBottom: 10
  },
  darkTotalContainer: {
    backgroundColor: '#2e7d32',
  },
  totalLabel: {
    fontSize: 18,
    marginBottom: 10,
    color: '#222',
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
});

export default PaymentCalculator; 