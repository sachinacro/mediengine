// src/components/prescription/InvestigationsSection.jsx
import React from "react";

const InvestigationsSection = ({ investigations, setInvestigations, handleFileUpload, handleDropboxUpload }) => {
  return (
    <>
      <div className="card">
        <h2 className="section-title">4. Investigations</h2>

        <div className="form-group">
          <div>
            <label className="label">Labs Advised</label>
            <textarea
              className="textarea"
              value={investigations.labs}
              onChange={(e) => setInvestigations({ ...investigations, labs: e.target.value })}
              placeholder="HbA1c, FBS/PPBS, Lipid profile, CBC, LFT, KFT, TSH..."
            />
          </div>
          <div>
            <label className="label">Imaging Advised</label>
            <textarea
              className="textarea"
              value={investigations.imaging}
              onChange={(e) => setInvestigations({ ...investigations, imaging: e.target.value })}
              placeholder="X-ray Chest, USG Abdomen, 2D Echo, ECG, MRI Brain..."
            />
          </div>
        </div>

        <div className="upload-section">
          <label className="label">Upload Reports (PDF/Image)</label>
          <input
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png"
            className="file-input"
            onChange={handleFileUpload}
          />
          <button className="dropbox-button" onClick={() => window.Dropbox.choose({
            success: handleDropboxUpload,
            cancel: () => {},
            linkType: "direct",
            multiselect: true,
            extensions: ['.pdf', '.jpg', '.jpeg', '.png'],
          })}>
            Upload from Dropbox
          </button>
        </div>

        {investigations.reports.length > 0 && (
          <div className="reports-list">
            <h3 className="sub-section-title">Uploaded Reports</h3>
            <ul>
              {investigations.reports.map((report, i) => (
                <li key={i}>
                  <a href={report.url} target="_blank" rel="noopener noreferrer" className="report-link">
                    {report.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <style jsx>{`
        .card {
          background: white;
          border-radius: 18px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 36px 32px;
          transition: all 0.35s ease;
          max-width: 900px;
          margin: 0 auto 24px;
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          height: 5px;
          width: 100%;
          background: linear-gradient(90deg, #1d9ad6, #44c2f5);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s ease;
        }

        .card:hover::before { transform: scaleX(1); }
        .card:hover { transform: translateY(-10px); box-shadow: 0 16px 32px rgba(0, 0, 0, 0.16); }

        .section-title {
          font-size: 1.9rem;
          font-weight: 700;
          color: #025b84;
          border-bottom: 3px solid #e6f2f7;
          padding-bottom: 8px;
          margin-bottom: 28px;
          position: relative;
        }

        .section-title::after {
          content: "";
          position: absolute;
          bottom: -3px;
          left: 0;
          width: 80px;
          height: 3px;
          background: #1d9ad6;
        }

        .form-group {
          display: grid;
          gap: 24px;
          grid-template-columns: 1fr 1fr;
          margin-bottom: 28px;
        }

        .label {
          display: block;
          font-size: 1.05rem;
          font-weight: 600;
          color: #186476;
          margin-bottom: 10px;
        }

        .textarea {
          width: 100%;
          padding: 14px 16px;
          border: 1.5px solid #3fa3b9;
          border-radius: 12px;
          font-size: 1rem;
          color: #2c3e50;
          background-color: #f8fafc;
          outline: none;
          transition: all 0.3s ease;
          min-height: 100px;
          resize: vertical;
        }

        .textarea:focus {
          border-color: #1d9ad6;
          box-shadow: 0 0 0 4px rgba(29, 154, 214, 0.25);
          background-color: #fff;
        }

        .upload-section {
          margin-top: 12px;
        }

        .file-input {
          display: block;
          width: 100%;
          padding: 14px;
          border: 1.5px dashed #3fa3b9;
          border-radius: 12px;
          background: #f8fafc;
          color: #186476;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s;
        }

        .file-input:hover {
          border-color: #1d9ad6;
          background: #f0f8ff;
        }

        .dropbox-button {
          margin-top: 12px;
          background: #0061ff;
          color: white;
          padding: 14px 24px;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .dropbox-button:hover {
          background: #0041cc;
          transform: translateY(-2px);
        }

        .reports-list {
          margin-top: 24px;
          padding: 16px;
          background: #f0f8ff;
          border-radius: 12px;
          border: 1px solid #3fa3b9;
        }

        .sub-section-title {
          font-size: 1.3rem;
          color: #025b84;
          margin-bottom: 12px;
        }

        .report-link {
          color: #1d9ad6;
          text-decoration: none;
          font-weight: 500;
        }

        .report-link:hover {
          text-decoration: underline;
        }

        @media (max-width: 768px) {
          .form-group { grid-template-columns: 1fr; }
          .card { padding: 28px 20px; }
        }
      `}</style>
    </>
  );
};

export default InvestigationsSection;