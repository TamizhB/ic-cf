"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "yc_invitation_opened_v1";

function markOpened() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore
  }
  try {
    // 1 year
    document.cookie = `${STORAGE_KEY}=1; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // ignore
  }
}

export default function InvitationOpening({ preview = false }: { preview?: boolean }) {
  const [opening, setOpening] = useState(false);
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // Safety: if already opened, hide immediately (unless previewing).
    if (!preview) {
      try {
        if (localStorage.getItem(STORAGE_KEY)) {
          markOpened();
          setGone(true);
          return;
        }
      } catch {
        // ignore
      }
    }

    const t = window.setTimeout(() => setOpening(true), 500);
    return () => window.clearTimeout(t);
  }, [preview]);

  useEffect(() => {
    if (!opening) return;
    // 0.75x speed => slower/longer timings
    const t1 = window.setTimeout(() => setFading(true), 1900);
    const t2 = window.setTimeout(() => {
      if (!preview) markOpened();
      setGone(true);
    }, 2700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [opening, preview]);

  if (gone) return null;

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
  };

  return (
    <div
      className={`invite-opening ${opening ? "is-opening" : ""} ${fading ? "is-fading" : ""}`}
      role="dialog"
      aria-label="Welcome invitation"
      aria-modal="true"
    >
      <div className="invite-opening__backdrop" />
      <div className="invite-opening__stage" onClick={handleOpen}>
        <p className="invite-opening__hint">{opening ? "Welcome" : "Tap to open"}</p>

        <div className={`invite-card ${opening ? "is-open" : ""}`}>
          <div className="invite-card__panel invite-card__panel--left">
            <div className="invite-card__face invite-card__face--outer">
              <div className="invite-card__border">
                <div className="invite-card__monogram">
                  <span className="invite-card__monogram-top">Yazhini</span>
                  <span className="invite-card__monogram-main">Cards &amp; Prints</span>
                  <span className="invite-card__monogram-sub">Wedding Invitations</span>
                </div>
              </div>
            </div>
            <div className="invite-card__face invite-card__face--inner" />
          </div>

          <div className="invite-card__panel invite-card__panel--right">
            <div className="invite-card__face invite-card__face--outer">
              <div className="invite-card__border invite-card__border--right">
                <div className="invite-card__seal">
                  <span className="invite-card__seal-ring" />
                  <span className="invite-card__seal-text">YC</span>
                </div>
                <p className="invite-card__invite-text">You are warmly invited</p>
                <p className="invite-card__invite-sub">to explore our collection</p>
              </div>
            </div>
            <div className="invite-card__face invite-card__face--inner" />
          </div>

          <div className="invite-card__center">
            <div className="invite-card__center-inner">
              <p className="invite-card__center-kicker">Anbu Offset</p>
              <h2 className="invite-card__center-title">Yazhini Cards</h2>
              <div className="invite-card__center-line" />
              <p className="invite-card__center-sub">Beautiful invitations for every celebration</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}