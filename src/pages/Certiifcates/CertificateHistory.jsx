// src/components/certificates/CertificateHistory.jsx
import React from "react";

const CertificateHistory = ({
  history = [],
  onViewPdf,
  onPrint,
  onWhatsApp,
  onEmail,
}) => {
  if (!history || history.length === 0) {
    return (
      <div className="history-card">
        <p style={{ textAlign: "center", color: "#777", fontSize: "1.2rem", padding: "60px 20px" }}>
          No certificates generated yet.
        </p>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" };
    return date.toLocaleDateString("en-IN", options).replace(",", " |");
  };

  const getTypeLabel = (type) =>
    type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="history-card">
      <h3>Recent Certificates</h3>

      <div className="history-list">
        {history.map((cert) => (
          <div key={cert._id} className="history-item">
            <div className="cert-info">
              <div className="cert-type">{getTypeLabel(cert.type)}</div>
              <div className="cert-patient">
                <strong>{cert.name}</strong> • {cert.age} yrs • {cert.gender}
              </div>
              <div className="cert-meta">
                <span className="cert-date">{formatDate(cert.issueDate || cert.createdAt)}</span>
                <span className="cert-id">ID: {cert._id.slice(-8)}</span>
              </div>
            </div>

            <div className="cert-actions">
              <button onClick={() => onViewPdf(cert._id, cert.type)} title="Download PDF">
                Download
              </button>
              <button onClick={() => onPrint(cert)} title="Print">
                Print
              </button>
              <button onClick={() => onWhatsApp(cert)} title="WhatsApp">
                WhatsApp
              </button>
              <button onClick={() => onEmail(cert)} title="Email">
                Email
              </button>
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .history-card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          margin-top: 40px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }

        .history-card h3 {
          margin: 0 0 24px 0;
          text-align: center;
          color: #03678f;
          font-size: 1.8rem;
          font-weight: 600;
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .history-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 22px;
          background: linear-gradient(135deg, #f8fdff, #f0f9fb);
          border: 2px solid #e3f2fd;
          border-radius: 14px;
          transition: all 0.3s ease;
        }

        .history-item:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 25px rgba(5,102,141,0.18);
          border-color: #05668d;
        }

        .cert-info {
          flex: 1;
        }

        .cert-type {
          font-size: 1.15rem;
          font-weight: bold;
          color: #05668d;
          margin-bottom: 6px;
        }

        .cert-patient {
          font-size: 1.1rem;
          color: #2c3e50;
          margin-bottom: 6px;
        }

        .cert-meta {
          display: flex;
          gap: 12px;
          font-size: 0.9rem;
          color: #555;
        }

        .cert-id {
          background: #e3f2fd;
          padding: 4px 10px;
          border-radius: 6px;
          font-family: monospace;
          font-weight: bold;
          color: #05668d;
        }

        .cert-actions {
          display: flex;
          gap: 10px;
        }

        .cert-actions button {
          padding: 10px 16px;
          border: none;
          border-radius: 50px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s;
          font-size: 0.9rem;
        }

        .cert-actions button:nth-child(1) { background: #d32f2f; color: white; }
        .cert-actions button:nth-child(2) { background: #1976d2; color: white; }
        .cert-actions button:nth-child(3) { background: #25d366; color: white; }
        .cert-actions button:nth-child(4) { background: #ff9800; color: white; }

        .cert-actions button:hover {
          transform: scale(1.08);
        }

        @media (max-width: 768px) {
          .history-item {
            flex-direction: column;
            text-align: center;
          }
          .cert-actions {
            margin-top: 12px;
          }
          .cert-meta {
            flex-direction: column;
            gap: 6px;
          }
        }
      `}</style>
    </div>
  );
};

export default CertificateHistory;