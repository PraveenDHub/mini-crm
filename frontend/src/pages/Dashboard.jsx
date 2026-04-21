import { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, CircularProgress, Skeleton } from '@mui/material';
import {
  PeopleAlt as LeadsIcon,
  StarRate as QualifiedIcon,
  Today as TodayIcon,
  CheckCircle as DoneIcon,
} from '@mui/icons-material';
import api from '../api/axios';

const StatCard = ({ title, value, icon, gradient, loading }) => (
  <Paper sx={{
    p: 3, borderRadius: 3,
    background: gradient,
    border: '1px solid rgba(255,255,255,0.08)',
    position: 'relative', overflow: 'hidden',
    transition: 'transform 0.2s, box-shadow 0.2s',
    '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 12px 40px rgba(0,0,0,0.3)' },
  }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <Box>
        <Typography fontSize={12} fontWeight={600} color="rgba(255,255,255,0.65)" letterSpacing={0.5} textTransform="uppercase">
          {title}
        </Typography>
        {loading ? (
          <Skeleton width={60} height={48} sx={{ bgcolor: 'rgba(255,255,255,0.1)', mt: 0.5 }} />
        ) : (
          <Typography fontSize={40} fontWeight={800} color="white" lineHeight={1.2} mt={0.5}>
            {value}
          </Typography>
        )}
      </Box>
      <Box sx={{
        width: 48, height: 48, borderRadius: 2,
        bgcolor: 'rgba(255,255,255,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {icon}
      </Box>
    </Box>
    {/* Decorative circle */}
    <Box sx={{
      position: 'absolute', right: -20, bottom: -20,
      width: 100, height: 100, borderRadius: '50%',
      bgcolor: 'rgba(255,255,255,0.05)',
    }} />
  </Paper>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      title: 'Total Leads',
      value: stats?.totalLeads ?? 0,
      icon: <LeadsIcon sx={{ color: 'white', fontSize: 24 }} />,
      gradient: 'linear-gradient(135deg, #1e2a5a, #2d3a8c)',
    },
    {
      title: 'Qualified Leads',
      value: stats?.qualifiedLeads ?? 0,
      icon: <QualifiedIcon sx={{ color: 'white', fontSize: 24 }} />,
      gradient: 'linear-gradient(135deg, #1a3a4a, #0e7490)',
    },
    {
      title: 'Tasks Due Today',
      value: stats?.tasksDueToday ?? 0,
      icon: <TodayIcon sx={{ color: 'white', fontSize: 24 }} />,
      gradient: 'linear-gradient(135deg, #3a1a4a, #7c3aed)',
    },
    {
      title: 'Completed Tasks',
      value: stats?.completedTasks ?? 0,
      icon: <DoneIcon sx={{ color: 'white', fontSize: 24 }} />,
      gradient: 'linear-gradient(135deg, #1a3a2a, #059669)',
    },
  ];

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" fontWeight={800}>Dashboard</Typography>
        <Typography color="text.secondary" fontSize={14} mt={0.5}>
          Overview of your CRM activity
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} key={card.title}>
            <StatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Paper sx={{
        mt: 4, p: 3, borderRadius: 3,
        bgcolor: '#1a1d2e',
        border: '1px solid rgba(255,255,255,0.06)',
      }}>
        <Typography fontWeight={700} mb={1}>Welcome to Mini CRM</Typography>
        <Typography color="text.secondary" fontSize={14} lineHeight={1.8}>
          Use the sidebar to manage your <strong>Leads</strong>, <strong>Companies</strong>, and <strong>Tasks</strong>.
          Dashboard stats are pulled from live aggregation queries.
        </Typography>
      </Paper>
    </Box>
  );
}
