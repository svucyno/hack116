const { createWorker } = require('tesseract.js');
const OpenAI = require('openai');
const config = require('../config/openai');

const openai = new OpenAI({
  apiKey: config.openaiApiKey
});

const performOCR = async (imageBuffer) => {
  try {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(imageBuffer);
    await worker.terminate();
    return text;
  } catch (error) {
    console.error('OCR error:', error);
    throw new Error('OCR processing failed');
  }
};

const analyzeReport = async (extractedText, reportType) => {
  try {
    const prompt = `You are a medical AI assistant. Analyze the following medical report and provide:
1. A brief summary (2-3 sentences)
2. Key findings in bullet points
3. Any potential health risks or concerns
4. Recommended follow-up actions

Report Type: ${reportType}

Report Content:
${extractedText}

Provide your response in JSON format:
{
  "summary": "...",
  "key_findings": ["..."],
  "risks": ["..."],
  "recommendations": ["..."],
  "severity": "normal|warning|critical"
}`;

    const completion = await openai.chat.completions.create({
      model: config.model,
      messages: [
        { role: 'system', content: 'You are a medical AI assistant with expertise in analyzing medical reports. Always provide accurate, helpful medical information.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 2000
    });

    const response = completion.choices[0].message.content;
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return {
      summary: response.substring(0, 500),
      key_findings: [],
      risks: [],
      recommendations: [],
      severity: 'normal'
    };
  } catch (error) {
    console.error('AI analysis error:', error);
    throw new Error('AI analysis failed');
  }
};

const generatePatientSummary = async (patientData, reports) => {
  try {
    const reportsText = reports.map(r => 
      `Report Type: ${r.report_type}, Date: ${new Date(r.created_at).toLocaleDateString()}, Summary: ${r.ai_summary?.summary || 'No summary'}`
    ).join('\n');

    const prompt = `As a medical AI assistant, provide a comprehensive health summary for the patient.

Patient Information:
- Name: ${patientData.name}
- Age: ${patientData.age}
- Gender: ${patientData.gender}
- Blood Type: ${patientData.blood_type || 'Unknown'}
- Allergies: ${patientData.allergies || 'None reported'}
- Medical Conditions: ${patientData.medical_conditions || 'None reported'}

Medical Reports:
${reportsText}

Provide:
1. Overall health assessment
2. Key health trends
3. Risk factors to watch
4. Lifestyle recommendations

Format as JSON:
{
  "assessment": "...",
  "trends": ["..."],
  "risk_factors": ["..."],
  "recommendations": ["..."]
}`;

    const completion = await openai.chat.completions.create({
      model: config.model,
      messages: [
        { role: 'system', content: 'You are a medical AI assistant that provides patient-friendly health summaries.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    });

    const response = completion.choices[0].message.content;
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return {
      assessment: response.substring(0, 500),
      trends: [],
      risk_factors: [],
      recommendations: []
    };
  } catch (error) {
    console.error('Patient summary error:', error);
    throw new Error('Failed to generate patient summary');
  }
};

const riskAnalysis = async (patientData) => {
  try {
    const prompt = `Analyze the following patient data for health risks:

Patient:
- Age: ${patientData.age}
- Gender: ${patientData.gender}
- Blood Type: ${patientData.blood_type || 'Unknown'}
- Allergies: ${patientData.allergies || 'None'}
- Medical Conditions: ${patientData.medical_conditions || 'None'}
- Recent Reports: ${patientData.recent_reports || 'None'}

Provide risk analysis in JSON:
{
  "overall_risk_level": "low|medium|high",
  "risk_factors": [
    { "condition": "...", "risk_level": "...", "description": "..." }
  ],
  "preventive_measures": ["..."],
  "monitoring_recommendations": ["..."]
}`;

    const completion = await openai.chat.completions.create({
      model: config.model,
      messages: [
        { role: 'system', content: 'You are a medical AI assistant specialized in risk assessment.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.2,
      max_tokens: 1000
    });

    const response = completion.choices[0].message.content;
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return {
      overall_risk_level: 'low',
      risk_factors: [],
      preventive_measures: [],
      monitoring_recommendations: []
    };
  } catch (error) {
    console.error('Risk analysis error:', error);
    throw new Error('Risk analysis failed');
  }
};

const classifyReport = async (extractedText) => {
  try {
    const prompt = `Classify this medical report into categories. Respond with JSON:

{
  "primary_category": "blood_test|urine_test|imaging|ecg|biopsy|prescription|other",
  "sub_categories": ["..."],
  "specialties": ["..."],
  "urgency": "routine|urgent|emergency"
}

Report: ${extractedText.substring(0, 1000)}`;

    const completion = await openai.chat.completions.create({
      model: config.model,
      messages: [
        { role: 'system', content: 'You are a medical report classifier.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.1,
      max_tokens: 500
    });

    const response = completion.choices[0].message.content;
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return {
      primary_category: 'other',
      sub_categories: [],
      specialties: [],
      urgency: 'routine'
    };
  } catch (error) {
    console.error('Classification error:', error);
    throw new Error('Classification failed');
  }
};

const generateSmartAlert = async (patientData, reports) => {
  try {
    const criticalValues = reports.filter(r => 
      r.ai_summary?.severity === 'warning' || r.ai_summary?.severity === 'critical'
    );

    if (criticalValues.length === 0) {
      return null;
    }

    const prompt = `Generate a smart alert for the following concerning findings:

Patient: ${patientData.name} (${patientData.age} years old)

Critical Findings:
${criticalValues.map(r => `- ${r.report_type}: ${r.ai_summary?.summary}`).join('\n')}

Generate alert in JSON:
{
  "title": "...",
  "message": "...",
  "priority": "low|medium|high",
  "actions": ["..."]
}`;

    const completion = await openai.chat.completions.create({
      model: config.model,
      messages: [
        { role: 'system', content: 'You are a medical alert system. Generate clear, actionable alerts.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 500
    });

    const response = completion.choices[0].message.content;
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return null;
  } catch (error) {
    console.error('Smart alert error:', error);
    return null;
  }
};

module.exports = {
  performOCR,
  analyzeReport,
  generatePatientSummary,
  riskAnalysis,
  classifyReport,
  generateSmartAlert
};