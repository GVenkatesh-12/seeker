import { create } from 'zustand';
import { SeekDocument, Block, BlockState } from '../types/seek';

// Maximum history size for undo/redo
const MAX_HISTORY_SIZE = 50;

interface DocumentStore {
  document: SeekDocument | null;
  selectedBlockId: string | null;
  editingBlockId: string | null;
  isEditing: boolean;
  filePath: string | null;
  isDirty: boolean;  // Track if document has unsaved changes
  
  // Undo/Redo history
  history: SeekDocument[];
  historyIndex: number;
  
  // Actions
  setDocument: (document: SeekDocument, addToHistory?: boolean) => void;
  setSelectedBlock: (blockId: string | null) => void;
  setEditingBlockId: (blockId: string | null) => void;
  updateBlock: (blockId: string, block: Block) => void;
  moveBlock: (fromIndex: number, toIndex: number) => void;
  addBlock: (block: Block, index?: number) => void;
  deleteBlock: (blockId: string) => void;
  updateBlockState: (blockId: string, state: Partial<BlockState>) => void;
  resetBlockState: (blockId: string) => void;
  resetAllBlockStates: () => void;
  setFilePath: (path: string | null) => void;
  setIsEditing: (editing: boolean) => void;
  setIsDirty: (dirty: boolean) => void;
  markClean: () => void;
  
  // Undo/Redo actions
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

// Helper to add document to history
const addToHistory = (state: DocumentStore, newDoc: SeekDocument): Partial<DocumentStore> => {
  // Remove any redo history (future states)
  const newHistory = state.history.slice(0, state.historyIndex + 1);
  
  // Add new state
  newHistory.push(JSON.parse(JSON.stringify(newDoc)));
  
  // Trim if too long
  if (newHistory.length > MAX_HISTORY_SIZE) {
    newHistory.shift();
  }
  
  return {
    history: newHistory,
    historyIndex: newHistory.length - 1,
    isDirty: true,
  };
};

export const useDocumentStore = create<DocumentStore>((set, get) => ({
  document: null,
  selectedBlockId: null,
  editingBlockId: null,
  isEditing: false,
  filePath: null,
  isDirty: false,
  history: [],
  historyIndex: -1,
  
  setDocument: (document, shouldAddToHistory = false) => set((state) => {
    if (shouldAddToHistory) {
      return {
        document,
        ...addToHistory(state, document),
      };
    }
    // When loading a document fresh, initialize history
    return {
      document,
      history: [JSON.parse(JSON.stringify(document))],
      historyIndex: 0,
      isDirty: false,
    };
  }),
  
  setSelectedBlock: (blockId) => set({ selectedBlockId: blockId }),
  
  setEditingBlockId: (blockId) => set({ editingBlockId: blockId }),
  
  updateBlock: (blockId, block) => set((state) => {
    if (!state.document) return state;
    const blocks = state.document.content.blocks.map((b) =>
      b.id === blockId ? block : b
    );
    const newDoc = {
      ...state.document,
      content: { ...state.document.content, blocks },
    };
    return {
      document: newDoc,
      ...addToHistory(state, newDoc),
    };
  }),

  moveBlock: (fromIndex, toIndex) => set((state) => {
    if (!state.document) return state;
    const blocks = [...state.document.content.blocks];
    if (fromIndex < 0 || fromIndex >= blocks.length) return state;
    if (toIndex < 0 || toIndex >= blocks.length) return state;
    const [moved] = blocks.splice(fromIndex, 1);
    blocks.splice(toIndex, 0, moved);
    const newDoc = {
      ...state.document,
      content: { ...state.document.content, blocks },
    };
    return {
      document: newDoc,
      ...addToHistory(state, newDoc),
    };
  }),
  
  addBlock: (block, index) => set((state) => {
    if (!state.document) return state;
    const blocks = [...state.document.content.blocks];
    if (index !== undefined && index >= 0 && index <= blocks.length) {
      blocks.splice(index, 0, block);
    } else {
      blocks.push(block);
    }
    const newDoc = {
      ...state.document,
      content: { ...state.document.content, blocks },
    };
    return {
      document: newDoc,
      ...addToHistory(state, newDoc),
    };
  }),
  
  deleteBlock: (blockId) => set((state) => {
    if (!state.document) return state;
    const blocks = state.document.content.blocks.filter((b) => b.id !== blockId);
    const newDoc = {
      ...state.document,
      content: { ...state.document.content, blocks },
    };
    return {
      document: newDoc,
      selectedBlockId: state.selectedBlockId === blockId ? null : state.selectedBlockId,
      editingBlockId: state.editingBlockId === blockId ? null : state.editingBlockId,
      ...addToHistory(state, newDoc),
    };
  }),
  
  updateBlockState: (blockId, partialState) => set((state) => {
    if (!state.document) return state;
    const blockStates = { ...state.document.state.blockStates };
    const existingState = blockStates[blockId] || { blockId: blockId };
    blockStates[blockId] = {
      ...existingState,
      ...partialState,
      blockId: blockId,
      timestamp: Date.now(),
    } as BlockState;
    // Note: Block state changes don't add to history (they're user progress, not content edits)
    return {
      document: {
        ...state.document,
        state: {
          ...state.document.state,
          blockStates,
          lastModified: Date.now(),
        },
      },
    };
  }),
  
  // Reset state for a single block (clear answer, hints, etc.)
  resetBlockState: (blockId) => set((state) => {
    if (!state.document) return state;
    const blockStates = { ...state.document.state.blockStates };
    delete blockStates[blockId];
    return {
      document: {
        ...state.document,
        state: {
          ...state.document.state,
          blockStates,
          lastModified: Date.now(),
        },
      },
    };
  }),
  
  // Reset all block states (clear all progress for practice again)
  resetAllBlockStates: () => set((state) => {
    if (!state.document) return state;
    return {
      document: {
        ...state.document,
        state: {
          blockStates: {},
          lastModified: Date.now(),
        },
      },
    };
  }),
  
  setFilePath: (path) => set({ filePath: path }),
  
  setIsEditing: (editing) => set({ isEditing: editing, editingBlockId: editing ? null : null }),
  
  setIsDirty: (dirty) => set({ isDirty: dirty }),
  
  markClean: () => set({ isDirty: false }),
  
  // Undo - go back in history
  undo: () => set((state) => {
    if (state.historyIndex <= 0) return state;
    const newIndex = state.historyIndex - 1;
    const previousDoc = JSON.parse(JSON.stringify(state.history[newIndex]));
    return {
      document: previousDoc,
      historyIndex: newIndex,
      isDirty: newIndex !== 0, // Dirty unless we're at the original saved state
    };
  }),
  
  // Redo - go forward in history
  redo: () => set((state) => {
    if (state.historyIndex >= state.history.length - 1) return state;
    const newIndex = state.historyIndex + 1;
    const nextDoc = JSON.parse(JSON.stringify(state.history[newIndex]));
    return {
      document: nextDoc,
      historyIndex: newIndex,
      isDirty: true,
    };
  }),
  
  canUndo: () => {
    const state = get();
    return state.historyIndex > 0;
  },
  
  canRedo: () => {
    const state = get();
    return state.historyIndex < state.history.length - 1;
  },
}));
