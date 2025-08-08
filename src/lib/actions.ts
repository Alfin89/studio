'use server';

import { generateProductDescription } from '@/ai/flows/generate-product-description';
import { z } from 'zod';

const DescriptionSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  context: z.string().min(1, { message: 'Context is required to generate a description.' }),
});

export async function handleGenerateDescription(prevState: any, formData: FormData) {
  try {
    const input = DescriptionSchema.parse({
      title: formData.get('title'),
      context: formData.get('context'),
    });

    const result = await generateProductDescription(input);
    return {
      success: true,
      description: result.description,
      message: 'Description generated successfully.',
    };
  } catch (error: any) {
    let errorMessage = 'An unexpected error occurred.';
    if (error instanceof z.ZodError) {
      errorMessage = error.errors.map((e) => e.message).join(', ');
    } else if (error.message) {
      errorMessage = error.message;
    }
    return {
      success: false,
      description: null,
      message: errorMessage,
    };
  }
}
