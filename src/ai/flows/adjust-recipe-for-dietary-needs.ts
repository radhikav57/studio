'use server';

/**
 * @fileOverview Adjusts a recipe based on dietary needs.
 *
 * - adjustRecipeForDietaryNeeds - A function that adjusts the recipe.
 * - AdjustRecipeForDietaryNeedsInput - The input type for the adjustRecipeForDietaryNeeds function.
 * - AdjustRecipeForDietaryNeedsOutput - The return type for the adjustRecipeForDietaryNeeds function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustRecipeForDietaryNeedsInputSchema = z.object({
  recipeText: z
    .string()
    .describe('The recipe text including ingredients and instructions.'),
  isVegan: z.boolean().describe('Whether the recipe should be adjusted to be vegan.'),
  isGlutenFree: z
    .boolean()
    .describe('Whether the recipe should be adjusted to be gluten-free.'),
  isLactoseFree: z
    .boolean()
    .describe('Whether the recipe should be adjusted to be lactose-free.'),
  isNutFree: z.boolean().describe('Whether the recipe should be adjusted to be nut-free.'),
});
export type AdjustRecipeForDietaryNeedsInput = z.infer<
  typeof AdjustRecipeForDietaryNeedsInputSchema
>;

const AdjustRecipeForDietaryNeedsOutputSchema = z.object({
  adjustedRecipe: z.string().describe('The adjusted recipe.'),
});
export type AdjustRecipeForDietaryNeedsOutput = z.infer<
  typeof AdjustRecipeForDietaryNeedsOutputSchema
>;

export async function adjustRecipeForDietaryNeeds(
  input: AdjustRecipeForDietaryNeedsInput
): Promise<AdjustRecipeForDietaryNeedsOutput> {
  return adjustRecipeForDietaryNeedsFlow(input);
}

const adjustRecipeForDietaryNeedsPrompt = ai.definePrompt({
  name: 'adjustRecipeForDietaryNeedsPrompt',
  input: {schema: AdjustRecipeForDietaryNeedsInputSchema},
  output: {schema: AdjustRecipeForDietaryNeedsOutputSchema},
  prompt: `You are a recipe modification expert. You will take a recipe and modify it according to dietary restrictions.

Recipe: {{{recipeText}}}

Dietary Restrictions:
Vegan: {{#if isVegan}}Yes{{else}}No{{/if}}
Gluten-Free: {{#if isGlutenFree}}Yes{{else}}No{{/if}}
Lactose-Free: {{#if isLactoseFree}}Yes{{else}}No{{/if}}
Nut-Free: {{#if isNutFree}}Yes{{else}}No{{/if}}

Respond with the complete modified recipe, formatted with ingredients and instructions clearly separated. Include any necessary notes about substitutions or modifications to the instructions.
`,
});

const adjustRecipeForDietaryNeedsFlow = ai.defineFlow(
  {
    name: 'adjustRecipeForDietaryNeedsFlow',
    inputSchema: AdjustRecipeForDietaryNeedsInputSchema,
    outputSchema: AdjustRecipeForDietaryNeedsOutputSchema,
  },
  async input => {
    const {output} = await adjustRecipeForDietaryNeedsPrompt(input);
    return output!;
  }
);
