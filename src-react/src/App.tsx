import { useEffect, useState, useCallback } from 'react';
import { open, save, ask } from '@tauri-apps/plugin-dialog';
import { useDocumentStore } from './store/documentStore';
import { useDocument } from './hooks/useDocument';
import DocumentCanvas from './components/DocumentCanvas';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import {
  FileText,
  FolderOpen,
  Save,
  FilePlus,
  BookOpen,
  Edit3,
  Moon,
  Sun,
  ChevronDown,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import HelpModal from './components/HelpModal';

// Zoom levels
const ZOOM_LEVELS = [50, 75, 90, 100, 110, 125, 150, 175, 200];
const DEFAULT_ZOOM = 100;

function App() {
  const { 
    document, 
    setDocument, 
    filePath, 
    setFilePath, 
    isEditing, 
    setIsEditing,
    isDirty,
    markClean,
    selectedBlockId,
    editingBlockId,
    deleteBlock,
    setSelectedBlock,
    undo,
    redo,
    canUndo,
    canRedo,
    resetAllBlockStates,
  } = useDocumentStore();
  const { loadDocument, saveDocument, createNew } = useDocument();
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  
  // Persist dark mode in localStorage
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('seeker-dark-mode');
    return saved ? JSON.parse(saved) : false;
  });
  
  // Zoom level (only affects canvas)
  const [zoomLevel, setZoomLevel] = useState(() => {
    const saved = localStorage.getItem('seeker-zoom-level');
    return saved ? parseInt(saved, 10) : DEFAULT_ZOOM;
  });
  
  // Help modal
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    createNew().catch(() => {
      setDocument({
        meta: { title: '', version: '1.0.0' },
        content: { blocks: [] },
        state: { blockStates: {}, lastModified: Date.now() },
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply dark mode and persist to localStorage
  useEffect(() => {
    const root = window.document.documentElement;
    const body = window.document.body;
    if (darkMode) {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
    localStorage.setItem('seeker-dark-mode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Persist zoom level
  useEffect(() => {
    localStorage.setItem('seeker-zoom-level', String(zoomLevel));
  }, [zoomLevel]);

  useEffect(() => {
    if (showFileMenu) {
      const close = () => setShowFileMenu(false);
      window.addEventListener('click', close);
      return () => window.removeEventListener('click', close);
    }
  }, [showFileMenu]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 2000);
  };

  // Zoom functions
  const zoomIn = useCallback(() => {
    const currentIndex = ZOOM_LEVELS.indexOf(zoomLevel);
    if (currentIndex < ZOOM_LEVELS.length - 1) {
      setZoomLevel(ZOOM_LEVELS[currentIndex + 1]);
    } else if (currentIndex === -1) {
      // Find nearest higher zoom level
      const higher = ZOOM_LEVELS.find(z => z > zoomLevel);
      if (higher) setZoomLevel(higher);
    }
  }, [zoomLevel]);

  const zoomOut = useCallback(() => {
    const currentIndex = ZOOM_LEVELS.indexOf(zoomLevel);
    if (currentIndex > 0) {
      setZoomLevel(ZOOM_LEVELS[currentIndex - 1]);
    } else if (currentIndex === -1) {
      // Find nearest lower zoom level
      const lower = [...ZOOM_LEVELS].reverse().find(z => z < zoomLevel);
      if (lower) setZoomLevel(lower);
    }
  }, [zoomLevel]);

  const resetZoom = useCallback(() => {
    setZoomLevel(DEFAULT_ZOOM);
  }, []);

  const handleOpen = useCallback(async () => {
    setShowFileMenu(false);
    if (isDirty) {
      const confirmed = await ask('You have unsaved changes. Continue without saving?', {
        title: 'Unsaved Changes',
        kind: 'warning',
      });
      if (!confirmed) return;
    }
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: 'SEEKER Files', extensions: ['seek'] }]
      });
      if (selected && typeof selected === 'string') {
        await loadDocument(selected);
        markClean();
        showStatus('Opened');
      }
    } catch (error) {
      console.error('Failed to open:', error);
    }
  }, [isDirty, loadDocument, markClean]);

  const handleSave = useCallback(async () => {
    setShowFileMenu(false);
    if (!document) return;
    
    try {
      let targetPath = filePath;
      if (!targetPath) {
        const selected = await save({
          filters: [{ name: 'SEEKER Files', extensions: ['seek'] }],
          defaultPath: `${document.meta.title || 'untitled'}.seek`
        });
        if (selected) {
          targetPath = selected.endsWith('.seek') ? selected : selected + '.seek';
        }
      }
      if (targetPath) {
        await saveDocument(targetPath, document);
        setFilePath(targetPath);
        markClean();
        showStatus('Saved');
      }
    } catch (error) {
      console.error('Failed to save:', error);
    }
  }, [document, filePath, saveDocument, setFilePath, markClean]);

  const handleNew = useCallback(async () => {
    setShowFileMenu(false);
    if (isDirty) {
      const confirmed = await ask('You have unsaved changes. Continue without saving?', {
        title: 'Unsaved Changes',
        kind: 'warning',
      });
      if (!confirmed) return;
    }
    try {
      await createNew();
      markClean();
      showStatus('New document');
    } catch (error) {
      console.error('Failed to create:', error);
    }
  }, [isDirty, createNew, markClean]);

  const handleTitleSave = () => {
    if (document && titleInput.trim()) {
      setDocument({
        ...document,
        meta: { ...document.meta, title: titleInput.trim() }
      }, true); // Add to history
    }
    setEditingTitle(false);
  };

  const handleResetProgress = useCallback(async () => {
    if (!document) return;
    const hasProgress = Object.keys(document.state.blockStates).length > 0;
    if (!hasProgress) {
      showStatus('No progress to reset');
      return;
    }
    const confirmed = await ask('This will clear all your answers so you can practice again.', {
      title: 'Reset all progress?',
      kind: 'warning',
    });
    if (confirmed) {
      resetAllBlockStates();
      showStatus('Progress reset');
    }
  }, [document, resetAllBlockStates]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInputFocused = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      
      // Save: Ctrl+S
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
        return;
      }
      
      // Open: Ctrl+O
      if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        handleOpen();
        return;
      }
      
      // New: Ctrl+N
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        handleNew();
        return;
      }
      
      // Zoom: Ctrl++ and Ctrl+-
      if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        zoomIn();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault();
        zoomOut();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault();
        resetZoom();
        return;
      }
      
      // Undo: Ctrl+Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        // Don't undo if we're editing text in an input
        if (isInputFocused && editingBlockId) return;
        e.preventDefault();
        if (canUndo()) {
          undo();
          showStatus('Undo');
        }
        return;
      }
      
      // Redo: Ctrl+Y or Ctrl+Shift+Z
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        if (isInputFocused && editingBlockId) return;
        e.preventDefault();
        if (canRedo()) {
          redo();
          showStatus('Redo');
        }
        return;
      }
      
      // Delete selected block: Delete or Backspace (when not editing text)
      if ((e.key === 'Delete' || e.key === 'Backspace') && !isInputFocused) {
        if (isEditing && selectedBlockId && !editingBlockId) {
          e.preventDefault();
          deleteBlock(selectedBlockId);
          showStatus('Block deleted');
        }
        return;
      }
      
      // Escape: Deselect block or exit editing mode
      if (e.key === 'Escape') {
        if (showHelp) {
          setShowHelp(false);
          return;
        }
        if (editingBlockId) {
          // Will be handled by the inline editor
          return;
        }
        if (selectedBlockId) {
          setSelectedBlock(null);
        }
        return;
      }
      
      // Help: ? key (when not in input)
      if (e.key === '?' && !isInputFocused) {
        e.preventDefault();
        setShowHelp(true);
        return;
      }
    };

    // Prevent browser zoom on Ctrl+scroll, but allow our zoom
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (e.deltaY < 0) {
          zoomIn();
        } else {
          zoomOut();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [handleSave, handleOpen, handleNew, undo, redo, canUndo, canRedo, deleteBlock, selectedBlockId, editingBlockId, isEditing, setSelectedBlock, zoomIn, zoomOut, resetZoom, showHelp]);

  if (!document) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col overflow-hidden bg-gray-100 dark:bg-gray-900 ${!isEditing ? 'reading-mode' : ''}`}>
      {/* Fixed Header */}
      <header className="flex-shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="h-10 px-2 flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center gap-1">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 ml-2" />
            
            {/* File Menu */}
            <div className="relative">
              <button
                onClick={(e) => { e.stopPropagation(); setShowFileMenu(!showFileMenu); }}
                className="flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 font-medium"
              >
                File <ChevronDown className="w-3 h-3" />
              </button>
              {showFileMenu && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                  <button onClick={handleNew} className="w-full flex items-center justify-between px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium">
                    <span className="flex items-center gap-2"><FilePlus className="w-4 h-4" /> New</span>
                    <span className="text-xs text-gray-400">Ctrl+N</span>
                  </button>
                  <button onClick={handleOpen} className="w-full flex items-center justify-between px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium">
                    <span className="flex items-center gap-2"><FolderOpen className="w-4 h-4" /> Open</span>
                    <span className="text-xs text-gray-400">Ctrl+O</span>
                  </button>
                  <button onClick={handleSave} className="w-full flex items-center justify-between px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium">
                    <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save</span>
                    <span className="text-xs text-gray-400">Ctrl+S</span>
                  </button>
                  <div className="border-t border-gray-200 dark:border-gray-700 my-1" />
                  <button 
                    onClick={() => { setShowFileMenu(false); if (canUndo()) { undo(); showStatus('Undo'); } }}
                    disabled={!canUndo()}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    <span className="flex items-center gap-2"><Undo2 className="w-4 h-4" /> Undo</span>
                    <span className="text-xs text-gray-400">Ctrl+Z</span>
                  </button>
                  <button 
                    onClick={() => { setShowFileMenu(false); if (canRedo()) { redo(); showStatus('Redo'); } }}
                    disabled={!canRedo()}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    <span className="flex items-center gap-2"><Redo2 className="w-4 h-4" /> Redo</span>
                    <span className="text-xs text-gray-400">Ctrl+Y</span>
                  </button>
                </div>
              )}
            </div>

            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1" />

            {/* Undo/Redo buttons */}
            {isEditing && (
              <>
                <button
                  onClick={() => { if (canUndo()) { undo(); showStatus('Undo'); } }}
                  disabled={!canUndo()}
                  className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Undo (Ctrl+Z)"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { if (canRedo()) { redo(); showStatus('Redo'); } }}
                  disabled={!canRedo()}
                  className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Redo (Ctrl+Y)"
                >
                  <Redo2 className="w-4 h-4" />
                </button>
                <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1" />
              </>
            )}

            {/* Document Title */}
            {editingTitle ? (
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
                className="px-2 py-0.5 text-sm border border-blue-400 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 focus:outline-none font-medium"
                autoFocus
              />
            ) : (
              <button
                onClick={() => { setTitleInput(document.meta.title || ''); setEditingTitle(true); }}
                className="px-2 py-0.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded font-medium"
                title="Click to edit title"
              >
                {document.meta.title || 'Untitled'}
              </button>
            )}

            {isDirty && <span className="text-xs text-gray-400 font-bold">•</span>}
            {statusMessage && <span className="text-xs text-green-600 dark:text-green-400 ml-2 font-medium">{statusMessage}</span>}
          </div>

          {/* Right */}
          <div className="flex items-center gap-1">
            {/* Zoom Controls */}
            <div className="flex items-center gap-0.5 mr-2">
              <button
                onClick={zoomOut}
                disabled={zoomLevel <= ZOOM_LEVELS[0]}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed"
                title="Zoom out (Ctrl+-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={resetZoom}
                className="px-1.5 py-0.5 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded min-w-[40px] font-medium"
                title="Reset zoom (Ctrl+0)"
              >
                {zoomLevel}%
              </button>
              <button
                onClick={zoomIn}
                disabled={zoomLevel >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed"
                title="Zoom in (Ctrl++)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1" />

            <button
              onClick={() => setIsEditing(true)}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${
                isEditing ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${
                !isEditing ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Read
            </button>

            {/* Reset Progress button - only in Read mode */}
            {!isEditing && (
              <button
                onClick={handleResetProgress}
                className="flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/30"
                title="Reset all progress to practice again"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}

            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1" />

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400"
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setShowHelp(true)}
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400"
              title="Help & User Guide (?)"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              onClick={handleSave}
              className="ml-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded"
            >
              Save
            </button>
          </div>
        </div>
      </header>

      {/* Main Content - Fixed height, sidebars don't scroll with content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Fixed Left Toolbar */}
        {isEditing && (
          <div className="flex-shrink-0">
            <Toolbar />
          </div>
        )}
        
        {/* Scrollable Document Area - with zoom */}
        <div className="flex-1 overflow-hidden">
          <DocumentCanvas zoomLevel={zoomLevel} />
        </div>
        
        {/* Fixed Right Sidebar */}
        {isEditing && (
          <div className="flex-shrink-0">
            <Sidebar />
          </div>
        )}
      </div>

      {/* Help Modal */}
      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
}

export default App;
