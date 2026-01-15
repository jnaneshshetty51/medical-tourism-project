/**
 * Rich Text Editor Component for Medical Opinions
 * Provides formatting options for structured medical documentation
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  maxLength?: number;
  autoSaveKey?: string; // Key for auto-saving drafts
  onSaveDraft?: (content: string) => void;
}

interface FormatState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  bulletList: boolean;
  numberedList: boolean;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Start writing...',
  minHeight = 150,
  maxLength = 5000,
  autoSaveKey,
  onSaveDraft,
}: RichTextEditorProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [formatState, setFormatState] = useState<FormatState>({
    bold: false,
    italic: false,
    underline: false,
    bulletList: false,
    numberedList: false,
  });
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const inputRef = useRef<TextInput>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Update counts when value changes
  useEffect(() => {
    const text = value.replace(/<[^>]*>/g, '').trim();
    const words = text.split(/\s+/).filter((word) => word.length > 0);
    setWordCount(words.length);
    setCharCount(text.length);
  }, [value]);

  // Auto-save functionality
  useEffect(() => {
    if (autoSaveKey && value && value.length > 0) {
      // Clear existing timer
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }

      // Set new timer for auto-save (30 seconds)
      autoSaveTimerRef.current = setTimeout(() => {
        saveDraft();
      }, 30000);
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [value, autoSaveKey]);

  // Load draft on mount
  useEffect(() => {
    if (autoSaveKey && !value) {
      loadDraft();
    }
  }, [autoSaveKey]);

  const saveDraft = async () => {
    if (!autoSaveKey || !value) return;

    try {
      await AsyncStorage.setItem(`draft_${autoSaveKey}`, value);
      if (onSaveDraft) {
        onSaveDraft(value);
      }
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  };

  const loadDraft = async () => {
    if (!autoSaveKey) return;

    try {
      const draft = await AsyncStorage.getItem(`draft_${autoSaveKey}`);
      if (draft) {
        onChange(draft);
      }
    } catch (error) {
      console.error('Error loading draft:', error);
    }
  };

  const clearDraft = async () => {
    if (!autoSaveKey) return;

    try {
      await AsyncStorage.removeItem(`draft_${autoSaveKey}`);
    } catch (error) {
      console.error('Error clearing draft:', error);
    }
  };

  const handleSelectionChange = (event: any) => {
    setSelection({
      start: event.nativeEvent.selection.start,
      end: event.nativeEvent.selection.end,
    });
  };

  const insertFormat = (format: string) => {
    const currentValue = value;
    const selectionStart = selection.start;
    const selectionEnd = selection.end;

    let newValue = '';
    let newSelectionStart = selectionStart;
    let newSelectionEnd = selectionEnd;

    switch (format) {
      case 'bold':
        if (selectionStart === selectionEnd) {
          // No selection - insert bold markers at cursor
          newValue =
            currentValue.substring(0, selectionStart) +
            '****' +
            currentValue.substring(selectionStart);
          newSelectionStart = selectionStart + 2;
          newSelectionEnd = selectionStart + 2;
        } else {
          // Wrap selection in bold markers
          newValue =
            currentValue.substring(0, selectionStart) +
            '**' +
            currentValue.substring(selectionStart, selectionEnd) +
            '**' +
            currentValue.substring(selectionEnd);
          newSelectionStart = selectionEnd + 4;
          newSelectionEnd = selectionEnd + 4;
        }
        break;
      case 'italic':
        if (selectionStart === selectionEnd) {
          // No selection - insert italic markers at cursor
          newValue =
            currentValue.substring(0, selectionStart) +
            '__' +
            currentValue.substring(selectionStart);
          newSelectionStart = selectionStart + 1;
          newSelectionEnd = selectionStart + 1;
        } else {
          // Wrap selection in italic markers
          newValue =
            currentValue.substring(0, selectionStart) +
            '_' +
            currentValue.substring(selectionStart, selectionEnd) +
            '_' +
            currentValue.substring(selectionEnd);
          newSelectionStart = selectionEnd + 2;
          newSelectionEnd = selectionEnd + 2;
        }
        break;
      case 'bullet':
        const lines = currentValue.split('\n');
        const currentLineIndex = currentValue.substring(0, selectionStart).split('\n').length - 1;
        if (!lines[currentLineIndex].startsWith('• ')) {
          lines[currentLineIndex] = '• ' + lines[currentLineIndex];
          newValue = lines.join('\n');
          newSelectionStart = selectionStart + 2;
          newSelectionEnd = selectionEnd + 2;
        } else {
          // Remove bullet if already present
          lines[currentLineIndex] = lines[currentLineIndex].replace(/^• /, '');
          newValue = lines.join('\n');
          newSelectionStart = Math.max(0, selectionStart - 2);
          newSelectionEnd = Math.max(0, selectionEnd - 2);
        }
        break;
      case 'number':
        const numberedLines = currentValue.split('\n');
        const numberedLineIndex = currentValue.substring(0, selectionStart).split('\n').length - 1;
        const numberMatch = numberedLines[numberedLineIndex].match(/^\d+\. /);
        if (!numberMatch) {
          numberedLines[numberedLineIndex] = `${numberedLineIndex + 1}. ` + numberedLines[numberedLineIndex];
          newValue = numberedLines.join('\n');
          newSelectionStart = selectionStart + 3;
          newSelectionEnd = selectionEnd + 3;
        } else {
          // Remove number if already present
          numberedLines[numberedLineIndex] = numberedLines[numberedLineIndex].replace(/^\d+\. /, '');
          newValue = numberedLines.join('\n');
          newSelectionStart = Math.max(0, selectionStart - numberMatch[0].length);
          newSelectionEnd = Math.max(0, selectionEnd - numberMatch[0].length);
        }
        break;
      case 'heading':
        const headingLines = currentValue.split('\n');
        const headingLineIndex = currentValue.substring(0, selectionStart).split('\n').length - 1;
        if (!headingLines[headingLineIndex].startsWith('## ')) {
          headingLines[headingLineIndex] = '## ' + headingLines[headingLineIndex];
          newValue = headingLines.join('\n');
          newSelectionStart = selectionStart + 3;
          newSelectionEnd = selectionEnd + 3;
        } else {
          // Remove heading if already present
          headingLines[headingLineIndex] = headingLines[headingLineIndex].replace(/^## /, '');
          newValue = headingLines.join('\n');
          newSelectionStart = Math.max(0, selectionStart - 3);
          newSelectionEnd = Math.max(0, selectionEnd - 3);
        }
        break;
    }

    onChange(newValue);

    // Restore selection after value update
    // Use requestAnimationFrame for better reliability
    requestAnimationFrame(() => {
      if (inputRef.current) {
        try {
          inputRef.current.setNativeProps({
            selection: { start: newSelectionStart, end: newSelectionEnd },
          });
        } catch (error) {
          // Fallback: focus the input
          inputRef.current.focus();
        }
      }
    });
  };

  const renderPreview = () => {
    // Simple markdown-like rendering for preview
    const lines = value.split('\n');
    return (
      <ScrollView style={styles.previewContainer}>
        {lines.map((line, index) => {
          // Bold text
          let processedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
          // Italic text
          processedLine = processedLine.replace(/_(.*?)_/g, '<em>$1</em>');
          // Headings
          if (line.startsWith('## ')) {
            return (
              <Text key={index} style={styles.previewHeading}>
                {line.replace('## ', '')}
              </Text>
            );
          }
          // Bullet points
          if (line.startsWith('• ')) {
            return (
              <Text key={index} style={styles.previewBullet}>
                {'  • '}
                {line.replace('• ', '')}
              </Text>
            );
          }
          // Numbered list
          if (/^\d+\. /.test(line)) {
            return (
              <Text key={index} style={styles.previewNumbered}>
                {line}
              </Text>
            );
          }
          return (
            <Text key={index} style={styles.previewText}>
              {line || ' '}
            </Text>
          );
        })}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Toolbar */}
      <View style={styles.toolbar}>
        <View style={styles.toolbarGroup}>
          <TouchableOpacity
            style={[styles.toolbarButton, formatState.bold && styles.toolbarButtonActive]}
            onPress={() => {
              insertFormat('bold');
              setFormatState({ ...formatState, bold: !formatState.bold });
            }}
          >
            <Ionicons name="text" size={20} color={formatState.bold ? '#007AFF' : '#666'} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.toolbarButton, formatState.italic && styles.toolbarButtonActive]}
            onPress={() => {
              insertFormat('italic');
              setFormatState({ ...formatState, italic: !formatState.italic });
            }}
          >
            <Ionicons name="text-outline" size={20} color={formatState.italic ? '#007AFF' : '#666'} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolbarButton}
            onPress={() => insertFormat('bullet')}
          >
            <Ionicons name="list" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolbarButton}
            onPress={() => insertFormat('number')}
          >
            <Ionicons name="list-outline" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolbarButton}
            onPress={() => insertFormat('heading')}
          >
            <Ionicons name="text" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.toolbarGroup}>
          <TouchableOpacity
            style={styles.toolbarButton}
            onPress={() => setShowPreview(!showPreview)}
          >
            <Ionicons
              name={showPreview ? 'create-outline' : 'eye-outline'}
              size={20}
              color="#666"
            />
            <Text style={styles.toolbarButtonText}>
              {showPreview ? 'Edit' : 'Preview'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Editor/Preview */}
      {showPreview ? (
        renderPreview()
      ) : (
        <TextInput
          ref={inputRef}
          style={[styles.editor, { minHeight }]}
          placeholder={placeholder}
          placeholderTextColor="#999"
          multiline
          value={value}
          onChangeText={(text) => {
            if (text.length <= maxLength) {
              onChange(text);
            } else {
              Alert.alert('Character Limit', `Maximum ${maxLength} characters allowed`);
            }
          }}
          onSelectionChange={handleSelectionChange}
          selection={selection.start === selection.end ? undefined : selection}
          textAlignVertical="top"
        />
      )}

      {/* Footer Stats */}
      <View style={styles.footer}>
        <View style={styles.stats}>
          <Text style={styles.statText}>
            {wordCount} words • {charCount}/{maxLength} characters
          </Text>
        </View>
        {autoSaveKey && (
          <TouchableOpacity onPress={saveDraft} style={styles.saveDraftButton}>
            <Ionicons name="save-outline" size={16} color="#007AFF" />
            <Text style={styles.saveDraftText}>Save Draft</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  toolbarGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  toolbarButton: {
    padding: 8,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toolbarButtonActive: {
    backgroundColor: '#E3F2FD',
  },
  toolbarButtonText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  editor: {
    padding: 16,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  previewContainer: {
    padding: 16,
    minHeight: 150,
    backgroundColor: '#fff',
  },
  previewText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 8,
  },
  previewHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
    marginBottom: 8,
  },
  previewBullet: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 4,
    marginLeft: 16,
  },
  previewNumbered: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 4,
    marginLeft: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#999',
  },
  saveDraftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  saveDraftText: {
    fontSize: 12,
    color: '#007AFF',
  },
});
