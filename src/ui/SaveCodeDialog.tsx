import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { QrCode } from './QrCode';
import { useApp } from '../store/app';
import { encodeSaveCode, QR_MAX_CHARS, serializeBackup } from '../persistence';

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** Save Code (text + QR), JSON backup, and import. */
export function SaveCodeDialog({
  open,
  onClose,
  importOnly = false,
  onImported,
}: {
  open: boolean;
  onClose: () => void;
  importOnly?: boolean;
  onImported?: () => void;
}) {
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile);
  const importText = useApp((s) => s.importFromText);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const code = !importOnly && profile ? encodeSaveCode(profile) : '';

  const load = async () => {
    try {
      await importText(text);
      setMsg({ ok: true, text: t('savecode.loaded') });
      onImported?.();
    } catch {
      setMsg({ ok: false, text: t('savecode.invalid') });
    }
  };
  return (
    <Dialog open={open} onClose={onClose} title={t('savecode.title')} wide>
      <div className="flex flex-col gap-3">
        <h2 className="m-0">{t('savecode.title')}</h2>
        {code && (
          <>
            <p className="m-0">{t('savecode.help')}</p>
            <textarea
              className="field font-mono text-xs"
              readOnly
              rows={4}
              value={code}
              onFocus={(e) => e.currentTarget.select()}
              aria-label={t('savecode.title')}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button
                tone="sun"
                size="sm"
                onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true))}
              >
                {copied ? t('common.copied') : t('common.copy')}
              </Button>
              <Button
                tone="soft"
                size="sm"
                onClick={() =>
                  profile &&
                  download(`rako-${profile.name}.json`, serializeBackup(profile), 'application/json')
                }
              >
                {t('profile.export')}
              </Button>
            </div>
            {code.length <= QR_MAX_CHARS ? (
              <div className="self-center">
                <QrCode text={code} label={t('savecode.title')} />
              </div>
            ) : (
              <p className="m-0 text-sm">{t('savecode.tooLong')}</p>
            )}
            <hr className="w-full border-0 bg-lagoon-200" style={{ height: 4, borderRadius: 4 }} />
          </>
        )}
        <label className="flex flex-col gap-1 font-display font-semibold">
          {t('savecode.paste')}
          <textarea
            className="field font-mono text-xs"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <input
          type="file"
          accept="application/json,.json"
          aria-label={t('profile.import')}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setText(await f.text());
          }}
        />
        {msg && (
          <p className="m-0 font-semibold" role="status" style={{ color: msg.ok ? '#0B7D63' : '#B8432F' }}>
            {msg.text}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button tone="soft" onClick={onClose}>
            {t('common.close')}
          </Button>
          <Button tone="mint" disabled={!text.trim()} onClick={() => void load()}>
            {t('savecode.load')}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
