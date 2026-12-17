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
        <dl className="about-steps">
          <div><dt>{t('embed')}</dt><dd>{t('aboutEmbed')}</dd></div>
          <div><dt>{t('extract')}</dt><dd>{t('aboutExtract')}</dd></div>
        </dl>
      </section>
      <section className="panel" aria-labelledby="node-title">
        <h2 id="node-title">{t('aboutNode')}</h2>
        <pre className="about-install"><code>npm install bwm</code></pre>
        <pre className="about-code"><code>{example}</code></pre>
      </section>
    </div>
  </div>;
}
