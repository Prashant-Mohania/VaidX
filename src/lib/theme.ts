
// src/lib/theme.ts
// Removed 'use client'; from top level. applyTheme is called from client components.

export interface ColorVariables {
  '--background': string;
  '--foreground': string;
  '--card': string;
  '--card-foreground': string;
  '--popover': string;
  '--popover-foreground': string;
  '--primary': string;
  '--primary-foreground': string;
  '--secondary': string;
  '--secondary-foreground': string;
  '--muted': string;
  '--muted-foreground': string;
  '--accent': string;
  '--accent-foreground': string;
  '--destructive': string; // Usually kept consistent
  '--destructive-foreground': string; // Usually kept consistent
  '--border': string;
  '--input': string;
  '--ring': string;
  // Sidebar specific
  '--sidebar-background': string;
  '--sidebar-foreground': string;
  '--sidebar-primary': string;
  '--sidebar-primary-foreground': string;
  '--sidebar-accent': string;
  '--sidebar-accent-foreground': string;
  '--sidebar-border': string;
  '--sidebar-ring': string;
  // Chart colors
  '--chart-1'?: string;
  '--chart-2'?: string;
  '--chart-3'?: string;
  '--chart-4'?: string;
  '--chart-5'?: string;
}

export interface Theme {
  name: string;
  colors: ColorVariables;
}

export const THEME_STORAGE_KEY = 'vaidx-app-theme';

// Default Theme: Iridescent Matte (Cyberpunk style)
export const iridescentMatteTheme: Theme = {
  name: 'Iridescent Matte',
  colors: {
    '--background': '0 0% 10%', 
    '--foreground': '0 0% 85%', 
    '--card': '0 0% 13%', 
    '--card-foreground': '0 0% 85%',
    '--popover': '0 0% 13%', 
    '--popover-foreground': '0 0% 85%',
    '--primary': '272 63% 46%', 
    '--primary-foreground': '272 30% 90%', 
    '--secondary': '0 0% 15%', 
    '--secondary-foreground': '0 0% 85%',
    '--muted': '0 0% 15%', 
    '--muted-foreground': '0 0% 50%', 
    '--accent': '339 100% 59%', 
    '--accent-foreground': '339 100% 15%', 
    '--destructive': '0 72% 51%', 
    '--destructive-foreground': '0 0% 98%',
    '--border': '0 0% 20%', 
    '--input': '0 0% 20%', 
    '--ring': '339 100% 59%', 
    '--sidebar-background': '0 0% 8%', 
    '--sidebar-foreground': '0 0% 85%',
    '--sidebar-primary': '272 63% 46%',
    '--sidebar-primary-foreground': '272 30% 90%',
    '--sidebar-accent': '339 100% 59%',
    '--sidebar-accent-foreground': '339 100% 15%',
    '--sidebar-border': '0 0% 18%', 
    '--sidebar-ring': '339 100% 59%',
    '--chart-1': '339 100% 59%', 
    '--chart-2': '200 100% 50%', 
    '--chart-3': '100 100% 45%', 
    '--chart-4': '50 100% 50%',  
    '--chart-5': '272 60% 70%',  
  },
};

export const cosmicNeonTheme: Theme = {
  name: 'Cosmic Neon',
  colors: {
    '--background': '232 38% 14%', // Dark Space Gray
    '--foreground': '232 20% 88%', // Light gray/off-white for text
    '--card': '232 38% 17%', // Slightly lighter than background
    '--card-foreground': '232 20% 88%',
    '--popover': '232 38% 17%',
    '--popover-foreground': '232 20% 88%',
    '--primary': '277 100% 50%', // Neon Purple
    '--primary-foreground': '277 100% 95%', // Very light purple/white
    '--secondary': '232 38% 20%', // Darker than card
    '--secondary-foreground': '232 20% 88%',
    '--muted': '232 38% 20%',
    '--muted-foreground': '232 20% 55%', // Medium gray for muted text
    '--accent': '182 100% 50%', // Electric Blue
    '--accent-foreground': '182 100% 10%', // Very dark blue/near black
    '--destructive': '0 72% 51%',
    '--destructive-foreground': '0 0% 98%',
    '--border': '232 38% 25%', // Subtle border
    '--input': '232 38% 25%',
    '--ring': '182 100% 50%', // Electric Blue for rings
    '--sidebar-background': '232 38% 12%', // Even darker than main background
    '--sidebar-foreground': '232 20% 88%',
    '--sidebar-primary': '277 100% 50%',
    '--sidebar-primary-foreground': '277 100% 95%',
    '--sidebar-accent': '182 100% 50%',
    '--sidebar-accent-foreground': '182 100% 10%',
    '--sidebar-border': '232 38% 22%',
    '--sidebar-ring': '182 100% 50%',
    '--chart-1': '182 100% 50%', 
    '--chart-2': '277 100% 60%', 
    '--chart-3': '200 100% 50%', 
    '--chart-4': '290 80% 65%', 
    '--chart-5': '232 50% 70%', 
  }
};


// Old default theme (VAIDx original, now just an option)
export const vaidxOriginalTheme: Theme = {
  name: 'VAIDx Original', 
  colors: {
    '--background': '210 33% 96%',
    '--foreground': '222.2 47.4% 11.2%',
    '--card': '210 33% 98%',
    '--card-foreground': '222.2 47.4% 11.2%',
    '--popover': '210 33% 98%',
    '--popover-foreground': '222.2 47.4% 11.2%',
    '--primary': '207 87% 68%',
    '--primary-foreground': '207 87% 15%',
    '--secondary': '210 40% 90%',
    '--secondary-foreground': '222.2 47.4% 11.2%',
    '--muted': '210 40% 90%',
    '--muted-foreground': '215 20.2% 65.1%',
    '--accent': '174 44% 51%',
    '--accent-foreground': '174 44% 98%',
    '--destructive': '0 84.2% 60.2%',
    '--destructive-foreground': '0 0% 98%',
    '--border': '214.3 31.8% 91.4%',
    '--input': '214.3 31.8% 91.4%',
    '--ring': '207 87% 68%',
    '--sidebar-background': '210 33% 92%',
    '--sidebar-foreground': '222.2 47.4% 11.2%',
    '--sidebar-primary': '207 87% 68%',
    '--sidebar-primary-foreground': '207 87% 15%',
    '--sidebar-accent': '174 44% 51%',
    '--sidebar-accent-foreground': '174 44% 98%',
    '--sidebar-border': '210 33% 85%',
    '--sidebar-ring': '207 87% 68%',
    '--chart-1': '12 76% 61%',
    '--chart-2': '173 58% 39%',
    '--chart-3': '197 37% 24%',
    '--chart-4': '43 74% 66%',
    '--chart-5': '27 87% 67%',
  },
};

export const emeraldSeaTheme: Theme = {
  name: 'Emerald Sea',
  colors: {
    '--background': '180 25% 96%',
    '--foreground': '180 20% 20%',
    '--card': '180 25% 98%',
    '--card-foreground': '180 20% 20%',
    '--popover': '180 25% 98%',
    '--popover-foreground': '180 20% 20%',
    '--primary': '170 60% 45%', // Medium sea green
    '--primary-foreground': '170 60% 95%',
    '--secondary': '180 30% 90%',
    '--secondary-foreground': '180 20% 20%',
    '--muted': '180 30% 90%',
    '--muted-foreground': '180 15% 60%',
    '--accent': '200 70% 50%', // Bright sky blue
    '--accent-foreground': '200 70% 5%', // Dark blue for text on accent
    '--destructive': '0 84.2% 60.2%',
    '--destructive-foreground': '0 0% 98%',
    '--border': '180 20% 90%',
    '--input': '180 20% 90%',
    '--ring': '170 60% 45%',
    '--sidebar-background': '180 25% 92%',
    '--sidebar-foreground': '180 20% 20%',
    '--sidebar-primary': '170 60% 45%',
    '--sidebar-primary-foreground': '170 60% 95%',
    '--sidebar-accent': '200 70% 50%',
    '--sidebar-accent-foreground': '200 70% 5%',
    '--sidebar-border': '180 20% 85%',
    '--sidebar-ring': '170 60% 45%',
    '--chart-1': '170 60% 45%',
    '--chart-2': '200 70% 50%',
    '--chart-3': '160 50% 35%',
    '--chart-4': '190 65% 55%',
    '--chart-5': '180 40% 60%',
  },
};

export const lavenderMistTheme: Theme = {
  name: 'Lavender Mist',
  colors: {
    '--background': '270 40% 97%',
    '--foreground': '270 20% 25%',
    '--card': '270 40% 99%',
    '--card-foreground': '270 20% 25%',
    '--popover': '270 40% 99%',
    '--popover-foreground': '270 20% 25%',
    '--primary': '260 70% 65%', // Medium lavender/purple
    '--primary-foreground': '260 70% 10%', // Dark purple for text
    '--secondary': '270 45% 92%',
    '--secondary-foreground': '270 20% 25%',
    '--muted': '270 45% 92%',
    '--muted-foreground': '270 15% 65%',
    '--accent': '330 80% 70%', // Soft pink
    '--accent-foreground': '330 80% 15%',
    '--destructive': '0 84.2% 60.2%',
    '--destructive-foreground': '0 0% 98%',
    '--border': '270 30% 92%',
    '--input': '270 30% 92%',
    '--ring': '260 70% 65%',
    '--sidebar-background': '270 40% 94%',
    '--sidebar-foreground': '270 20% 25%',
    '--sidebar-primary': '260 70% 65%',
    '--sidebar-primary-foreground': '260 70% 10%',
    '--sidebar-accent': '330 80% 70%',
    '--sidebar-accent-foreground': '330 80% 15%',
    '--sidebar-border': '270 30% 88%',
    '--sidebar-ring': '260 70% 65%',
    '--chart-1': '260 70% 65%',
    '--chart-2': '330 80% 70%',
    '--chart-3': '250 60% 55%',
    '--chart-4': '320 75% 75%',
    '--chart-5': '270 50% 60%',
  },
};

export const monochromeTheme: Theme = {
  name: 'Monochrome',
  colors: {
    '--background': '0 0% 98%', // Very light gray / Off-white
    '--foreground': '0 0% 10%', // Very dark gray / Near black
    '--card': '0 0% 100%', // White
    '--card-foreground': '0 0% 10%',
    '--popover': '0 0% 100%',
    '--popover-foreground': '0 0% 10%',
    '--primary': '0 0% 40%', // Mid-gray
    '--primary-foreground': '0 0% 100%', // White
    '--secondary': '0 0% 90%', // Light gray
    '--secondary-foreground': '0 0% 10%',
    '--muted': '0 0% 90%',
    '--muted-foreground': '0 0% 45%', // Slightly darker muted text
    '--accent': '0 0% 25%', // Darker gray for accent
    '--accent-foreground': '0 0% 98%', // Light gray/white for text on accent
    '--destructive': '0 84.2% 60.2%', // Standard red
    '--destructive-foreground': '0 0% 98%', // Standard light text for destructive
    '--border': '0 0% 85%', // Light gray border
    '--input': '0 0% 85%', // Light gray input background
    '--ring': '0 0% 40%', // Primary gray for focus rings
    '--sidebar-background': '0 0% 95%',
    '--sidebar-foreground': '0 0% 10%',
    '--sidebar-primary': '0 0% 40%',
    '--sidebar-primary-foreground': '0 0% 100%',
    '--sidebar-accent': '0 0% 25%',
    '--sidebar-accent-foreground': '0 0% 98%',
    '--sidebar-border': '0 0% 88%',
    '--sidebar-ring': '0 0% 40%',
    '--chart-1': '0 0% 20%',
    '--chart-2': '0 0% 35%',
    '--chart-3': '0 0% 50%',
    '--chart-4': '0 0% 65%',
    '--chart-5': '0 0% 80%',
  },
};

export const defaultTheme: Theme = iridescentMatteTheme; 

export const availableThemes: Theme[] = [iridescentMatteTheme, cosmicNeonTheme, vaidxOriginalTheme, emeraldSeaTheme, lavenderMistTheme, monochromeTheme];

export function applyTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  
  const backgroundHsl = theme.colors['--background'].split(' ');
  const backgroundLightness = parseFloat(backgroundHsl[2].replace('%',''));

  if (backgroundLightness < 50) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  Object.entries(theme.colors).forEach(([key, value]) => {
    if (value) {
      root.style.setProperty(key, value);
    }
  });
}
