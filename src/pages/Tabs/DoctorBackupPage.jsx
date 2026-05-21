import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  createClinicBackup,
  getClinicBackup,
  downloadBackupFile,
} from "../../redux/Slices/backupSlice";
import { toast } from "react-toastify";

export default function DoctorBackupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, backupData, backupList } = useSelector(
    (state) => state.backup
  );
  const clinicId = useSelector((state) => state.clinic.currentClinic?._id);
  const clinicName =
    useSelector((state) => state.clinic.currentClinic?.name) || "Your Clinic";
  const clinicCode =
    useSelector((state) => state.clinic.currentClinic?.clinicCode) || "N/A";

  // CREATE BACKUP
  const handleCreateBackup = () => {
    if (!clinicId) return toast.error("Clinic not selected!");

    dispatch(createClinicBackup(clinicId)).then(() => {
      dispatch(getClinicBackup(clinicId));
    });
  };

  // FETCH BACKUP LIST
  useEffect(() => {
    if (clinicId) dispatch(getClinicBackup(clinicId));
  }, [clinicId, dispatch]);

  // -----------------------------
  // FINAL DOWNLOAD HANDLER
  // -----------------------------
  const handleDownload = async (fileName) => {
    if (!fileName || fileName === "undefined") {
      toast.error("Cannot download: file name missing!");
      return;
    }

    const res = await dispatch(downloadBackupFile({ clinicId, fileName }));

    if (res?.payload?.fileBlob) {
      const url = window.URL.createObjectURL(res.payload.fileBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="backup-page">
      {/* Internal Styling */}
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f5f7fa; }

        .backup-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #e0f7f5 0%, #f0fdfa 50%, #ecfdf5 100%);
          padding: 25px 15px;
        }

        .container { max-width: 1200px; margin: 0 auto; }

        .back-btn {
          display: inline-flex; align-items: center; gap: 10px;
          background: white; padding: 10px 18px; border-radius: 12px;
          font-weight: 600; border: 1px solid #e2e8f0;
          cursor: pointer; margin-bottom: 20px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.08);
        }
        .back-btn:hover { background: #f1f5f9; transform: translateX(-4px); }
        .back-btn::before { content: "←"; font-size: 1.3em; }

        .header { text-align: center; margin-bottom: 35px; }
        .header h1 { font-size: 2.6rem; color: #13423a; font-weight: 800; }
        .header p { color: #475569; font-size: 1.15rem; }

        .card {
          background: white; border-radius: 20px; padding: 32px;
          margin-bottom: 28px; border: 1px solid #e6f4f1;
          box-shadow: 0 10px 30px rgba(0,0,0,0.07);
        }

        .create-card {
          text-align: center;
          background: linear-gradient(135deg, #3a7561ff, #059669);
          color: white; position: relative; overflow: hidden;
        }

        .create-icon {
          width: 90px; height: 90px; border-radius: 50%;
          background: rgba(255,255,255,0.25);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px; font-size: 42px;
        }

        .btn-create {
          background: white; color: #059669;
          padding: 16px 48px; border-radius: 14px;
          font-size: 1.25rem; font-weight: 700;
          cursor: pointer;
        }

        .spinner {
          width: 22px; height: 22px; border: 3px solid #fff3;
          border-top: 3px solid white; border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .latest-card {
          border-left: 7px solid #10b981;
          background: linear-gradient(to right, #ecfdf5 0%, white 20%, white 100%);
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 18px; background: #f8fff9;
          border-radius: 14px; padding: 20px;
          border: 1px dashed #86efac;
        }

        .btn-download {
          background: #10b981; color: white;
          padding: 12px 28px; border-radius: 12px; font-weight: 600;
          cursor: pointer;
        }
        .btn-download:hover { background: #059669; }

        .history-header {
          display: flex; justify-content: space-between; align-items: center;
          border-bottom: 3px solid #e0f2f1; margin-bottom: 25px;
        }

        .count-badge {
          background: #13423a; color: white;
          padding: 10px 20px; border-radius: 30px; font-weight: bold;
        }

        .backup-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 20px;
        }

        .backup-item {
          background: #f8fff9; border: 2px solid #ccfbf1;
          border-radius: 16px; padding: 22px;
        }

        .download-small {
          background: #1e293b; color: white;
          padding: 10px; border-radius: 10px; width: 100%;
          cursor: pointer; margin-top: 12px;
        }

        .empty-state { text-align: center; padding: 70px 20px; color: #64748b; }
        .empty-icon { font-size: 80px; color: #94a3b8; }

        .footer {
          text-align: center; margin-top: 50px; background: white;
          padding: 25px; border-radius: 16px; color: #475569;
        }
      `}</style>

      <div className="container">
        {/* BACK BUTTON */}
        <button onClick={() => navigate(-1)} className="back-btn">
          Back to Dashboard
        </button>

        {/* HEADER */}
        <div className="header">
          <h1>Clinic Data Backup</h1>
          <p>
            Secure, encrypted, and always available — protect your clinic
            records
          </p>
        </div>

        {/* CREATE BACKUP */}
        <div className="card create-card">
          <div className="create-icon">DB</div>

          <h2 style={{ fontSize: "1.8rem", marginBottom: "10px" }}>
            Create New Backup
          </h2>
          <p>
            Backup for <strong>{clinicName}</strong> (Code: {clinicCode})
          </p>

          <button
            onClick={handleCreateBackup}
            disabled={loading}
            className="btn-create"
            style={{ marginTop: "20px" }}
          >
            {loading ? (
              <>
                <div className="spinner"></div> Creating...
              </>
            ) : (
              "Create Backup"
            )}
          </button>
        </div>

        {/* LATEST BACKUP */}
        {/* {backupData && (
          <div className="card latest-card">
            <h3 style={{ marginBottom: "15px", color: "#065f46" }}>
              Latest Backup
            </h3>

            <div className="info-grid">
              <div>
                <strong>File:</strong> {backupData.fileName}
              </div>
              <div>
                <strong>Size:</strong> {(backupData.size / 1024).toFixed(2)} KB
              </div>
              <div>
                <strong>Date:</strong>{" "}
                {new Date(backupData.createdAt).toLocaleString()}
              </div>
            </div>

            <button
              className="btn-download"
              onClick={() => handleDownload(backupData.fileName)}
              style={{ marginTop: "20px" }}
            >
              Download Latest Backup
            </button>
          </div>
        )} */}

        {/* BACKUP HISTORY */}
        <div className="card">
          <div className="history-header">
            <h3>Backup History</h3>
            <span className="count-badge">
              {backupList?.length || 0} Backups
            </span>
          </div>

          {backupList?.length > 0 ? (
            <div className="backup-grid">
              {backupList.map((b) => (
                <div key={b._id} className="backup-item">
                  <h4>{b.fileName}</h4>
                  <p>
                    <strong>Size:</strong> {(b.size / 1024).toFixed(2)} KB
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(b.createdAt).toLocaleString()}
                  </p>

                  <button
                    className="download-small"
                    onClick={() => handleDownload(b.fileName)}
                  >
                    Download
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📁</div>
              <h3>No Backups Found</h3>
              <p>Create a backup to keep your clinic data safe</p>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="footer">
          <p>
            All backups are encrypted and stored securely. Recommended: Download
            important backups locally.
          </p>
        </div>
      </div>
    </div>
  );
}
