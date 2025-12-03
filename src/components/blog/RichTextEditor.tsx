'use client';

import { useState, useRef, useEffect } from 'react';
import {
    Bold, Italic, Underline, Strikethrough,
    Heading1, Heading2, Heading3,
    List, ListOrdered, Quote,
    Link, Image, Code, Minus,
    Undo, Redo, Eye, FileText,
    AlignLeft, AlignCenter, AlignRight,
    Type, Subscript, Superscript
} from 'lucide-react';
import styles from './RichTextEditor.module.css';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder = 'Start writing...' }: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const [showPreview, setShowPreview] = useState(false);
    const [wordCount, setWordCount] = useState(0);
    const [charCount, setCharCount] = useState(0);

    useEffect(() => {
        if (editorRef.current && !showPreview) {
            const currentContent = editorRef.current.innerHTML;
            if (currentContent !== value) {
                editorRef.current.innerHTML = value || '';
            }
        }
    }, [value, showPreview]);

    useEffect(() => {
        updateCounts();
    }, [value]);

    const updateCounts = () => {
        const text = value.replace(/<[^>]*>/g, '').trim();
        const words = text.split(/\s+/).filter(word => word.length > 0);
        setWordCount(words.length);
        setCharCount(text.length);
    };

    const execCommand = (command: string, valueArg?: string) => {
        document.execCommand(command, false, valueArg);
        editorRef.current?.focus();
        updateContent();
    };

    const updateContent = () => {
        if (editorRef.current) {
            const content = editorRef.current.innerHTML;
            onChange(content);
            updateCounts();
        }
    };

    const insertHTML = (html: string) => {
        execCommand('insertHTML', html);
    };

    const handleImageInsert = () => {
        const url = prompt('Enter image URL:');
        if (url) {
            const alt = prompt('Enter image alt text (optional):', '') || '';
            insertHTML(`<img src="${url}" alt="${alt}" style="max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; display: block;" />`);
        }
    };

    const handleLinkInsert = () => {
        const selection = window.getSelection();
        const selectedText = selection?.toString() || '';
        const url = prompt('Enter URL:', 'https://');
        if (url) {
            const text = selectedText || prompt('Enter link text:', 'Link') || url;
            if (selection && selection.rangeCount > 0 && selectedText) {
                // Replace selected text with link
                execCommand('createLink', url);
            } else {
                // Insert new link
                insertHTML(`<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`);
            }
        }
    };

    const handleCodeBlock = () => {
        const code = prompt('Enter code:');
        if (code) {
            const escapedCode = code
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
            insertHTML(`<pre style="background: var(--premium-bg-secondary); padding: 1rem; border-radius: 8px; overflow-x: auto; margin: 1rem 0; border: 1px solid var(--premium-border);"><code style="font-family: 'Monaco', 'Menlo', 'Courier New', monospace; font-size: 0.875rem;">${escapedCode}</code></pre>`);
        }
    };

    const handleTableInsert = () => {
        const rowsInput = prompt('Number of rows:', '3');
        const colsInput = prompt('Number of columns:', '3');
        
        if (!rowsInput || !colsInput) return;
        
        const rows = parseInt(rowsInput) || 3;
        const cols = parseInt(colsInput) || 3;
        
        if (rows < 1 || rows > 20 || cols < 1 || cols > 10) {
            alert('Please enter valid numbers (rows: 1-20, columns: 1-10)');
            return;
        }
        
        let tableHTML = '<table style="width: 100%; border-collapse: collapse; margin: 1rem 0; border: 1px solid var(--premium-border);"><thead><tr>';
        for (let i = 0; i < cols; i++) {
            tableHTML += '<th style="border: 1px solid var(--premium-border); padding: 0.75rem; background: var(--premium-bg-secondary); text-align: left; font-weight: 600;">Header ' + (i + 1) + '</th>';
        }
        tableHTML += '</tr></thead><tbody>';
        
        for (let r = 0; r < rows; r++) {
            tableHTML += '<tr>';
            for (let c = 0; c < cols; c++) {
                tableHTML += '<td style="border: 1px solid var(--premium-border); padding: 0.75rem;">Cell ' + (r + 1) + '-' + (c + 1) + '</td>';
            }
            tableHTML += '</tr>';
        }
        tableHTML += '</tbody></table>';
        
        insertHTML(tableHTML);
    };

    const toolbarButtons = [
        { icon: Bold, command: 'bold', title: 'Bold (Ctrl+B)' },
        { icon: Italic, command: 'italic', title: 'Italic (Ctrl+I)' },
        { icon: Underline, command: 'underline', title: 'Underline (Ctrl+U)' },
        { icon: Strikethrough, command: 'strikeThrough', title: 'Strikethrough' },
        { separator: true },
        { icon: Heading1, command: 'formatBlock', value: '<h1>', title: 'Heading 1' },
        { icon: Heading2, command: 'formatBlock', value: '<h2>', title: 'Heading 2' },
        { icon: Heading3, command: 'formatBlock', value: '<h3>', title: 'Heading 3' },
        { separator: true },
        { icon: List, command: 'insertUnorderedList', title: 'Bullet List' },
        { icon: ListOrdered, command: 'insertOrderedList', title: 'Numbered List' },
        { icon: Quote, command: 'formatBlock', value: '<blockquote>', title: 'Quote' },
        { separator: true },
        { icon: AlignLeft, command: 'justifyLeft', title: 'Align Left' },
        { icon: AlignCenter, command: 'justifyCenter', title: 'Align Center' },
        { icon: AlignRight, command: 'justifyRight', title: 'Align Right' },
        { separator: true },
        { icon: Link, action: handleLinkInsert, title: 'Insert Link' },
        { icon: Image, action: handleImageInsert, title: 'Insert Image' },
        { icon: Code, action: handleCodeBlock, title: 'Insert Code Block' },
        { icon: Minus, action: handleTableInsert, title: 'Insert Table' },
        { separator: true },
        { icon: Undo, command: 'undo', title: 'Undo (Ctrl+Z)' },
        { icon: Redo, command: 'redo', title: 'Redo (Ctrl+Y)' },
    ];

    const handleKeyDown = (e: React.KeyboardEvent) => {
        // Handle keyboard shortcuts
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'b':
                    e.preventDefault();
                    execCommand('bold');
                    break;
                case 'i':
                    e.preventDefault();
                    execCommand('italic');
                    break;
                case 'u':
                    e.preventDefault();
                    execCommand('underline');
                    break;
                case 'z':
                    if (!e.shiftKey) {
                        e.preventDefault();
                        execCommand('undo');
                    }
                    break;
                case 'y':
                case 'Z':
                    e.preventDefault();
                    execCommand('redo');
                    break;
            }
        }
    };

    return (
        <div className={styles.editorContainer}>
            {/* Toolbar */}
            <div className={styles.toolbar}>
                <div className={styles.toolbarGroup}>
                    {toolbarButtons.map((btn, idx) => {
                        if (btn.separator) {
                            return <div key={idx} className={styles.toolbarSeparator} />;
                        }
                        const Icon = btn.icon!;
                        return (
                            <button
                                key={idx}
                                type="button"
                                className={styles.toolbarButton}
                                title={btn.title}
                                onClick={() => {
                                    if (btn.action) {
                                        btn.action();
                                    } else if (btn.command) {
                                        execCommand(btn.command, btn.value);
                                    }
                                }}
                                onMouseDown={(e) => e.preventDefault()}
                            >
                                <Icon className={styles.toolbarIcon} />
                            </button>
                        );
                    })}
                </div>
                <div className={styles.toolbarGroup}>
                    <button
                        type="button"
                        className={`${styles.toolbarButton} ${showPreview ? styles.active : ''}`}
                        onClick={() => setShowPreview(!showPreview)}
                        title="Toggle Preview"
                    >
                        {showPreview ? (
                            <>
                                <FileText className={styles.toolbarIcon} />
                                Edit
                            </>
                        ) : (
                            <>
                                <Eye className={styles.toolbarIcon} />
                                Preview
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Editor/Preview */}
            <div className={styles.editorWrapper}>
                {showPreview ? (
                    <div className={styles.preview}>
                        <div
                            className={styles.previewContent}
                            dangerouslySetInnerHTML={{ __html: value || '<p style="color: #999;">No content to preview</p>' }}
                        />
                    </div>
                ) : (
                    <div
                        ref={editorRef}
                        className={styles.editor}
                        contentEditable
                        onInput={updateContent}
                        onKeyDown={handleKeyDown}
                        onPaste={(e) => {
                            e.preventDefault();
                            const text = e.clipboardData.getData('text/plain');
                            execCommand('insertText', text);
                        }}
                        data-placeholder={placeholder}
                        suppressContentEditableWarning
                    />
                )}
            </div>

            {/* Footer Stats */}
            <div className={styles.footer}>
                <div className={styles.stats}>
                    <span className={styles.statItem}>
                        <Type className={styles.statIcon} />
                        {wordCount} words
                    </span>
                    <span className={styles.statItem}>
                        {charCount} characters
                    </span>
                </div>
                <div className={styles.helpText}>
                    Use keyboard shortcuts: Ctrl+B (Bold), Ctrl+I (Italic), Ctrl+U (Underline)
                </div>
            </div>
        </div>
    );
}

