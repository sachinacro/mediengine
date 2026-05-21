const ReportsTab = ({ reports = [], history = [] }) => {
  const investigations = history.flatMap((h) =>
    (h.investigations || []).map((inv, idx) => {
      const lab = typeof inv.name === "object" ? inv.name?.lab || "" : "";

      const imaging =
        typeof inv.name === "object" ? inv.name?.imaging || "" : "";

      return {
        id: `${h._id}-${idx}`,
        date: new Date(h.createdAt).toLocaleDateString("en-IN"),
        lab: lab.trim(),
        imaging: imaging.trim(),
        result: inv.result || "Pending",
      };
    }),
  );

  if (!reports.length && !investigations.length) {
    return <p style={styles.empty}>No reports or investigations</p>;
  }

  return (
    investigations.length > 0 && (
      <div style={styles.wrapper}>
        <h3 style={styles.heading}>Investigations</h3>

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>S.No</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Labs Advised</th>
                <th style={styles.th}>Imaging Advised</th>
                {/* <th style={styles.th}>Report</th> */}
              </tr>
            </thead>

            <tbody>
              {investigations.map((inv, idx) => (
                <tr
                  key={inv.id}
                  style={{
                    ...styles.tr,
                    background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                  }}
                >
                  <td style={styles.tdMuted}>{idx + 1}</td>
                  <td style={styles.tdMuted}>{inv.date}</td>
                  <td style={{ ...styles.td, whiteSpace: "pre-line" }}>
                    {inv.lab || "—"}
                  </td>
                  <td style={{ ...styles.td, whiteSpace: "pre-line" }}>
                    {inv.imaging || "—"}
                  </td>

                  {/* <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        ...(inv.result === "Pending"
                          ? styles.badgePending
                          : styles.badgeSuccess),
                      }}
                    >
                      {inv.report}
                    </span>
                  </td> */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  );
};

const styles = {
  wrapper: {
    background: "#ffffff",
    borderRadius: 16,
    padding: 24,
    boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
  },

  heading: {
    marginBottom: 16,
    color: "#0f5c6d",
    fontSize: "1.35rem",
    fontWeight: 700,
  },

  tableWrap: {
    overflowX: "auto",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "#fff",
  },

  th: {
    background: "#0f5c6d",
    color: "#ffffff",
    padding: "14px 12px",
    textAlign: "left",
    fontSize: 14,
    fontWeight: 600,
  },

  tr: {
    transition: "background 0.15s ease",
    cursor: "default",
  },

  td: {
    padding: "12px",
    fontSize: 14,
    color: "#334155",
    borderBottom: "1px solid #e5e7eb",
    verticalAlign: "top",
  },

  tdMuted: {
    padding: "12px",
    fontSize: 13,
    color: "#64748b",
    borderBottom: "1px solid #e5e7eb",
  },

  badge: {
    display: "inline-block",
    padding: "4px 10px",
    fontSize: 12,
    fontWeight: 600,
    borderRadius: 999,
  },

  badgePending: {
    background: "#fff7ed",
    color: "#b45309",
  },

  badgeSuccess: {
    background: "#ecfeff",
    color: "#0369a1",
  },

  empty: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: 16,
    marginTop: 24,
  },
};

export default ReportsTab;
