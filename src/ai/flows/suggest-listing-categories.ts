'use server';

/**
 * @fileOverview AI-powered suggestions for listing categories and tags based on item description.
 *
 * - suggestListingCategories - A function that suggests categories and tags for a product listing.
 * - SuggestListingCategoriesInput - The input type for the suggestListingCategories function.
 * - SuggestListingCategoriesOutput - The return type for the suggestListingCategories function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestListingCategoriesInputSchema = z.object({
  itemDescription: z.string().describe('The description of the item being listed.'),
});
export type SuggestListingCategoriesInput = z.infer<typeof SuggestListingCategoriesInputSchema>;

const SuggestListingCategoriesOutputSchema = z.object({
  categories: z.array(z.string()).describe('A list of suggested categories for the item.'),
  tags: z.array(z.string()).describe('A list of suggested tags for the item.'),
});
export type SuggestListingCategoriesOutput = z.infer<typeof SuggestListingCategoriesOutputSchema>;

export async function suggestListingCategories(
  input: SuggestListingCategoriesInput
): Promise<SuggestListingCategoriesOutput> {
  return suggestListingCategoriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestListingCategoriesPrompt',
  input: {schema: SuggestListingCategoriesInputSchema},
  output: {schema: SuggestListingCategoriesOutputSchema},
  prompt: `You are an expert in categorizing items for online marketplaces.

  Given the following item description, suggest relevant categories and tags. Respond in JSON format.

  Item Description: {{{itemDescription}}}

  Categories:
  Tags: `,
});

const suggestListingCategoriesFlow = ai.defineFlow(
  {
    name: 'suggestListingCategoriesFlow',
    inputSchema: SuggestListingCategoriesInputSchema,
    outputSchema: SuggestListingCategoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
