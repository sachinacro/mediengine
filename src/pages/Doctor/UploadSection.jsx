import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";

function UploadSection({
  selectedPatient,
  prescriptions,
  refresh,
  setRefresh,
}) {
  console.log("selectedPatient", selectedPatient);
  const [selectedFiles, setSelectedFiles] = useState([]);
  console.log("uploads", prescriptions);
  const [reportUrls, setReportUrls] = useState([]);

  // useEffect(() => {
  //   if (prescriptions && prescriptions.data && prescriptions.data.patient) {
  //     console.log("sadfgh");
  //     const reports = prescriptions.data.patient.reports || [];
  //     console.log("reports", reports);
  //     setReportUrls(reports.map((report) => report.url));
  //   } else {
  //     setReportUrls([]);
  //   }
  // }, [prescriptions]);

  // Step 1: Populate existing reports from prescriptions
  // useEffect(() => {
  //   const reports = prescriptions?.patient?.reports || [];
  //   console.log("reports", reports);

  //   if (reports.length > 0) {
  //     setReportUrls(reports.map((report) => report.url));
  //   } else {
  //     setReportUrls([]);
  //   }
  // }, [prescriptions]);

  useEffect(() => {
    if (selectedPatient?.reports?.length) {
      setReportUrls(selectedPatient.reports.map((r) => r.url));
    } else {
      setReportUrls([]);
    }
  }, [selectedPatient]);

  const MAX_REPORTS = 4;
  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);

    setSelectedFiles((prev) => {
      const totalAlready = reportUrls.length + prev.length;
      const remainingSlots = MAX_REPORTS - totalAlready;

      if (remainingSlots <= 0) {
        toast.error("Maximum 4 reports allowed.");
        return prev;
      }

      // Take only allowed number of files
      const allowedFiles = newFiles.slice(0, remainingSlots);

      if (allowedFiles.length < newFiles.length) {
        alert(`You can upload only ${remainingSlots} more report(s).`);
      }

      return [...prev, ...allowedFiles];
    });

    e.target.value = ""; // reset input
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!selectedFiles.length)
      return toast.error("Please select at least one file");
    if (!selectedPatient?._id) return toast.error("No patient selected");

    try {
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("report", file);

        const res = await axiosInstance.post(
          `/api/reception/patient/${selectedPatient._id}/upload-report`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } },
        );

        if (res.data?.fileUrl) {
          setReportUrls((prev) => [...prev, res.data.fileUrl]);
        }
      }

      setSelectedFiles([]);
      toast.success("Reports uploaded successfully");
      setRefresh((prev) => !prev);
    } catch (err) {
      console.error(err);
      toast.error("Report upload failed");
    }
  };

  return (
    <>
      <div className="upload-section card">
        <label className="label">Upload Reports (PDF/Image)</label>

        <input
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          className="file-input"
          onChange={handleFileChange}
        />

        {/* Selected Files List */}
        {selectedFiles.length > 0 && (
          <div className="reports-list">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <span>{file.name}</span>

                <button
                  className="dropbox-button"
                  style={{ padding: "6px 12px" }}
                  onClick={() => removeFile(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={handleUpload}
          className="dropbox-button"
          style={{ marginTop: "14px" }}
        >
          Upload
        </button>

        {/* View Uploaded / Existing Reports */}
        {reportUrls.length > 0 && (
          <div className="reports-list" style={{ marginTop: "20px" }}>
            <h4 className="sub-section-title">Reports</h4>

            {reportUrls.map((url, i) => (
              <div key={i} className="report-row">
                <div className="report-info">
                  📄 <span>Report {i + 1}</span>
                </div>

                <button
                  className="view-link"
                  onClick={() => window.open(url, "_blank")}
                >
                  View
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .report-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          border-radius: 10px;
          background: #ffffff;
          border: 1px solid #dbeafe;
          margin-bottom: 8px;
        }

        .report-info {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.95rem;
          font-weight: 500;
          color: #1e293b;
        }

        .view-link {
          background: transparent;
          border: none;
          color: #0061ff;
          font-weight: 600;
          cursor: pointer;
          padding: 6px 10px;
          border-radius: 8px;
        }

        .view-link:hover {
          background: #e0f2fe;
        }

        .card {
          background: white;
          border-radius: 18px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 36px 32px;
          transition: all 0.35s ease;
          max-width: 900px;
          margin: 0 auto 24px;
        }

        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 16px 32px rgba(0, 0, 0, 0.16);
        }

        .label {
          display: block;
          font-size: 1.05rem;
          font-weight: 600;
          color: #186476;
          margin-bottom: 10px;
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
          margin-bottom: 12px;
        }

        .file-input:hover {
          border-color: #1d9ad6;
          background: #f0f8ff;
        }

        .dropbox-button {
          background: #0061ff;
          color: white;
          padding: 14px 24px;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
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

        @media (max-width: 768px) {
          .card {
            padding: 28px 20px;
          }
        }
      `}</style>
    </>
  );
}

export default UploadSection;
