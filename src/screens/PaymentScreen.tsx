import React, { useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import PaymentCalculator from '../components/PaymentCalculator';
import { ThemeContext } from '../context/ThemeContext';

const PaymentScreen = () => {
  const { theme } = useContext(ThemeContext);
  return (
    <View style={[styles.container, theme === 'dark' && styles.darkContainer]}>
      <PaymentCalculator />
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

export default PaymentScreen; 