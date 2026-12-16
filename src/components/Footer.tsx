
import { Mail, Shield } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="saaya-footer">
      <div className="saaya-footer-content">
        <div className="saaya-footer-brand">
          <Shield size={25} />
          <span>SAAYA</span>
        </div>

        <p>Built with purpose. Designed for safety.</p>

        <div className="saaya-footer-owner">
          <span>Created & owned by</span>
          <strong>Ishika Rastogi</strong>
        </div>

        <a href="mailto:ishxfo@gmail.com">
          <Mail size={16} />
          ishxfo@gmail.com
        </a>

        <div className="saaya-footer-bottom">
          © 2026 SAAYA. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
