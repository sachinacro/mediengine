import React from "react";

const TermsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <h2>Terms & Conditions</h2>

        <div className="modal-content">
          <p>
            I, the undersigned User, hereby provide this unconditional and
            irrevocable legal undertaking to Mediscript of my own free will and
            after fully understanding the nature, scope, and implications of every
            clause stated herein.
          </p>

          <h3>1. Nature of the Platform</h3>
          <p>
            I acknowledge that Mediscript is a software and educational platform.
            It provides digital assistance, documentation tools, and learning
            resources, and does <strong>not</strong> provide:
          </p>
          <ul>
            <li>medical advice</li>
            <li>clinical evaluation or diagnosis</li>
            <li>treatment or therapeutic guidance</li>
            <li>emergency support or healthcare services</li>
          </ul>
          <p>
            Any content or output generated is general, educational, and may
            contain inaccuracies. It must not be interpreted as professional
            medical guidance.
          </p>

          <h3>2. Responsibilities of Registered Medical Practitioners</h3>
          <p>
            If I am an MBBS, BAMS, or BHMS practitioner, I am solely and fully
            responsible for all medical decisions, prescriptions, dosages,
            investigations, diagnoses, certificates, and treatment outcomes.
          </p>
          <p>
            Mediscript has no role in the doctor–patient relationship and cannot
            be held liable for medical errors or adverse outcomes.
          </p>

          <h3>3. Responsibilities of Students</h3>
          <p>
            If I am a student, I shall use Mediscript strictly for academic study
            and not for treating or prescribing real patients. Any unsupervised
            medical activity is my own responsibility.
          </p>

          <h3>4. Verification of Medical Information</h3>
          <p>
            I shall independently verify all medical information from recognized
            authoritative sources. Mediscript does not guarantee accuracy,
            completeness, or clinical appropriateness.
          </p>

          <h3>5. Limitation of Liability</h3>
          <p>
            I waive all claims against Mediscript for any damages or outcomes
            arising from my usage of the platform. Mediscript’s total cumulative
            liability shall not exceed:
          </p>
          <p><strong>₹1 (Indian Rupee One)</strong></p>

          <h3>6. Indemnification</h3>
          <p>
            I agree to indemnify and hold Mediscript harmless against any claims,
            complaints, lawsuits, regulatory actions, or losses arising due to my
            conduct, misuse, or negligence.
          </p>

          <h3>7. Intellectual Property</h3>
          <p>
            All software, logic, algorithms, templates, UI/UX, data structures,
            written content, brand elements, and proprietary innovations belong
            solely to Mediscript.
          </p>
          <p>
            I shall not copy, extract, reverse-engineer, reproduce, distribute, or
            use Mediscript’s IP for competitive software or platforms.
          </p>

          <h3>8. Data Usage</h3>
          <p>
            I consent to data processing under the Digital Personal Data
            Protection Act, 2023, and IT Act, 2000. Mediscript is not liable for
            breaches caused by device theft, weak passwords, or external attacks
            beyond reasonable control.
          </p>

          <h3>9. Prohibited Activities</h3>
          <p>I agree that I shall not:</p>
          <ul>
            <li>use Mediscript for illegal or unethical purposes</li>
            <li>impersonate a doctor or regulatory authority</li>
            <li>falsify medical data</li>
            <li>violate NMC / NCISM / Homoeopathy Council rules</li>
          </ul>
          <p>
            Any misuse may result in immediate account termination without notice.
          </p>

          <h3>10. Waiver of Legal Action</h3>
          <p>
            I irrevocably agree not to initiate or support any legal complaint,
            consumer dispute, civil or criminal proceeding against Mediscript
            relating to my use of the platform.
          </p>

          <h3>11. Governing Law</h3>
          <p>
            These terms are governed exclusively by the laws of India. All
            disputes fall strictly under the jurisdiction of the courts of
            <strong> Ahmedabad, Gujarat</strong>.
          </p>
        </div>

        <button onClick={onClose} className="close-btn">Close</button>

        <style jsx>{`
          .modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.55);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
          }
          .modal-box {
            background: #fff;
            padding: 28px;
            width: 92%;
            max-width: 750px;
            border-radius: 14px;
            max-height: 85vh;
            overflow-y: auto;
            box-shadow: 0 8px 25px rgba(0,0,0,0.2);
          }
          h2 {
            margin-bottom: 12px;
          }
          h3 {
            margin-top: 18px;
            color: #186476;
            font-size: 1.05rem;
            font-weight: 600;
          }
          .modal-content {
            margin-top: 10px;
            color: #333;
            line-height: 1.65;
            font-size: 0.95rem;
          }
          ul {
            margin-left: 20px;
            list-style: disc;
          }
          .close-btn {
            margin-top: 20px;
            background: #186476;
            border: none;
            padding: 12px 22px;
            color: white;
            font-weight: 600;
            border-radius: 8px;
            cursor: pointer;
          }
        `}</style>
      </div>
    </div>
  );
};

export default TermsModal;
