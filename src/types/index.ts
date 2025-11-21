export type AttendanceType = 'full' | 'half';

export interface AttendanceRecord {
  date: string; // formato YYYY-MM-DD
  type: AttendanceType;
}

export type MarkedDatesType = {
  [key: string]: {
    marked: boolean;
    dotColor: string;
  };
};

export interface AttendanceContextType {
  markedDates: MarkedDatesType;
  setMarkedDates: (dates: MarkedDatesType) => void;
  updateDay: (date: string, type: 'completo' | 'medio' | 'ausente') => void;
  loadMarkedDates: () => Promise<void>;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
} 