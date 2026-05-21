// src/components/SupportContacts.jsx
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSupportContacts } from "../../redux/Slices/receptionSlice";

const SupportContacts = () => {
  const dispatch = useDispatch();

  const {
    supportContacts = [],
    supportContactsLoading = false,
    supportContactsError = null,
  } = useSelector((state) => state.reception);

  useEffect(() => {
    dispatch(fetchSupportContacts());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchSupportContacts());
  };

  return (
    <div style={styles.wrapper} aria-live="polite">
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.title}>Clinic Support Team</h2>
          <p style={styles.subtitle}>Quick access to clinic support — call, email or view department.</p>
        </div>

        <div style={styles.actions}>
          <button
            onClick={handleRefresh}
            style={{
              ...styles.button,
              ...(supportContactsLoading ? styles.buttonLoading : {}),
            }}
            aria-label="Refresh support contacts"
            aria-busy={supportContactsLoading}
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              style={{ marginRight: 8, transform: supportContactsLoading ? 'rotate(360deg)' : 'none', transition: 'transform 400ms linear' }}
              aria-hidden
            >
              <path fill="none" stroke="currentColor" strokeWidth="1.5" d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
            </svg>

            <span style={{ fontWeight: 600 }}>{supportContactsLoading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Loading state - improved skeleton + message */}
      {supportContactsLoading && !supportContacts.length && (
        <div style={styles.loadingArea}>
          <div style={styles.skeletonGrid}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} style={styles.skeletonCard}>
                <div style={styles.skelHeader} />
                <div style={styles.skelLine} />
                <div style={styles.skelLineShort} />
              </div>
            ))}
          </div>
          <p style={styles.loadingText}>Fetching support contacts...</p>
        </div>
      )}

      {/* Error */}
      {supportContactsError && (
        <div style={styles.errorCard} role="alert">
          <div style={styles.errorContent}>
            <strong style={{ marginRight: 8 }}>Unable to load contacts.</strong>
            <span style={{ opacity: 0.9 }}>{supportContactsError}</span>
          </div>
          <div>
            <button onClick={handleRefresh} style={styles.retryBtn}>Try again</button>
          </div>
        </div>
      )}

      {/* Empty */}
      {!supportContactsLoading && !supportContactsError && supportContacts.length === 0 && (
        <div style={styles.emptyCard}>
          <div style={styles.emptyInner}>
            <div style={styles.emptyIcon}>🔍</div>
            <p style={{ margin: 0, fontSize: 16 }}>No support contacts found for this clinic.</p>
            <button onClick={handleRefresh} style={{ ...styles.button, marginTop: 12 }}>Reload</button>
          </div>
        </div>
      )}

      {/* Contacts grid */}
      {!supportContactsLoading && supportContacts.length > 0 && (
        <div style={styles.grid}>
          {supportContacts.map((contact, index) => (
            <article key={contact._id || index} style={styles.card} tabIndex={0} aria-label={contact.name || 'Support contact'}>
              <div style={styles.cardHeader}>
                <div style={styles.avatar} aria-hidden>
                  <div style={styles.avatarInner}>{contact.name?.charAt(0).toUpperCase() || 'S'}</div>
                </div>

                <div style={{ flex: 1 }}>
                  <h3 style={styles.name}>{contact.name || 'Support Person'}</h3>
                  {contact.role && <p style={styles.role}>{contact.role}</p>}
                </div>

                <div style={styles.tagWrap}>
                  <span style={styles.tag}>{contact.department || 'General'}</span>
                </div>
              </div>

              <div style={styles.cardBody}>
                {contact.phone && (
                  <div style={styles.contactRow}>
                    <span style={styles.icon} aria-hidden>📞</span>
                    <a href={`tel:${contact.phone}`} style={styles.ctaLink}>{contact.phone}</a>
                    <a href={`sms:${contact.phone}`} style={styles.secondaryLink}>Message</a>
                  </div>
                )}

                {contact.email && (
                  <div style={styles.contactRow}>
                    <span style={styles.icon} aria-hidden>✉️</span>
                    <a href={`mailto:${contact.email}`} style={styles.ctaLink}>{contact.email}</a>
                    <a href={`mailto:${contact.email}?subject=Support%20Request`} style={styles.secondaryLink}>Email</a>
                  </div>
                )}

                {/* department already shown in header as tag, but keep additional line if needed */}
                {!contact.phone && !contact.email && contact.department && (
                  <div style={styles.contactRow}>
                    <span style={styles.icon} aria-hidden>🏷️</span>
                    <span style={{ fontWeight: 600 }}>{contact.department}</span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Local styles used for animations and a couple utility classes */}
      <style jsx>{`
        @keyframes gentleSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .sr-only {
          position: absolute !important;
          width: 1px; height: 1px; padding: 0; margin: -1px;
          overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;
        }
      `}</style>
    </div>
  );
};

// Design-only styles (logic unchanged)
const styles = {
  wrapper: {
    maxWidth: '1100px',
    margin: '28px auto',
    padding: '20px',
    fontFamily: "'Inter', 'Segoe UI', Roboto, system-ui, -apple-system, sans-serif",
    color: '#0f172a',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
    flexWrap: 'wrap',
  },
  title: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: '-0.2px',
  },
  subtitle: {
    margin: '6px 0 0 0',
    color: '#475569',
    fontSize: 13,
  },
  actions: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  button: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 14px',
    background: 'linear-gradient(90deg,#186476,#1d5d90)',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
  
    fontSize: 14,
    fontWeight: 600,
  },
  buttonLoading: {
    opacity: 0.95,
  },

  loadingArea: {
    textAlign: 'center',
    padding: '18px 0 6px 0',
  },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 16,
    marginBottom: 12,
  },
  skeletonCard: {
    padding: 18,
    borderRadius: 12,
    background: 'linear-gradient(180deg,#ffffff,#f8fafc)',
    border: '1px solid #e6eefb',
    boxShadow: '0 6px 18px rgba(2,6,23,0.04)',
  },
  skelHeader: {
    height: 44,
    borderRadius: 10,
    background: 'linear-gradient(90deg,#eef2ff,#f1f5f9)',
    marginBottom: 12,
    animation: 'gentleSpin 6s linear infinite',
    opacity: 0.85,
  },
  skelLine: {
    height: 12,
    width: '80%',
    borderRadius: 6,
    background: '#eef2ff',
    marginBottom: 8,
  },
  skelLineShort: {
    height: 12,
    width: '45%',
    borderRadius: 6,
    background: '#eef2ff',
  },
  loadingText: {
    color: '#475569',
    fontSize: 14,
  },

  errorCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: '#fff7f7',
    border: '1px solid #fee2e2',
    borderRadius: 12,
    color: '#7f1d1d',
    marginBottom: 12,
  },
  errorContent: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  retryBtn: {
    padding: '8px 12px',
    background: 'linear-gradient(90deg,#ef4444,#f97316)',
    color: 'white',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 700,
  },

  emptyCard: {
    padding: 24,
    borderRadius: 12,
    background: '#f1f5f9',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyInner: {
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: 34,
    marginBottom: 8,
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 18,
    marginTop: 16,
  },
  card: {
    background: 'linear-gradient(180deg,#ffffff,#fbfdff)',
    borderRadius: 14,
    boxShadow: '0 10px 30px rgba(2,6,23,0.06)',
    overflow: 'hidden',
    transition: 'transform 220ms cubic-bezier(.2,.9,.3,1), box-shadow 220ms',
    border: '1px solid rgba(2,6,23,0.04)',
    cursor: 'pointer',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    background: 'linear-gradient(90deg,#eef2ff 0%, #f5f3ff 100%)',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg,#216ba5,#06b6d4)',
    boxShadow: 'inset 0 -6px 12px rgba(0,0,0,0.06)',
    flexShrink: 0,
  },
  avatarInner: {
    color: 'white',
    fontWeight: 800,
    fontSize: 20,
  },
  name: {
    margin: 0,
    fontSize: 16,
    fontWeight: 700,
    color: '#0f172a',
  },
  role: {
    margin: '6px 0 0 0',
    fontSize: 13,
    color: '#475569',
  },
  tagWrap: {
    marginLeft: 12,
  },
  tag: {
    background: 'linear-gradient(90deg,#e0f2fe,#eef2ff)',
    padding: '6px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    color: '#087292',
  },

  cardBody: {
    padding: 14,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  contactRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    fontSize: 14,
  },
  icon: {
    width: 28,
    textAlign: 'center',
    fontSize: 16,
  },
  ctaLink: {
    color: '#135b6f',
    textDecoration: 'none',
    fontWeight: 600,
  },
  secondaryLink: {
    marginLeft: 'auto',
    fontSize: 12,
    color: '#64748b',
    textDecoration: 'none',
    border: '1px solid rgba(15,23,42,0.04)',
    padding: '6px 8px',
    borderRadius: 8,
  },
};

export default SupportContacts;
