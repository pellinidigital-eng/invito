"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Download,
  Eye,
  FileImage,
  FileText,
  GalleryHorizontal,
  ImagePlus,
  LayoutTemplate,
  Maximize2,
  Monitor,
  Music,
  Palette,
  QrCode,
  Save,
  Settings2,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Video
} from "lucide-react";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import {
  EventTheme,
  InvitationDraft,
  InviteMode,
  MediaAsset,
  MediaPlacement,
  PreviewDevice,
  SectionKey,
  defaultDraft,
  sectionLabels,
  themeConfigs
} from "@/lib/invitation";
import { loadDraft, saveDraft } from "@/lib/storage";

const modes: Array<{ value: InviteMode; label: string }> = [
  { value: "static", label: "Statico" },
  { value: "animated", label: "Animato" },
  { value: "story", label: "Story" },
  { value: "video", label: "Video invite" }
];

const placements: Array<{ value: MediaPlacement; label: string }> = [
  { value: "hero", label: "Hero" },
  { value: "background", label: "Background" },
  { value: "gallery", label: "Galleria" },
  { value: "location", label: "Location" },
  { value: "story", label: "Story" },
  { value: "footer", label: "Footer" }
];

const graphics: InvitationDraft["graphic"][] = ["floral", "minimal", "editorial", "celebration", "corporate"];

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function updateField<T extends keyof InvitationDraft>(
  draft: InvitationDraft,
  key: T,
  value: InvitationDraft[T]
): InvitationDraft {
  return { ...draft, [key]: value };
}

export function InvitationStudio() {
  const [draft, setDraft] = useState<InvitationDraft>(defaultDraft);
  const [device, setDevice] = useState<PreviewDevice>("desktop");
  const [isPreview, setIsPreview] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [shareUrl, setShareUrl] = useState("https://tuosito.it/invito/sofia-marco");
  const [isExporting, setIsExporting] = useState(false);
  const [notice, setNotice] = useState("Bozza pronta");
  const previewShellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(loadDraft());
  }, []);

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  const theme = themeConfigs[draft.theme];
  const rsvpCount = draft.rsvps.filter((entry) => entry.attending === "yes").length;
  const activeSections = useMemo(
    () => Object.entries(draft.sections).filter(([, enabled]) => enabled).length,
    [draft.sections]
  );

  function patch(update: Partial<InvitationDraft>) {
    setDraft((current) => ({ ...current, ...update }));
  }

  function setValue<T extends keyof InvitationDraft>(key: T, value: InvitationDraft[T]) {
    setDraft((current) => updateField(current, key, value));
  }

  async function addMedia(files: FileList | null, placement: MediaPlacement) {
    if (!files?.length) {
      return;
    }

    const assets = await Promise.all(
      Array.from(files).map(async (file) => {
        const type = file.type.startsWith("video")
          ? "video"
          : file.type.startsWith("audio")
            ? "audio"
            : "image";

        return {
          id: crypto.randomUUID(),
          type,
          label: file.name.replace(/\.[^.]+$/, ""),
          src: await readFile(file),
          placement
        } satisfies MediaAsset;
      })
    );

    setDraft((current) => ({ ...current, media: [...current.media, ...assets] }));
    setNotice(`${assets.length} media aggiunto${assets.length > 1 ? "i" : ""}`);
  }

  function addEmbed() {
    const url = window.prompt("Incolla URL embed YouTube, Spotify, SoundCloud o video");
    if (!url) {
      return;
    }

    const embedUrl = normalizeEmbed(url);
    setDraft((current) => ({
      ...current,
      media: [
        ...current.media,
        {
          id: crypto.randomUUID(),
          type: "embed",
          label: "Embed media",
          src: embedUrl,
          placement: "story"
        }
      ]
    }));
  }

  function normalizeEmbed(url: string) {
    const youtube = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (youtube) {
      return `https://www.youtube.com/embed/${youtube[1]}`;
    }

    const spotify = url.match(/open\.spotify\.com\/(track|playlist|album)\/([A-Za-z0-9]+)/);
    if (spotify) {
      return `https://open.spotify.com/embed/${spotify[1]}/${spotify[2]}`;
    }

    if (url.includes("soundcloud.com")) {
      return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}`;
    }

    return url;
  }

  function toggleSection(key: SectionKey) {
    setDraft((current) => ({
      ...current,
      sections: { ...current.sections, [key]: !current.sections[key] }
    }));
  }

  async function generateQr() {
    const dataUrl = await QRCode.toDataURL(shareUrl, {
      width: 420,
      margin: 2,
      color: { dark: theme.deep, light: "#ffffff" }
    });
    setQrDataUrl(dataUrl);
    setNotice("QR code generato");
  }

  async function exportPng() {
    setIsExporting(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const node = document.getElementById("invitation-preview");
      if (!node) {
        return;
      }
      const canvas = await html2canvas(node, { scale: 2, backgroundColor: theme.paper, useCORS: true });
      download(canvas.toDataURL("image/png"), "invito-digitale.png");
      setNotice("PNG esportato");
    } finally {
      setIsExporting(false);
    }
  }

  async function exportPdf() {
    setIsExporting(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");
      const node = document.getElementById("invitation-preview");
      if (!node) {
        return;
      }
      const canvas = await html2canvas(node, { scale: 2, backgroundColor: theme.paper, useCORS: true });
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;
      const pageHeight = pdf.internal.pageSize.getHeight();
      const pages = Math.ceil(height / pageHeight);

      for (let page = 0; page < pages; page += 1) {
        if (page > 0) {
          pdf.addPage();
        }
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, -page * pageHeight, width, height);
      }

      pdf.save("invito-digitale.pdf");
      setNotice("PDF esportato");
    } finally {
      setIsExporting(false);
    }
  }

  function download(dataUrl: string, filename: string) {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    link.click();
  }

  async function fullscreenPreview() {
    await previewShellRef.current?.requestFullscreen();
  }

  function handleRsvp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const entry = {
      id: crypto.randomUUID(),
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      attending: String(data.get("attending")) === "no" ? "no" : "yes",
      guests: Number(data.get("guests") ?? 1),
      note: String(data.get("note") ?? ""),
      createdAt: new Date().toISOString()
    } as const;

    setDraft((current) => ({ ...current, rsvps: [entry, ...current.rsvps] }));
    event.currentTarget.reset();
    setNotice("RSVP salvato nella bozza demo");
  }

  return (
    <main className="studio">
      <header className="topbar">
        <div className="brand-mark">
          <Sparkles size={18} />
          <div>
            <strong>Invitation Creator PRO</strong>
            <span>Studio SaaS per inviti digitali</span>
          </div>
        </div>

        <div className="toolbar">
          <button className={isPreview ? "active" : ""} onClick={() => setIsPreview((value) => !value)}>
            <Eye size={16} />
            {isPreview ? "Modifica" : "Anteprima"}
          </button>
          <button onClick={() => setDevice("mobile")} className={device === "mobile" ? "active" : ""}>
            <Smartphone size={16} />
          </button>
          <button onClick={() => setDevice("desktop")} className={device === "desktop" ? "active" : ""}>
            <Monitor size={16} />
          </button>
          <button onClick={fullscreenPreview}>
            <Maximize2 size={16} />
          </button>
          <a href="/invite/demo" target="_blank" rel="noreferrer">
            Pagina reale
          </a>
        </div>
      </header>

      <div className={`studio-grid ${isPreview ? "preview-only" : ""}`}>
        {!isPreview ? (
          <aside className="control-panel">
            <section className="panel-block">
              <h2>
                <Settings2 size={17} />
                Evento
              </h2>
              <label>
                Titolo
                <input value={draft.title} onChange={(event) => setValue("title", event.target.value)} />
              </label>
              <label>
                Sottotitolo
                <textarea value={draft.subtitle} onChange={(event) => setValue("subtitle", event.target.value)} />
              </label>
              <div className="two-cols">
                <label>
                  Data
                  <input value={draft.eventDate} onChange={(event) => setValue("eventDate", event.target.value)} />
                </label>
                <label>
                  Ora
                  <input value={draft.eventTime} onChange={(event) => setValue("eventTime", event.target.value)} />
                </label>
              </div>
              <label>
                Citta
                <input value={draft.city} onChange={(event) => setValue("city", event.target.value)} />
              </label>
            </section>

            <section className="panel-block">
              <h2>
                <Palette size={17} />
                Design
              </h2>
              <div className="segmented">
                {modes.map((mode) => (
                  <button
                    key={mode.value}
                    className={draft.mode === mode.value ? "active" : ""}
                    onClick={() => setValue("mode", mode.value)}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
              <div className="theme-grid">
                {(Object.keys(themeConfigs) as EventTheme[]).map((key) => (
                  <button
                    key={key}
                    className={draft.theme === key ? "theme-chip active" : "theme-chip"}
                    onClick={() => setValue("theme", key)}
                    style={{ "--chip": themeConfigs[key].accent } as React.CSSProperties}
                  >
                    <span />
                    {themeConfigs[key].name}
                  </button>
                ))}
              </div>
              <label>
                Grafica evento
                <select
                  value={draft.graphic}
                  onChange={(event) => setValue("graphic", event.target.value as InvitationDraft["graphic"])}
                >
                  {graphics.map((graphic) => (
                    <option key={graphic} value={graphic}>
                      {graphic}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            <section className="panel-block">
              <h2>
                <LayoutTemplate size={17} />
                Sezioni modulari
              </h2>
              <div className="toggle-list">
                {(Object.keys(sectionLabels) as SectionKey[]).map((key) => (
                  <button key={key} className={draft.sections[key] ? "on" : ""} onClick={() => toggleSection(key)}>
                    <span>{sectionLabels[key]}</span>
                    <i />
                  </button>
                ))}
              </div>
            </section>

            <section className="panel-block">
              <h2>
                <ImagePlus size={17} />
                Media reali
              </h2>
              <div className="upload-grid">
                {placements.map((placement) => (
                  <label className="upload-tile" key={placement.value}>
                    <Upload size={16} />
                    {placement.label}
                    <input
                      type="file"
                      accept="image/*,video/*,audio/*"
                      multiple
                      onChange={(event) => addMedia(event.target.files, placement.value)}
                    />
                  </label>
                ))}
              </div>
              <button className="ghost-button" onClick={addEmbed}>
                <Video size={16} />
                Aggiungi embed video/musica
              </button>
              <div className="media-list">
                {draft.media.map((asset) => (
                  <div key={asset.id} className="media-row">
                    <span>{asset.type === "audio" ? <Music size={14} /> : <GalleryHorizontal size={14} />}</span>
                    <input
                      value={asset.label}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          media: current.media.map((item) =>
                            item.id === asset.id ? { ...item, label: event.target.value } : item
                          )
                        }))
                      }
                    />
                    <select
                      value={asset.placement}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          media: current.media.map((item) =>
                            item.id === asset.id
                              ? { ...item, placement: event.target.value as MediaPlacement }
                              : item
                          )
                        }))
                      }
                    >
                      {placements.map((placement) => (
                        <option key={placement.value} value={placement.value}>
                          {placement.label}
                        </option>
                      ))}
                    </select>
                    <button
                      aria-label="Rimuovi media"
                      onClick={() =>
                        setDraft((current) => ({
                          ...current,
                          media: current.media.filter((item) => item.id !== asset.id)
                        }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel-block">
              <h2>
                <FileText size={17} />
                Contenuti extra
              </h2>
              <label>
                Location
                <input value={draft.venueName} onChange={(event) => setValue("venueName", event.target.value)} />
              </label>
              <label>
                Indirizzo
                <input value={draft.venueAddress} onChange={(event) => setValue("venueAddress", event.target.value)} />
              </label>
              <label>
                IBAN
                <input value={draft.iban} onChange={(event) => setValue("iban", event.target.value)} />
              </label>
              <label>
                Lista nozze
                <textarea value={draft.giftList} onChange={(event) => setValue("giftList", event.target.value)} />
              </label>
              <label>
                Dress code
                <input value={draft.dressCode} onChange={(event) => setValue("dressCode", event.target.value)} />
              </label>
              <label>
                Hotel
                <textarea value={draft.hotel} onChange={(event) => setValue("hotel", event.target.value)} />
              </label>
              <label>
                Messaggio finale
                <textarea
                  value={draft.finalMessage}
                  onChange={(event) => setValue("finalMessage", event.target.value)}
                />
              </label>
            </section>

            <section className="panel-block">
              <h2>
                <QrCode size={17} />
                Condivisione
              </h2>
              <label>
                URL invito
                <input value={shareUrl} onChange={(event) => setShareUrl(event.target.value)} />
              </label>
              <button className="primary-button" onClick={generateQr}>
                <QrCode size={16} />
                Genera QR
              </button>
              {qrDataUrl ? <img className="qr-preview" src={qrDataUrl} alt="QR code invito" /> : null}
            </section>
          </aside>
        ) : null}

        <section className="workspace">
          <div className="workspace-head">
            <div>
              <span>{notice}</span>
              <strong>
                {activeSections} sezioni attive · {draft.media.length} media · {rsvpCount} RSVP confermati
              </strong>
            </div>
            <div className="export-actions">
              <button onClick={() => setNotice("Bozza salvata automaticamente")}>
                <Save size={16} />
                Salva
              </button>
              <button onClick={exportPng} disabled={isExporting}>
                <FileImage size={16} />
                PNG
              </button>
              <button onClick={exportPdf} disabled={isExporting}>
                <Download size={16} />
                PDF
              </button>
            </div>
          </div>

          <div className={`preview-shell ${device}`} ref={previewShellRef}>
            <InvitationRenderer draft={draft} device={device} onRsvp={handleRsvp} />
          </div>
        </section>
      </div>
    </main>
  );
}
