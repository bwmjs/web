import React from 'react';

const example = `import { embed, extract } from 'bwm';

const options = { password: 'my-watermark-key' };
const { image, wmShape } = await embed(
  'photo.png', 'Hello from bwm.js', options,
);

const text = await extract(image, { ...options, wmShape });
console.log(text);`;

export function About({ t, onEmbed }) {
  return <div className="about">
    <section className="panel about-intro" aria-labelledby="about-title">
      <div className="about-heading">
        <img src={import.meta.env.BASE_URL + 'logo.svg'} alt="" width="56" height="56" />
        <h1 id="about-title">bwm.js</h1>
      </div>
      <p className="about-lede">{t('aboutSummary')}</p>
      <p>{t('aboutAlgorithm')}</p>
      <div className="actions about-actions">
        <button type="button" className="primary" onClick={onEmbed}>{t('tryEmbed')}</button>
        <a className="secondary" href="https://www.npmjs.com/package/bwm">{t('npmPackage')}</a>
      </div>
    </section>
    <div className="about-details">
      <section className="panel" aria-labelledby="workflow-title">
        <h2 id="workflow-title">{t('aboutWorkflow')}</h2>
        <div className="about-steps">
          <div>
            <h3>{t('embed')}</h3>
            <ol>{['embedInput', 'embedPayload', 'embedDownload'].map(key => <li key={key}>{t(key)}</li>)}</ol>
          </div>
          <div>
            <h3>{t('extract')}</h3>
            <ol>{['extractInput', 'extractSettingsStep', 'extractOutput'].map(key => <li key={key}>{t(key)}</li>)}</ol>
          </div>
        </div>
        <p className="about-tip">{t('workflowShortcut')}</p>
      </section>
      <section className="panel" aria-labelledby="node-title">
        <h2 id="node-title">{t('aboutNode')}</h2>
        <pre className="about-install"><code>npm install bwm</code></pre>
        <pre className="about-code"><code>{example}</code></pre>
        <p className="about-tip">{t('exampleNote')}</p>
      </section>
    </div>
    <section className="panel" aria-labelledby="api-title">
      <h2 id="api-title">{t('aboutApi')}</h2>
      <div className="api-methods">
        <div>
          <h3><code>embed(carrier, watermark, options?)</code></h3>
          <p>{t('apiEmbed')}</p>
        </div>
        <div>
          <h3><code>extract(carrier, options)</code></h3>
          <p>{t('apiExtract')}</p>
        </div>
      </div>
      <table className="api-table">
        <caption>{t('apiModes')}</caption>
        <thead><tr>
          <th scope="col"><code>mode</code></th>
          <th scope="col">{t('apiInput')}</th>
          <th scope="col"><code>wmShape</code></th>
          <th scope="col">{t('apiOutput')}</th>
        </tr></thead>
        <tbody>
          <tr><th scope="row"><code>text</code></th><td>{t('apiTextInput')}</td><td>{t('bitCount')}</td><td><code>string</code></td></tr>
          <tr><th scope="row"><code>image</code></th><td>{t('apiImageInput')}</td><td><code>[height, width]</code></td><td><code>Buffer</code> (PNG)</td></tr>
          <tr><th scope="row"><code>bits</code></th><td>{t('apiBitsInput')}</td><td>{t('bitCount')}</td><td><code>boolean[]</code></td></tr>
        </tbody>
      </table>
    </section>
  </div>;
}
