import { useEffect, useState, useCallback } from 'react';

// --- Core Theme Logic (theme.js/ts) ---

export function getStoredTheme() {
  try {
    // Read the stored theme or null
    return localStorage.getItem('theme');
  } catch (e) {
    return null;
  }
}
export function applyTheme(theme) {
  const t = theme?.toLowerCase();
  try {
    // --- CONSOLE LOG ADDED HERE ---
    console.log(`[Theme Core] Applying theme: ${t}. DOM manipulation running.`);
    
    // 1. Update the DOM
    if (t === 'dark') {
      document.documentElement.classList.add('dark'); // ✅ This adds the class
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark'); // ✅ This removes the class
      document.documentElement.setAttribute('data-theme', 'light');
    }
    
    // 2. Persist the change
    localStorage.setItem('theme', t);
  } catch (e) { /* ignore */ }
}

export function detectPreferredTheme() {
  try {
    // Detect system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch (e) {}
  return 'light';
}

export function toggleTheme() {
  const current = getStoredTheme() || detectPreferredTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);

  // Emit a custom event for same-tab React hook listeners
  try {
    window.dispatchEvent(new CustomEvent('theme-changed', { detail: { theme: next } }));
  } catch (e) {}

  return next;
}

export function initTheme() {
  // Logic to apply the correct theme on initial load
  let theme = getStoredTheme();
  if (!theme) theme = detectPreferredTheme();
  
  // This is the critical part: it reads from localStorage/system and applies 'dark' or 'light'
  applyTheme(theme); 


  // Expose helper on window for easy devtool testing if needed
  try { window.toggleTheme = toggleTheme; } catch (e) {}
}

export function useTheme() {
  // Initialize state from storage or preference
  const [theme, setTheme] = useState(getStoredTheme() || detectPreferredTheme());

  const handleThemeChange = useCallback((event) => {
    let newTheme;

    // Check for custom event (theme-changed, dispatched from toggleTheme in this tab)
    if (event.detail && event.detail.theme) {
        newTheme = event.detail.theme;
    } 
    // Check for storage event (from another tab)
    else if (event.key === 'theme') {
      newTheme = event.newValue || detectPreferredTheme();
    } 
    // Check for system preference change (optional: depends on listener setup)
    else if (event.matches !== undefined) {
      newTheme = event.matches ? 'dark' : 'light';
      // System change might not update localStorage, so we apply it
      applyTheme(newTheme);
    }
    
    if (newTheme) {
        setTheme(newTheme);
    }
  }, []);

  useEffect(() => {
    // 1. Initialize the theme on mount (essential for SSR hydration/initial load)
    console.log('[Theme Core] Running initTheme() on component mount.');
    initTheme();
    window.addEventListener('theme-changed', handleThemeChange);
    // Standard storage event listener (for cross-tab changes)
    window.addEventListener('storage', handleThemeChange);
    // System preference change listener (optional but recommended)
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', handleThemeChange);

    // 3. Clean up listeners on unmount
    return () => {
      window.removeEventListener('theme-changed', handleThemeChange);
      window.removeEventListener('storage', handleThemeChange);
      mediaQuery.removeEventListener('change', handleThemeChange);
    };
  }, [handleThemeChange]);
  
  // Return the current theme and the toggle function
  return {
      theme,
      toggle: toggleTheme,
  };
}

export default useTheme; // Exporting only the hook as default