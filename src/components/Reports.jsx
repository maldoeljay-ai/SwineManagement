import { Line, Radar, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, RadialLinearScale, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import Swal from 'sweetalert2';
import { addNotification } from '../lib/notifications';
import { isAuthorized } from '../utils/permissions';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, RadialLinearScale, BarElement, Title, Tooltip, Legend, Filler);

export default function Reports({ profile }) {
  const fcrData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [{
      label: 'FCR (Lower is Better)',
      data: [3.4, 3.3, 3.2, 3.1, 3.0],
      borderColor: '#f97316',
      backgroundColor: 'rgba(249, 115, 22, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#f97316',
      pointBorderColor: 'white',
      pointBorderWidth: 2,
      pointRadius: 5,
    }]
  };

  const complianceData = {
    labels: ['Vaccinations', 'Treatments', 'Checkups', 'Feeding Logs', 'Weight Logs'],
    datasets: [{
      label: 'Completion %',
      data: [98, 85, 92, 90, 88],
      backgroundColor: 'rgba(16, 185, 129, 0.2)',
      borderColor: '#10b981',
      pointBackgroundColor: '#10b981',
      pointBorderColor: 'white',
      pointHoverBackgroundColor: 'white',
      pointHoverBorderColor: '#10b981'
    }]
  };

  const growthData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      label: 'Avg Weight Gain (kg)',
      data: [4.2, 4.5, 4.8, 5.1],
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      borderRadius: 6,
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          font: { family: 'Inter', size: 13 }
        }
      },
      tooltip: {
        backgroundColor: '#1f2937',
        padding: 12,
        titleFont: { family: 'Inter', size: 14, weight: 'bold' },
        bodyFont: { family: 'Inter', size: 13 },
        cornerRadius: 8,
      }
    }
  };

  const canDownload = isAuthorized(profile);

  const handleDownload = () => {
    if (!canDownload) {
      Swal.fire('Access Denied', 'Only Admins or Owners can download analytics reports.', 'error');
      return;
    }
    
    Swal.fire({
      title: 'Preparing Report',
      text: 'Gathering analytics data for download...',
      timer: 1500,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    }).then(async () => {
      await addNotification('Report Downloaded', `Analytics Pro report was downloaded/printed by ${profile?.name || 'Owner'}`, 'system');
      window.print();
    });
  };

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 16px', paddingBottom: 40 }}>
      {/* Header section with explanation */}
      <div style={{ 
        background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)', 
        color: 'white', 
        padding: '32px 24px', 
        borderRadius: 20, 
        marginBottom: 24, 
        boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.4)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ background: 'rgba(255,255,255,0.2)', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14 }}>
              <i className="fas fa-chart-line" style={{ fontSize: 24 }}></i>
            </div>
            Analytics Pro
          </h2>
          <p style={{ fontSize: 16, opacity: 0.9, lineHeight: 1.6, maxWidth: 800, margin: 0 }}>
            Welcome to your advanced farm analytics. This dashboard translates your complex farm data into easy-to-understand metrics. <strong>Use these insights to optimize feed costs, monitor staff performance, and improve overall farm profitability.</strong>
          </p>
        </div>
        <i className="fas fa-chart-pie" style={{ position: 'absolute', right: -20, bottom: -40, fontSize: 180, opacity: 0.1, zIndex: 1, transform: 'rotate(-15deg)' }}></i>
      </div>

      {/* Quick Stats Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div style={{ background: 'white', padding: 20, borderRadius: 16, border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
           <div style={{ background: '#e0e7ff', padding: 14, borderRadius: 12, color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fas fa-piggy-bank" style={{ fontSize: 24 }}></i>
           </div>
           <div>
             <div style={{ color: '#6b7280', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>Active Pigs</div>
             <div style={{ color: '#1f2937', fontSize: 26, fontWeight: 900 }}>1,248</div>
           </div>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 16, border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
           <div style={{ background: '#fce7f3', padding: 14, borderRadius: 12, color: '#db2777', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fas fa-heartbeat" style={{ fontSize: 24 }}></i>
           </div>
           <div>
             <div style={{ color: '#6b7280', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>Health Score</div>
             <div style={{ color: '#1f2937', fontSize: 26, fontWeight: 900 }}>92%</div>
           </div>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 16, border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
           <div style={{ background: '#dcfce7', padding: 14, borderRadius: 12, color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fas fa-seedling" style={{ fontSize: 24 }}></i>
           </div>
           <div>
             <div style={{ color: '#6b7280', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>Feed Status</div>
             <div style={{ color: '#1f2937', fontSize: 22, fontWeight: 900 }}>Adequate</div>
           </div>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 16, border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
           <div style={{ background: '#fef9c3', padding: 14, borderRadius: 12, color: '#ca8a04', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fas fa-exclamation-triangle" style={{ fontSize: 24 }}></i>
           </div>
           <div>
             <div style={{ color: '#6b7280', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>Alerts</div>
             <div style={{ color: '#1f2937', fontSize: 26, fontWeight: 900 }}>3</div>
           </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: 24, marginBottom: 24 }}>
        
        {/* FCR Chart Card */}
        <div className="card" style={{ padding: 0, borderRadius: 20, borderTop: '4px solid #f97316', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: 24, flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#1f2937', marginBottom: 4 }}>Feed Conversion Ratio (FCR)</h3>
                <p style={{ color: '#6b7280', fontSize: 14, margin: 0 }}>Measures how efficiently pigs turn feed into meat.</p>
              </div>
              <div style={{ background: '#fff7ed', color: '#c2410c', padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 800, boxShadow: '0 2px 4px rgba(249,115,22,0.1)' }}>
                Current: 3.0
              </div>
            </div>
            
            <div style={{ background: '#f9fafb', borderLeft: '4px solid #f97316', padding: 16, borderRadius: '0 12px 12px 0', marginBottom: 20, fontSize: 14, color: '#4b5563', lineHeight: 1.6 }}>
              <strong>💡 How to use this chart:</strong> FCR shows how many kg of feed it takes to produce 1 kg of meat. 
              A <strong>lower</strong> number is better! If the orange line goes <strong>up</strong>, your pigs are eating more but gaining less weight—check for illness, bad feed quality, or feed wastage immediately.
            </div>
            
            <div style={{ height: 280, position: 'relative' }}>
              <Line data={fcrData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }} />
            </div>
          </div>
        </div>

        {/* Compliance Radar Card */}
        <div className="card" style={{ padding: 0, borderRadius: 20, borderTop: '4px solid #10b981', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: 24, flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#1f2937', marginBottom: 4 }}>Staff Protocol Compliance</h3>
                <p style={{ color: '#6b7280', fontSize: 14, margin: 0 }}>Measures how reliably staff log required tasks.</p>
              </div>
              <div style={{ background: '#ecfdf5', color: '#047857', padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 800, boxShadow: '0 2px 4px rgba(16,185,129,0.1)' }}>
                Overall: 91%
              </div>
            </div>
            
            <div style={{ background: '#f9fafb', borderLeft: '4px solid #10b981', padding: 16, borderRadius: '0 12px 12px 0', marginBottom: 20, fontSize: 14, color: '#4b5563', lineHeight: 1.6 }}>
              <strong>💡 How to use this chart:</strong> This "radar" shape shows staff performance across different duties. 
              The closer the green shape is to the outer circle, the better. Look for "dents" pointing inwards (like <em>Treatments</em> at 85%) to identify where staff need more training or supervision.
            </div>
            
            <div style={{ height: 280, position: 'relative', display: 'flex', justifyContent: 'center' }}>
              <Radar data={complianceData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Growth Bar Chart */}
        <div className="card" style={{ padding: 0, borderRadius: 20, borderTop: '4px solid #3b82f6', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: 24, flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#1f2937', marginBottom: 4 }}>Monthly Growth Trend</h3>
                <p style={{ color: '#6b7280', fontSize: 14, margin: 0 }}>Average weight gain across all active batches.</p>
              </div>
              <div style={{ background: '#eff6ff', color: '#1d4ed8', padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 800, boxShadow: '0 2px 4px rgba(59,130,246,0.1)' }}>
                Up 12%
              </div>
            </div>
            
            <div style={{ background: '#f9fafb', borderLeft: '4px solid #3b82f6', padding: 16, borderRadius: '0 12px 12px 0', marginBottom: 20, fontSize: 14, color: '#4b5563', lineHeight: 1.6 }}>
              <strong>💡 How to use this chart:</strong> Consistent upward bars mean your pigs are growing on schedule. Sudden drops might indicate a problem with feed nutrition or disease outbreak in a specific batch.
            </div>
            
            <div style={{ height: 280, position: 'relative' }}>
              <Bar data={growthData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }} />
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Insights Section */}
      <div className="card" style={{ padding: 24, borderRadius: 20, marginBottom: 24 }}>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: '#1f2937', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ background: '#fef3c7', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10 }}>
            <i className="fas fa-lightbulb" style={{ color: '#d97706', fontSize: 18 }}></i>
          </div>
          AI Actionable Insights for the Owner
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          <div style={{ padding: 20, border: '1px solid #e5e7eb', borderRadius: 16, background: 'white', transition: 'box-shadow 0.2s' }} className="card-hover">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: '#059669', fontSize: 16, fontWeight: 800 }}>
              <i className="fas fa-arrow-trend-down" style={{ background: '#d1fae5', padding: 8, borderRadius: 8 }}></i> FCR is improving
            </div>
            <p style={{ fontSize: 14, color: '#4b5563', margin: 0, lineHeight: 1.5 }}>
              Your feed efficiency has improved by 11% since January. <strong>Action:</strong> Continue using the current grower feed formula, as it is yielding excellent meat-to-feed results.
            </p>
          </div>
          <div style={{ padding: 20, border: '1px solid #e5e7eb', borderRadius: 16, background: 'white', transition: 'box-shadow 0.2s' }} className="card-hover">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: '#dc2626', fontSize: 16, fontWeight: 800 }}>
              <i className="fas fa-exclamation-circle" style={{ background: '#fee2e2', padding: 8, borderRadius: 8 }}></i> Treatment Logs Lagging
            </div>
            <p style={{ fontSize: 14, color: '#4b5563', margin: 0, lineHeight: 1.5 }}>
              Treatment compliance is "dented" at 85%. <strong>Action:</strong> Remind your health staff to log medications immediately in the <em>Health Watch</em> module after administering to avoid missed doses.
            </p>
          </div>
          <div style={{ padding: 20, border: '1px solid #e5e7eb', borderRadius: 16, background: 'white', transition: 'box-shadow 0.2s' }} className="card-hover">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: '#2563eb', fontSize: 16, fontWeight: 800 }}>
              <i className="fas fa-venus-mars" style={{ background: '#dbeafe', padding: 8, borderRadius: 8 }}></i> Strong Breeding Success
            </div>
            <p style={{ fontSize: 14, color: '#4b5563', margin: 0, lineHeight: 1.5 }}>
              Current conception rate is steady at 84%. <strong>Action:</strong> Excellent work. Keep following the alerts in the <em>Breeding Manager</em> to maintain this high productivity.
            </p>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="card" style={{ padding: '24px 32px', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, background: 'linear-gradient(to right, #ffffff, #f8fafc)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: '#f3f4f6', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12 }}>
            <i className="fas fa-file-export" style={{ fontSize: 20, color: '#4b5563' }}></i>
          </div>
          <div>
            <h4 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: '#1f2937' }}>Export Monthly Summary</h4>
            <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: 14 }}>Generate a comprehensive, easy-to-read PDF report of all metrics to share with investors or partners.</p>
          </div>
        </div>
        <button 
          className="btn-primary" 
          onClick={handleDownload}
          style={{ 
            display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', 
            fontSize: 15, borderRadius: 12, 
            opacity: canDownload ? 1 : 0.6, 
            cursor: canDownload ? 'pointer' : 'not-allowed' 
          }}
          title={!canDownload ? "Only Admins or Owners can download this report." : ""}
        >
          <i className="fas fa-download"></i> Download Full Report (PDF)
        </button>
      </div>

    </div>
  );
}