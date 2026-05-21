"use client";

/* eslint-disable @next/next/no-img-element */

import { MapPin, Music, Play, QrCode, Send } from "lucide-react";
import {
  InvitationDraft,
  MediaAsset,
  PreviewDevice,
  ThemeConfig,
  themeConfigs
} from "@/lib/invitation";

type Props = {
  draft: InvitationDraft;
  device?: PreviewDevice;
  publicMode?: boolean;
  onRsvp?: (event: React.FormEvent<HTMLFormElement>) => void;
};

function mediaFor(draft: InvitationDraft, placement: MediaAsset["placement"]) {
  return draft.media.filter((asset) => asset.placement === placement);
}

function cssVars(theme: ThemeConfig) {
  return {
    "--paper": theme.paper,
    "--surface": theme.surface,
    "--accent": theme.accent,
    "--accent-soft": theme.accentSoft,
    "--ink": theme.ink,
    "--deep": theme.deep,
    "--muted": theme.muted
  } as React.CSSProperties;
}

export function InvitationRenderer({ draft, device = "desktop", publicMode = false, onRsvp }: Props) {
  const theme = themeConfigs[draft.theme];
  const hero = mediaFor(draft, "hero")[0];
  const background = mediaFor(draft, "background")[0];
  const locationImage = mediaFor(draft, "location")[0];
  const gallery = mediaFor(draft, "gallery");
  const story = mediaFor(draft, "story");
  const video = draft.media.find((asset) => asset.type === "video" || asset.placement === "story");
  const music = draft.media.find((asset) => asset.type === "audio" || asset.type === "embed");

  return (
    <article
      id="invitation-preview"
      className={`invite invite-${device} invite-mode-${draft.mode} invite-graphic-${draft.graphic}`}
      style={cssVars(theme)}
    >
      {background ? <img className="invite-bg" src={background.src} alt="" aria-hidden="true" /> : null}

      <section className="invite-hero">
        <div className="invite-hero-copy">
          <span className="invite-kicker">{theme.name}</span>
          <h1>{draft.title}</h1>
          <p>{draft.subtitle}</p>
          <div className="invite-meta">
            <span>{draft.eventDate}</span>
            <span>{draft.eventTime}</span>
            <span>{draft.city}</span>
          </div>
        </div>
        <div className="invite-hero-media">
          {hero ? <img src={hero.src} alt={hero.label} /> : <div className="media-empty">Hero image</div>}
        </div>
      </section>

      {draft.mode === "story" ? (
        <section className="story-strip" aria-label="Story">
          {[hero, ...story].filter(Boolean).map((asset) => (
            <div className="story-frame" key={asset.id}>
              <img src={asset.src} alt={asset.label} />
            </div>
          ))}
        </section>
      ) : null}

      {draft.sections.program ? (
        <section className="invite-section">
          <div className="section-heading">
            <span>01</span>
            <h2>Programma</h2>
          </div>
          <div className="program-list">
            {draft.program.map((item) => (
              <div className="program-row" key={item.id}>
                <time>{item.time}</time>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {draft.sections.location ? (
        <section className="invite-section location-section">
          <div className="location-media">
            {locationImage ? <img src={locationImage.src} alt={draft.venueName} /> : <MapPin />}
          </div>
          <div className="location-copy">
            <span className="eyebrow">Location</span>
            <h2>{draft.venueName}</h2>
            <p>{draft.venueAddress}</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(draft.venueAddress)}`}
              target="_blank"
              rel="noreferrer"
            >
              Apri mappa
            </a>
          </div>
        </section>
      ) : null}

      {draft.sections.gallery && gallery.length ? (
        <section className="invite-section">
          <div className="section-heading">
            <span>02</span>
            <h2>Galleria</h2>
          </div>
          <div className="gallery-grid">
            {gallery.map((asset) => (
              <img key={asset.id} src={asset.src} alt={asset.label} />
            ))}
          </div>
        </section>
      ) : null}

      {(draft.sections.video && video) || draft.mode === "video" ? (
        <section className="invite-section media-feature">
          <div className="section-heading">
            <span>
              <Play size={15} />
            </span>
            <h2>Video invite</h2>
          </div>
          {video?.type === "video" ? (
            <video src={video.src} controls playsInline />
          ) : video?.type === "embed" ? (
            <iframe src={video.src} title={video.label} allow="autoplay; encrypted-media; picture-in-picture" />
          ) : (
            <div className="video-placeholder">Aggiungi un video nello studio</div>
          )}
        </section>
      ) : null}

      {draft.sections.music && music ? (
        <section className="music-player">
          <Music size={18} />
          <div>
            <strong>{music.label}</strong>
            {music.type === "audio" ? <audio src={music.src} controls /> : <iframe src={music.src} title={music.label} />}
          </div>
        </section>
      ) : null}

      <section className="extras-grid">
        {draft.sections.iban ? (
          <div>
            <span className="eyebrow">Regalo</span>
            <h3>IBAN / Lista nozze</h3>
            <p>{draft.iban}</p>
            <small>{draft.giftList}</small>
          </div>
        ) : null}
        {draft.sections.dressCode ? (
          <div>
            <span className="eyebrow">Style</span>
            <h3>Dress code</h3>
            <p>{draft.dressCode}</p>
          </div>
        ) : null}
        {draft.sections.hotel ? (
          <div>
            <span className="eyebrow">Travel</span>
            <h3>Hotel</h3>
            <p>{draft.hotel}</p>
          </div>
        ) : null}
        {draft.sections.businessAgenda ? (
          <div>
            <span className="eyebrow">Business</span>
            <h3>Agenda</h3>
            <p>{draft.businessAgenda}</p>
          </div>
        ) : null}
      </section>

      {draft.sections.rsvp ? (
        <section className="rsvp-box">
          <div>
            <span className="eyebrow">RSVP</span>
            <h2>Conferma la tua presenza</h2>
            <p>Le risposte demo sono salvate nel browser. In produzione puoi collegare un backend o un form service.</p>
          </div>
          <form onSubmit={onRsvp}>
            <input name="name" required placeholder="Nome e cognome" />
            <input name="email" type="email" placeholder="Email" />
            <div className="form-row">
              <select name="attending" defaultValue="yes">
                <option value="yes">Partecipo</option>
                <option value="no">Non posso</option>
              </select>
              <input name="guests" type="number" min="1" max="20" defaultValue="1" />
            </div>
            <textarea name="note" placeholder="Allergie o messaggio" />
            <button type="submit">
              <Send size={16} />
              Invia RSVP
            </button>
          </form>
        </section>
      ) : null}

      {draft.sections.finalMessage ? (
        <footer className="invite-footer">
          <QrCode size={20} />
          <p>{draft.finalMessage}</p>
          <strong>{draft.hostNames}</strong>
          {publicMode ? <span>Pagina invito pubblica</span> : null}
        </footer>
      ) : null}
    </article>
  );
}
