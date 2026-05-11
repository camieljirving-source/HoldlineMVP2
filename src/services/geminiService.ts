import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface StabilizationPlan {
  estimatedRecovery: string;
  immediateActions: string[];
  legalInsights: string;
  emotionalStabilizationTip: string;
}

export async function analyzeIntake(intakeData: any): Promise<StabilizationPlan> {
  try {
    const prompt = `
      Analyze the following high-priority employment termination intake data and provide a professional stabilization roadmap.
      
      Identity & Context:
      - Full Name: ${intakeData.fullName}
      - Company: ${intakeData.companyName}
      - Seniority/Job Title: ${intakeData.jobTitle}
      - Department: ${intakeData.department}
      - Employment Status: ${intakeData.employmentStatus}
      - Annual Base Salary: ${intakeData.salary}
      - Tenure: ${intakeData.tenure}
      - Work Location: ${intakeData.location}
      
      Termination Details:
      - Last Day/Notice Date: ${intakeData.noticeDate}
      - Notice Period: ${intakeData.noticePeriod} days
      - Official Reason (Select): ${intakeData.terminationReasonSelect}
      - Official Reason (Literal): "${intakeData.terminationReasonLiteral}"
      - Meeting Description: ${intakeData.meetingDescription}
      - Severance Agreement Status: ${intakeData.severanceStatus}
      
      Potential Claims & Logic:
      - Protected Categories Identified: ${intakeData.protectedCategories.join(', ')}
      - Real Reason Narrative: "${intakeData.realReasonNarrative}"
      - Recent Performance Rating: ${intakeData.performanceRating}
      - Prior Formal Discipline: ${intakeData.formalDiscipline}
      
      Legal & Agency:
      - Filed with EEOC/State: ${intakeData.filedEEOC}
      - Already Retained Attorney: ${intakeData.retainedAttorney}
      - Desired Outcomes: ${intakeData.desiredOutcomes.join(', ')}
      
      Please return a JSON object with:
      - estimatedRecovery: A data-driven realistic dollar range or percentage increase (e.g., "+$25k - $50k" or "4-8 months severance"). Factor in tenure, salary, and potential claim strength.
      - immediateActions: A list of 4-5 high-impact bullet points. (e.g., "Do not sign the severance", "Secure copies of your positive performance reviews").
      - legalInsights: A summary of their legal standing. Highlight specific risks or strengths based on location/narrative.
      - emotionalStabilizationTip: A supportive tip tailored to their specific situation.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedRecovery: { type: Type.STRING },
            immediateActions: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            legalInsights: { type: Type.STRING },
            emotionalStabilizationTip: { type: Type.STRING }
          },
          required: ["estimatedRecovery", "immediateActions", "legalInsights", "emotionalStabilizationTip"]
        }
      }
    });

    return JSON.parse(response.text || '{}') as StabilizationPlan;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return {
      estimatedRecovery: "Consultation Required",
      immediateActions: [
        "Do not sign any documents",
        "Save copies of your performance reviews",
        "Contact an employment attorney"
      ],
      legalInsights: "Your case requires direct legal review to determine standing.",
      emotionalStabilizationTip: "Take a deep breath. You are taking the right steps by seeking information."
    };
  }
}
