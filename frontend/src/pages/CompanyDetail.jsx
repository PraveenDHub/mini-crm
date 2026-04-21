import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Paper, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, Skeleton, Grid
} from '@mui/material';
import { ArrowBack as BackIcon, Business as BusinessIcon } from '@mui/icons-material';
import api from '../api/axios';

const STATUS_COLORS = {
  New: 'default', Contacted: 'info', Qualified: 'success', Lost: 'error', Won: 'warning',
};

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/companies/${id}`)
      .then(({ data }) => setData(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Box>
        <Skeleton width={200} height={40} sx={{ mb: 3 }} />
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 3, mb: 3 }} />
        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 3 }} />
      </Box>
    );
  }

  const { company, leads } = data || {};

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/companies')} sx={{ color: '#94a3b8' }}>
          Back
        </Button>
        <Box>
          <Typography variant="h5" fontWeight={800}>{company?.name}</Typography>
          <Typography color="text.secondary" fontSize={14}>{company?.industry}</Typography>
        </Box>
      </Box>

      {/* Company Info */}
      <Paper sx={{ p: 3, borderRadius: 3, bgcolor: '#1a1d2e', border: '1px solid rgba(255,255,255,0.06)', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Box sx={{
            width: 52, height: 52, borderRadius: 2.5,
            background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(34,211,238,0.1))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <BusinessIcon sx={{ color: '#6366f1', fontSize: 24 }} />
          </Box>
          <Box>
            <Typography fontWeight={700} fontSize={18}>{company?.name}</Typography>
            <Typography color="text.secondary" fontSize={13}>{company?.industry || 'No industry set'}</Typography>
          </Box>
        </Box>

        <Grid container spacing={2}>
          {[
            { label: 'Location', value: company?.location },
            { label: 'Website', value: company?.website },
            { label: 'Phone', value: company?.phone },
            { label: 'Description', value: company?.description },
          ].map(({ label, value }) => (
            <Grid item xs={12} sm={6} key={label}>
              <Typography fontSize={11} color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing={0.5}>
                {label}
              </Typography>
              <Typography fontSize={14} mt={0.3} color={value ? 'text.primary' : '#475569'}>
                {value || '—'}
              </Typography>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Associated Leads */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="h6" fontWeight={700}>Associated Leads ({leads?.length || 0})</Typography>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2.5, bgcolor: '#1a1d2e', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4, color: '#64748b' }}>
                  No leads associated with this company
                </TableCell>
              </TableRow>
            ) : (
              leads?.map((lead) => (
                <TableRow key={lead._id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{lead.name}</TableCell>
                  <TableCell sx={{ color: '#94a3b8' }}>{lead.email}</TableCell>
                  <TableCell>
                    <Chip label={lead.status} color={STATUS_COLORS[lead.status] || 'default'}
                      size="small" sx={{ fontSize: 11, fontWeight: 600 }} />
                  </TableCell>
                  <TableCell sx={{ color: '#94a3b8' }}>{lead.assignedTo?.name || '—'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
