import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { runWatermark } from './watermark.js';
import './style.css';

const formats = 'image/png,image/jpeg,image/webp';
const modes = { text: '文字', image: '图片', bits: '二进制' };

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
    layers: 'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
    image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
    download: 'M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4',
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function ImagePicker({ title, file, onChange, disabled }) {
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
      <input id={id} type="file" accept={formats} disabled={disabled} onChange={event => {
        if (event.target.files[0]) onChange(event.target.files[0]);
        event.target.value = '';
      }} />
      {url ? <img src={url} alt="" /> : <span className="picker-icon"><Icon name="image" /></span>}
      <strong>{file?.name || '选择或拖入图片'}</strong>
      <small>{file ? '点击更换图片' : 'PNG、JPG、WebP'}</small>
    </label>
  </div>;
}

function App() {
  const [action, setAction] = useState('embed');
  const [mode, setMode] = useState('text');
  const [carrier, setCarrier] = useState(null);
  const [watermark, setWatermark] = useState(null);
  const [content, setContent] = useState('');
  const [password, setPassword] = useState('');
  const [shape, setShape] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const resultUrl = useBlobUrl(result?.image);
  const embedding = action === 'embed';

  function resetFeedback() {
    setResult(null);
    setError('');
    setCopyStatus('');
  }

  function selectImage(file, setter) {
    resetFeedback();
    if (!formats.split(',').includes(file.type)) {
      setError('请选择 PNG、JPG 或 WebP 图片。');
      return;
    }
    setter(file);
  }

  async function submit(event) {
    event.preventDefault();
    resetFeedback();
    if (!carrier) return setError('请先选择载体图片。');

    const options = { mode, ...(password && { password }) };
    let payload;
    if (embedding) {
      if (mode === 'image') {
        if (!watermark) return setError('请选择水印图片。');
        payload = watermark;
      } else if (mode === 'bits') {
        const bits = content.replace(/\s/g, '');
        if (!/^[01]+$/.test(bits)) return setError('请输入由 0 和 1 组成的水印。');
        payload = Array.from(bits, Number);
      } else {
        if (!content.length) return setError('请输入水印文字。');
        payload = content;
      }
    } else {
      const values = mode === 'image' ? [Number(height), Number(width)] : [Number(shape)];
      if (values.some(value => !Number.isSafeInteger(value) || value < 1)) {
        return setError('请输入嵌入时记录的水印尺寸或位数。');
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
      setError(capacity
        ? `水印需要 ${capacity[1]} 位，必须小于载体的 ${capacity[2]} 个可用块。请检查参数，或在嵌入时改用较短的水印或较大的载体。`
        : `处理失败：${failure.message}`);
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
      setCopyStatus('已复制');
    } catch {
      setCopyStatus('请选中文字后手动复制');
    }
  }

  return <>
    <header className="site-header"><div className="shell header-inner">
      <div className="brand"><span className="brand-icon"><Icon name="layers" /></span>bwm<span>.</span></div>
      <a href="https://github.com/bwmjs/bwmjs">GitHub</a>
    </div></header>
    <main className="shell">
      <div className="intro">
        <h1>盲水印工作台</h1>
        <p>为图片嵌入和提取隐形水印。文件在浏览器本地处理。</p>
      </div>
      <nav className="switcher" aria-label="选择操作">
        {Object.entries({ embed: '嵌入水印', extract: '提取水印' }).map(([key, label]) =>
          <button key={key} type="button" aria-pressed={action === key} disabled={busy}
            onClick={() => { if (key !== action) { setAction(key); resetFeedback(); } }}>{label}</button>)}
      </nav>
      <div className="workspace">
        <section className="panel">
          <h2>{embedding ? '嵌入设置' : '提取设置'}</h2>
          <form onSubmit={submit}>
            <fieldset disabled={busy}>
              <ImagePicker title="载体图片" file={carrier} disabled={busy} onChange={file => selectImage(file, setCarrier)} />
              <div className="field">
                <span id="mode-label">水印类型</span>
                <div className="options" role="group" aria-labelledby="mode-label">
                  {Object.entries(modes).map(([key, label]) =>
                    <button key={key} type="button" aria-pressed={mode === key}
                      onClick={() => { if (mode !== key) { setMode(key); resetFeedback(); } }}>{label}</button>)}
                </div>
              </div>
              {embedding && mode === 'image' && <ImagePicker title="水印图片" file={watermark} disabled={busy} onChange={file => selectImage(file, setWatermark)} />}
              {embedding && mode !== 'image' && <label className="field">
                <span>{mode === 'text' ? '水印文字' : '水印二进制'}</span>
                <textarea value={content} placeholder={mode === 'text' ? '输入要嵌入的文字' : '例如 01001101'}
                  onChange={event => { setContent(event.target.value); resetFeedback(); }} />
              </label>}
              {!embedding && (mode === 'image' ? <div className="dimensions">
                <label className="field"><span>水印宽度（px）</span><input type="number" min="1" value={width} onChange={event => { setWidth(event.target.value); resetFeedback(); }} /></label>
                <label className="field"><span>水印高度（px）</span><input type="number" min="1" value={height} onChange={event => { setHeight(event.target.value); resetFeedback(); }} /></label>
              </div> : <label className="field"><span>水印位数</span>
                <input type="number" min="1" placeholder="输入嵌入时记录的位数" value={shape}
                  onChange={event => { setShape(event.target.value); resetFeedback(); }} />
              </label>)}
              <label className="field"><span>密码 <small>可选</small></span>
                <input type="password" placeholder={embedding ? '留空则使用默认参数' : '使用嵌入时的密码'} value={password}
                  onChange={event => { setPassword(event.target.value); resetFeedback(); }} />
              </label>
              <button className="primary" type="submit">{busy ? '正在处理…' : embedding ? '嵌入水印' : '提取水印'}</button>
            </fieldset>
            {error && <p className="error" role="alert">{error}</p>}
          </form>
        </section>
        <section className="panel result" aria-busy={busy}>
          <h2>处理结果</h2>
          {result ? <div className="output" aria-live="polite">
            {result.image && <div className="preview"><img src={resultUrl || undefined} alt={embedding ? '已嵌入水印的图片' : '提取出的水印图片'} /></div>}
            {result.shape && <div className="shape">
              <strong>{Array.isArray(result.shape) ? `水印尺寸 ${result.shape[1]} × ${result.shape[0]} px` : `水印位数 ${result.shape} bit`}</strong>
              <span>请保存此参数，提取时需要填写。</span>
            </div>}
            {typeof result.text === 'string' && <pre className="text-output">{result.text || '提取结果为空'}</pre>}
            {!embedding && <small>请核对提取结果。密码或参数错误时也可能产生输出。</small>}
            <div className="actions">
              {resultUrl && <a className="primary" href={resultUrl} download={embedding ? 'watermarked.png' : 'watermark.png'}><Icon name="download" />下载 PNG</a>}
              {embedding && <button className="secondary" onClick={useOutput}>用此图提取</button>}
              {result.text && <button className="secondary" onClick={copyText}>复制结果</button>}
              <span role="status">{copyStatus}</span>
            </div>
          </div> : <div className="empty" role="status">
            <span className="empty-icon"><Icon name="layers" /></span>
            <strong>{busy ? '正在处理图片' : '等待处理'}</strong>
            <p>{busy ? '耗时取决于图片尺寸。' : embedding ? '嵌入后的图片和提取参数会显示在这里。' : '提取出的水印会显示在这里。'}</p>
          </div>}
        </section>
      </div>
      <footer><Icon name="lock" />图片、密码和结果均在本地处理</footer>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
