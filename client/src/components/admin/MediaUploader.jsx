import { useRef, useState } from 'react';
import { UploadCloud, X, Loader2 } from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatBytes, isImage } from '../../lib/media.js';

export default function MediaUploader({
  scope,
  projectSlug = 'general',
  value = [],
  onChange,
  accept,
  multiple = true,
  label = 'Fichiers',
  hint,
  max = 40,
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const upload = async (files) => {
    setBusy(true);
    const list = [...value];
    try {
      for (const file of files) {
        const form = new FormData();
        form.append('file', file);
        form.append('projectSlug', projectSlug);
        form.append('scope', scope);
        const res = await api.upload(`/api/media/${scope}`, form);
        list.push(res.media);
        onChange(list);
      }
      if (files.length) toast(files.length > 1 ? `${files.length} fichiers ajoutés` : 'Fichier ajouté');
    } catch (err) {
      toast(err.message || "Erreur d'upload", 'error');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (media) => {
    try {
      if (media.key) await api.del(`/api/media?key=${encodeURIComponent(media.key)}`);
      onChange(value.filter((m) => m.key !== media.key && m.url !== media.url));
      toast('Fichier supprimé');
    } catch (err) {
      toast(err.message || 'Suppression impossible', 'error');
    }
  };

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-xs font-medium uppercase tracking-[0.18em] text-muse">{label}</span>
        {hint ? <span className="text-xs text-faded">{hint}</span> : null}
      </div>

      {value.length > 0 && (
        <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {value.map((m, i) => (
            <div key={m.key ?? i} className="group relative aspect-square overflow-hidden rounded-xl border border-line">
              {isImage(m.mime ?? '') || /\.(jpg|jpeg|png|webp|gif|svg|avif)$/i.test(m.name || m.url) ? (
                <img src={m.url} alt={m.name ?? ''} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-ink-raise px-2 text-center">
                  <span className="line-clamp-2 text-[10px] leading-tight text-muse">{m.name}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => remove(m)}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-muse opacity-0 backdrop-blur transition hover:text-red-300 group-hover:opacity-100"
                aria-label="Supprimer"
              >
                <X size={12} />
              </button>
              <span className="absolute bottom-1 left-1.5 rounded bg-ink/70 px-1.5 text-[9px] text-muse backdrop-blur">
                {formatBytes(m.size)}
              </span>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy || value.length >= max}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line py-5 text-sm text-muse transition hover:border-accent hover:text-accent disabled:opacity-40"
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
        {busy ? 'Envoi en cours…' : value.length >= max ? `Limite atteinte (${max})` : multiple ? 'Glissez vos fichiers ou cliquez' : 'Cliquez pour choisir'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => upload(Array.from(e.target.files ?? []))}
      />
    </div>
  );
}

export function SingleImagePicker({ projectSlug, value, onChange, label = 'Image principale' }) {
  const [rawValue, setRawValue] = useState(value);
  return (
    <MediaUploader
      scope="image"
      projectSlug={projectSlug}
      value={rawValue ? [rawValue] : []}
      onChange={(list) => {
        setRawValue(list[0] ?? null);
        onChange(list[0] ?? null);
      }}
      multiple={false}
      label={label}
      accept="image/*"
    />
  );
}