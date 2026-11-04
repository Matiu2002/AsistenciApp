import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, Button, ScrollView, StyleSheet } from 'react-native';
import { AttendanceContext } from '../context/AttendanceContext';
import { getDefaultMonth } from '../utils/attendanceUtils';
import { calcularPagoLiquido } from '../utils/paymentUtils';
import { ThemeContext } from '../context/ThemeContext';
import { RetencionContext } from '../context/RetencionContext';
import { TarifaContext } from '../context/TarifaContext';
import { MESES, formatoPesos } from '../utils/dashboardUtils';
import { sinTarifa, tarifaParaMes } from '../services/tarifaService';

const PaymentCalculator = () => {
  const { markedDates } = useContext(AttendanceContext);
  const { theme } = useContext(ThemeContext);
  const { tasaPara } = useContext(RetencionContext);
  const { tarifas, tarifaPara, definirTarifa, pagosReales, definirPagoReal } = useContext(TarifaContext);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [dailyPayment, setDailyPayment] = useState('');
  const [pagoReal, setPagoReal] = useState('');
  const [totalPayment, setTotalPayment] = useState(0);

  useEffect(() => {
    setSelectedMonth(getDefaultMonth());
  }, []);

  // La tarifa vigente y el pago real dependen del mes que se está viendo.
  const tarifaMes = selectedMonth ? tarifaPara(selectedMonth) : 0;
  useEffect(() => {
    setDailyPayment(tarifaMes ? String(tarifaMes) : '');
  }, [tarifaMes, selectedMonth]);
  useEffect(() => {
    const real = pagosReales[selectedMonth];
    setPagoReal(real !== undefined ? String(real) : '');
  }, [pagosReales, selectedMonth]);

  const guardarTarifa = () => {
    const v = parseFloat(dailyPayment);
    if (v > 0) {
      definirTarifa(selectedMonth, v);
    } else {
      // Campo vacío: se quita la tarifa que partía este mes y rige la anterior.
      definirTarifa(selectedMonth, 0);
      const heredada = tarifaParaMes(sinTarifa(tarifas, selectedMonth), selectedMonth);
      setDailyPayment(heredada ? String(heredada) : '');
    }
  };
  const guardarPagoReal = () => {
    const v = parseFloat(pagoReal);
    definirPagoReal(selectedMonth, isNaN(v) ? null : v);
  };

  const tasaMes = tasaPara(parseInt(selectedMonth.slice(0, 4), 10) || new Date().getFullYear());

  const calculatePayment = () => {
    if (!selectedMonth) return;
    const dailyValue = tarifaMes;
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
  }, [selectedMonth, tarifaMes, markedDates]);

  const formatMonth = (monthString: string) => {
    const [year, month] = monthString.split('-');
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
  };

  return (
    <ScrollView style={[styles.container, theme === 'dark' && styles.darkContainer]}>
      <Text style={[styles.title, theme === 'dark' && styles.darkText]}>Cálculo de pago</Text>
      <View style={styles.monthSelector}>
        <Button title="<" onPress={() => changeMonth('prev')} />
        <Text style={[styles.monthText, theme === 'dark' && styles.darkText]}>{formatMonth(selectedMonth)}</Text>
        <Button title=">" onPress={() => changeMonth('next')} />
      </View>
      <View style={styles.inputContainer}>
        <Text style={[styles.label, theme === 'dark' && styles.darkText]}>
          Pago del día (rige desde {selectedMonth ? formatMonth(selectedMonth) : ''}):
        </Text>
        <TextInput
          style={[styles.input, theme === 'dark' && styles.darkInput]}
          value={dailyPayment}
          onChangeText={setDailyPayment}
          onEndEditing={guardarTarifa}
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
        <Text style={[styles.totalAmount, theme === 'dark' && styles.darkText]}>${calcularPagoLiquido(totalPayment, tasaMes).toLocaleString('es-CL')}</Text>
      </View>
      <View style={styles.inputContainer}>
        <Text style={[styles.label, theme === 'dark' && styles.darkText]}>Pago real recibido (líquido) en este mes:</Text>
        <TextInput
          style={[styles.input, theme === 'dark' && styles.darkInput]}
          value={pagoReal}
          onChangeText={setPagoReal}
          onEndEditing={guardarPagoReal}
          placeholder="Opcional"
          keyboardType="numeric"
          placeholderTextColor={theme === 'dark' ? '#aaa' : '#888'}
        />
        {pagoReal !== '' && !isNaN(parseFloat(pagoReal)) && (
          <Text style={[styles.label, theme === 'dark' && styles.darkText]}>
            Diferencia con lo calculado: {formatoPesos(parseFloat(pagoReal) - totalPayment)}
          </Text>
        )}
      </View>
      {tarifas.length > 0 && (
        <View style={[styles.summary, theme === 'dark' && styles.darkSummary]}>
          <Text style={[styles.summaryText, theme === 'dark' && styles.darkText]}>Historial de tarifas diarias:</Text>
          {[...tarifas].reverse().map(t => {
            const [y, m] = t.desde.split('-');
            return (
              <Text key={t.desde} style={[styles.summaryText, theme === 'dark' && styles.darkText]}>
                • Desde {MESES[parseInt(m, 10) - 1]} {y}: {formatoPesos(t.monto)}
              </Text>
            );
          })}
        </View>
      )}
    </ScrollView>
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