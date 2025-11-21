import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MarkedDatesType, AttendanceContextType } from '../types';
import { STORAGE_KEY, convertToMarkedDates, convertToStorageFormat, getDefaultMonth } from '../utils/attendanceUtils';

export const AttendanceContext = createContext<AttendanceContextType>({
  markedDates: {},
  setMarkedDates: () => {},
  updateDay: () => {},
  loadMarkedDates: async () => {},
  selectedDate: '',
  setSelectedDate: () => {},
});

export const AttendanceProvider = ({ children }: { children: ReactNode }) => {
  const [markedDates, setMarkedDates] = useState<MarkedDatesType>({});
  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    loadMarkedDates();
    // Seleccionar fecha actual por defecto
    if (!selectedDate) {
      const today = new Date();
      const año = today.getFullYear();
      const mes = String(today.getMonth() + 1).padStart(2, '0');
      const dia = String(today.getDate()).padStart(2, '0');
      setSelectedDate(`${año}-${mes}-${dia}`);
    }
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(convertToStorageFormat(markedDates)));
  }, [markedDates]);

  const loadMarkedDates = async () => {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      setMarkedDates(convertToMarkedDates(parsed));
    }
  };

  const updateDay = (date: string, type: 'completo' | 'medio' | 'ausente') => {
    if (type === 'ausente') {
      const newMarked = { ...markedDates };
      delete newMarked[date];
      setMarkedDates(newMarked);
    } else {
      setMarkedDates({
        ...markedDates,
        [date]: {
          marked: true,
          dotColor: type === 'completo' ? 'blue' : 'red',
        },
      });
    }
  };

  return (
    <AttendanceContext.Provider value={{ markedDates, setMarkedDates, updateDay, loadMarkedDates, selectedDate, setSelectedDate }}>
      {children}
    </AttendanceContext.Provider>
  );
}; 