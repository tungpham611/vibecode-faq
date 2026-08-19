'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useApp } from '@/context/AppContext';
import { ZALO_OA_URL } from '@/lib/site-config';

export default function ContactWidget() {
  const { chatOpen, toggleChat } = useApp();
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(ZALO_OA_URL, { errorCorrectionLevel: 'H', margin: 1, width: 300 }).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {chatOpen && (
        <div className="contact-panel fade-in">
          <div className="contact-header">
            <div className="contact-title">Liên hệ</div>
            <button className="contact-close-btn" onClick={toggleChat} aria-label="Đóng">
              ×
            </button>
          </div>
          <div className="contact-body">
            <div className="contact-subtitle">Dịch vụ tư vấn trực tiếp</div>

            <div className="contact-hours">
              <div className="contact-hours-label">Thời gian phục vụ</div>
              <div>Từ 10:00 – 17:00</div>
              <div className="contact-hours-note">(trừ Thứ 7, Chủ nhật và ngày lễ)</div>
            </div>

            <div className="contact-qr-row">
              <a href={ZALO_OA_URL} target="_blank" rel="noopener noreferrer" className="contact-qr-box" aria-label="Quét QR để chat Zalo">
                {qrDataUrl && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qrDataUrl} alt="QR chat Zalo OA" />
                    <span className="contact-qr-badge">Za</span>
                  </>
                )}
              </a>
              <a href={ZALO_OA_URL} target="_blank" rel="noopener noreferrer" className="contact-start-link">
                Bắt đầu cuộc trò chuyện
              </a>
            </div>

            <a href={ZALO_OA_URL} target="_blank" rel="noopener noreferrer" className="contact-zalo-btn">
              Zalo
            </a>
          </div>
        </div>
      )}

      <button className="chat-launcher" onClick={toggleChat}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.6 8.6 0 0 1-3.9-.9L3 20l1-4.6a8.4 8.4 0 1 1 17-3.9z"></path>
          <circle cx={8.5} cy={11.5} r={0.5} fill="#ffffff"></circle>
          <circle cx={12.5} cy={11.5} r={0.5} fill="#ffffff"></circle>
          <circle cx={16.5} cy={11.5} r={0.5} fill="#ffffff"></circle>
        </svg>
        <span className="chat-launcher-label">Chat với AFTEE</span>
      </button>
    </>
  );
}
