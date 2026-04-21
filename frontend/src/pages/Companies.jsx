import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Skeleton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Grid, Alert, CircularProgress
} from '@mui/material';
import { Add as AddIcon, Business as BusinessIcon } from '@mui/icons-material';
import api from '../api/axios';

export default function Companies() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: '', industry: '', location: '', website: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCompanies = () => {
    setLoading(true);
    api.get('/companies')
      .then(({ data }) => setCompanies(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCompanies(); }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) { setErrors({ name: 'Company name is required' }); return; }
    setSaving(true);
    setApiError('');
    try {
      await api.post('/companies', form);
      setDialogOpen(false);
      setForm({ name: '', industry: '', location: '', website: '', phone: '' });
      fetchCompanies();
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create company');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>Companies</Typography>
          <Typography color="text.secondary" fontSize={14} mt={0.5}>{companies.length} companies</Typography>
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
          Add Company
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2.5, bgcolor: '#1a1d2e', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Company Name</TableCell>
              <TableCell>Industry</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Website</TableCell>
              <TableCell>Phone</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <TableCell key={j}><Skeleton variant="text" width="80%" /></TableCell>
                  ))}
                </TableRow>
              ))
              : companies.length === 0
                ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 6, color: '#64748b' }}>
                      No companies yet. Add one!
                    </TableCell>
                  </TableRow>
                )
                : companies.map((c) => (
                  <TableRow
                    key={c._id}
                    hover
                    sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'rgba(99,102,241,0.05)' } }}
                    onClick={() => navigate(`/companies/${c._id}`)}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{
                          width: 32, height: 32, borderRadius: 1.5,
                          bgcolor: 'rgba(99,102,241,0.15)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <BusinessIcon sx={{ color: '#6366f1', fontSize: 16 }} />
                        </Box>
                        <Typography fontWeight={600}>{c.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>{c.industry || '—'}</TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>{c.location || '—'}</TableCell>
                    <TableCell sx={{ color: '#6366f1' }}>{c.website || '—'}</TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>{c.phone || '—'}</TableCell>
                  </TableRow>
                ))
            }
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Company Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#1a1d2e', borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Add Company</DialogTitle>
        <DialogContent>
          {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField label="Company Name *" name="name" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={!!errors.name} helperText={errors.name} fullWidth />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Industry" name="industry" value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })} fullWidth />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Location" name="location" value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })} fullWidth />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Website" name="website" value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })} fullWidth />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Phone" name="phone" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} fullWidth />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving}
            startIcon={saving && <CircularProgress size={14} color="inherit" />}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
