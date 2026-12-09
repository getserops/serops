/**
 * The Getting Started wizard is built with MUI, the rest of the app with
 * our tokens. MUI's default theme is light only: in dark mode the wizard
 * stayed a white panel while our headings turned near-white, and its
 * dialogs too. This gives the wizard and its dialogs MUI's light or dark
 * palette, following the theme the app applied (data-theme on <html>).
 */
import React, { useEffect, useState } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';

const THEMES = {
    light: createTheme({ palette: { mode: 'light' } }),
    dark: createTheme({ palette: { mode: 'dark' } }),
};

const appTheme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

export function useAppTheme() {
    const [mode, setMode] = useState(appTheme);
    useEffect(() => {
        const observer = new MutationObserver(() => setMode(appTheme()));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        setMode(appTheme());
        return () => observer.disconnect();
    }, []);
    return mode;
}

export default function OnboardingTheme({ children }) {
    const mode = useAppTheme();
    return <ThemeProvider theme={THEMES[mode]}>{children}</ThemeProvider>;
}
