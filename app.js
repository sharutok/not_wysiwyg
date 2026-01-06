const previewBtn = document.querySelector("#preview-button");
const output = document.querySelector(".output");

const icons = Quill.import('ui/icons');

icons['code'] = 'code';
icons['code-block'] = 'pre';
icons['paragraph'] = 'P';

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