
import { useState, useEffect } from 'react';
import { AttendanceRecord } from '@/types/attendance';

export const useWorkDuration = (currentRecord: AttendanceRecord | null) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getWorkDuration = () => {
    if (!currentRecord?.clock_in_time) return "00:00:00";
    
    const clockInTime = new Date(currentRecord.clock_in_time);
    const diff = currentTime.getTime() - clockInTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return {
    currentTime,
    workDuration: getWorkDuration(),
  };
};
