"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { saveResource } from "@/actions/resources";
import { ResourceCover } from "@/components/ResourceCard";
import {
  LIMITS,
  SUMMARY_SWEET_SPOT,
  paragraphCount,
  readingMinutes,
  wordCount,
  type ResourceField,
  type ResourceFormState,
  type ResourceValues,
} from "@/lib/resource-form";
import {
  AlertIcon,
  BookIcon,
  CheckIcon,
  ClockIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  LinkIcon,
  PlayIcon,
  SparkleIcon,
} from "@/components/chat/Icons";

const FIELD_ORDER: ResourceField[] = ["title", "category", "type", "durationMinutes", "summary", "body", "url"];

export function ResourceEditor({
  id,
  slug,
  initial,
  categories,
  aside,
}: {
  id?: string;
  slug?: string;
  initial: ResourceValues;
  categories: readonly string[];
  /** Extra tiles under the save panel (details, delete), rendered by the page. */
  aside?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState<ResourceFormState, FormData>(saveResource, { errors: {} });
  const [v, setV] = useState<ResourceValues>(initial);
  const [dirty, setDirty] = useState(false);
  const errors = state.errors;
  const isEdit = Boolean(id);

  // Warn before closing the tab or reloading with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // After a failed save, move focus to the first field with a problem.
  useEffect(() => {
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) document.getElementById(`res-${first}`)?.focus();
  }, [errors]);

  const update = (key: ResourceField) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setV((prev) => ({ ...prev, [key]: e.target.value }));
    setDirty(true);
  };
  const setField = (key: ResourceField, value: string) => {
    setV((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const words = wordCount(v.body);
  const estimate = readingMinutes(v.body);
  const paras = paragraphCount(v.body);
  const isVideo = v.type === "VIDEO";
  const summaryLen = v.summary.length;
  const errorCount = FIELD_ORDER.filter((f) => errors[f]).length;
  const describedBy = (f: ResourceField, hint = true) => [errors[f] ? `res-${f}-error` : "", hint ? `res-${f}-hint` : ""].filter(Boolean).join(" ") || undefined;

  const saveLabel = isEdit ? (v.status === "publish" ? "Save and publish" : "Save as draft") : v.status === "publish" ? "Publish resource" : "Save draft";

  return (
    <div className="bento editor">
      <form id="resource-form" action={formAction} onSubmit={() => setDirty(false)} className="span-8 stack editor-main" noValidate>
        {id && <input type="hidden" name="id" value={id} />}
        <input type="hidden" name="status" value={v.status} />

        {(errorCount > 0 || errors.form) && (
          <p className="form-error" role="alert">
            <AlertIcon /> {errors.form ?? `Please fix ${errorCount === 1 ? "the highlighted field" : `the ${errorCount} highlighted fields`} before saving.`}
          </p>
        )}

        <section className="tile editor-section">
          <h2 className="tile-title"><span className="step-num">1</span> The basics</h2>
          <Field id="title" label="Title" error={errors.title} counter={`${v.title.length}/${LIMITS.title}`} over={v.title.length > LIMITS.title}>
            <input id="res-title" name="title" type="text" value={v.title} onChange={update("title")} placeholder="e.g. Managing exam stress" maxLength={LIMITS.title + 20} aria-invalid={Boolean(errors.title)} aria-describedby={describedBy("title", false)} />
          </Field>
          <div className="editor-grid-3">
            <Field id="category" label="Category" error={errors.category}>
              <select id="res-category" name="category" value={v.category} onChange={update("category")} aria-invalid={Boolean(errors.category)} aria-describedby={describedBy("category", false)}>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <div className="field">
              <span className="label" id="res-type-label">Type</span>
              <div className="segmented" role="radiogroup" aria-labelledby="res-type-label">
                {(["ARTICLE", "VIDEO"] as const).map((t) => (
                  <label key={t} className={v.type === t ? "on" : ""}>
                    <input type="radio" name="type" value={t} checked={v.type === t} onChange={() => setField("type", t)} id={t === "ARTICLE" ? "res-type" : undefined} />
                    {t === "ARTICLE" ? <BookIcon size={15} /> : <PlayIcon size={15} />} {t === "ARTICLE" ? "Article" : "Video"}
                  </label>
                ))}
              </div>
            </div>
            <Field id="durationMinutes" label={isVideo ? "Length (minutes)" : "Reading time (minutes)"} error={errors.durationMinutes}>
              <input id="res-durationMinutes" name="durationMinutes" type="number" inputMode="numeric" min={1} max={LIMITS.minutes} value={v.durationMinutes} onChange={update("durationMinutes")} aria-invalid={Boolean(errors.durationMinutes)} aria-describedby={describedBy("durationMinutes")} />
              {!isVideo && words > 0 && String(estimate) !== v.durationMinutes && (
                <button type="button" id="res-durationMinutes-hint" className="link-btn" onClick={() => setField("durationMinutes", String(estimate))}>
                  Use estimate: {estimate} min
                </button>
              )}
            </Field>
          </div>
        </section>

        <section className="tile editor-section">
          <h2 className="tile-title"><span className="step-num">2</span> Summary</h2>
          <Field
            id="summary"
            label="One sentence that tells students what they'll get"
            error={errors.summary}
            counter={`${summaryLen}/${LIMITS.summary}`}
            over={summaryLen > LIMITS.summary}
            hint={summaryLen > SUMMARY_SWEET_SPOT ? "Cards show about 140 characters, so the end may be cut off." : "Shown on the resource card and at the top of the page."}
          >
            <textarea id="res-summary" name="summary" rows={2} value={v.summary} onChange={update("summary")} placeholder="e.g. Practical ways to keep exam pressure manageable, before and during exams." aria-invalid={Boolean(errors.summary)} aria-describedby={describedBy("summary")} />
          </Field>
        </section>

        <section className="tile editor-section">
          <h2 className="tile-title"><span className="step-num">3</span> {isVideo ? "Description" : "Content"}</h2>
          <Field
            id="body"
            label={isVideo ? "What the video covers" : "Article text"}
            error={errors.body}
            hint={isVideo ? "A few lines are enough. Students read this before they open the video." : "Leave a blank line between paragraphs. Short paragraphs are easier to read on a phone."}
          >
            <textarea id="res-body" name="body" value={v.body} onChange={update("body")} className="editor-body" aria-invalid={Boolean(errors.body)} aria-describedby={describedBy("body")} placeholder={isVideo ? "What students will learn, and who it's for." : "Start with what the student is feeling, then give two or three practical steps."} />
          </Field>
          <div className="editor-stats" aria-live="polite">
            <span><FileIcon size={14} /> {words} word{words === 1 ? "" : "s"}</span>
            <span>{paras} paragraph{paras === 1 ? "" : "s"}</span>
            {!isVideo && <span><ClockIcon size={14} /> about {estimate} min to read</span>}
          </div>
          <Field
            id="url"
            label={isVideo ? "Video link" : "Further reading link (optional)"}
            error={errors.url}
            hint={isVideo ? "Where students watch it, for example a YouTube or university link." : "Only link to trusted sources, such as the university or a health service."}
          >
            <div className="input-icon">
              <LinkIcon size={15} />
              <input id="res-url" name="url" type="url" inputMode="url" value={v.url} onChange={update("url")} placeholder="https://" aria-invalid={Boolean(errors.url)} aria-describedby={describedBy("url")} />
            </div>
          </Field>
        </section>
      </form>

      <aside className="span-4 stack editor-side" aria-label="Preview and publishing">
        <section className="tile editor-preview">
          <span className="eyebrow"><SparkleIcon size={15} /> Live preview</span>
          <div className="card resource-card preview-card" aria-label="How the card will look to students">
            <ResourceCover slug={slug ?? "new-resource"} category={v.category} />
            <span><span className="badge badge-primary">{v.category}</span></span>
            <h3 className={v.title ? "" : "placeholder"}>{v.title || "Your title"}</h3>
            <p className={`muted small clamp-3${v.summary ? "" : " placeholder"}`} style={{ margin: 0 }}>{v.summary || "Your summary appears here."}</p>
            <div className="resource-meta">
              <span>{isVideo ? <PlayIcon size={13} /> : <BookIcon size={13} />} {isVideo ? "Video" : "Article"}</span>
              <span><ClockIcon size={13} /> {v.durationMinutes || "?"} min</span>
            </div>
          </div>
        </section>

        <section className="tile tile-mint editor-publish">
          <h2 className="tile-title" id="res-status-label">Who can see it</h2>
          <div className="status-options" role="radiogroup" aria-labelledby="res-status-label">
            <label className={v.status === "publish" ? "on" : ""}>
              <input type="radio" name="status-choice" checked={v.status === "publish"} onChange={() => setField("status", "publish")} />
              <span className="status-icon"><EyeIcon /></span>
              <span><strong>Published</strong><small>Students can find and read it.</small></span>
            </label>
            <label className={v.status === "draft" ? "on" : ""}>
              <input type="radio" name="status-choice" checked={v.status === "draft"} onChange={() => setField("status", "draft")} />
              <span className="status-icon"><EyeOffIcon /></span>
              <span><strong>Draft</strong><small>Only administrators can see it.</small></span>
            </label>
          </div>
          <button type="submit" form="resource-form" className="btn btn-block" disabled={pending} aria-busy={pending}>
            {pending ? "Saving..." : <><CheckIcon size={16} /> {saveLabel}</>}
          </button>
          <Link href="/admin/resources" className="btn btn-ghost btn-block">Cancel</Link>
          {dirty && !pending && <p className="small muted unsaved" role="status">You have unsaved changes.</p>}
        </section>

        {aside}
      </aside>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  counter,
  over,
  children,
}: {
  id: ResourceField;
  label: string;
  error?: string;
  hint?: string;
  counter?: string;
  over?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <div className="field-head">
        <label htmlFor={`res-${id}`}>{label}</label>
        {counter && <span className={`counter${over ? " over" : ""}`}>{counter}</span>}
      </div>
      {children}
      {error && <p className="field-error" id={`res-${id}-error`}><AlertIcon size={14} /> {error}</p>}
      {hint && !error && <p className="field-hint" id={`res-${id}-hint`}>{hint}</p>}
    </div>
  );
}
