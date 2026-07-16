'use client';

import { useItems } from '@/context/items-context';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { suggestListingCategories } from '@/ai/flows/suggest-listing-categories';
import { Badge } from './ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ImageUpload } from './image-upload';

const formSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().positive('Price must be a positive number'),
  category: z.string().min(1, 'Category is required'),
  tags: z.string().min(1, 'Please add at least one tag'),
  imageUrl: z.string().optional().or(z.literal('')),
});

type AISuggestions = {
  categories: string[];
  tags: string[];
}

export function AddItemForm() {
  const { addItem } = useItems();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestions | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      category: '',
      tags: '',
      imageUrl: '',
    },
  });

  const handleGetSuggestions = async () => {
    const description = form.getValues('description');
    if (description.length < 10) {
      form.setError('description', { message: 'Please enter a longer description for suggestions.' });
      return;
    }
    setIsAiLoading(true);
    setAiSuggestions(null);
    try {
      const result = await suggestListingCategories({ itemDescription: description });
      setAiSuggestions(result);
    } catch (error) {
      console.error('AI suggestion failed:', error);
    } finally {
      setIsAiLoading(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log('STEP 1: onSubmit started', values);
    setIsLoading(true);
    const itemData = {
        ...values,
        tags: values.tags.split(',').map(tag => tag.trim()),
        imageUrl: values.imageUrl || 'https://placehold.co/600x400.png',
    };
    try {
      await addItem(itemData);
      router.push('/dashboard');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Could not list item',
        description: error instanceof Error ? error.message : 'Something went wrong.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Item Image (Optional)</FormLabel>
              <FormControl>
                <ImageUpload value={field.value || ''} onChange={field.onChange} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Item Name</FormLabel>
            <FormControl>
              <Input placeholder="e.g., Used Calculus Textbook" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Provide details about the item's condition, features, etc." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end -mt-2">
            <Button type="button" variant="ghost" size="sm" onClick={handleGetSuggestions} disabled={isAiLoading}>
                {isAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Get AI Suggestions
            </Button>
        </div>

        {aiSuggestions && (
          <div className="space-y-2 p-4 bg-secondary rounded-lg">
            <h4 className="font-medium text-sm">Suggestions:</h4>
            {aiSuggestions.categories.length > 0 && <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Categories</p>
              <div className="flex flex-wrap gap-2">
                {aiSuggestions.categories.map(cat => <Badge key={cat} variant="outline" className="cursor-pointer" onClick={() => form.setValue('category', cat)}>{cat}</Badge>)}
              </div>
            </div>}
             {aiSuggestions.tags.length > 0 && <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Tags</p>
              <div className="flex flex-wrap gap-2">
                {aiSuggestions.tags.map(tag => <Badge key={tag} variant="outline" className="cursor-pointer" onClick={() => form.setValue('tags', [...new Set([...form.getValues('tags').split(',').map(t => t.trim()).filter(Boolean), tag])].join(', '))}>{tag}</Badge>)}
              </div>
            </div>}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Price</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Category</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., Textbooks" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>

        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags</FormLabel>
              <FormControl>
                <Input placeholder="e.g., math, books, engineering" {...field} />
              </FormControl>
              <FormDescription>Separate tags with commas.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                List Item
            </Button>
        </div>
      </form>
    </Form>
  );
}