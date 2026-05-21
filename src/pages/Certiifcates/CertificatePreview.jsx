// src/components/certificates/CertificatePreview.jsx
import React from "react";
import { getCertificateHTML, stripHtml } from "../Certiifcates/certificateTemplate";
import { toast } from "react-toastify";

const CertificatePreview = ({ cert, token }) => {
  if (!cert) return null;

  // ====== View PDF from Server (Your Real API) ======
  const handleViewPdf = async () => {
    const certId = cert._id;

    if (!certId || certId.startsWith("preview-")) {
      toast.error("Please save the certificate first, then proceed to view the PDF.");

      return;
    }

    // Loading window with nice message
    const pdfWindow = window.open("", "_blank");
    pdfWindow.document.write(`
      <div style="position:fixed;top:0;left:0;width:100%;height:100%;background:#f4f8fb;display:flex;align-items:center;justify-content:center;flex-direction:column;font-family:'Segoe UI',sans-serif;">
        <h2 style="color:#05668d;">Loading Certificate PDF...</h2>
        <p>कृपया प्रतीक्षा करें...</p>
        <div style="margin-top:20px;width:50px;height:50px;border:5px solid #05668d;border-top:5px solid transparent;border-radius:50%;animation:spin 1s linear infinite;"></div>
        <style>@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}</style>
      </div>
    `);

    try {
      const response = await fetch(
        `https://api.mediscript.in/api/certificate/print/${certId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error("PDF not found");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      pdfWindow.location.href = url;

    } catch (err) {
      pdfWindow.document.body.innerHTML = `
        <div style="text-align:center;padding:50px;color:#e74c3c;font-family:sans-serif;">
          <h2>PDF Load नहीं हुई</h2>
          <p>इंटरनेट कनेक्शन चेक करें या दोबारा कोशिश करें।</p>
          <button onclick="window.close()" style="padding:10px 20px;background:#05668d;color:white;border:none;border-radius:8px;cursor:pointer;">
            Close
          </button>
        </div>
      `;
    }
  };

  // ====== Print (HTML → Print) ======
  const handlePrint = () => {
    const printWin = window.open("", "_blank");
    printWin.document.write(getCertificateHTML(cert));
    printWin.document.close();
    printWin.focus();
    setTimeout(() => printWin.print(), 1000);
  };

  // ====== WhatsApp & Email ======
  const handleWhatsApp = () => {
    const text = stripHtml(getCertificateHTML(cert));
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handleEmail = () => {
    const text = stripHtml(getCertificateHTML(cert));
    window.open(`mailto:?subject=Medical Certificate&body=${encodeURIComponent(text)}`);
  };

  return (
    <div className="preview-card">
      <div className="preview-header">
        <h3>Certificate Preview</h3>
        <div className="preview-actions">
          <button onClick={handleViewPdf} className="btn-preview">
            View PDF (Server से)
          </button>
          <button onClick={handlePrint} className="btn-print">
            Print
          </button>
          <button onClick={handleWhatsApp} className="btn-wa">
            WhatsApp
          </button>
          <button onClick={handleEmail} className="btn-email">
            Email
          </button>
        </div>
      </div>

      <div 
        className="certificate-html-preview"
        dangerouslySetInnerHTML={{ __html: getCertificateHTML(cert) }}
      />

      <style jsx>{`
        .preview-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 15px 40px rgba(5,102,141,0.15);
          border: 1px solid #e3f2fd;
          margin: 30px 0;
          animation: slideDown 0.6s ease;
        }
        .preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 15px;
        }
        .preview-header h3 {
          color: #05668d;
          font-size: 1.8rem;
          font-weight: 600;
        }
        .preview-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        .btn-preview, .btn-print, .btn-wa, .btn-email {
          padding: 10px 20px;
          border: none;
          border-radius: 50px;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.95rem;
          transition: all 0.3s;
        }
        .btn-preview {
          background: linear-gradient(135deg, #05668d, #0299d8);
          color: white;
        }
        .btn-print { background: #27ae60; color: white; }
        .btn-wa { background: #25d366; color: white; }
        .btn-email { background: #f39c12; color: white; }

        .btn-preview:hover { transform: translateY(-3px); box-shadow: 0 8px 20px rgba(5,102,141,0.4); }
        .btn-print:hover { background: #219a52; }
        .btn-wa:hover { background: #1da851; }
        .btn-email:hover { background: #e67e22; }

        .certificate-html-preview {
          border: 2px dashed #dfe6e9;
          border-radius: 16px;
          padding: 30px;
          background: #f8fdff;
          min-height: 500px;
          overflow: hidden;
          font-family: 'Times New Roman', serif;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 768px) {
          .preview-header { flex-direction: column; text-align: center; }
          .preview-actions { justify-content: center; }
        }
      `}</style>
    </div>
  );
};

export default CertificatePreview;