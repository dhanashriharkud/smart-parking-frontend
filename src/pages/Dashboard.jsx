import { useEffect, useMemo, useState } from 'react';
import api from '../api';
import { Car, Layers, CreditCard, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';

function Dashboard() {
  const [stats, setStats] = useState({ vehicles: 0, slots: 0, payments: 0 });
  const [activeVehicles, setActiveVehicles] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRange, setSelectedRange] = useState('7');
  const [revenueHistory, setRevenueHistory] = useState([]);
  const itemsPerPage = 6;

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [revRes, vehiclesRes, slotsRes, allVehiclesRes] = await Promise.all([
        api.get('/analytics/daily-revenue'),
        api.get('/analytics/active-vehicles'),
        api.get('/slots/all'),
        api.get('/vehicles/all')
      ]);

      let totalP = 0;
      let history = [];
      if (revRes.data.success && Array.isArray(revRes.data.data)) {
        history = revRes.data.data.map((item) => {
          const dateValue = item.date || item._id || item.day || item.label;
          const parsedDate = dateValue ? new Date(dateValue) : null;
          return {
            date: parsedDate && !Number.isNaN(parsedDate.getTime())
              ? parsedDate.toISOString().slice(0, 10)
              : String(dateValue),
            amount: Number(item.totalPayments ?? item.amount ?? 0),
          };
        }).filter((item) => item.date);

        totalP = history.reduce((sum, item) => sum + item.amount, 0);
      }

      const actV = vehiclesRes.data.success ? vehiclesRes.data.data : [];
      const totSlots = slotsRes.data.success ? slotsRes.data.data.length : 0;
      const totVehicles = allVehiclesRes.data.success ? allVehiclesRes.data.data.length : 0;

      setStats({ vehicles: totVehicles, slots: totSlots, payments: totalP });
      setActiveVehicles(actV);
      setRevenueHistory(history);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    }
  };

  const rangeOptions = [
    { value: '7', label: 'Last 7 days' },
    { value: '15', label: 'Last 15 days' },
    { value: '30', label: 'Last 1 month' },
  ];

  const chartData = useMemo(() => {
    const days = Number(selectedRange);
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - (days - 1));

    const dayMap = {};
    for (let i = 0; i < days; i += 1) {
      const cursor = new Date(start);
      cursor.setDate(start.getDate() + i);
      const key = cursor.toISOString().slice(0, 10);
      dayMap[key] = {
        date: cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        amount: 0,
      };
    }

    revenueHistory.forEach((item) => {
      const itemDate = new Date(item.date);
      if (itemDate >= start && itemDate <= today && !Number.isNaN(itemDate.getTime())) {
        const key = itemDate.toISOString().slice(0, 10);
        if (dayMap[key]) {
          dayMap[key].amount += item.amount;
        }
      }
    });

    return Object.values(dayMap);
  }, [revenueHistory, selectedRange]);

  const totalPages = Math.ceil(activeVehicles.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = activeVehicles.slice(indexOfFirstItem, indexOfLastItem);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div>
      <div className="page-header pb-15">
        <h2 className="dashboard-title m-0">Dashboard</h2>
      </div>

      <div className="grid-3 mb-15">
        <div className="stat-card mb-0 kpi-card kpi-1">
          <div className="stat-icon stat-icon-indigo">
            <Car size={24} />
          </div>
          <div className="stat-content">
            <h3>Total Vehicles</h3>
            <p className="kpi-value">{stats.vehicles}</p>
          </div>
        </div>

        <div className="stat-card mb-0 kpi-card kpi-2">
          <div className="stat-icon stat-icon-amber">
            <Layers size={24} />
          </div>
          <div className="stat-content">
            <h3>Total Slots</h3>
            <p className="kpi-value">{stats.slots}</p>
          </div>
        </div>

        <div className="stat-card mb-0 kpi-card kpi-3">
          <div className="stat-icon stat-icon-emerald">
            <CreditCard size={24} />
          </div>
          <div className="stat-content">
            <h3>Total Payments</h3>
            <p className="kpi-value">{stats.payments}</p>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card card-flex-col">
          <div className="card-header">
            <h3 className="card-title">Active Booking Table</h3>
          </div>
          <div className="table-container flex-1-col table-scroll-400">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle No.</th>
                  <th>Type</th>
                  <th>Slot</th>
                  <th>Entry Time</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.length > 0 ? (
                  currentItems.map((v, i) => (
                    <tr key={i}>
                      <td className="fw-500">{v.vehicleNumber}</td>
                      <td><span className="badge badge-info">{v.vehicleType}</span></td>
                      <td>{v.slotNumber}</td>
                      <td>{new Date(v.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center-p2 text-slate-500 p-2rem">No active bookings</td>
                  </tr>
                )}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="pagination-container">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  Prev
                </button>
                <span className="pagination-text">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="card card-flex-col">
          <div className="card-header">
            <h3 className="card-title">Payment Graph</h3>
          </div>
          <div className="card-body payment-chart-card">
            <div className="chart-toolbar">
              <div>
                <p className="text-slate-500" style={{ margin: 0, fontSize: '0.95rem' }}>
                  Revenue trends for the selected period
                </p>
              </div>
              <select
                className="range-select"
                value={selectedRange}
                onChange={(e) => setSelectedRange(e.target.value)}
              >
                {rangeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="payment-chart-wrapper">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: 14, borderColor: '#e2e8f0', boxShadow: '0 10px 25px rgba(15, 23, 42, 0.08)' }}
                      formatter={(value) => [`₹${value}`, 'Payments']}
                    />
                    <Bar dataKey="amount" radius={[12, 12, 0, 0]} fill="#2563eb">
                      {chartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.amount > 0 ? '#1d4ed8' : '#c7d2fe'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="graph-empty-state">
                  No payment data available for the selected range.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
