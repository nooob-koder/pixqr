import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Copy, ExternalLink, QrCode, RefreshCw } from 'lucide-react';
import { resolveQrBySlug } from '../lib/supabaseClient';
import { buildQrSvgString, createQrMatrix } from '../utils/qrRenderer';

export default function SharedQrView({ slug, onExitToStudio }) {
  const [state, setState] = useState({ loading: true, record: null, error: null });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const viewOnly = params.get('view') === '1';

    resolveQrBySlug(slug, { recordScan: !viewOnly })
      .then((record) => {
        if (!active) return;
        if (!record) {
          setState({ loading: false, record: null, error: 'QR code link was not found.' });
          return;
        }
        setState({ loading: false, record, error: null });

        if (!viewOnly && record.is_dynamic && record.content_type === 'url' && /^https?:\/\//i.test(record.payload)) {
          setTimeout(() => {
            window.location.replace(record.payload);
          }, 450);
        }
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          record: null,
          error: err?.message || 'Unable to load shared QR code.',
        });
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const svgString = useMemo(() => {
    if (!state.record) return '';
    try {
      const encodedValue = state.record.is_dynamic
        ? `${window.location.origin}/s/${state.record.slug}`
        : state.record.payload;
      const matrix = createQrMatrix(encodedValue, state.record.style?.errorCorrection || 'M');
      return buildQrSvgString({
        matrix,
        style: state.record.style,
        logo: state.record.logo || { mode: 'none' },
      });
    } catch {
      return '';
    }
  }, [state.record]);

  const handleCopyPayload = async () => {
    if (!state.record) return;
    try {
      await navigator.clipboard.writeText(state.record.payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="shared-shell">
      <div className="shared-card">
        <div className="shared-header">
          <div className="brand">
            <div className="brand-mark">
              <QrCode size={18} />
            </div>
            <div className="brand-title">
              <h1>QRCraft Studio</h1>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onExitToStudio}>
            <ArrowLeft size={14} />
            <span>Open Studio</span>
          </button>
        </div>

        {state.loading && (
          <div className="shared-body">
            <RefreshCw size={24} className="spin-icon" />
            <p className="hint-text">Resolving QR code...</p>
          </div>
        )}

        {state.error && (
          <div className="shared-body">
            <h2 style={{ margin: 0, fontSize: 18 }}>Link Unavailable</h2>
            <p className="hint-text">{state.error}</p>
            <button type="button" className="btn-primary" onClick={onExitToStudio}>
              Create a New QR Code
            </button>
          </div>
        )}

        {state.record && (
          <div className="shared-body">
            {svgString && (
              <div
                className="qr-preview-box"
                style={{ maxWidth: 260 }}
                dangerouslySetInnerHTML={{ __html: svgString }}
              />
            )}

            <div style={{ textAlign: 'center', maxWidth: '100%' }}>
              <h2 style={{ margin: '0 0 6px', fontSize: 19 }}>{state.record.title}</h2>
              <div className="stage-meta" style={{ justifyContent: 'center', marginBottom: 10 }}>
                <span className="badge mono">/s/{state.record.slug}</span>
                {state.record.is_dynamic && (
                  <span className="badge">{state.record.scanCount} scans</span>
                )}
              </div>
              <div
                className="input mono"
                style={{ fontSize: 12, wordBreak: 'break-all', textAlign: 'left' }}
              >
                {state.record.payload}
              </div>
            </div>

            <div className="pill-group" style={{ justifyContent: 'center' }}>
              {state.record.content_type === 'url' && /^https?:\/\//i.test(state.record.payload) && (
                <a
                  href={state.record.payload}
                  className="btn-primary"
                  style={{ textDecoration: 'none' }}
                >
                  <ExternalLink size={15} />
                  Open Destination
                </a>
              )}
              <button type="button" className="btn-secondary" onClick={handleCopyPayload}>
                <Copy size={15} />
                {copied ? 'Copied' : 'Copy Content'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
