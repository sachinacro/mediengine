// src/utils/certificateTemplate.js

export const getCertificateHTML = (cert) => {
  const details = cert.details || {};
  const patient = cert.name || "Patient";
  const age = cert.age || "";
  const gender = (cert.gender || "").toUpperCase();
  const issueDate = new Date(cert.issueDate || cert.createdAt).toLocaleDateString("en-IN");
  const place = details.place || "Indore";

  const title = cert.type
    .replace(/_/g, " ")
    .split(" ")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ") + " CERTIFICATE";

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap');
    
    body {
      font-family: 'Georgia', 'Times New Roman', serif;
      margin: 0;
      padding: 40px;
      background: #f9f9f9;
      color: #222;
    }
    .certificate {
      max-width: 800px;
      margin: 40px auto;
      background: white;
      padding: 60px 70px;
      border: 8px double #05668d;
      border-radius: 15px;
      box-shadow: 0 0 35px rgba(0,0,0,0.18);
      line-height: 1.9;
    }
    h1 {
      text-align: center;
      color: #05668d;
      font-size: 36px;
      margin: 0 0 20px;
      letter-spacing: 1px;
    }
    .header {
      text-align: center;
      color: #444;
      font-style: italic;
      margin-bottom: 30px;
      font-size: 16px;
    }
    .content {
      font-size: 19px;
      text-align: justify;
    }
    .highlight {
      font-weight: bold;
      color: #05668d;
    }
    .signature {
      margin-top: 90px;
      text-align: right;
    }
    .doctor {
      font-family: 'Dancing Script', cursive, serif;
      font-size: 32px;
      color: #05668d;
      font-weight: 700;
    }
    .doctor-info {
      font-size: 16px;
      color: #333;
      margin-top: 8px;
    }
    hr {
      border: none;
      border-top: 3px solid #05668d;
      margin: 40px 0;
    }
    .footer {
      margin-top: 60px;
      text-align: center;
      color: #666;
      font-size: 13px;
    }
    @media print {
      body { background: white; padding: 20px; }
      .certificate { box-shadow: none; border: 6px double #05668d; }
    }
  </style>
</head>
<body>
  <div class="certificate">
    <h1>${title}</h1>
    <div class="header">Issued on: ${issueDate} | Place: ${place}</div>
    <hr>

    <div class="content">
      This is to certify that <span class="highlight">${patient}</span>,<br>
      Age: <span class="highlight">${age} years</span>, 
      Gender: <span class="highlight">${gender}</span>
      ${details.fatherName ? `, S/o D/o <span class="highlight">${details.fatherName}</span>` : ""}
      ${details.idProofNo ? ` (ID Proof: ${details.idProofNo})` : ""}<br><br>

      has been examined/treated at our clinic and found to be
      <span class="highlight">${details.fitnessStatus || details.fitStatus || "MEDICALLY FIT"}</span>
      ${details.purpose ? ` for <span class="highlight">${details.purpose}</span>` : ""}.

      ${details.diagnosis ? `<br><br><strong>Diagnosis:</strong> ${details.diagnosis}` : ""}
      ${details.fromDate && details.toDate ? `<br><br><strong>Period of Rest:</strong> From ${details.fromDate} to ${details.toDate}` : ""}
      ${details.restDays ? `<br><strong>Advised Rest:</strong> ${details.restDays} days` : ""}
      ${details.advice ? `<br><br><strong>Advice:</strong> ${details.advice}` : ""}
      ${details.remarks ? `<br><br><strong>Remarks:</strong> ${details.remarks}` : ""}
    </div>

    <div class="signature">
      <div class="doctor">Dr. ${cert.doctor?.name || "Your Name"}</div>
      <div class="doctor-info">
        ${cert.doctor?.degree || "MBBS, MD"}<br>
        Reg. No: ${cert.doctor?.registrationNo || "MP-XXXXXX"}
      </div>
    </div>

    <div class="footer">
      Generated via MediScript Portal • For verification contact clinic
    </div>
  </div>
</body>
</html>
  `.trim();
};

export const stripHtml = (html) => {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
};