import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { analyzePDF, generateFlashcards } from '../lib/gemini';
import * as pdfjsLib from 'pdfjs-dist';
import { Upload, FileText, AlertTriangle, BookOpen, RotateCcw, X, Sparkles } from 'lucide-react';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const Resources = () => {
  const { resources, addResource } = useApp();
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [flashcards, setFlashcards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [lastError, setLastError] = useState(null);
  const [retryCallback, setRetryCallback] = useState(null);
  const fileInputRef = useRef(null);

  const extractTextFromPDF = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + '\n';
    }

    return fullText;
  };

  const handleFileUpload = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }

    setIsProcessing(true);
    setLastError(null);
    setRetryCallback(null);
    
    try {
      // Extract text from PDF
      const extractedText = await extractTextFromPDF(file);
      
      // Analyze with Gemini
      const analysis = await analyzePDF(extractedText);
      
      // Create resource object
      const resource = {
        id: Date.now(),
        title: file.name.replace('.pdf', ''),
        fileName: file.name,
        extractedText,
        analysis,
        uploadedAt: new Date().toISOString(),
        category: 'Uncategorized',
        keyConcepts: [],
        knowledgeGaps: []
      };

      // Try to parse analysis for structured data
      try {
        const lines = analysis.split('\n').filter(line => line.trim());
        
        // Extract category
        const categoryMatch = analysis.match(/categor(?:y|ies?):?\s*([^\n]+)/i);
        if (categoryMatch) {
          resource.category = categoryMatch[1].trim();
        }

        // Extract key concepts
        const conceptsMatch = analysis.match(/key\s+concepts?:?\s*([^\n]+)/i);
        if (conceptsMatch) {
          resource.keyConcepts = conceptsMatch[1].split(/[,•\d+\.]/).filter(c => c.trim()).slice(0, 3);
        }

        // Extract knowledge gaps
        const gapsMatch = analysis.match(/knowledge\s+gaps?:?\s*([\s\S]*?)(?=\n\n|\n[A-Z]|\n$|$)/i);
        if (gapsMatch) {
          resource.knowledgeGaps = gapsMatch[1].split(/[,•\d+\.]/).filter(g => g.trim()).slice(0, 5);
        }
      } catch (error) {
        console.warn('Failed to parse analysis structure:', error);
      }

      addResource(resource);
    } catch (error) {
      if (error.message.includes('taking a breather')) {
        setLastError(error.message);
        setRetryCallback(() => () => handleFileUpload(file));
      } else {
        console.error('Error processing PDF:', error);
        alert('Failed to process PDF. Please try again.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleGenerateFlashcards = async (resource) => {
    setSelectedResource(resource);
    setIsProcessing(true);
    setLastError(null);
    setRetryCallback(null);
    
    try {
      const cards = await generateFlashcards(resource.analysis);
      
      if (Array.isArray(cards)) {
        setFlashcards(cards);
      } else {
        // Fallback: create simple cards from analysis
        const fallbackCards = [
          { question: "What is this document about?", answer: resource.title },
          { question: "What are the key concepts?", answer: resource.keyConcepts.join(', ') || "Review the analysis" },
          { question: "What should you study next?", answer: resource.knowledgeGaps.join(', ') || "Check knowledge gaps" }
        ];
        setFlashcards(fallbackCards);
      }
    } catch (error) {
      if (error.message.includes('taking a breather')) {
        setLastError(error.message);
        setRetryCallback(() => () => handleGenerateFlashcards(resource));
      } else {
        console.error('Error generating flashcards:', error);
        alert('Failed to generate flashcards. Please try again.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev + 1) % flashcards.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
    }, 150);
  };

  const closeFlashcards = () => {
    setSelectedResource(null);
    setFlashcards([]);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="flex-1 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold font-heading text-text-primary mb-2">
            Resources
          </h1>
          <p className="text-text-primary/60">
            Upload PDFs and let AI analyze them for key concepts and knowledge gaps
          </p>
        </motion.div>

        {/* Upload Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${
              isDragging 
                ? 'border-accent bg-accent/10' 
                : 'border-accent/30 hover:border-accent/50 bg-surface'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            <motion.div
              animate={{ scale: isDragging ? 1.1 : 1 }}
              className="flex flex-col items-center"
            >
              <Upload className="text-accent mb-4" size={48} />
              <h3 className="text-lg font-semibold font-heading text-text-primary mb-2">
                {isDragging ? 'Drop your PDF here' : 'Drag & Drop PDF Files'}
              </h3>
              <p className="text-text-primary/60 mb-4">
                or click to browse
              </p>
              <div className="flex items-center space-x-2 text-sm text-accent">
                <FileText size={16} />
                <span>PDF files only</span>
              </div>
            </motion.div>

            {isProcessing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-surface/90 rounded-xl flex items-center justify-center"
              >
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-accent">Analyzing PDF...</p>
                </div>
              </motion.div>
            )}

            {/* Retry UI for rate limit errors */}
            {lastError && retryCallback && !isProcessing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute inset-0 bg-surface/95 rounded-xl flex items-center justify-center p-6"
              >
                <div className="text-center">
                  <AlertTriangle className="text-accent mx-auto mb-4" size={32} />
                  <p className="text-accent mb-4">{lastError}</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      retryCallback();
                      setLastError(null);
                      setRetryCallback(null);
                    }}
                    className="px-4 py-2 bg-accent text-bg font-medium rounded-lg hover:bg-accent/90 transition-colors flex items-center space-x-2 mx-auto"
                  >
                    <RotateCcw size={16} />
                    <span>Retry</span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnimatePresence>
            {resources.map((resource, index) => (
              <motion.div
                key={resource.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                className="bg-surface border border-accent/20 rounded-xl overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                        <FileText className="text-accent" size={20} />
                      </div>
                      <div>
                        <h3 className="font-semibold font-heading text-text-primary">
                          {resource.title}
                        </h3>
                        <p className="text-sm text-text-primary/60">
                          {resource.fileName}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full">
                      {resource.category}
                    </span>
                  </div>

                  {/* Key Concepts */}
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-text-primary mb-2 flex items-center">
                      <BookOpen size={14} className="mr-1" />
                      Key Concepts
                    </h4>
                    <div className="space-y-1">
                      {resource.keyConcepts.length > 0 ? (
                        resource.keyConcepts.map((concept, idx) => (
                          <div key={idx} className="text-sm text-text-primary/80 pl-4">
                            • {concept}
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-text-primary/60 pl-4">
                          Processing analysis...
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Knowledge Gaps */}
                  {resource.knowledgeGaps.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-red-400 mb-2 flex items-center">
                        <AlertTriangle size={14} className="mr-1" />
                        Knowledge Gaps
                      </h4>
                      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                        <div className="space-y-1">
                          {resource.knowledgeGaps.map((gap, idx) => (
                            <div key={idx} className="text-sm text-red-300 pl-4">
                              • {gap}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-text-primary/40">
                      Uploaded {new Date(resource.uploadedAt).toLocaleDateString()}
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleGenerateFlashcards(resource)}
                      disabled={isProcessing}
                      className="px-4 py-2 bg-accent text-bg font-medium rounded-lg hover:bg-accent/90 transition-colors flex items-center space-x-2 disabled:opacity-50"
                    >
                      <Sparkles size={16} />
                      <span>Generate Flashcards</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {resources.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface p-12 rounded-xl border border-accent/20 text-center"
          >
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="text-accent" size={32} />
            </div>
            <h3 className="text-xl font-semibold font-heading text-text-primary mb-2">
              No resources yet
            </h3>
            <p className="text-text-primary/60">
              Upload your first PDF to get AI-powered analysis and flashcards
            </p>
          </motion.div>
        )}

        {/* Flashcard Generation Loading/Error Overlay */}
        {isProcessing && selectedResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <div className="bg-surface rounded-xl p-6 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-accent">Generating Flashcards...</p>
            </div>
          </motion.div>
        )}

        {/* Flashcard Generation Retry UI */}
        {lastError && retryCallback && selectedResource && !isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <div className="bg-surface rounded-xl p-6 text-center">
              <AlertTriangle className="text-accent mx-auto mb-4" size={32} />
              <p className="text-accent mb-4">{lastError}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  retryCallback();
                  setLastError(null);
                  setRetryCallback(null);
                }}
                className="px-4 py-2 bg-accent text-bg font-medium rounded-lg hover:bg-accent/90 transition-colors flex items-center space-x-2"
              >
                <RotateCcw size={16} />
                <span>Retry</span>
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Flashcards Modal */}
        <AnimatePresence>
          {selectedResource && flashcards.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
              onClick={closeFlashcards}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-surface rounded-xl border border-accent/20 max-w-2xl w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-accent/20">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-semibold font-heading text-text-primary">
                      Flashcards: {selectedResource.title}
                    </h3>
                    <button
                      onClick={closeFlashcards}
                      className="text-text-primary/60 hover:text-text-primary transition-colors"
                    >
                      <X size={24} />
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  {/* Card Counter */}
                  <div className="text-center mb-4">
                    <span className="text-text-primary/60">
                      Card {currentCardIndex + 1} of {flashcards.length}
                    </span>
                  </div>

                  {/* Flashcard */}
                  <div className="relative h-64 mb-6">
                    <motion.div
                      className="absolute inset-0 w-full h-full"
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                      transition={{ duration: 0.6 }}
                      style={{ transformStyle: 'preserve-3d' }}
                      onClick={() => setIsFlipped(!isFlipped)}
                    >
                      {/* Front */}
                      <motion.div
                        className="absolute inset-0 w-full h-full bg-bg border-2 border-accent/30 rounded-xl flex items-center justify-center p-6 cursor-pointer"
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        <div className="text-center">
                          <p className="text-lg font-medium text-text-primary">
                            {flashcards[currentCardIndex]?.question}
                          </p>
                          <p className="text-sm text-accent mt-4">Click to flip</p>
                        </div>
                      </motion.div>

                      {/* Back */}
                      <motion.div
                        className="absolute inset-0 w-full h-full bg-accent/10 border-2 border-accent/30 rounded-xl flex items-center justify-center p-6 cursor-pointer"
                        style={{ backfaceVisibility: 'hidden', rotateY: 180 }}
                      >
                        <div className="text-center">
                          <p className="text-lg text-text-primary">
                            {flashcards[currentCardIndex]?.answer}
                          </p>
                          <p className="text-sm text-text-primary/60 mt-4">Click to flip back</p>
                        </div>
                      </motion.div>
                    </motion.div>
                  </div>

                  {/* Navigation */}
                  <div className="flex justify-between items-center">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={prevCard}
                      className="px-4 py-2 bg-surface border border-accent/30 text-text-primary rounded-lg hover:bg-accent/10 transition-colors flex items-center space-x-2"
                    >
                      <RotateCcw size={16} />
                      <span>Previous</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={nextCard}
                      className="px-4 py-2 bg-accent text-bg font-medium rounded-lg hover:bg-accent/90 transition-colors"
                    >
                      Next
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Resources;
