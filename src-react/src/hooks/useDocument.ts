import { useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useDocumentStore } from '../store/documentStore';
import { SeekDocument, State } from '../types/seek';

export function useDocument() {
  const { setDocument, setFilePath, document, filePath } = useDocumentStore();
  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-save state when document state changes
  useEffect(() => {
    if (!document || !filePath) return;

    // Clear existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Debounce auto-save (500ms)
    autoSaveTimeoutRef.current = setTimeout(async () => {
      try {
        await invoke('update_state', { newState: document.state });
      } catch (error) {
        console.error('Failed to auto-save state:', error);
      }
    }, 500);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [document?.state, filePath]);

  const loadDocument = async (path: string) => {
    try {
      const documentJson = await invoke('load_seek_file', { path });
      const document = documentJson as unknown as SeekDocument;
      setDocument(document);
      setFilePath(path);
    } catch (error) {
      console.error('Failed to load document:', error);
      throw error;
    }
  };

  const saveDocument = async (path: string, document: SeekDocument) => {
    try {
      await invoke('save_seek_file', { path, document });
      setFilePath(path);
    } catch (error) {
      console.error('Failed to save document:', error);
      throw error;
    }
  };

  const saveState = async (state: State) => {
    try {
      await invoke('update_state', { newState: state });
    } catch (error) {
      console.error('Failed to save state:', error);
      throw error;
    }
  };

  const createNew = async () => {
    try {
      console.log('Creating new document...');
      const documentJson = await invoke('create_new_document');
      console.log('Received document:', documentJson);
      const document = documentJson as unknown as SeekDocument;
      console.log('Parsed document:', document);
      setDocument(document);
      setFilePath(null);
      console.log('Document created successfully');
    } catch (error) {
      console.error('Failed to create new document:', error);
      throw error;
    }
  };

  return {
    loadDocument,
    saveDocument,
    saveState,
    createNew,
  };
}
