'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun, Palette } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';

const themes = [
    { value: 'green', label: 'Green' },
    { value: 'blue', label: 'Blue' },
    { value: 'violet', label: 'Violet' },
    { value: 'orange', label: 'Orange' },
    { value: 'rose', label: 'Rose' },
];

export function ThemeSwitcher() {
  const { setTheme, theme } = useTheme();
  
  const [color, mode] = (theme || 'green-light').split('-');
  const isDarkMode = mode === 'dark';

  const handleThemeChange = (newColor: string) => {
    setTheme(`${newColor}-${isDarkMode ? 'dark' : 'light'}`);
  };

  const toggleDarkMode = () => {
    setTheme(`${color}-${isDarkMode ? 'light' : 'dark'}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Palette className="h-5 w-5" />
          <span className="sr-only">Switch theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={toggleDarkMode}>
          {isDarkMode ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
          <span>Toggle Dark/Light</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
            <DropdownMenuSubTrigger>
                <Palette className="mr-2 h-4 w-4" />
                <span>Color Theme</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
                <DropdownMenuSubContent>
                    {themes.map((t) => (
                        <DropdownMenuItem key={t.value} onClick={() => handleThemeChange(t.value)}>
                            <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: `hsl(var(--primary-foreground))`, border: `2px solid hsl(var(--primary))` }}></div>
                            {t.label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuSubContent>
            </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
