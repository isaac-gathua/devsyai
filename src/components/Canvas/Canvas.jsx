import React, { useState } from 'react';
import AceEditor from 'react-ace';
import ReactQuill from 'react-quill';
import { FaTimes, FaCopy, FaDownload, FaPlay } from 'react-icons/fa';
import 'ace-builds/src-noconflict/mode-javascript';
import 'ace-builds/src-noconflict/theme-monokai';
import './Canvas.css';

const Canvas = () => {
    const [isCanvasOpen, setIsCanvasOpen] = useState(false);
    const [inputContent, setInputContent] = useState('');
    const [code, setCode] = useState("console.log('Hello, Canvas!');");
    const [text, setText] = useState('<p>Start editing your text here...</p>');
    const [output, setOutput] = useState('');
    const [isCode, setIsCode] = useState(true);

    // Detect if input is code or text
    const detectContentType = (content) => {
        const codePatterns = [
            /\b(function|const|let|var|console\.log|return|if|for|while)\b/,
            /[{}=;()]/,
            /['"`]/
        ];
        return codePatterns.some(pattern => pattern.test(content));
    };

    // Handle input change and detect content type
    const handleInputChange = (e) => {
        const value = e.target.value;
        setInputContent(value);
        const detectedIsCode = detectContentType(value);
        setIsCode(detectedIsCode);
        if (detectedIsCode) {
            setCode(value);
        } else {
            setText(`<p>${value}</p>`);
        }
    };

    // Handle code execution
    const handleRunCode = () => {
        try {
            const logs = [];
            const originalLog = console.log;
            console.log = (...args) => logs.push(args.join(' '));
            eval(code);
            console.log = originalLog;
            setOutput(logs.join('\n') || 'No output');
        } catch (error) {
            setOutput(`Error: ${error.message}`);
        }
    };

    // Handle code copy
    const handleCopyCode = () => {
        navigator.clipboard.writeText(code);
        alert('Code copied to clipboard!');
    };

    // Handle code download
    const handleDownloadCode = () => {
        const blob = new Blob([code], { type: 'text/javascript' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'script.js';
        a.click();
        URL.revokeObjectURL(url);
    };

    // Quill editor modules and formats
    const quillModules = {
        toolbar: [
            [{ 'header': [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            ['link'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            ['clean']
        ]
    };
    const quillFormats = [
        'header', 'bold', 'italic', 'underline', 'link', 'list', 'bullet'
    ];

    return (
        <div className="app-container">
            {/* Main Content */}
            <div className={`main-content-wrapper ${isCanvasOpen ? 'canvas-open' : ''}`}>
                <div className="main">
                    <div className="main-container">
                        <div className="nav">
                            <span className="app-name-class">AI Chat</span>
                            <button
                                className="canvas-toggle-btn bg-accent text-white px-4 py-2 rounded-full hover:bg-accent-hover"
                                onClick={() => setIsCanvasOpen(!isCanvasOpen)}
                            >
                                {isCanvasOpen ? 'Close Canvas' : 'Open Canvas'}
                                canvas
                            </button>
                        </div>
                        
                        <div className="greet">
                            Hello, User! <span>Explore the Canvas</span>
                        </div>
                        <div className="result">
                            <div className="result-title">
                                <p>Sample Chat Response</p>
                            </div>
                            <div className="result-data">
                                <p>Enter content below to see it in the canvas as code or text.</p>
                            </div>
                        </div>
                        <button style={{position: "fixed", right: "0"}} onClick={() => setIsCanvasOpen(true)}>Open canvas</button>
                    </div>
                    <div className="main-bottom">
                        <div className="search-box">
                            <textarea
                                className="w-full bg-transparent border-none outline-none text-text-area-color"
                                placeholder="Type code or text..."
                                value={inputContent}
                                onChange={handleInputChange}
                            ></textarea>
                            <div className="icons-row">
                                <div className="left-icons">
                                    <button className="btn-icon-text">
                                        <span className="btn-icon">📎</span>
                                        <span className="btn-text">Attach</span>
                                    </button>
                                </div>
                                <div className="send-icon-container">
                                    <button className="btn-search">
                                        <span className="btn-icon">➤</span>
                                        <span className="btn-text">Send</span>
                                    </button>
                                </div>
                            </div>
                    </div>
                    </div>
                </div>
            </div>

            {/* Canvas Panel */}
            <div className={`canvas-panel ${isCanvasOpen ? 'open' : ''}`}>
                <div className="canvas-header">
                    <button
                        className="canvas-close-btn"
                        onClick={() => setIsCanvasOpen(false)}
                    >
                        <FaTimes />
                    </button>
                </div>
                <div className="canvas-content glassmorphic">
                    {isCode ? (
                        <div className="canvas-tab-content active"id="code">
                            <div className="code-header">
                                <span className="language-name">JavaScript</span>
                                <div className="code-actions">
                                    <button className="copy-button" onClick={handleCopyCode} title="Copy">
                                        <FaCopy />
                                    </button>
                                    <button className="download-button" onClick={handleDownloadCode} title="Download">
                                        <FaDownload />
                                    </button>
                                    <button className="run-button" onClick={handleRunCode} title="Run">
                                        <FaPlay />
                                    </button>
                                </div>
                            </div>
                            <div className="code-block-wrapper">
                                <AceEditor
                                    mode="javascript"
                                    theme="monokai"
                                    value={code}
                                    onChange={setCode}
                                    name="code-editor"
                                    editorProps={{ $blockScrolling: true }}
                                    style={{ height: '70vh',  width: '100%' }}
                                    setOptions={{
                                        enableBasicAutocompletion: true,
                                        enableLiveAutocompletion: true,
                                        enableSnippets: true,
                                        showLineNumbers: true,
                                        tabSize: 2
                                    }}
                                />
                            </div>
                            <div className="code-output">
                                <p>Output: <span>{output}</span></p>
                            </div>
                        </div>
                    ) : (
                        <div className="canvas-tab-content active"  style={{ height: '82vh'}}  id="text">
                            <ReactQuill
                                value={text}
                                onChange={setText}
                                modules={quillModules}
                                formats={quillFormats}
                                theme="snow"
                                style={{ height: '82vh'}}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Canvas;