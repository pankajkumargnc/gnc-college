import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DarkModeToggle from '../DarkModeToggle';

describe('DarkModeToggle Component', () => {
  beforeEach(() => {
    // Reset theme
    document.documentElement.removeAttribute('data-theme');
    localStorage.clear();
  });

  it('renders correctly and defaults to light mode', () => {
    render(<DarkModeToggle />);
    const btn = screen.getByRole('button');
    expect(btn).toBeInTheDocument();
    
    // By default, light mode sun ☀️
    expect(btn.textContent).toContain('☀️');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('toggles to dark mode on click', () => {
    render(<DarkModeToggle />);
    const btn = screen.getByRole('button');
    
    // Click toggle
    fireEvent.click(btn);
    
    expect(btn.textContent).toContain('🌙');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('gnc_theme')).toBe('dark');
  });
});
