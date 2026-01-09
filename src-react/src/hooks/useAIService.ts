import { useState } from 'react';
import { callOpenAI, generateHint, generateExplanation } from '../services/aiService';
import { useDocumentStore } from '../store/documentStore';

export function useAIService() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { updateBlockState } = useDocumentStore();

  const callAI = async (prompt: string, apiKey?: string): Promise<string> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await callOpenAI({ prompt, apiKey });
      
      if (response.error) {
        setError(response.error);
        return '';
      }
      
      return response.response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to call AI';
      setError(errorMessage);
      return '';
    } finally {
      setLoading(false);
    }
  };

  const getHint = async (blockId: string, prompt: string, apiKey?: string): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await generateHint(prompt, apiKey);
      
      if (response.error) {
        setError(response.error);
        return;
      }
      
      // Update block state with AI response
      updateBlockState(blockId, {
        aiResponse: response.response,
        hintUsed: true,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate hint';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getExplanation = async (blockId: string, prompt: string, apiKey?: string): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await generateExplanation(prompt, apiKey);
      
      if (response.error) {
        setError(response.error);
        return;
      }
      
      // Update block state with AI response
      updateBlockState(blockId, {
        aiResponse: response.response,
        explanationShown: true,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate explanation';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    callAI,
    getHint,
    getExplanation,
    loading,
    error,
  };
}
