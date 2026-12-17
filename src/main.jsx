import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { About } from './About.jsx';
import { runWatermark } from './watermark.js';
import { applyLanguage, initialLanguage, translate } from './i18n.js';
import './style.css';

const formats = 'image/png,image/jpeg,image/webp';
const modes = ['text', 'image', 'bits'];

function useBlobUrl(blob) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!blob) {
      setUrl('');
      return;
    }
    const nextUrl = URL.createObjectURL(blob);
    setUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [blob]);
  return url;
}

function Icon({ name }) {
  const paths = {
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c2.5 2.8 4 6.3 4 10s-1.5 7.2-4 10c-2.5-2.8-4-6.3-4-10s1.5-7.2 4-10Z',
    layers: 'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
    image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
    download: 'M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4',
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function ImagePicker({ title, file, onChange, disabled, t }) {
  const id = React.useId();
  const url = useBlobUrl(file);
  const [dragging, setDragging] = useState(false);
  return <div className="field">
    <span>{title}</span>
    <label htmlFor={id} className={'picker' + (dragging ? ' dragging' : '')}
      onDragOver={event => { event.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={event => {
        event.preventDefault();
        setDragging(false);
        if (!disabled && event.dataTransfer.files[0]) onChange(event.dataTransfer.files[0]);
      }}>
      <input id={id} aria-label={title} type="file" accept={formats} disabled={disabled} onChange={event => {
        if (event.target.files[0]) onChange(event.target.files[0]);
        event.target.value = '';
      }} />
      {url ? <img src={url} alt="" /> : <span className="picker-icon"><Icon name="image" /></span>}
      <strong>{file?.name || t('chooseImage')}</strong>
      <small>{file ? t('replaceImage') : t('formats')}</small>
    </label>
  </div>;
}

function Header({ language, setLanguage, t }) {
  return <header className="shell site-header">
    <div className="brand"><img src={import.meta.env.BASE_URL + 'logo.svg'} width="42" height="42" alt="" />bwm.js</div>
    <div className="languages" role="group" aria-label={t('language')}>
      <Icon name="globe" />
      <button type="button" lang="zh-CN" aria-pressed={language === 'zh'} onClick={() => setLanguage('zh')}>中文</button>
      <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
    </div>
    <a className="github-corner" href="https://github.com/bwmjs/bwmjs" aria-label={t('github')} title={t('github')}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.29-1.25-1.63-1.25-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.94.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.11-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.75 10.75 0 0 1 5.64 0c2.15-1.46 3.1-1.15 3.1-1.15.61 1.55.23 2.69.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.28-5.14 5.56.41.36.77 1.04.77 2.09v3.06c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z"/>
      </svg>
    </a>
  </header>;
}

function App() {
  const [language, setLanguage] = useState(initialLanguage);
  const t = translate(language);
  useEffect(() => applyLanguage(language), [language]);

  const [action, setAction] = useState('about');
  const [mode, setMode] = useState('text');
  const [carrier, setCarrier] = useState(null);
  const [watermark, setWatermark] = useState(null);
  const [content, setContent] = useState('');
  const [password, setPassword] = useState('');
  const [shape, setShape] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const resultUrl = useBlobUrl(result?.image);
  const embedding = action === 'embed';

  function resetFeedback() {
    setResult(null);
    setError(null);
    setCopyStatus('');
  }

  function selectImage(file, setter) {
    resetFeedback();
    if (!formats.split(',').includes(file.type)) {
      setError(['invalidFile']);
      return;
    }
    setter(file);
  }

  async function submit(event) {
    event.preventDefault();
    resetFeedback();
    if (!carrier) return setError(['missingCarrier']);

    const options = { mode, ...(password && { password }) };
    let payload;
    if (embedding) {
      if (mode === 'image') {
        if (!watermark) return setError(['missingImage']);
        payload = watermark;
      } else if (mode === 'bits') {
        const bits = content.replace(/\s/g, '');
        if (!/^[01]+$/.test(bits)) return setError(['invalidBits']);
        payload = Array.from(bits, Number);
      } else {
        if (!content.length) return setError(['missingText']);
        payload = content;
      }
    } else {
      const values = mode === 'image' ? [Number(height), Number(width)] : [Number(shape)];
      if (values.some(value => !Number.isSafeInteger(value) || value < 1)) {
        return setError(['invalidShape']);
      }
      options.wmShape = mode === 'image' ? values : values[0];
    }

    setBusy(true);
    try {
      // Give React and the browser a frame to display the busy state.
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      setResult(await runWatermark(action, carrier, payload, options));
    } catch (failure) {
      const capacity = /Watermark has (\d+) bits.*carrier's (\d+) blocks/.exec(failure.message);
      if (capacity) {
        setError(['capacity', capacity[1], capacity[2]]);
      } else if (['utf8Length', 'utf8Decode'].includes(failure.message)) {
        setError([failure.message]);
      } else {
        setError(['failure', failure.message]);
      }
    } finally {
      setBusy(false);
    }
  }

  function useOutput() {
    setCarrier(new File([result.image], 'watermarked.png', { type: 'image/png' }));
    if (Array.isArray(result.shape)) {
      setHeight(String(result.shape[0]));
      setWidth(String(result.shape[1]));
    } else {
      setShape(String(result.shape));
    }
    setAction('extract');
    resetFeedback();
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(result.text);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('copyFailed');
    }
  }

  return <>
    <Header language={language} setLanguage={setLanguage} t={t} />
    <main className="shell">
      <nav className="switcher" aria-label={t('action')}>
        {['about', 'embed', 'extract'].map(key =>
          <button key={key} type="button" aria-pressed={action === key} disabled={busy}
            onClick={() => { if (key !== action) { setAction(key); resetFeedback(); } }}>{t(key)}</button>)}
      </nav>
      {action === 'about' ? <About t={t} onEmbed={() => setAction('embed')} /> :
      <div className="workspace">
        <section className="panel">
          <h2>{embedding ? t('embedSettings') : t('extractSettings')}</h2>
          <form onSubmit={submit}>
            <fieldset disabled={busy}>
              <ImagePicker t={t} title={t('carrier')} file={carrier} disabled={busy} onChange={file => selectImage(file, setCarrier)} />
              <div className="field">
                <span id="mode-label">{t('mode')}</span>
                <div className="options" role="group" aria-labelledby="mode-label">
                  {modes.map(key =>
                    <button key={key} type="button" aria-pressed={mode === key}
                      onClick={() => { if (mode !== key) { setMode(key); resetFeedback(); } }}>{t(key)}</button>)}
                </div>
              </div>
              {embedding && mode === 'image' && <ImagePicker t={t} title={t('imagePayload')} file={watermark} disabled={busy} onChange={file => selectImage(file, setWatermark)} />}
              {embedding && mode !== 'image' && <label className="field">
                <span>{mode === 'text' ? t('textPayload') : t('bitsPayload')}</span>
                <textarea value={content} placeholder={mode === 'text' ? t('textPlaceholder') : t('bitsPlaceholder')}
                  onChange={event => { setContent(event.target.value); resetFeedback(); }} />
              </label>}
              {!embedding && (mode === 'image' ? <div className="dimensions">
                <label className="field"><span>{t('width')}</span><input type="number" min="1" value={width} onChange={event => { setWidth(event.target.value); resetFeedback(); }} /></label>
                <label className="field"><span>{t('height')}</span><input type="number" min="1" value={height} onChange={event => { setHeight(event.target.value); resetFeedback(); }} /></label>
              </div> : <label className="field"><span>{t('bitCount')}</span>
                <input type="number" min="1" placeholder={t('bitPlaceholder')} value={shape}
                  onChange={event => { setShape(event.target.value); resetFeedback(); }} />
              </label>)}
              <label className="field"><span>{t('password')} <small>{t('optional')}</small></span>
                <input type="password" placeholder={embedding ? t('embedPassword') : t('extractPassword')} value={password}
                  onChange={event => { setPassword(event.target.value); resetFeedback(); }} />
              </label>
              <button className="primary" type="submit">{busy ? t('working') : embedding ? t('embed') : t('extract')}</button>
            </fieldset>
            {error && <p className="error" role="alert">{t(...error)}</p>}
          </form>
        </section>
        <section className="panel result" aria-busy={busy}>
          <h2>{t('result')}</h2>
          {result ? <div className="output" aria-live="polite">
            {result.image && <div className="preview"><img src={resultUrl || undefined} alt={embedding ? t('embeddedImage') : t('extractedImage')} /></div>}
            {result.shape && <div className="shape">
              <strong>{Array.isArray(result.shape) ? t('size', result.shape[1], result.shape[0]) : t('length', result.shape)}</strong>
              <span>{t('keepShape')}</span>
            </div>}
            {typeof result.text === 'string' && <pre className="text-output">{result.text || t('emptyText')}</pre>}
            {!embedding && <small>{t('checkOutput')}</small>}
            <div className="actions">
              {resultUrl && <a className="primary" href={resultUrl} download={embedding ? 'watermarked.png' : 'watermark.png'}><Icon name="download" />{t('download')}</a>}
              {embedding && <button className="secondary" onClick={useOutput}>{t('useOutput')}</button>}
              {result.text && <button className="secondary" onClick={copyText}>{t('copy')}</button>}
              <span role="status">{copyStatus && t(copyStatus)}</span>
            </div>
          </div> : <div className="empty" role="status">
            <span className="empty-icon"><Icon name="layers" /></span>
            <strong>{busy ? t('processing') : t('waiting')}</strong>
            <p>{busy ? t('processingHint') : embedding ? t('embedHint') : t('extractHint')}</p>
          </div>}
        </section>
      </div>}
      <footer><Icon name="lock" />{t('local')}</footer>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
