import { useEffect, useState } from 'react';
import {
  Box, Button, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Chip, IconButton, Skeleton,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  FormControl, InputLabel, Select, MenuItem, Grid, Alert, CircularProgress,
  Tooltip
} from '@mui/material';
import { Add as AddIcon, CheckCircle as DoneIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { format } from 'date-fns';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = { Pending: 'warning', 'In Progress': 'info', Completed: 'success' };

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', lead: '', assignedTo: '', dueDate: '', status: 'Pending' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);

  const fetchTasks = () => {
    setLoading(true);
    api.get('/tasks')
      .then(({ data }) => setTasks(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTasks();
    api.get('/leads?limit=100').then(({ data }) => setLeads(data.leads || []));
    api.get('/users').then(({ data }) => setUsers(data));
  }, []);

  const canUpdateTask = (task) => {
    return user?.role === 'admin' || task.assignedTo?._id === user?._id;
  };

  const handleMarkDone = async (task) => {
    if (!canUpdateTask(task)) return;
    try {
      await api.put(`/tasks/${task._id}`, { status: 'Completed' });
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update task');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.lead) errs.lead = 'Lead is required';
    if (!form.assignedTo) errs.assignedTo = 'Assign to a user';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    setApiError('');
    try {
      await api.post('/tasks', form);
      setDialogOpen(false);
      setForm({ title: '', description: '', lead: '', assignedTo: '', dueDate: '', status: 'Pending' });
      fetchTasks();
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '—';
    try { return format(new Date(date), 'dd MMM yyyy'); } catch { return '—'; }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>Tasks</Typography>
          <Typography color="text.secondary" fontSize={14} mt={0.5}>{tasks.length} total tasks</Typography>
        </Box>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          onClick={() => setDialogOpen(true)}
          sx={{
            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
            boxShadow: '0 4px 16px rgba(99,102,241,0.35)',
            fontWeight: 600,
          }}
        >
          Add Task
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2.5, bgcolor: '#1a1d2e', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Lead</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j}><Skeleton variant="text" width="80%" /></TableCell>
                  ))}
                </TableRow>
              ))
              : tasks.length === 0
                ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: '#64748b' }}>
                      No tasks yet. Create one!
                    </TableCell>
                  </TableRow>
                )
                : tasks.map((task) => (
                  <TableRow key={task._id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                    <TableCell sx={{ fontWeight: 600 }}>{task.title}</TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>{task.lead?.name || '—'}</TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>{task.assignedTo?.name || '—'}</TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>{formatDate(task.dueDate)}</TableCell>
                    <TableCell>
                      <Chip label={task.status} color={STATUS_COLORS[task.status] || 'default'}
                        size="small" sx={{ fontSize: 11, fontWeight: 600 }} />
                    </TableCell>
                    <TableCell align="right">
                      {task.status !== 'Completed' && (
                        <Tooltip title={canUpdateTask(task) ? 'Mark as Done' : 'Only assigned user can update'}>
                          <span>
                            <IconButton
                              size="small"
                              onClick={() => handleMarkDone(task)}
                              disabled={!canUpdateTask(task)}
                            >
                              <DoneIcon fontSize="small" sx={{ color: canUpdateTask(task) ? '#10b981' : '#374151' }} />
                            </IconButton>
                          </span>
                        </Tooltip>
                      )}
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDelete(task._id)}>
                          <DeleteIcon fontSize="small" sx={{ color: '#ef4444' }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
            }
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create Task Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#1a1d2e', borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Create Task</DialogTitle>
        <DialogContent>
          {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField label="Task Title *" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                error={!!errors.title} helperText={errors.title} fullWidth />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Description" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                fullWidth multiline rows={2} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small" error={!!errors.lead}>
                <InputLabel>Lead *</InputLabel>
                <Select value={form.lead} label="Lead *" onChange={(e) => setForm({ ...form, lead: e.target.value })}>
                  {leads.map((l) => <MenuItem key={l._id} value={l._id}>{l.name}</MenuItem>)}
                </Select>
                {errors.lead && <Typography color="error" fontSize={11} mt={0.3}>{errors.lead}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small" error={!!errors.assignedTo}>
                <InputLabel>Assign To *</InputLabel>
                <Select value={form.assignedTo} label="Assign To *" onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                  {users.map((u) => <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>)}
                </Select>
                {errors.assignedTo && <Typography color="error" fontSize={11} mt={0.3}>{errors.assignedTo}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField type="date" label="Due Date" value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select value={form.status} label="Status" onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {['Pending', 'In Progress', 'Completed'].map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving}
            startIcon={saving && <CircularProgress size={14} color="inherit" />}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
          >
            Create Task
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
