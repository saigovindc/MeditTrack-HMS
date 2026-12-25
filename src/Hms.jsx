import { useEffect, useState } from 'react';
import {
  Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper,
  Snackbar, TextField, Typography,
} from '@mui/material';
import { TbLayoutDashboard, TbUsers, TbStethoscope, TbCalendarEvent, TbReceipt, TbPlus, TbTrash, TbHeartbeat } from 'react-icons/tb';
import { c } from './theme';
import { seed, modules } from './config';

const icons = { overview: TbLayoutDashboard, patients: TbUsers, doctors: TbStethoscope, appointments: TbCalendarEvent, billing: TbReceipt };

const KEY = 'hms-demo-v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || seed;
  } catch {
    return seed;
  }
}

export default function Hms() {
  const [data, setData] = useState(load);
  const [tab, setTab] = useState('overview');
  const [form, setForm] = useState(null); // null means the dialog is closed
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // storage blocked: the demo still works until the page is closed
    }
  }, [data]);

  const mod = modules[tab]; // undefined on the overview page
  const rows = mod ? data[tab].filter((r) => Object.values(r).join(' ').toLowerCase().includes(search.toLowerCase())) : [];
  const open = (key) => { setTab(key); setSearch(''); };
  const unpaid = data.billing.filter((b) => b.status === 'Unpaid').reduce((sum, b) => sum + Number(b.amount), 0);
  const upcoming = data.appointments.filter((a) => a.status === 'Scheduled').sort((a, b) => a.date.localeCompare(b.date));
  const stats = [
    ['patients', 'Patients', data.patients.length],
    ['doctors', 'Doctors', data.doctors.length],
    ['appointments', 'Upcoming visits', upcoming.length],
    ['billing', 'Unpaid amount', `₹${unpaid.toLocaleString('en-IN')}`],
  ];
  const title = (r) => r.name || r.patient;
  const details = (r) => ({
    patients: `Age ${r.age} · ${r.phone}`,
    doctors: r.department,
    appointments: `${r.doctor} · ${r.date}`,
    billing: `₹${Number(r.amount).toLocaleString('en-IN')}`,
  })[tab];
  const update = (list) => setData({ ...data, [tab]: list });

  const save = (event) => {
    event.preventDefault();
    if (mod.fields.some(([k]) => !String(form[k] ?? '').trim())) return setMessage('Fill in every field');
    if (mod.fields.some(([k]) => (k === 'name') && data[tab].some((r) => r.name === form.name.trim())))
      return setMessage('That name already exists');
    if (mod.fields.some(([k, , type]) => type === 'number' && !(Number(form[k]) > 0))) return setMessage('Enter a number above 0');
    const clean = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, String(v).trim()]));
    update([...data[tab], { ...clean, id: Date.now(), ...(mod.status && { status: mod.status[0] }) }]);
    setForm(null);
    setMessage('Saved');
  };

  const remove = (row) => {
    const linked = (tab === 'patients' && [...data.appointments, ...data.billing].some((r) => r.patient === row.name))
      || (tab === 'doctors' && data.appointments.some((r) => r.doctor === row.name));
    if (linked) return setMessage('Delete the linked appointments or bills first');
    update(data[tab].filter((r) => r.id !== row.id));
    setMessage('Deleted');
  };

  const toggle = (row) =>
    update(data[tab].map((r) => (r.id === row.id ? { ...r, status: mod.status.find((s) => s !== r.status) } : r)));

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: '100vh' }}>
      <Box sx={{ width: { md: 240 }, flexShrink: 0, bgcolor: '#fff', borderRight: { md: `1px solid ${c.line}` }, borderBottom: { xs: `1px solid ${c.line}`, md: 0 }, p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, color: c.teal }}>
          <TbHeartbeat size={30} aria-hidden="true" />
          <Typography variant="h6" component="h1" color="text.primary">MediTrack</Typography>
        </Box>
        <Box component="nav" sx={{ display: 'flex', flexDirection: { md: 'column' }, gap: 0.5, overflowX: 'auto' }}>
          {Object.keys(icons).map((key) => {
            const Icon = icons[key];
            const active = tab === key;
            return (
              <Button key={key} onClick={() => open(key)} startIcon={<Icon />} aria-current={active ? 'page' : undefined}
                sx={{ justifyContent: 'flex-start', flexShrink: 0, color: active ? c.teal : 'text.secondary', bgcolor: active ? c.tint : 'transparent' }}>
                {modules[key]?.label ?? 'Overview'}
              </Button>
            );
          })}
        </Box>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 1 }}>
          <Typography variant="h4" component="h2">{mod?.label ?? 'Overview'}</Typography>
          {mod ? (
            <Button variant="contained" startIcon={<TbPlus />} onClick={() => setForm({})}>Add {mod.single}</Button>
          ) : (
            <Button variant="outlined" onClick={() => { setData(seed); setMessage('Sample data restored'); }}>Reset sample data</Button>
          )}
        </Box>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Front-end demo. Data stays in your browser, so do not enter real patient details.
        </Typography>

        {!mod && (
          <>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
              {stats.map(([key, label, value]) => {
                const Icon = icons[key];
                return (
                  <Paper key={key} component="button" onClick={() => open(key)}
                    sx={{ p: 2.5, textAlign: 'left', font: 'inherit', color: 'inherit', bgcolor: '#fff', cursor: 'pointer', '&:hover, &:focus-visible': { borderColor: c.teal } }}>
                    <Avatar variant="rounded" sx={{ bgcolor: c.tint, color: c.teal, mb: 1.5 }}><Icon /></Avatar>
                    <Typography variant="h4" component="p">{value}</Typography>
                    <Typography color="text.secondary">{label}</Typography>
                  </Paper>
                );
              })}
            </Box>
            <Paper sx={{ p: 2.5 }}>
              <Typography variant="h6" component="h3" sx={{ mb: 1 }}>Upcoming appointments</Typography>
              {upcoming.map((a) => (
                <Box key={a.id} sx={{ py: 1.5, borderTop: `1px solid ${c.line}` }}>
                  <Typography fontWeight={700}>{a.patient}</Typography>
                  <Typography color="text.secondary">{a.doctor} · {a.date}</Typography>
                </Box>
              ))}
              {!upcoming.length && <Typography color="text.secondary">No upcoming visits. Add one under Appointments.</Typography>}
            </Paper>
          </>
        )}

        {mod && (
          <>
            <TextField size="small" label="Search" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ mb: 2, bgcolor: '#fff', width: { xs: '100%', sm: 320 } }} />
            {rows.map((r) => (
              <Paper key={r.id} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, p: 2, mb: 1.5 }}>
                <Avatar sx={{ bgcolor: c.tint, color: c.teal, fontWeight: 700 }}>{title(r).replace(/^Dr\.? */, '').charAt(0)}</Avatar>
                <Box sx={{ flexGrow: 1, minWidth: 160 }}>
                  <Typography fontWeight={700}>{title(r)}</Typography>
                  <Typography color="text.secondary">{details(r)}</Typography>
                </Box>
                {mod.status && (
                  <Chip label={r.status} color={r.status === mod.status[1] ? 'success' : 'warning'} variant="outlined" onClick={() => toggle(r)} title="Change status" />
                )}
                <Button color="error" startIcon={<TbTrash />} onClick={() => remove(r)}>Delete</Button>
              </Paper>
            ))}
            {!rows.length && <Typography sx={{ p: 2 }}>Nothing to show. Add a {mod.single} or clear the search.</Typography>}
          </>
        )}
      </Box>

      <Dialog open={!!form} onClose={() => setForm(null)} fullWidth maxWidth="xs">
        <form onSubmit={save} noValidate>
          <DialogTitle>Add {mod?.single}</DialogTitle>
          <DialogContent>
            {mod?.fields.map(([k, label, type]) => {
              const options = data[type];
              return (
                <TextField
                  key={k} label={label} fullWidth margin="dense" select={!!options}
                  type={options ? undefined : type || 'text'}
                  InputLabelProps={type === 'date' ? { shrink: true } : undefined}
                  value={form?.[k] ?? ''}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                >
                  {options?.map((o) => <MenuItem key={o.id} value={o.name}>{o.name}</MenuItem>)}
                </TextField>
              );
            })}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setForm(null)}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </form>
      </Dialog>
      <Snackbar open={!!message} autoHideDuration={3000} onClose={() => setMessage('')} message={message} />
    </Box>
  );
}
