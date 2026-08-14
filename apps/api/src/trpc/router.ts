import { router } from './init.js';
import { subscriptionRouter } from './subscriptions.js';
import { queryRouter } from './queries.js';
import { mutationRouter } from './mutations.js';

export const appRouter = router({
  subscription: subscriptionRouter,
  query: queryRouter,
  mutation: mutationRouter,
});

export type AppRouter = typeof appRouter;