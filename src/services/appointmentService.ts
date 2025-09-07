
import { Clinic } from '../types';

// Mock function to fetch available appointment slots for a given clinic for today
export const fetchAvailableSlots = async (clinicId: string): Promise<string[]> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 700 + Math.random() * 500));

  // Mock data generation
  const now = new Date();
  const currentHour = now.getHours();
  
  const morningSlots = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM"];
  const afternoonSlots = ["02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM"];

  let available: string[] = [];

  // Simple logic to show fewer slots as the day progresses
  if (currentHour < 11) {
    available = [...morningSlots, ...afternoonSlots];
  } else if (currentHour < 15) {
    available = [...afternoonSlots];
  }

  // Further filter based on current time
  available = available.filter(slot => {
    const [time, period] = slot.split(' ');
    let [hour, minute] = time.split(':').map(Number);
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    
    return hour > currentHour || (hour === currentHour && minute > now.getMinutes());
  });

  // Add some randomness based on clinicId to make it look different for each clinic
  const seed = clinicId.charCodeAt(clinicId.length - 1);
  if (seed % 3 === 0 && available.length > 2) {
    return available.slice(2); // Simulate a busy clinic
  }
  if (seed % 5 === 0) {
    return []; // Simulate a fully booked clinic
  }
  
  return available.slice(0, 8); // Return a max of 8 slots
};