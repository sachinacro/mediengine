// src/pages/LandingPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

const LandingPage = () => {
  const navigate = useNavigate();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleLoginClick = () => {
    setShowLoginModal(true);
  };

  const handleCloseModal = () => {
    setShowLoginModal(false);
  };

  const handleSignIn = () => {
    navigate("/signin");
  };

  return (
    <div className="landing-container">
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="nav-logo">
          <span className="logo-icon">⚙️</span>
          <span className="logo-text">MediEngine</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#benefits">Benefits</a>
          <a href="#contact">Contact</a>
        </div>
        <button className="login-btn-nav" onClick={handleLoginClick}>
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            {/* Next-Gen Healthcare */}
            Digitizing Clinical
            <span className="highlight"> Prescription For Better Healthcare</span>
          </h1>
          <p className="hero-subtitle">
            MediEngine empowers healthcare professionals with cutting-edge technology 
            to streamline operations, enhance patient care, and boost practice efficiency.
          </p>
          <div className="hero-buttons">
            <button className="btn-primary" onClick={handleLoginClick}>
              Get Started
            </button>
            <button className="btn-secondary">Watch Demo</button>
          </div>
          <div className="hero-stats">
            {/* <div className="stat">
              <span className="stat-number">5K+</span>
              <span className="stat-label">Healthcare Providers</span>
            </div>
            <div className="stat">
              <span className="stat-number">500K+</span>
              <span className="stat-label">Patients Managed</span>
            </div>
            <div className="stat">
              <span className="stat-number">99.99%</span>
              <span className="stat-label">Uptime Guarantee</span>
            </div> */}
          </div>
        </div>
        {/* <div className="hero-image">
          <div className="dashboard-preview">
            <div className="preview-bar"></div>
            <div className="preview-content">
              <div className="preview-stats">
                <div className="preview-stat"></div>
                <div className="preview-stat"></div>
                <div className="preview-stat"></div>
              </div>
            </div>
          </div>
        </div> */}
        {/* // Updated Hero Section with Image */}
<div className="hero-image">
  <div className="dashboard-preview">
    <img 
      src="https://png.pngtree.com/png-vector/20250415/ourmid/pngtree-female-doctor-portrait-in-white-png-image_15971053.png"
      alt="Doctor using medical dashboard"
      className="hero-live-image"
    />
  </div>
</div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <h2 className="section-title">Powerful Features for Modern Healthcare</h2>
        <p className="section-subtitle">
          Everything you need to run your practice efficiently
        </p>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Smart Prescriptions</h3>
            <p>AI-powered prescription management with drug interaction alerts</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Patient Portal</h3>
            <p>24/7 patient access to records, appointments, and test results</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💰</div>
            <h3>Automated Billing</h3>
            <p>Seamless insurance claims and payment processing</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Analytics Engine</h3>
            <p>Real-time insights and predictive analytics</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>Secure Messaging</h3>
            <p>HIPAA-compliant communication platform</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>AI Assistant</h3>
            <p>Intelligent automation for routine tasks</p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="benefits-section">
        <div className="benefits-content">
          <h2>Why Leading Clinics Choose MediEngine</h2>
          <div className="benefits-list">
            <div className="benefit-item">
              <span className="benefit-check">✓</span>
              <div>
                <h4>50% Faster Workflows</h4>
                <p>Automate administrative tasks and reduce manual work</p>
              </div>
            </div>
            <div className="benefit-item">
              <span className="benefit-check">✓</span>
              <div>
                <h4>40% Revenue Growth</h4>
                <p>Optimize scheduling and reduce patient no-shows</p>
              </div>
            </div>
            <div className="benefit-item">
              <span className="benefit-check">✓</span>
              <div>
                <h4>Enterprise-Grade Security</h4>
                <p>Bank-level encryption and data protection</p>
              </div>
            </div>
            <div className="benefit-item">
              <span className="benefit-check">✓</span>
              <div>
                <h4>24/7 Priority Support</h4>
                <p>Dedicated support team with {'<'} 30 min response</p>
              </div>
            </div>
          </div>
          <button className="btn-primary" onClick={handleLoginClick}>
            Start Your Journey →
          </button>
        </div>
        <div className="benefits-image">
          <div className="floating-card card1"></div>
          <div className="floating-card card2"></div>
          <div className="floating-card card3"></div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Ready to Revolutionize Your Practice?</h2>
        <p>Join 5,000+ healthcare providers using MediEngine</p>
        <button className="btn-primary btn-large" onClick={handleLoginClick}>
          Get Started →
        </button>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">
            <span className="logo-icon">⚙️</span>
            <span>MediEngine</span>
          </div>
          <div className="footer-links">
            <a href="#features">Features</a>
            <a href="#benefits">Benefits</a>
            <a href="#contact">Contact</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
          </div>
          <div className="footer-social">
            <span>📘</span>
            <span>🐦</span>
            <span>📷</span>
            <span>🔗</span>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 MediEngine. All rights reserved.</p>
        </div>
      </footer>

      {/* Login Modal - Only Sign In button */}
      {showLoginModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseModal}>
              ×
            </button>
            <div className="modal-header">
              <div className="modal-icon">⚙️</div>
              <h2>Welcome to MediEngine</h2>
              <p>Sign in to access your dashboard</p>
            </div>
            <button className="modal-signin-btn" onClick={handleSignIn}>
              Sign In
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;