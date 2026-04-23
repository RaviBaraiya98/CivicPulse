import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Select from '../../components/ui/Select';
import { getAuthToken } from '../../services/api';
import styles from './Reports.module.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Reports Page - Official Municipal Audit Reports
 * Provides monthly summaries, zone-wise breakdowns, SLA reports, and export functionality
 */
const Reports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  // Filter states
  const currentDate = new Date();
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());
  const [zone, setZone] = useState('');
  const [category, setCategory] = useState('');
  const [department, setDepartment] = useState('');

  // Available options
  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const years = [2024, 2025, 2026].map(y => ({ value: y, label: y.toString() }));

  const zones = [
    { value: 'North Zone', label: 'North Zone' },
    { value: 'South Zone', label: 'South Zone' },
    { value: 'East Zone', label: 'East Zone' },
    { value: 'West Zone', label: 'West Zone' },
    { value: 'Central Zone', label: 'Central Zone' }
  ];

  const categories = [
    { value: 'pothole', label: 'Pothole' },
    { value: 'streetlight', label: 'Street Light' },
    { value: 'garbage', label: 'Garbage/Waste' },
    { value: 'drainage', label: 'Drainage' },
    { value: 'water', label: 'Water Supply' },
    { value: 'road', label: 'Road Damage' },
    { value: 'other', label: 'Other' }
  ];

  const departments = [
    { value: 'Roads', label: 'Roads Department' },
    { value: 'Electrical', label: 'Electrical Department' },
    { value: 'Sanitation', label: 'Sanitation Department' },
    { value: 'Water', label: 'Water Department' },
    { value: 'Drainage', label: 'Drainage Department' },
    { value: 'General', label: 'General Maintenance' }
  ];

  // Fetch report data
  const fetchReport = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      const params = new URLSearchParams({
        month: month.toString(),
        year: year.toString()
      });
      if (zone) params.append('zone', zone);
      if (category) params.append('category', category);
      if (department) params.append('department', department);

      const response = await fetch(`${API_BASE_URL}/issues/reports?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        setReport(data.data);
      } else {
        setError(data.message || 'Failed to fetch report');
      }
    } catch (err) {
      console.error('Error fetching report:', err);
      setError('Failed to load report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [month, year, zone, category, department]);

  // Export to CSV
  const exportToCSV = () => {
    if (!report) return;

    setExporting(true);

    try {
      // Build CSV content
      let csv = '';

      // Header
      csv += `CivicPulse Municipal Report\n`;
      csv += `Period: ${report.report_period.month_name} ${report.report_period.year}\n`;
      csv += `Generated: ${new Date(report.generated_at).toLocaleString()}\n`;
      csv += `Filters: ${report.filters_applied.zone}, ${report.filters_applied.category}, ${report.filters_applied.department}\n\n`;

      // Monthly Summary
      csv += `MONTHLY SUMMARY\n`;
      csv += `Total Issues,${report.monthly_summary.total_issues}\n`;
      csv += `Resolved,${report.monthly_summary.resolved}\n`;
      csv += `Pending,${report.monthly_summary.pending}\n`;
      csv += `Escalated,${report.monthly_summary.escalated}\n`;
      csv += `SLA Breached,${report.monthly_summary.sla_breached}\n`;
      csv += `Resolution Rate,${report.monthly_summary.resolution_rate}%\n`;
      csv += `Avg Resolution (hrs),${report.monthly_summary.avg_resolution_hours}\n\n`;

      // Zone Summary
      csv += `ZONE-WISE SUMMARY\n`;
      csv += `Zone,Total,Resolved,Pending,Escalated,SLA Breached,Resolution Rate\n`;
      report.zone_summary.forEach(z => {
        csv += `${z.zone},${z.total},${z.resolved},${z.pending},${z.escalated},${z.sla_breached},${z.resolution_rate}%\n`;
      });
      csv += '\n';

      // Category Summary
      csv += `CATEGORY-WISE BREAKDOWN\n`;
      csv += `Category,Total,Resolved,Pending,Resolution Rate,Avg Resolution (hrs)\n`;
      report.category_summary.forEach(c => {
        csv += `${c.category_label},${c.total},${c.resolved},${c.pending},${c.resolution_rate}%,${c.avg_resolution_hours}\n`;
      });
      csv += '\n';

      // Department Summary
      csv += `DEPARTMENT PERFORMANCE\n`;
      csv += `Department,Assigned,Resolved,Pending,SLA Breached,Resolution Rate,Compliance Rate\n`;
      report.department_summary.forEach(d => {
        csv += `${d.department},${d.assigned},${d.resolved},${d.pending},${d.sla_breached},${d.resolution_rate}%,${d.compliance_rate}%\n`;
      });

      // Download
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CivicPulse_Report_${report.report_period.month_name}_${report.report_period.year}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setExporting(false);
    }
  };

  // Get trend indicator
  const getTrendIcon = (change) => {
    if (change > 0) return '📈';
    if (change < 0) return '📉';
    return '➡️';
  };

  const getTrendColor = (change, inverse = false) => {
    if (inverse) {
      if (change > 0) return '#ef4444';
      if (change < 0) return '#10b981';
    }
    if (change > 0) return '#10b981';
    if (change < 0) return '#ef4444';
    return '#6b7280';
  };

  if (loading && !report) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Generating report...</p>
      </div>
    );
  }

  return (
    <div className={styles.reportsPage}>
      {/* Page Header */}
      <header className={styles.pageHeader}>
        <div className={styles.headerContent}>
          <div>
            <h1>📊 Audit & Reports</h1>
            <p className={styles.headerSubtitle}>
              Official municipal reports for auditing, compliance, and performance tracking
            </p>
          </div>
          <div className={styles.headerActions}>
            <Button 
              variant="primary" 
              onClick={exportToCSV}
              disabled={!report || exporting}
            >
              {exporting ? 'Exporting...' : '📥 Export CSV'}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => window.print()}
              disabled={!report}
            >
              🖨️ Print Report
            </Button>
          </div>
        </div>
      </header>

      {/* Filters Section */}
      <Card variant="outlined" className={styles.filtersCard}>
        <h3 className={styles.filterTitle}>🔍 Report Filters</h3>
        <div className={styles.filtersGrid}>
          <div className={styles.filterGroup}>
            <label>Month</label>
            <Select
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
              options={months}
              placeholder="Select Month"
            />
          </div>
          <div className={styles.filterGroup}>
            <label>Year</label>
            <Select
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              options={years}
              placeholder="Select Year"
            />
          </div>
          <div className={styles.filterGroup}>
            <label>Zone</label>
            <Select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              options={zones}
              placeholder="All Zones"
            />
          </div>
          <div className={styles.filterGroup}>
            <label>Category</label>
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={categories}
              placeholder="All Categories"
            />
          </div>
          <div className={styles.filterGroup}>
            <label>Department</label>
            <Select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              options={departments}
              placeholder="All Departments"
            />
          </div>
        </div>
      </Card>

      {error && (
        <div className={styles.errorBanner}>
          <span>⚠️</span>
          <p>{error}</p>
          <Button variant="outline" size="small" onClick={fetchReport}>
            Retry
          </Button>
        </div>
      )}

      {report && (
        <>
          {/* Report Header */}
          <div className={styles.reportHeader}>
            <div className={styles.reportMeta}>
              <h2>
                📋 Monthly Report: {report.report_period.month_name} {report.report_period.year}
              </h2>
              <p className={styles.reportGenerated}>
                Generated on {new Date(report.generated_at).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })} by {report.generated_by}
              </p>
            </div>
          </div>

          {/* Section 1: Monthly Summary */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>📈 Monthly Summary</h3>
            <div className={styles.summaryGrid}>
              <Card variant="elevated" className={styles.summaryCard}>
                <div className={styles.summaryIcon}>📋</div>
                <div className={styles.summaryContent}>
                  <span className={styles.summaryValue}>{report.monthly_summary.total_issues}</span>
                  <span className={styles.summaryLabel}>Total Issues</span>
                </div>
                {report.trend_comparison && (
                  <div 
                    className={styles.trendBadge}
                    style={{ color: getTrendColor(report.trend_comparison.total_change, true) }}
                  >
                    {getTrendIcon(report.trend_comparison.total_change)} 
                    {report.trend_comparison.total_change > 0 ? '+' : ''}{report.trend_comparison.total_change}
                  </div>
                )}
              </Card>

              <Card variant="elevated" className={styles.summaryCard}>
                <div className={styles.summaryIcon}>✅</div>
                <div className={styles.summaryContent}>
                  <span className={styles.summaryValue}>{report.monthly_summary.resolved}</span>
                  <span className={styles.summaryLabel}>Resolved</span>
                </div>
              </Card>

              <Card variant="elevated" className={styles.summaryCard}>
                <div className={styles.summaryIcon}>⏳</div>
                <div className={styles.summaryContent}>
                  <span className={styles.summaryValue}>{report.monthly_summary.pending}</span>
                  <span className={styles.summaryLabel}>Pending</span>
                </div>
              </Card>

              <Card variant="elevated" className={styles.summaryCard}>
                <div className={styles.summaryIcon}>🚨</div>
                <div className={styles.summaryContent}>
                  <span className={styles.summaryValue}>{report.monthly_summary.escalated}</span>
                  <span className={styles.summaryLabel}>Escalated</span>
                </div>
              </Card>

              <Card variant="elevated" className={styles.summaryCard}>
                <div className={styles.summaryIcon}>⚠️</div>
                <div className={styles.summaryContent}>
                  <span className={styles.summaryValue}>{report.monthly_summary.sla_breached}</span>
                  <span className={styles.summaryLabel}>SLA Breached</span>
                </div>
              </Card>

              <Card variant="elevated" className={`${styles.summaryCard} ${styles.highlight}`}>
                <div className={styles.summaryIcon}>📊</div>
                <div className={styles.summaryContent}>
                  <span className={styles.summaryValue}>{report.monthly_summary.resolution_rate}%</span>
                  <span className={styles.summaryLabel}>Resolution Rate</span>
                </div>
                {report.trend_comparison && (
                  <div 
                    className={styles.trendBadge}
                    style={{ color: getTrendColor(report.trend_comparison.resolution_rate_change) }}
                  >
                    {getTrendIcon(report.trend_comparison.resolution_rate_change)} 
                    {report.trend_comparison.resolution_rate_change > 0 ? '+' : ''}{report.trend_comparison.resolution_rate_change}%
                  </div>
                )}
              </Card>
            </div>

            {/* Trend Comparison */}
            {report.trend_comparison && (
              <Card variant="outlined" className={styles.trendCard}>
                <div className={styles.trendHeader}>
                  <span className={styles.trendTitle}>
                    📉 Comparison with {report.trend_comparison.previous_month}
                  </span>
                  <Badge 
                    variant={report.trend_comparison.trend === 'improving' ? 'success' : 
                            report.trend_comparison.trend === 'declining' ? 'danger' : 'default'}
                  >
                    {report.trend_comparison.trend.toUpperCase()}
                  </Badge>
                </div>
                <div className={styles.trendDetails}>
                  <span>Previous: {report.trend_comparison.previous_total} issues, {report.trend_comparison.previous_resolution_rate}% resolved</span>
                  <span>Change: {report.trend_comparison.total_change_percent > 0 ? '+' : ''}{report.trend_comparison.total_change_percent}% in volume</span>
                </div>
              </Card>
            )}
          </section>

          {/* Section 2: Zone-wise Summary */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>🗺️ Zone-wise Summary</h3>
            <Card variant="elevated" className={styles.tableCard}>
              <div className={styles.tableWrapper}>
                <table className={styles.dataTable}>
                  <thead>
                    <tr>
                      <th>Zone</th>
                      <th>Total</th>
                      <th>Resolved</th>
                      <th>Pending</th>
                      <th>Escalated</th>
                      <th>SLA Breached</th>
                      <th>Resolution Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.zone_summary.map((z, idx) => (
                      <tr key={idx}>
                        <td className={styles.zoneName}>{z.zone}</td>
                        <td>{z.total}</td>
                        <td className={styles.success}>{z.resolved}</td>
                        <td className={styles.warning}>{z.pending}</td>
                        <td className={styles.danger}>{z.escalated}</td>
                        <td className={styles.danger}>{z.sla_breached}</td>
                        <td>
                          <div className={styles.rateCell}>
                            <div className={styles.rateBar}>
                              <div 
                                className={styles.rateFill}
                                style={{ 
                                  width: `${z.resolution_rate}%`,
                                  backgroundColor: z.resolution_rate >= 70 ? '#10b981' : 
                                                   z.resolution_rate >= 50 ? '#f59e0b' : '#ef4444'
                                }}
                              ></div>
                            </div>
                            <span>{z.resolution_rate}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          {/* Section 3: Category-wise Breakdown */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>📂 Category-wise Breakdown</h3>
            <div className={styles.categoryGrid}>
              {report.category_summary.map((c, idx) => (
                <Card key={idx} variant="outlined" className={styles.categoryCard}>
                  <div className={styles.categoryHeader}>
                    <span className={styles.categoryName}>{c.category_label}</span>
                    <Badge variant="default">{c.total} issues</Badge>
                  </div>
                  <div className={styles.categoryStats}>
                    <div className={styles.categoryStat}>
                      <span className={styles.statValue}>{c.resolved}</span>
                      <span className={styles.statLabel}>Resolved</span>
                    </div>
                    <div className={styles.categoryStat}>
                      <span className={styles.statValue}>{c.pending}</span>
                      <span className={styles.statLabel}>Pending</span>
                    </div>
                    <div className={styles.categoryStat}>
                      <span className={styles.statValue}>{c.resolution_rate}%</span>
                      <span className={styles.statLabel}>Rate</span>
                    </div>
                    <div className={styles.categoryStat}>
                      <span className={styles.statValue}>{c.avg_resolution_hours}h</span>
                      <span className={styles.statLabel}>Avg Time</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Section 4: Department Performance */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>🏢 Department Performance</h3>
            <Card variant="elevated" className={styles.tableCard}>
              <div className={styles.tableWrapper}>
                <table className={styles.dataTable}>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Assigned</th>
                      <th>Resolved</th>
                      <th>Pending</th>
                      <th>SLA Breached</th>
                      <th>Resolution Rate</th>
                      <th>Compliance Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.department_summary.map((d, idx) => (
                      <tr key={idx}>
                        <td className={styles.deptName}>{d.department}</td>
                        <td>{d.assigned}</td>
                        <td className={styles.success}>{d.resolved}</td>
                        <td className={styles.warning}>{d.pending}</td>
                        <td className={styles.danger}>{d.sla_breached}</td>
                        <td>
                          <Badge variant={d.resolution_rate >= 70 ? 'success' : d.resolution_rate >= 50 ? 'warning' : 'danger'}>
                            {d.resolution_rate}%
                          </Badge>
                        </td>
                        <td>
                          <Badge variant={d.compliance_rate >= 90 ? 'success' : d.compliance_rate >= 70 ? 'warning' : 'danger'}>
                            {d.compliance_rate}%
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          {/* Section 5: SLA & Delay Report */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>⏱️ SLA & Delay Report</h3>
            <div className={styles.slaHeader}>
              <Card variant="outlined" className={styles.slaSummary}>
                <div className={styles.slaMetric}>
                  <span className={styles.slaValue}>{report.sla_report.total_breached}</span>
                  <span className={styles.slaLabel}>Total SLA Breaches</span>
                </div>
                <div className={styles.slaMetric}>
                  <span className={`${styles.slaValue} ${report.sla_report.breach_rate > 20 ? styles.danger : ''}`}>
                    {report.sla_report.breach_rate}%
                  </span>
                  <span className={styles.slaLabel}>Breach Rate</span>
                </div>
              </Card>
            </div>

            {report.sla_report.top_delayed_issues.length > 0 && (
              <Card variant="elevated" className={styles.tableCard}>
                <h4 className={styles.tableTitle}>Top Delayed Issues</h4>
                <div className={styles.tableWrapper}>
                  <table className={styles.dataTable}>
                    <thead>
                      <tr>
                        <th>Issue ID</th>
                        <th>Category</th>
                        <th>Zone</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Days Overdue</th>
                        <th>Priority</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.sla_report.top_delayed_issues.slice(0, 10).map((issue, idx) => (
                        <tr key={idx}>
                          <td className={styles.issueId}>{issue.issue_id}</td>
                          <td>{issue.category}</td>
                          <td>{issue.zone}</td>
                          <td>{issue.department}</td>
                          <td>
                            <Badge variant={issue.status === 'resolved' ? 'success' : 'warning'}>
                              {issue.status}
                            </Badge>
                          </td>
                          <td className={styles.danger}>{issue.days_overdue} days</td>
                          <td>
                            <Badge variant={issue.priority === 'critical' ? 'danger' : 
                                          issue.priority === 'high' ? 'warning' : 'default'}>
                              {issue.priority}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </section>

          {/* Report Footer */}
          <footer className={styles.reportFooter}>
            <div className={styles.footerContent}>
              <p>
                <strong>CivicPulse</strong> - Municipal Issue Management System
              </p>
              <p className={styles.footerNote}>
                This is an official report generated for municipal auditing purposes.
                Report Period: {report.report_period.month_name} {report.report_period.year}
              </p>
              <p className={styles.footerTimestamp}>
                Generated: {new Date(report.generated_at).toISOString()}
              </p>
            </div>
          </footer>
        </>
      )}
    </div>
  );
};

export default Reports;
