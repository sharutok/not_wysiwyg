const previewBtn = document.querySelector("#preview-button");
const output = document.querySelector(".output");

const icons = Quill.import('ui/icons');

// icons['code'] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 64" width="64" height="24">  <rect x="2" y="2" width="156" height="60" rx="10" fill="none" stroke="currentColor" stroke-width="4"/>  <text x="80" y="44"        text-anchor="middle"        font-size="34"        font-family="monospace"        font-weight="700"        fill="currentColor">    CODE  </text></svg>';
// icons['code-block'] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64" width="48" height="24">  <rect x="2" y="2" width="116" height="60" rx="10" fill="none" stroke="currentColor" stroke-width="4"/>  <text x="60" y="44"        text-anchor="middle"        font-size="36"        font-family="monospace"        font-weight="700"        fill="currentColor">    PRE  </text></svg>';
// icons['paragraph'] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="24" height="24">  <rect x="2" y="2" width="60" height="60" rx="10"        fill="none" stroke="currentColor" stroke-width="4"/>  <text x="32" y="44"        text-anchor="middle"        font-size="40"        font-family="monospace"        font-weight="700"        fill="currentColor">    P  </text></svg>';

icons['code'] = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="24" height="24">
  <g transform="translate(6,6)">
    <rect x="0" y="0" width="52" height="52" rx="10"
          fill="none" stroke="currentColor" stroke-width="4"/>
    <text x="26" y="38"
          text-anchor="middle"
          font-size="22"
          font-family="monospace"
          font-weight="700"
          fill="currentColor">CODE</text>
  </g>
</svg>
`;

icons['code-block'] = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64" width="48" height="24">
  <g transform="translate(8,6)">
    <rect x="0" y="0" width="104" height="52" rx="10"
          fill="none" stroke="currentColor" stroke-width="4"/>
    <text x="52" y="38"
          text-anchor="middle"
          font-size="34"
          font-family="monospace"
          font-weight="700"
          fill="currentColor">PRE</text>
  </g>
</svg>
`;
icons['paragraph'] = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="24" height="24">
  <g transform="translate(6,6)">
    <rect x="0" y="0" width="52" height="52" rx="10"
          fill="none" stroke="currentColor" stroke-width="4"/>
    <text x="26" y="38"
          text-anchor="middle"
          font-size="36"
          font-family="monospace"
          font-weight="700"
          fill="currentColor">P</text>
  </g>
</svg>
`;





const toolbarOptions = [
  // font options
  [{ font: [] }],

  //   header options
  [{ header: [1, 2, 3, 4, 5, 6] }],

  // text utilities
  ["bold", "italic", "underline", "code", "paragraph"],

  // lists  
  [{ list: "ordered" }, { list: "bullet" }],

  // block quotes and code blocks
  ["blockquote", "code-block"],

  // media
  ["link", "image"],
];

const quill = new Quill("#editor-container", {
  theme: "snow",
  modules: {
    toolbar: toolbarOptions,
  },
});

// Track preview state
let isPreviewOpen = false;

// Format HTML function for better readability
function formatHTML(html) {
  let formatted = '';
  let indent = 0;
  const tab = '  '; // 2 spaces for indentation
  
  // Split by tags
  html.split(/(<[^>]+>)/g).forEach(part => {
    if (!part.trim()) return;
    
    // Check if it's a tag
    if (part.startsWith('<')) {
      // Closing tag
      if (part.startsWith('</')) {
        indent = Math.max(0, indent - 1);
        formatted += tab.repeat(indent) + part + '\n';
      }
      // Self-closing or single tags
      else if (part.endsWith('/>') || part.match(/<(br|img|hr|input|meta|link)/)) {
        formatted += tab.repeat(indent) + part + '\n';
      }
      // Opening tag
      else {
        formatted += tab.repeat(indent) + part + '\n';
        indent++;
      }
    }
    // Text content
    else {
      const trimmed = part.trim();
      if (trimmed) {
        formatted += tab.repeat(indent) + trimmed + '\n';
      }
    }
  });
  
  return formatted.trim();
}

// Function to escape HTML so it displays as text
function escapeHtml(html) {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
}

// Copy to clipboard function
function copyToClipboard() {
  const codeElement = document.getElementById('formatted-code');
  const code = codeElement.textContent;
  
  navigator.clipboard.writeText(code).then(() => {
    const btn = document.querySelector('.copy-button');
    const originalText = btn.textContent;
    btn.textContent = '✓ Copied!';
    btn.style.background = '#28a745';
    
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '#0e639c';
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy to clipboard');
  });
}

// Make copyToClipboard available globally
window.copyToClipboard = copyToClipboard;

previewBtn.addEventListener("click", () => {
  if (isPreviewOpen) {
    // Close preview
    output.classList.remove("active");
    output.innerHTML = '';
    previewBtn.textContent = 'Preview HTML';
    isPreviewOpen = false;
  } else {
    // Open preview
    const content = quill.root.innerHTML;
    const formattedContent = formatHTML(content);
    
    output.classList.add("active");
    setTimeout(() => {
      output.innerHTML = `
        <div class="preview-header">
          <span class="preview-title">HTML Preview</span>
          <button class="copy-button" onclick="copyToClipboard()">📋 Copy</button>
        </div>
        <pre><code id="formatted-code">${escapeHtml(formattedContent)}</code></pre>
      `;
    }, 300);
    
    previewBtn.textContent = 'Close Preview';
    isPreviewOpen = true;
  }
}); 