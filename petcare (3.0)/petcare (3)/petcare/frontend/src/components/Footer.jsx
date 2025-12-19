import React from "react";

function Footer() {
  return (
    <footer className="footer">
      <div style={{
        maxWidth: '1100px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '32px',
        padding: '36px 0',
        borderRadius: '24px',
        background: 'rgba(15, 23, 42, 0.18)',
        backdropFilter: 'blur(18px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 30px 60px rgba(15, 23, 42, 0.18)',
        paddingInline: '42px'
      }}>
        {/* Company Info */}
        <div>
          <h3 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.35rem',
            fontWeight: '700',
            color: 'var(--white)',
            marginBottom: '18px',
            letterSpacing: '0.01em'
          }}>
            PetCare
          </h3>
          <p style={{
            color: 'var(--gray-300)',
            lineHeight: '1.6',
            marginBottom: '22px',
            fontSize: '0.95rem'
          }}>
            Professional pet care services with over 25 years of experience. 
            We provide comprehensive care for your beloved companions.
          </p>
          <div style={{
            display: 'flex',
            gap: 'var(--spacing-md)'
          }}>
            {/* Social Media Icons */}
            <a href="#" style={{
              width: '40px',
              height: '40px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--white)',
              textDecoration: 'none',
              transition: 'all 0.25s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'var(--accent-gold)';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.1)';
              e.target.style.transform = 'translateY(0)';
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
              </svg>
            </a>
            <a href="#" style={{
              width: '40px',
              height: '40px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--white)',
              textDecoration: 'none',
              transition: 'all 0.25s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'var(--accent-gold)';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.1)';
              e.target.style.transform = 'translateY(0)';
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
              </svg>
            </a>
            <a href="#" style={{
              width: '40px',
              height: '40px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--white)',
              textDecoration: 'none',
              transition: 'all 0.25s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'var(--accent-gold)';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.1)';
              e.target.style.transform = 'translateY(0)';
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.746-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001.012.001z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.1rem',
            fontWeight: '600',
            color: 'var(--white)',
            marginBottom: '16px'
          }}>
            Quick Links
          </h4>
          <ul style={{
            listStyle: 'none',
            padding: 0,
            margin: 0
          }}>
            {['Services', 'About Us', 'Contact', 'Adoption', 'Community'].map((link) => (
              <li key={link} style={{ marginBottom: 'var(--spacing-sm)' }}>
                <a href="#" style={{
                  color: 'var(--gray-300)',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  padding: '6px 0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.color = 'var(--accent-gold)'}
                onMouseLeave={(e) => e.target.style.color = 'var(--gray-300)'}>
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.1rem',
            fontWeight: '600',
            color: 'var(--white)',
            marginBottom: '16px'
          }}>
            Contact Info
          </h4>
          <div style={{ marginBottom: 'var(--spacing-md)' }}>
            <p style={{
              color: 'var(--gray-300)',
              margin: '0 0 10px 0',
              fontSize: '0.9rem'
            }}>
              📍 123 Pet Care Avenue<br />
              Veterinary District, VC 12345
            </p>
          </div>
          <div style={{ marginBottom: 'var(--spacing-md)' }}>
            <p style={{
              color: 'var(--gray-300)',
              margin: '0 0 10px 0',
              fontSize: '0.9rem'
            }}>
              📞 (555) 123-PETS<br />
              📧 info@petcare.com
            </p>
          </div>
          <div>
            <p style={{
              color: 'var(--gray-300)',
              margin: '0',
              fontSize: '0.9rem'
            }}>
              🕒 Mon-Fri: 8AM-8PM<br />
              Sat-Sun: 9AM-6PM
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.12)',
        paddingTop: '18px',
        marginTop: '28px',
        textAlign: 'center'
      }}>
        <p style={{
          color: 'rgba(226, 232, 240, 0.85)',
          margin: '0 0 6px 0',
          fontSize: '0.85rem',
          letterSpacing: '0.04em'
        }}>
          © 2025 PetCare. All Rights Reserved.
        </p>
        <p style={{
          color: 'rgba(148, 163, 184, 0.85)',
          margin: '0',
          fontSize: '0.8rem'
        }}>
          Made with ❤️ for your beloved pets
        </p>
      </div>
    </footer>
  );
}

export default Footer;

<style>{`
        .footer {
          padding: 48px 24px;
          background: radial-gradient(circle at top, rgba(14,116,144,0.35), rgba(15,23,42,0.9));
        }
        @media (max-width: 768px) {
          .footer {
            padding: 36px 16px;
          }
        }
         @keyframes slideInRight {
          0% {
            opacity: 0;
            transform: translateX(10px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes fadeIn {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }
      `}</style>
