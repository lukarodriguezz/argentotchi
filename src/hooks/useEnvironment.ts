import { useState, useEffect } from 'react';

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: [string, string, ...string[]];
  text: string;
  isDark: boolean;
}

const DAY_THEME: ThemeColors = {
  primary: '#74ACDF',
  secondary: '#FFF',
  background: ['#74ACDF', '#BBDFFF'],
  text: '#333',
  isDark: false,
};

const NIGHT_THEME: ThemeColors = {
  primary: '#1A237E',
  secondary: '#283593',
  background: ['#1A237E', '#000051'],
  text: '#EEE',
  isDark: true,
};

export const useEnvironment = () => {
  const [theme, setTheme] = useState<ThemeColors>(DAY_THEME);
  const [hour, setHour] = useState(new Date().getHours());

  useEffect(() => {
    const updateTheme = () => {
      const currentHour = new Date().getHours();
      setHour(currentHour);
      
      // Noche: de 20:00 a 07:00
      if (currentHour >= 20 || currentHour < 7) {
        setTheme(NIGHT_THEME);
      } else {
        setTheme(DAY_THEME);
      }
    };

    updateTheme();
    const interval = setInterval(updateTheme, 60000); // Check cada minuto
    return () => clearInterval(interval);
  }, []);

  return { theme, hour };
};
