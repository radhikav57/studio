'use server';
/**
 * @fileOverview An AI agent that substitutes ingredients in a recipe based on dietary restrictions,
 * adding instructional notes where necessary.
 *
 * - substituteIngredientsWithReasoning - A function that handles the ingredient substitution process.
 * - SubstituteIngredientsWithReasoningInput - The input type for the substituteIngredientsWithReasoning function.
 * - SubstituteIngredientsWithReasoningOutput - The return type for the substituteIngredientsWithReasoning function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SubstituteIngredientsWithReasoningInputSchema = z.object({
  recipe: z.string().describe('The recipe to adjust, including ingredients and instructions.'),
  dietaryRestrictions: z
    .array(z.enum(['Vegan', 'Gluten-Free', 'Lactose-Free', 'Nut-Free']))
    .describe('The dietary restrictions to apply.'),
});
export type SubstituteIngredientsWithReasoningInput = z.infer<
  typeof SubstituteIngredientsWithReasoningInputSchema
>;

const SubstituteIngredientsWithReasoningOutputSchema = z.object({
  adjustedRecipe: z.string().describe('The adjusted recipe with substitutions and notes.'),
});
export type SubstituteIngredientsWithReasoningOutput = z.infer<
  typeof SubstituteIngredientsWithReasoningOutputSchema
>;

export async function substituteIngredientsWithReasoning(
  input: SubstituteIngredientsWithReasoningInput
): Promise<SubstituteIngredientsWithReasoningOutput> {
  return substituteIngredientsWithReasoningFlow(input);
}

const prompt = ai.definePrompt({
  name: 'substituteIngredientsWithReasoningPrompt',
  input: {schema: SubstituteIngredientsWithReasoningInputSchema},
  output: {schema: SubstituteIngredientsWithReasoningOutputSchema},
  prompt: `You are a recipe modification expert. You will take a recipe and adjust it based on a user's dietary restrictions.

Recipe:
{{recipe}}

Dietary Restrictions:
{{#each dietaryRestrictions}}- {{{this}}}
{{/each}}

You will identify ingredients that violate the dietary restrictions and suggest substitutions.
If a substitution requires a change to the instructions, you will include a note at the end of the recipe.

Return the complete adjusted recipe including ingredients and instructions, with any notes appended at the end.
`,
});

const substituteIngredientsWithReasoningFlow = ai.defineFlow(
  {
    name: 'substituteIngredientsWithReasoningFlow',
    inputSchema: SubstituteIngredientsWithReasoningInputSchema,
    outputSchema: SubstituteIngredientsWithReasoningOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
