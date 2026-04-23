import { useEffect, useMemo, useState } from 'react';
import BarChart from '../../components/charts/BarChart';
import DoughnutChart from '../../components/charts/DoughnutChart';
import LineChart from '../../components/charts/LineChart';
import Select from '../../components/ui/Select';
import { getIssues } from '../../services/api';
import styles from './Analytics.module.css';

const ISSUE_CATEGORY_OPTIONS = [
  { id: 'pothole', name: 'Pothole' },
  { id: 'garbage-overflow', name: 'Garbage Overflow' },
  { id: 'streetlight-failure', name: 'Streetlight Failure' },
  { id: 'water-leakage', name: 'Water Leakage' },
  { id: 'drainage-issue', name: 'Drainage Issue' },
  { id: 'road-damage', name: 'Road Damage' },
];

/**
 * Admin Analytics Dashboard (MODULE 8)
 * Comprehensive data visualization for issue analysis
 * Charts for category distribution, time trends, and zone-wise breakdown
 */
const Analytics = () => {
  const [timeRange, setTimeRange] = useState('all');
  const [selectedZone, setSelectedZone] = useState('');
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    const fetchIssuesData = async () => {
      try {
        const response = await getIssues();
        const issuesList = response.data || response.issues || [];
        setIssues(Array.isArray(issuesList) ? issuesList : []);
      } catch (error) {
        console.error('Failed to load analytics issues:', error);
        setIssues([]);
      }
    };

    fetchIssuesData();
  }, []);

  const normalizeStatus = (status = '') => {
    const value = String(status).toLowerCase().replace(/\s+/g, '_');
    if (value === 'in_progress' || value === 'inprogress') return 'in_progress';
    return value;
  };

  const getIssueDate = (issue) => {
    const rawDate = issue.createdAt || issue.reported_at || issue.reportedDate || issue.updatedAt;
    const date = rawDate ? new Date(rawDate) : null;
    return date && !Number.isNaN(date.getTime()) ? date : null;
  };

  const zoneOptions = useMemo(() => {
    const uniqueZones = Array.from(new Set(issues.map(issue => issue.zone).filter(Boolean)));
    return uniqueZones.map(zone => ({ id: zone, name: zone }));
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const now = new Date();
    const rangeMap = {
      '1month': 30,
      '3months': 90,
      '6months': 180,
      '1year': 365,
    };
    const days = rangeMap[timeRange] || null;
    const startDate = days ? new Date(now.getTime() - days * 24 * 60 * 60 * 1000) : null;

    return issues.filter((issue) => {
      if (selectedZone && issue.zone !== selectedZone) return false;
      const issueDate = getIssueDate(issue);
      if (!issueDate) return false;
      if (!startDate) return issueDate <= now;
      return issueDate >= startDate && issueDate <= now;
    });
  }, [issues, selectedZone, timeRange]);

  const categoryCounts = useMemo(() => {
    return filteredIssues.reduce((acc, issue) => {
      const key = issue.category || 'other';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }, [filteredIssues]);

  const trendData = useMemo(() => {
    const rangeMap = {
      '1month': 30,
      '3months': 90,
      '6months': 180,
      '1year': 365,
    };
    const days = rangeMap[timeRange] || 3650;
    const monthCount = Math.max(1, Math.ceil(days / 30));
    const now = new Date();
    const labels = [];
    const reported = [];
    const resolved = [];

    for (let i = monthCount - 1; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${monthDate.getFullYear()}-${monthDate.getMonth()}`;
      labels.push(monthDate.toLocaleString('en-US', { month: 'short' }));

      const monthIssues = filteredIssues.filter((issue) => {
        const issueDate = getIssueDate(issue);
        if (!issueDate) return false;
        return `${issueDate.getFullYear()}-${issueDate.getMonth()}` === monthKey;
      });

      reported.push(monthIssues.length);
      resolved.push(
        monthIssues.filter((issue) => normalizeStatus(issue.status) === 'resolved').length
      );
    }

    return { labels, reported, resolved };
  }, [filteredIssues, timeRange]);

  const statusCounts = useMemo(() => {
    return filteredIssues.reduce(
      (acc, issue) => {
        const status = normalizeStatus(issue.status);
        if (status === 'pending' || status === 'open') acc.pending += 1;
        else if (status === 'in_progress') acc.inProgress += 1;
        else if (status === 'resolved') acc.resolved += 1;
        else if (status === 'rejected') acc.rejected += 1;
        return acc;
      },
      { pending: 0, inProgress: 0, resolved: 0, rejected: 0 }
    );
  }, [filteredIssues]);

  // Prepare data for category distribution chart
  const categoryChartData = {
    labels: ISSUE_CATEGORY_OPTIONS.map(item => item.name),
    datasets: [
      {
        label: 'Number of Issues',
        data: ISSUE_CATEGORY_OPTIONS.map(item => categoryCounts[item.id] || 0),
        backgroundColor: [
          'rgba(33, 150, 243, 0.7)',
          'rgba(255, 167, 38, 0.7)',
          'rgba(102, 187, 106, 0.7)',
          'rgba(239, 83, 80, 0.7)',
          'rgba(156, 39, 176, 0.7)',
          'rgba(255, 193, 7, 0.7)',
        ],
        borderColor: [
          '#2196f3',
          '#ffa726',
          '#66bb6a',
          '#ef5350',
          '#9c27b0',
          '#ffc107',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Prepare data for trend line chart
  const trendChartData = {
    labels: trendData.labels,
    datasets: [
      {
        label: 'Reported Issues',
        data: trendData.reported,
        borderColor: '#2196f3',
        backgroundColor: 'rgba(33, 150, 243, 0.1)',
        fill: true,
      },
      {
        label: 'Resolved Issues',
        data: trendData.resolved,
        borderColor: '#66bb6a',
        backgroundColor: 'rgba(102, 187, 106, 0.1)',
        fill: true,
      },
    ],
  };

  const statusChartData = {
    labels: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    datasets: [
      {
        label: 'Issues by Status',
        data: [
          statusCounts.pending,
          statusCounts.inProgress,
          statusCounts.resolved,
          statusCounts.rejected,
        ],
        backgroundColor: [
          'rgba(255, 167, 38, 0.7)',
          'rgba(66, 165, 245, 0.7)',
          'rgba(102, 187, 106, 0.7)',
          'rgba(239, 83, 80, 0.7)',
        ],
        borderColor: [
          '#ffa726',
          '#42a5f5',
          '#66bb6a',
          '#ef5350',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Calculate summary metrics
  const totalIssues = filteredIssues.length;
  const resolutionRate = totalIssues > 0 ? ((statusCounts.resolved / totalIssues) * 100).toFixed(1) : '0.0';
  const criticalIssues = filteredIssues.filter(i => i.severity === 'critical').length;

  const avgResponseTime = useMemo(() => {
    const resolvedIssues = filteredIssues.filter((issue) => normalizeStatus(issue.status) === 'resolved');
    if (resolvedIssues.length === 0) return '0.0 days';

    const totalHours = resolvedIssues.reduce((sum, issue) => {
      if (typeof issue.resolution_time_hours === 'number') {
        return sum + issue.resolution_time_hours;
      }

      const start = getIssueDate(issue);
      const endRaw = issue.resolved_at || issue.updatedAt;
      const end = endRaw ? new Date(endRaw) : null;

      if (!start || !end || Number.isNaN(end.getTime())) return sum;
      return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    }, 0);

    const avgDays = totalHours / resolvedIssues.length / 24;
    return `${avgDays.toFixed(1)} days`;
  }, [filteredIssues]);

  const topCategory = useMemo(() => {
    let maxCategory = null;
    let maxCount = 0;

    Object.entries(categoryCounts).forEach(([categoryId, count]) => {
      if (count > maxCount) {
        maxCount = count;
        maxCategory = categoryId;
      }
    });

    const category = ISSUE_CATEGORY_OPTIONS.find((item) => item.id === maxCategory);
    return category?.name || 'No data';
  }, [categoryCounts]);

  const peakMonth = useMemo(() => {
    if (trendData.reported.length === 0) return 'No data';
    let index = 0;
    let highest = trendData.reported[0] || 0;
    trendData.reported.forEach((value, i) => {
      if (value > highest) {
        highest = value;
        index = i;
      }
    });
    return trendData.labels[index] || 'No data';
  }, [trendData]);

  const topZone = useMemo(() => {
    const counts = filteredIssues.reduce((acc, issue) => {
      if (!issue.zone) return acc;
      acc[issue.zone] = (acc[issue.zone] || 0) + 1;
      return acc;
    }, {});
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return best ? `${best[0]} (${best[1]})` : 'No data';
  }, [filteredIssues]);

  return (
    <div className={styles.analyticsContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>📊 Analytics Dashboard</h1>
          <p className={styles.subtitle}>
            Comprehensive data insights for informed decision-making
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <Select
          label="Time Range"
          options={[
            { id: 'all', name: 'All Time' },
            { id: '1month', name: 'Last Month' },
            { id: '3months', name: 'Last 3 Months' },
            { id: '6months', name: 'Last 6 Months' },
            { id: '1year', name: 'Last Year' },
          ]}
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
        />
        <Select
          label="Filter by Zone"
          options={zoneOptions}
          value={selectedZone}
          onChange={(e) => setSelectedZone(e.target.value)}
          placeholder="All Zones"
        />
      </div>

      {/* Summary Metrics */}
      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <div className={styles.metricIcon}>📋</div>
          <div className={styles.metricContent}>
            <div className={styles.metricValue}>{totalIssues}</div>
            <div className={styles.metricLabel}>Total Issues</div>
          </div>
        </div>
        <div className={styles.metricCard}>
          <div className={styles.metricIcon}>✅</div>
          <div className={styles.metricContent}>
            <div className={styles.metricValue}>{resolutionRate}%</div>
            <div className={styles.metricLabel}>Resolution Rate</div>
          </div>
        </div>
        <div className={styles.metricCard}>
          <div className={styles.metricIcon}>⏱️</div>
          <div className={styles.metricContent}>
            <div className={styles.metricValue}>{avgResponseTime}</div>
            <div className={styles.metricLabel}>Avg Response Time</div>
          </div>
        </div>
        <div className={styles.metricCard}>
          <div className={styles.metricIcon}>🚨</div>
          <div className={styles.metricContent}>
            <div className={styles.metricValue}>{criticalIssues}</div>
            <div className={styles.metricLabel}>Critical Issues</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className={styles.chartsGrid}>
        {/* Issue Trend Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Issue Trends Over Time</h3>
            <p className={styles.chartSubtitle}>Reported vs Resolved</p>
          </div>
          <div className={styles.chartBody}>
            <LineChart data={trendChartData} height="350px" />
          </div>
        </div>

        {/* Category Distribution */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Issues by Category</h3>
            <p className={styles.chartSubtitle}>Distribution across categories</p>
          </div>
          <div className={styles.chartBody}>
            <BarChart data={categoryChartData} height="350px" />
          </div>
        </div>

        {/* Status Distribution */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Status Distribution</h3>
            <p className={styles.chartSubtitle}>Current issue status breakdown</p>
          </div>
          <div className={styles.chartBody}>
            <DoughnutChart data={statusChartData} height="350px" />
          </div>
        </div>

        {/* Additional Insights */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Key Insights</h3>
          </div>
          <div className={styles.insightsList}>
            <div className={styles.insightItem}>
              <div className={styles.insightIcon}>🔥</div>
              <div>
                <div className={styles.insightTitle}>Most Reported Category</div>
                <div className={styles.insightValue}>{topCategory}</div>
              </div>
            </div>
            <div className={styles.insightItem}>
              <div className={styles.insightIcon}>⚡</div>
              <div>
                <div className={styles.insightTitle}>Peak Reporting Time</div>
                <div className={styles.insightValue}>{peakMonth}</div>
              </div>
            </div>
            <div className={styles.insightItem}>
              <div className={styles.insightIcon}>📍</div>
              <div>
                <div className={styles.insightTitle}>Highest Activity Zone</div>
                <div className={styles.insightValue}>{topZone}</div>
              </div>
            </div>
            <div className={styles.insightItem}>
              <div className={styles.insightIcon}>⏲️</div>
              <div>
                <div className={styles.insightTitle}>Avg Resolution Time</div>
                <div className={styles.insightValue}>{avgResponseTime}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
