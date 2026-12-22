import type { APIRoute } from 'astro';
import { VERIFICATION_RECIPES, type VerificationRecipe } from '../../data/recipes';
import { renderRecipeMarkdown } from '../../data/pages-md';

export function getStaticPaths() {
  return VERIFICATION_RECIPES.map((recipe) => ({
    params: { slug: recipe.slug },
    props: { recipe },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const recipe = props.recipe as VerificationRecipe;
  return new Response(renderRecipeMarkdown(recipe), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
