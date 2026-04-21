import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Paper, Typography, TextField, Button, Select, MenuItem,
  FormControl, InputLabel, Alert, CircularProgress, FormHelperText, Grid
} from '@mui/material';
import { ArrowBack as BackIcon, Save as SaveIcon } from '@mui/icons-material';
import api from '../api/axios';

const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Lost', 'Won'];

export default function LeadForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    status: 'New', assignedTo: '', company: ''
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    // Fetch users and companies for dropdowns
    api.get('/users').then(({ data }) => setUsers(data));
    api.get('/companies').then(({ data }) => setCompanies(data));

    if (isEdit) {
      setLoading(true);
      api.get(`/leads/${id}`)
        .then(({ data }) => {
          setForm({
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || '',
            status: data.status || 'New',
            assignedTo: data.assignedTo?._id || '',
            company: data.company?._id || '',
          });
        })
        .catch(() => setApiError('Failed to load lead data'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setApiError('');
    try {
      const payload = { ...form };
      if (!payload.assignedTo) delete payload.assignedTo;
      if (!payload.company) delete payload.company;

      if (isEdit) {
        await api.put(`/leads/${id}`, payload);
      } else {
        await api.post('/leads', payload);
      }
      navigate('/leads');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to save lead');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/leads')} sx={{ color: '#94a3b8' }}>
          Back
        </Button>
        <Box>
          <Typography variant="h5" fontWeight={800}>{isEdit ? 'Edit Lead' : 'Add Lead'}</Typography>
          <Typography color="text.secondary" fontSize={14}>{isEdit ? 'Update lead details' : 'Create a new lead'}</Typography>
        </Box>
      </Box>

      <Paper sx={{ p: 4, maxWidth: 680, borderRadius: 3, bgcolor: '#1a1d2e', border: '1px solid rgba(255,255,255,0.06)' }}>
        {apiError && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{apiError}</Alert>}

        <form onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Full Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                error={!!errors.name}
                helperText={errors.name}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select name="status" value={form.status} label="Status" onChange={handleChange}>
                  {STATUS_OPTIONS.map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Assigned To</InputLabel>
                <Select name="assignedTo" value={form.assignedTo} label="Assigned To" onChange={handleChange}>
                  <MenuItem value=""><em>None</em></MenuItem>
                  {users.map((u) => (
                    <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Company</InputLabel>
                <Select name="company" value={form.company} label="Company" onChange={handleChange}>
                  <MenuItem value=""><em>None</em></MenuItem>
                  {companies.map((c) => (
                    <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 1 }}>
                <Button variant="outlined" onClick={() => navigate('/leads')} sx={{ px: 3 }}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                  disabled={loading}
                  sx={{
                    px: 4, fontWeight: 600,
                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                    boxShadow: '0 4px 16px rgba(99,102,241,0.35)',
                  }}
                >
                  {isEdit ? 'Update Lead' : 'Save Lead'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
}
