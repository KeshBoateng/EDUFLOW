const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Rate limit retry helper
const retryWithDelay = async (fn, maxRetries = 3, baseDelay = 10000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (error.message.includes('429') && attempt < maxRetries) {
        console.log(`Rate limit hit, retrying in ${baseDelay / 1000}s... (attempt ${attempt}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, baseDelay));
      } else if (error.message.includes('429')) {
        throw new Error('AI is taking a breather, try again in a moment');
      } else {
        throw error;
      }
    }
  }
  throw new Error('AI is taking a breather, try again in a moment');
};

export const callGemini = async (prompt, systemInstruction = '') => {
  const makeRequest = async () => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    
    if (!apiKey) {
      throw new Error('Gemini API key not found. Please set VITE_GEMINI_API_KEY in your environment variables.');
    }

    const requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      systemInstruction: systemInstruction ? {
        parts: [{
          text: systemInstruction
        }]
      } : undefined,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 8192,
      }
    };

    // Remove systemInstruction if it's empty
    if (!systemInstruction) {
      delete requestBody.systemInstruction;
    }

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const fullError = {
        status: response.status,
        statusText: response.statusText,
        error: errorData.error || {},
        url: response.url
      };
      
      console.log('=== GEMINI API ERROR ===');
      console.log('Full Error Response:', fullError);
      console.log('Status Code:', response.status);
      console.log('Error Message:', errorData.error?.message || response.statusText);
      console.log('Full Error Data:', JSON.stringify(errorData, null, 2));
      console.log('========================');
      
      throw new Error(`Gemini API error: ${response.status} - ${JSON.stringify(errorData.error || response.statusText)}`);
    }

    const data = await response.json();
    
    if (!data.candidates || data.candidates.length === 0) {
      throw new Error('No response generated from Gemini API');
    }

    return data.candidates[0].content.parts[0].text;
  };

  try {
    return await retryWithDelay(makeRequest);
  } catch (error) {
    console.log('=== GEMINI API FINAL ERROR ===');
    console.log('Error Message:', error.message);
    console.log('Error Stack:', error.stack);
    console.log('Error Object:', error);
    console.log('===========================');
    throw error;
  }
};

export const auditSchedule = async (tasks) => {
  const systemInstruction = "You are a productivity coach. Look at the student's workload. If they are over-committed, tell them exactly what to skip or reschedule to avoid a breakdown. Be brutal but helpful.";
  
  const prompt = `Here are the student's current tasks:\n\n${tasks.map(task => 
    `- ${task.title || 'Untitled Task'}: ${task.description || 'No description'} (Due: ${task.dueDate || 'No due date'}, Priority: ${task.priority || 'Medium'})`
  ).join('\n')}\n\nPlease analyze this workload and provide specific advice on what to skip or reschedule.`;
  
  try {
    return await callGemini(prompt, systemInstruction);
  } catch (error) {
    throw new Error(`Failed to audit schedule: ${error.message}`);
  }
};

export const generatePanicPlan = async (tasks) => {
  const systemInstruction = "You are a military-grade study strategist. Take these tasks due in the next 48 hours and generate a minute-by-minute battle plan. Format it as a clear time-blocked schedule. Include short breaks.";
  
  const urgentTasks = tasks.filter(task => {
    if (!task.dueDate) return false;
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    const timeDiff = dueDate - now;
    return timeDiff <= 48 * 60 * 60 * 1000; // 48 hours in milliseconds
  });

  const prompt = `Here are the student's urgent tasks (due in next 48 hours):\n\n${urgentTasks.map(task => 
    `- ${task.title || 'Untitled Task'}: ${task.description || 'No description'} (Due: ${task.dueDate}, Priority: ${task.priority || 'Medium'})`
  ).join('\n')}\n\nPlease generate a detailed minute-by-minute battle plan for completing these tasks.`;
  
  try {
    return await callGemini(prompt, systemInstruction);
  } catch (error) {
    throw new Error(`Failed to generate panic plan: ${error.message}`);
  }
};

export const analyzePDF = async (extractedText) => {
  const systemInstruction = "You are a world-class tutor. Categorize this document, summarize the top 3 key concepts, and identify Knowledge Gaps — topics the student should know but are missing from these notes. Be encouraging but honest.";
  
  const prompt = `Please analyze this document content:\n\n${extractedText}\n\nProvide a comprehensive analysis including categorization, key concepts summary, and knowledge gaps.`;
  
  try {
    return await callGemini(prompt, systemInstruction);
  } catch (error) {
    throw new Error(`Failed to analyze PDF: ${error.message}`);
  }
};

export const generateFlashcards = async (summary) => {
  const systemInstruction = "Generate 5-10 flashcard Q&A pairs from this content. Return strictly as JSON array: [{question: string, answer: string}]";
  
  const prompt = `Generate flashcard Q&A pairs from this content:\n\n${summary}\n\nPlease return the response as a JSON array with question and answer fields only.`;
  
  try {
    const response = await callGemini(prompt, systemInstruction);
    
    // Try to parse as JSON, if it fails return the raw response
    try {
      const flashcards = JSON.parse(response);
      if (Array.isArray(flashcards)) {
        return flashcards;
      }
    } catch (parseError) {
      // If JSON parsing fails, return the raw response
      console.warn('Failed to parse flashcards as JSON, returning raw response:', parseError);
      return response;
    }
  } catch (error) {
    throw new Error(`Failed to generate flashcards: ${error.message}`);
  }
};
