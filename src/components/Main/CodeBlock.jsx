import React, { useState, useMemo } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { CopyToClipboard } from 'react-copy-to-clipboard';

function parseMarkdownTable(markdown) {
  const lines = markdown.trim().split('\n');
  if (lines.length < 2) return null;

  const headers = lines[0].split('|').filter(h => h !== '');
  const alignmentLine = lines[1].split('|').filter(a => a !== '');
  if (!headers.length || !alignmentLine.length) return null;

  // Determine alignment for each column
  const alignments = alignmentLine.map((align) => {
    if (align.startsWith(':') && align.endsWith(':')) return 'center';
    else if (align.startsWith(':')) return 'left';
    else if (align.endsWith(':')) return 'right';
    else return 'left'; // Default alignment if no markers
  });

  const rows = lines.slice(2).map((line, rowIndex) => {
    const cells = line.split('|').filter(c => c !== '');
    return { id: rowIndex, cells };
  });

  return { headers, alignments, rows };
}

function CodeBlock({ node, inline, className, children, ...props }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : '';
  const code = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Parse Markdown table (if applicable)
  const tableData = useMemo(() => {
    if (!inline && code.trim().startsWith('|')) {
      return parseMarkdownTable(code);
    }
    return null;
  }, [code, inline]);

  // Custom syntax highlighting theme (unchanged)
  const customTheme = useMemo(() => ({
    'code[class*="language-"]': {
      color: 'var(--code-color)',
      background: 'none',
      fontFamily: "Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace",
      fontSize: '1em',
      textAlign: 'left',
      whiteSpace: 'pre',
      wordSpacing: 'normal',
      wordBreak: 'normal',
      wordWrap: 'normal',
      lineHeight: '1.5',
      tabSize: '4',
      hyphens: 'none',
    },
    'pre[class*="language-"]': {
      color: 'var(--code-color)',
      background: 'none',
      padding: '1em',
      margin: '0',
      overflow: 'auto',
    },
    'comment': { color: '#7f8c8d' },
    'prolog': { color: '#7f8c8d' },
    'doctype': { color: '#7f8c8d' },
    'cdata': { color: '#7f8c8d' },
    'punctuation': { color: '#c7c7c7' },
    'property': { color: '#f9c74f' },
    'tag': { color: '#f44747' },
    'boolean': { color: '#f44747' },
    'number': { color: '#f9c74f' },
    'constant': { color: '#f9c74f' },
    'symbol': { color: '#f9c74f' },
    'deleted': { color: '#f44747' },
    'selector': { color: '#c3e88d' },
    'attr-name': { color: '#c3e88d' },
    'string': { color: '#c3e88d' },
    'char': { color: '#c3e88d' },
    'builtin': { color: '#ff9800' },
    'inserted': { color: '#c3e88d' },
    'operator': { color: '#c7c7c7' },
    'entity': { color: '#f44747', cursor: 'help' },
    'url': { color: '#bbdaff' },
    'variable': { color: '#f8c377' },
    'atrule': { color: '#c792ea' },
    'attr-value': { color: '#c3e88d' },
    'function': { color: '#61afef' },
    'class-name': { color: '#61afef' },
    'keyword': { color: '#f44747' },
    'regex': { color: '#f44747' },
    'important': { color: '#f44747', fontWeight: 'bold' },
    'bold': { fontWeight: 'bold' },
    'italic': { fontStyle: 'italic' },
  }),);

  // ===== RENDER MARKDOWN TABLE (INSTEAD OF MUI DATAGRID) =====
  if (tableData && tableData.headers && tableData.rows) {
    return (
      <div style={{ 
        margin: '1em 0', 
        overflowX: 'auto',
        borderRadius: '6px',
        border: '1px solid #ddd',
      }}>
        <table style={{ 
          width: '100%',
          borderCollapse: 'collapse',
          tableLayout: 'fixed',
        }}>
          <thead>
            <tr style={{ backgroundColor: '#f5f5f5' }}>
              {tableData.headers.map((header, i) => (
                <th 
                  key={i}
                  style={{ 
                    padding: '8px',
                    textAlign: tableData.alignments[i],
                    borderBottom: '1px solid #ddd',
                    fontWeight: 'bold',
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.rows.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid #eee' }}>
                {row.cells.map((cell, j) => (
                  <td 
                    key={j}
                    style={{ 
                      padding: '8px',
                      textAlign: tableData.alignments[j],
                      whiteSpace: 'normal',
                      wordWrap: 'break-word',
                    }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // ===== RENDER CODE BLOCK (UNCHANGED) =====
  if (!inline && match) {
    return (
      <div className="code-block-wrapper">
        <div className="code-header">
          <span className="language-name">{language.toUpperCase() || 'CODE'}</span>
          <CopyToClipboard text={code} onCopy={handleCopy}>
            <button className="copy-button">
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </CopyToClipboard>
        </div>
        <SyntaxHighlighter
          style={customTheme}
          language={language}
          PreTag="div"
          {...props}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    );
  }

  // ===== RENDER INLINE CODE (UNCHANGED) =====
  return (
    <code className={className} {...props}>
      {children}
    </code>
  );
}

export default CodeBlock;