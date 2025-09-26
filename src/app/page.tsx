'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Leaf, UtensilsCrossed, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { adjustRecipeForDietaryNeeds } from '@/ai/flows/adjust-recipe-for-dietary-needs';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  recipe: z.string().min(50, {
    message: "Your recipe seems a bit short. Please paste the full recipe, including ingredients and instructions.",
  }),
  isVegan: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  isLactoseFree: z.boolean().default(false),
  isNutFree: z.boolean().default(false),
});

type RecipeFormValues = z.infer<typeof formSchema>;

type AdjustedRecipe = {
  ingredients: string;
  instructions: string;
  notes?: string;
}

const dietaryOptions = [
  { id: 'isVegan', label: 'Vegan' },
  { id: 'isGlutenFree', label: 'Gluten-Free' },
  { id: 'isLactoseFree', label: 'Lactose-Free' },
  { id: 'isNutFree', label: 'Nut-Free' },
] as const;

const renderLines = (text: string) => {
    return text.split('\n')
        .filter(line => line.trim() !== '')
        .map((line, index) => (
            <p key={index} className="mb-2">{line.replace(/^- /, '• ')}</p>
        ));
};


export default function Home() {
  const [adjustedRecipe, setAdjustedRecipe] = useState<AdjustedRecipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<RecipeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recipe: '',
      isVegan: false,
      isGlutenFree: false,
      isLactoseFree: false,
      isNutFree: false,
    },
  });

  async function onSubmit(data: RecipeFormValues) {
    if (!data.isVegan && !data.isGlutenFree && !data.isLactoseFree && !data.isNutFree) {
      toast({
        variant: 'destructive',
        title: 'No preference selected',
        description: 'Please select at least one dietary preference to adjust your recipe.',
      });
      return;
    }

    setIsLoading(true);
    setAdjustedRecipe(null);
    try {
      const { adjustedRecipe: recipeText } = await adjustRecipeForDietaryNeeds({
        recipeText: data.recipe,
        isVegan: data.isVegan,
        isGlutenFree: data.isGlutenFree,
        isLactoseFree: data.isLactoseFree,
        isNutFree: data.isNutFree,
      });

      const ingredientsHeader = "Ingredients:";
      const instructionsHeader = "Instructions:";
      const notesHeader = "Notes:";

      const lcText = recipeText.toLowerCase();
      
      const indices = [
        { name: 'ingredients', index: lcText.indexOf(ingredientsHeader.toLowerCase()), header: ingredientsHeader },
        { name: 'instructions', index: lcText.indexOf(instructionsHeader.toLowerCase()), header: instructionsHeader },
        { name: 'notes', index: lcText.indexOf(notesHeader.toLowerCase()), header: notesHeader }
      ].filter(i => i.index !== -1).sort((a, b) => a.index - b.index);

      let ingredients = "", instructions = "", notes = "";

      if (indices.length === 0) {
        instructions = recipeText;
      } else {
        for (let i = 0; i < indices.length; i++) {
          const current = indices[i];
          const next = indices[i+1];
          const start = current.index + current.header.length;
          const end = next ? next.index : recipeText.length;
          const content = recipeText.substring(start, end).trim();

          if (current.name === 'ingredients') ingredients = content;
          if (current.name === 'instructions') instructions = content;
          if (current.name === 'notes') notes = content;
        }
      }

      setAdjustedRecipe({
        ingredients,
        instructions: instructions || (!ingredients ? recipeText : ''),
        notes: notes || undefined
      });

    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to adjust the recipe. This might be a connection issue or a problem with the AI service. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-8 sm:py-12 lg:px-8">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3">
            <Leaf className="h-10 w-10 text-primary" />
            <h1 className="text-4xl sm:text-5xl font-bold font-headline tracking-tight text-foreground">
              DietAdjust
            </h1>
          </div>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Your personal AI assistant for adapting recipes to your dietary needs.
          </p>
        </header>

        <div className="max-w-4xl mx-auto">
          <Card className="overflow-hidden shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-headline flex items-center gap-2">
                <UtensilsCrossed className="h-6 w-6" />
                Adjust Your Recipe
              </CardTitle>
              <CardDescription>
                Paste your recipe below and select your dietary preferences. Our AI will do the rest!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <FormField
                    control={form.control}
                    name="recipe"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-semibold sr-only">Recipe</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Paste your recipe here, including ingredients and instructions..."
                            className="min-h-[250px] resize-y text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormItem>
                    <div className="mb-4">
                      <FormLabel className="text-lg font-semibold">Dietary Preferences</FormLabel>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {dietaryOptions.map((option) => (
                        <FormField
                          key={option.id}
                          control={form.control}
                          name={option.id}
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 shadow-sm bg-background hover:bg-muted/50 transition-colors has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  id={option.id}
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel htmlFor={option.id} className="font-medium cursor-pointer">
                                  {option.label}
                                </FormLabel>
                              </div>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                  </FormItem>

                  <div className="flex justify-center pt-4">
                    <Button type="submit" size="lg" disabled={isLoading} className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90 transition-all transform hover:scale-105">
                      {isLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Adjusting...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-5 w-5" />
                          Adjust Recipe
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {isLoading && (
             <Card className="mt-12">
               <CardHeader>
                 <Skeleton className="h-8 w-1/2" />
               </CardHeader>
               <CardContent className="space-y-6">
                 <Skeleton className="h-6 w-1/4" />
                 <div className="space-y-2">
                   <Skeleton className="h-4 w-full" />
                   <Skeleton className="h-4 w-5/6" />
                   <Skeleton className="h-4 w-3/4" />
                 </div>
                 <Separator />
                 <Skeleton className="h-6 w-1/4" />
                 <div className="space-y-2">
                   <Skeleton className="h-4 w-full" />
                   <Skeleton className="h-4 w-full" />
                   <Skeleton className="h-4 w-5/6" />
                 </div>
               </CardContent>
             </Card>
          )}

          {adjustedRecipe && !isLoading && (
            <Card className="mt-12 animate-fade-in">
              <CardHeader>
                <CardTitle className="text-2xl font-headline flex items-center gap-2">
                  <Leaf className="h-6 w-6 text-primary"/>
                  Your Adjusted Recipe
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {adjustedRecipe.ingredients && (
                  <div>
                    <h3 className="text-xl font-semibold font-headline mb-4">Ingredients</h3>
                    <div className="space-y-1 text-foreground/90">{renderLines(adjustedRecipe.ingredients)}</div>
                  </div>
                )}
                {adjustedRecipe.instructions && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-xl font-semibold font-headline mb-4">Instructions</h3>
                      <div className="space-y-2 text-foreground/90">{renderLines(adjustedRecipe.instructions)}</div>
                    </div>
                  </>
                )}
                {adjustedRecipe.notes && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-xl font-semibold font-headline mb-4">Notes</h3>
                      <div className="space-y-2 text-foreground/90">{renderLines(adjustedRecipe.notes)}</div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
