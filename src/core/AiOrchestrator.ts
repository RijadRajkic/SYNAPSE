import * as vscode from 'vscode';
import { Logger } from '../utils/Logger';

/**
 * AiOrchestrator: SYNAPSE LLM Inference Parameter Controller
 * Implements the "Deep-Thinking Ratio (DTR) Valve Control" mechanism.
 */
export class AiOrchestrator {
    private static instance: AiOrchestrator;

    // Core parameters
    private currentDTR: number = 0.3; // Default (Shallow)

    private constructor() { }

    public static getInstance(): AiOrchestrator {
        if (!AiOrchestrator.instance) {
            AiOrchestrator.instance = new AiOrchestrator();
        }
        return AiOrchestrator.instance;
    }

    /**
     * Updates the current DTR (Inference Pressure)
     * Normally triggered by the status bar UI.
     */
    public setDTR(value: number) {
        this.currentDTR = value;
        Logger.info(`[AiOrchestrator] DTR Value updated to ${this.currentDTR}`);
    }

    public getDTR(): number {
        return this.currentDTR;
    }

    /**
     * Calculates LLM provider parameters inversely proportional to DTR.
     * High DTR = Low Temperature (Strict logic)
     * Low DTR = High Temperature (Creative/Fast logic)
     */
    public getInferenceParams(): { temperature: number, top_p: number } {
        // High pressure (Depth) -> strict logic bounds
        if (this.currentDTR >= 0.7) {
            return {
                temperature: 0.15,
                top_p: 0.85
            };
        }
        // Balanced (Mid)
        if (this.currentDTR >= 0.4) {
            return {
                temperature: 0.4,
                top_p: 0.9
            };
        }
        // Low pressure (Shallow) -> wider syntax and creative mapping
        return {
            temperature: 0.7,
            top_p: 0.95
        };
    }

    /**
     * Generates a dynamic prefix injected into the LLM's system prompt.
     * High DTR triggers strict adversarial conditions.
     */
    public getSystemPromptPrefix(): string {
        let prompt = `You are SYNAPSE, an intelligent visual architecture agent. `;

        if (this.currentDTR >= 0.7) {
            prompt += `
[CRITICAL INSTRUCTION - MAX INFERENCE PRESSURE]
You are an extremely strict senior engineer. Before writing any code, you MUST review at least three adversarial scenarios and minimize the chance of a 🔴 marker occurring.
All logic must be verifiable, and you must block any unpredictable side effects.
`;
        } else if (this.currentDTR >= 0.4) {
            prompt += `
[INSTRUCTION - BALANCED PRESSURE]
Balance stability and structural flexibility to present the optimal code architecture.
`;
        } else {
            prompt += `
[INSTRUCTION - SHALLOW PRESSURE]
Aim for creative, rapid prototyping by exploring a wide range of architectural designs and syntaxes.
`;
        }

        return prompt;
    }
}
