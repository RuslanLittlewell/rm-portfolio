import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Download, ExternalLink, X } from "lucide-react";
import { iconFor } from "../../lib/icons";
import { toneVars } from "../../lib/tone";
import s from "./ProfileModal.module.css";

export type ProfileContent = {
  headline?: string | null;
  location?: string | null;
  summary: string;
  experience: {
    role: string;
    company: string;
    period: string;
    location?: string | null;
    employment?: string | null;
    highlights: string[];
  }[];
  skills: TagGroup[];
  technologies: TagGroup[];
  languages: { language: string; level: string }[];
  certifications: {
    title: string;
    issuer?: string | null;
    period?: string | null;
    description?: string | null;
  }[];
  education: { institution: string; degree?: string | null; period?: string | null }[];
  cv: { url: string; downloadName: string } | null;
};

type TagGroup = { title: string; items: string[] };

export type ModalKind =
  | "summary"
  | "experience"
  | "skills"
  | "technologies"
  | "languages"
  | "certifications"
  | "cv";

export type OpenModal = { kind: ModalKind; title: string; icon: string; color: string };

const LEVELS = ["Elementary", "Intermediate", "Upper-Intermediate", "Advanced", "Native"];

function Tags({ groups }: { groups: TagGroup[] }) {
  return (
    <div className={s.groups}>
      {groups.map((group) => (
        <section key={group.title}>
          <h3>{group.title}</h3>
          <ul className={s.tags}>
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Body({ kind, profile }: { kind: ModalKind; profile: ProfileContent }) {
  switch (kind) {
    case "summary":
      return (
        <div className={s.summary}>
          {profile.headline && <p className={s.headline}>{profile.headline}</p>}
          {profile.location && <p className={s.muted}>{profile.location}</p>}
          <p>{profile.summary}</p>
        </div>
      );

    case "experience":
      return (
        <ol className={s.jobs}>
          {profile.experience.map((job) => (
            <li key={`${job.company}-${job.period}`}>
              <div className={s.jobHead}>
                <h3>{job.role}</h3>
                <span className={s.period}>
                  {job.employment && <span className={s.badge}>{job.employment}</span>}
                  {job.period}
                </span>
              </div>
              <p className={s.muted}>
                {job.company}
                {job.location && ` · ${job.location}`}
              </p>
              <ul className={s.bullets}>
                {job.highlights.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      );

    case "skills":
      return <Tags groups={profile.skills} />;

    case "technologies":
      return <Tags groups={profile.technologies} />;

    case "languages":
      return (
        <ul className={s.languages}>
          {profile.languages.map(({ language, level }) => {
            const value = LEVELS.indexOf(level) + 1;
            return (
              <li key={language}>
                <strong>{language}</strong>
                <span className={s.muted}>{level}</span>
                <span className={s.meter} role="img" aria-label={`${value} of ${LEVELS.length}`}>
                  {LEVELS.map((_, i) => (
                    <i key={i} data-on={i < value} />
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      );

    case "certifications":
      return (
        <div className={s.groups}>
          <ul className={s.cards}>
            {profile.certifications.map((c) => (
              <li key={c.title}>
                <h3>{c.title}</h3>
                {(c.issuer || c.period) && (
                  <p className={s.muted}>{[c.issuer, c.period].filter(Boolean).join(" · ")}</p>
                )}
                {c.description && <p>{c.description}</p>}
              </li>
            ))}
          </ul>
          {profile.education.length > 0 && (
            <section>
              <h3>Education</h3>
              <ul className={s.cards}>
                {profile.education.map((e) => (
                  <li key={e.institution}>
                    <h3>{e.institution}</h3>
                    {(e.degree || e.period) && (
                      <p className={s.muted}>{[e.degree, e.period].filter(Boolean).join(" · ")}</p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      );

    case "cv":
      if (!profile.cv) return <p className={s.muted}>The CV file has not been uploaded yet.</p>;
      return (
        <div className={s.cv}>
          <iframe src={`${profile.cv.url}#view=FitH`} title="CV preview" />
          <div className={s.actions}>
            <a className={s.primary} href={profile.cv.url} download={profile.cv.downloadName}>
              <Download aria-hidden /> Download PDF
            </a>
            <a href={profile.cv.url} target="_blank" rel="noopener">
              <ExternalLink aria-hidden /> Open in new tab
            </a>
          </div>
        </div>
      );
  }
}

type Props = {
  open: OpenModal | null;
  profile: ProfileContent;
  onClose: () => void;
};

export default function ProfileModal({ open, profile, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const Icon = open ? iconFor(open.icon) : null;

  return createPortal(
    <dialog
      ref={dialog}
      className={s.dialog}
      data-kind={open?.kind}
      aria-labelledby="profile-modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open && Icon && (
        <div className={s.panel}>
          <header className={s.head}>
            <span className={`${s.tile} tone`} style={toneVars(open.color)}>
              <Icon strokeWidth={1.7} aria-hidden />
            </span>
            <h2 id="profile-modal-title">{open.title}</h2>
            <button className={s.close} onClick={onClose} aria-label="Close">
              <X aria-hidden />
            </button>
          </header>
          <div className={s.body}>
            <Body kind={open.kind} profile={profile} />
          </div>
        </div>
      )}
    </dialog>,
    document.body,
  );
}
