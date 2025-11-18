import type { CurriculumPlanResponse } from '../types';
import { logger } from '../logger';

/**
 * Export Adapter Interface
 * Implement this to support different export formats (PDF, DOCX, CSV, etc.)
 */
export interface IExportAdapter {
  exportToPDF(plan: CurriculumPlanResponse): Promise<Buffer>;
  exportToCSV(plans: CurriculumPlanResponse[]): Promise<string>;
  exportToMarkdown(plan: CurriculumPlanResponse): Promise<string>;
}

/**
 * Default stub implementation
 */
class StubExportAdapter implements IExportAdapter {
  async exportToPDF(plan: CurriculumPlanResponse): Promise<Buffer> {
    logger.info('[STUB] Exporting plan to PDF', { planId: plan.id });
    // In production: use puppeteer, pdfkit, or similar
    return Buffer.from('PDF placeholder');
  }

  async exportToCSV(plans: CurriculumPlanResponse[]): Promise<string> {
    logger.info('[STUB] Exporting plans to CSV', { count: plans.length });
    // In production: generate CSV
    const header = 'ID,Title,Duration,Difficulty,Category\n';
    const rows = plans
      .map(
        (p) =>
          `${p.id},${p.title},${p.durationMinutes},${p.difficulty},${p.category || 'N/A'}`
      )
      .join('\n');
    return header + rows;
  }

  async exportToMarkdown(plan: CurriculumPlanResponse): Promise<string> {
    logger.info('[STUB] Exporting plan to Markdown', { planId: plan.id });

    // Generate markdown
    let md = `# ${plan.title}\n\n`;
    md += `**Target Audience:** ${plan.targetAudience}\n`;
    md += `**Duration:** ${plan.durationMinutes} minutes\n`;
    md += `**Difficulty:** ${plan.difficulty}\n`;
    md += `**Goal:** ${plan.goal}\n\n`;

    md += `## Curriculum Outline\n\n`;
    for (const section of plan.outline) {
      md += `### ${section.title} (${section.durationMinutes} min)\n\n`;
      md += `${section.description}\n\n`;
      md += `**Topics:**\n`;
      for (const topic of section.topics) {
        md += `- ${topic}\n`;
      }
      md += `\n`;
    }

    return md;
  }
}

// Global adapter instance (can be swapped)
export let exportAdapter: IExportAdapter = new StubExportAdapter();

/**
 * Set a custom export adapter
 */
export function setExportAdapter(adapter: IExportAdapter) {
  exportAdapter = adapter;
  logger.info('Export adapter updated');
}
