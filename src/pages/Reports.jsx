import { useState } from 'react';
import { demoReports } from '../data/workflowEngine';
import DecisionReport from '../components/DecisionReport';
import { FileText, ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';

const typeIcons = {
  affordability: '🏠',
  simulation: '📈',
  portfolio: '📊',
  health: '❤️',
  planning: '🎯',
};

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState(null);

  if (selectedReport) {
    return (
      <div>
        <button className="kb-back-btn" onClick={() => setSelectedReport(null)}>
          <ArrowLeft size={16} /> Back to Reports
        </button>
        <DecisionReport report={selectedReport.report} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Decision Reports</h1>
        <p>Every workflow generates a structured decision report. Review past analyses and recommendations.</p>
      </div>

      <div className="reports-list">
        {demoReports.map(rpt => (
          <div
            key={rpt.id}
            className="report-list-item"
            onClick={() => setSelectedReport(rpt)}
            role="button"
            tabIndex={0}
          >
            <div className="report-item-icon">
              {typeIcons[rpt.type] || '📄'}
            </div>
            <div className="report-item-content">
              <h3 className="report-item-title">{rpt.title}</h3>
              <p className="report-item-summary">{rpt.summary}</p>
              <div className="report-item-meta">
                <span className="report-meta-item">
                  <Calendar size={12} /> {rpt.date}
                </span>
                <span className="report-meta-item">
                  <CheckCircle2 size={12} /> {rpt.status}
                </span>
                <span className="report-type-tag">{rpt.type}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {demoReports.length === 0 && (
        <div className="empty-state">
          <FileText size={48} />
          <p>No reports yet. Start a workflow in the Workspace to generate your first Decision Report.</p>
        </div>
      )}
    </div>
  );
}
