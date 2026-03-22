import React from 'react';
import SyntaxHighlighter from 'react-syntax-highlighter';
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';
import './CodeEditor.css';

function CodeEditor({ 
  code, 
  onChange, 
  language = 'python',
  readOnly = false 
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code-editor">
      <div className="editor-header">
        <h3>Source Code</h3>
        <button 
          className="copy-button"
          onClick={handleCopy}
          title="Copy code"
        >
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      
      {readOnly ? (
        <div className="editor-display">
          <SyntaxHighlighter 
            language={language}
            style={atomOneDark}
            showLineNumbers
            customStyle={{
              margin: 0,
              borderRadius: 0,
            }}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      ) : (
        <textarea
          className="editor-textarea"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste your code here..."
          spellCheck="false"
        />
      )}
    </div>
  );
}

export default CodeEditor;
