import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Select, MenuItem, FormControl,
  InputLabel, Typography, Chip, IconButton, Pagination, Tooltip,
  InputAdornment, Skeleton, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions
} from '@mui/material';
import {
  Add as AddIcon, Search as SearchIcon, Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import api from '../api/axios';

const STATUS_OPTIONS = ['', 'New', 'Contacted', 'Qualified', 'Lost', 'Won'];

const STATUS_COLORS = {
  New: 'default', Contacted: 'info', Qualified: 'success', Lost: 'error', Won: 'warning',
};

export default function Leads() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leads', {
        params: { page, limit: 10, search, status },
      });
      setLeads(data.leads);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  // Reset to page 1 on filter change
  useEffect(() => { setPage(1); }, [search, status]);

  const handleDelete = async () => {
    try {
      await api.delete(`/leads/${deleteDialog.id}`);
      setDeleteDialog({ open: false, id: null });
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>Leads</Typography>
          <Typography color="text.secondary" fontSize={14} mt={0.5}>{total} total leads</Typography>
        </Box>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          onClick={() => navigate('/leads/new')}
          sx={{
            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
            boxShadow: '0 4px 16px rgba(99,102,241,0.35)',
            fontWeight: 600,
          }}
        >
          Add Lead
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2.5, borderRadius: 2.5, bgcolor: '#1a1d2e', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#64748b', fontSize: 18 }} />
                </InputAdornment>
              ),
            }}
          />
          <FormControl sx={{ minWidth: 160 }} size="small">
            <InputLabel>Status</InputLabel>
            <Select value={status} label="Status" onChange={(e) => setStatus(e.target.value)}>
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={s} value={s}>{s || 'All Statuses'}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2.5, bgcolor: '#1a1d2e', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Company</TableCell>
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
              : leads.length === 0
                ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: '#64748b' }}>
                      No leads found
                    </TableCell>
                  </TableRow>
                )
                : leads.map((lead) => (
                  <TableRow
                    key={lead._id}
                    sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}
                  >
                    <TableCell sx={{ fontWeight: 600 }}>{lead.name}</TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>{lead.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={lead.status}
                        color={STATUS_COLORS[lead.status] || 'default'}
                        size="small"
                        sx={{ fontSize: 11, fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>
                      {lead.assignedTo?.name || '—'}
                    </TableCell>
                    <TableCell sx={{ color: '#94a3b8' }}>
                      {lead.company?.name || '—'}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => navigate(`/leads/edit/${lead._id}`)}>
                          <EditIcon fontSize="small" sx={{ color: '#6366f1' }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => setDeleteDialog({ open: true, id: lead._id })}>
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

      {/* Pagination */}
      {pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={pages}
            page={page}
            onChange={(_, v) => setPage(v)}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}

      {/* Delete Confirm Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Delete Lead?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This lead will be soft-deleted and won't appear in any listing. This action can be reversed from the database.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
