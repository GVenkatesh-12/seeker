// AI prompt configuration for blocks
export interface AIPrompts {
  hintPrompt?: string;
  solvePrompt?: string;
}

// Base block interface
export interface BaseBlock {
  id: string;
  type: string;
  ai?: AIPrompts;
}

// Text block with font size
export interface TextBlock extends BaseBlock {
  type: "text";
  content: string;
  fontSize?: "small" | "normal" | "large";
}

// Heading block
export interface HeadingBlock extends BaseBlock {
  type: "heading";
  content: string;
  level: 1 | 2 | 3;
}

// Divider block
export interface DividerBlock extends BaseBlock {
  type: "divider";
  style?: "line" | "dots" | "space";
}

// Image block with size and position
export interface ImageBlock extends BaseBlock {
  type: "image";
  src: string;
  caption?: string;
  size?: "original" | "small" | "medium" | "large" | "custom";
  width?: number;
  height?: number;
  position?: "left" | "center" | "right";
}

// Hidden text block
export interface HiddenTextBlock extends BaseBlock {
  type: "hidden_text";
  content: string;
}

// MCQ block
export interface MCQBlock extends BaseBlock {
  type: "mcq";
  prompt: string;
  options: string[];
  correct: number;
  hint?: string;
  explanation?: string;
}

// Numerical block
export interface NumericalBlock extends BaseBlock {
  type: "numerical";
  prompt: string;
  answer: number;
  tolerance?: number;
  hint?: string;
  explanation?: string;
}

// Markdown block for raw markdown content
export interface MarkdownBlock extends BaseBlock {
  type: "markdown";
  content: string;
}

// Union type for all blocks
export type Block = TextBlock | HeadingBlock | DividerBlock | ImageBlock | HiddenTextBlock | MCQBlock | NumericalBlock | MarkdownBlock;

// Document metadata
export interface Meta {
  title: string;
  subject?: string;
  author?: string;
  version: string;
}

// Document content
export interface Content {
  blocks: Block[];
}

// Block state (learner progress for a single block)
export interface BlockState {
  blockId: string;
  revealed?: boolean;
  answer?: number | number[];
  hintUsed?: boolean;
  explanationShown?: boolean;
  aiResponse?: string;
  timestamp?: number;
}

// Learner state
export interface State {
  blockStates: Record<string, BlockState>;
  lastModified: number;
}

// Complete .seek document structure
export interface SeekDocument {
  meta: Meta;
  content: Content;
  state: State;
}
