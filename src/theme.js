import { createTheme } from '@mui/material';

export const c = { teal: '#0F766E', tint: '#E6F4F1', bg: '#F6F8FA', ink: '#152A38', line: '#E3E9EE' };
const display = '"Bricolage Grotesque", "Trebuchet MS", sans-serif';

export default createTheme({
  palette: { primary: { main: c.teal }, background: { default: c.bg }, text: { primary: c.ink, secondary: '#5B6B78' } },
  typography: {
    fontFamily: '"Figtree", "Segoe UI", sans-serif',
    h4: { fontFamily: display, fontWeight: 800, fontSize: '1.9rem' },
    h6: { fontFamily: display, fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 10, paddingInline: 18, minHeight: 40 } } },
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: `1px solid ${c.line}` } } },
  },
});
