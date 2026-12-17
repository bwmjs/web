const messages = {
  zh: {
    documentTitle: 'bwm.js · 图片水印',
    description: '在浏览器中嵌入和提取图片盲水印。',
    language: '界面语言',
    github: '在 GitHub 上查看 bwm',
    action: '选择操作',
    embed: '嵌入水印',
    extract: '提取水印',
    embedSettings: '嵌入设置',
    extractSettings: '提取设置',
    carrier: '载体图片',
    mode: '水印类型',
    text: '文字',
    image: '图片',
    bits: '二进制',
    imagePayload: '水印图片',
    textPayload: '水印文字',
    bitsPayload: '水印二进制',
    textPlaceholder: '输入要嵌入的文字',
    bitsPlaceholder: '例如 01001101',
    chooseImage: '选择或拖入图片',
    replaceImage: '点击更换图片',
    formats: 'PNG、JPG、WebP',
    width: '水印宽度（px）',
    height: '水印高度（px）',
    bitCount: '水印位数',
    bitPlaceholder: '输入嵌入时记录的位数',
    password: '密码',
    optional: '可选',
    embedPassword: '留空则使用默认参数',
    extractPassword: '使用嵌入时的密码',
    working: '正在处理…',
    result: '处理结果',
    embeddedImage: '已嵌入水印的图片',
    extractedImage: '提取出的水印图片',
    size: (width, height) => `水印尺寸 ${width} × ${height} px`,
    length: bits => `水印位数 ${bits} bit`,
    keepShape: '请保存此参数，提取时需要填写。',
    emptyText: '提取结果为空',
    checkOutput: '请核对提取结果。密码或参数错误时也可能产生输出。',
    download: '下载 PNG',
    useOutput: '用此图提取',
    copy: '复制结果',
    copied: '已复制',
    copyFailed: '请选中文字后手动复制',
    processing: '正在处理图片',
    waiting: '等待处理',
    processingHint: '耗时取决于图片尺寸。',
    embedHint: '嵌入后的图片和提取参数会显示在这里。',
    extractHint: '提取出的水印会显示在这里。',
    local: '图片、密码和结果均在本地处理',
    invalidFile: '请选择 PNG、JPG 或 WebP 图片。',
    missingCarrier: '请先选择载体图片。',
    missingImage: '请选择水印图片。',
    invalidBits: '请输入由 0 和 1 组成的水印。',
    missingText: '请输入水印文字。',
    invalidShape: '请输入嵌入时记录的水印尺寸或位数。',
    utf8Length: 'UTF-8 文字水印的位数必须是 8 的正整数倍。',
    utf8Decode: '提取出的字节无法按 UTF-8 解码。请核对密码、水印位数和图片是否为嵌入后的原图。',
    capacity: (bits, blocks) => `水印需要 ${bits} 位，必须小于载体的 ${blocks} 个可用块。请检查参数，或在嵌入时改用较短的水印或较大的载体。`,
    failure: detail => `处理失败：${detail}`,
  },
  en: {
    documentTitle: 'bwm.js · Image Watermarks',
    description: 'Embed and extract invisible image watermarks in your browser.',
    language: 'Interface language',
    github: 'View bwm on GitHub',
    action: 'Choose an operation',
    embed: 'Embed watermark',
    extract: 'Extract watermark',
    embedSettings: 'Embed settings',
    extractSettings: 'Extract settings',
    carrier: 'Carrier image',
    mode: 'Watermark type',
    text: 'Text',
    image: 'Image',
    bits: 'Binary',
    imagePayload: 'Watermark image',
    textPayload: 'Watermark text',
    bitsPayload: 'Binary watermark',
    textPlaceholder: 'Enter the text to embed',
    bitsPlaceholder: 'For example, 01001101',
    chooseImage: 'Choose or drop an image',
    replaceImage: 'Click to replace the image',
    formats: 'PNG, JPG, WebP',
    width: 'Watermark width (px)',
    height: 'Watermark height (px)',
    bitCount: 'Watermark bit count',
    bitPlaceholder: 'Enter the bit count recorded during embedding',
    password: 'Password',
    optional: 'Optional',
    embedPassword: 'Leave blank to use the default settings',
    extractPassword: 'Enter the password used during embedding',
    working: 'Processing…',
    result: 'Result',
    embeddedImage: 'Image with embedded watermark',
    extractedImage: 'Extracted watermark image',
    size: (width, height) => `Watermark size: ${width} × ${height} px`,
    length: bits => `Watermark length: ${bits} bits`,
    keepShape: 'Save this value for extraction.',
    emptyText: 'The extracted result is empty.',
    checkOutput: 'Check the extracted result. Incorrect settings or passwords can still produce output.',
    download: 'Download PNG',
    useOutput: 'Extract from this image',
    copy: 'Copy result',
    copied: 'Copied',
    copyFailed: 'Select the text and copy it manually.',
    processing: 'Processing image',
    waiting: 'Ready when you are',
    processingHint: 'Processing time depends on image size.',
    embedHint: 'The watermarked image and extraction details will appear here.',
    extractHint: 'The extracted watermark will appear here.',
    local: 'Images, passwords, and results stay in your browser',
    invalidFile: 'Choose a PNG, JPG, or WebP image.',
    missingCarrier: 'Choose a carrier image first.',
    missingImage: 'Choose a watermark image.',
    invalidBits: 'Enter a watermark made of zeros and ones.',
    missingText: 'Enter the watermark text.',
    invalidShape: 'Enter the watermark dimensions or bit count recorded during embedding.',
    utf8Length: 'UTF-8 text watermarks require a positive bit count divisible by 8.',
    utf8Decode: 'The extracted bytes are invalid UTF-8. Check the password, bit count, and that you are using the original watermarked image.',
    capacity: (bits, blocks) => `The watermark has ${bits} bits and must fit in fewer than ${blocks} carrier blocks. Check your settings or embed a shorter watermark in a larger image.`,
    failure: detail => `Processing failed: ${detail}`,
  },
};

export function initialLanguage() {
  try {
    const saved = localStorage.getItem('bwm-language');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    // The language selector still works when storage is unavailable.
  }
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export function applyLanguage(language) {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  document.title = messages[language].documentTitle;
  document.querySelector('meta[name="description"]').content = messages[language].description;
  try {
    localStorage.setItem('bwm-language', language);
  } catch {
    // Persistence is optional.
  }
}

export function translate(language) {
  return (key, ...args) => {
    const message = messages[language][key];
    return typeof message === 'function' ? message(...args) : message;
  };
}
