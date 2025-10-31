import { useInternetIdentity } from './use-internet-identity';
import { useQuery } from '@tanstack/react-query';
import { createActorWithConfig } from './config';

export function useActor() {
  const { identity } = useInternetIdentity();
  
  const actorQuery = useQuery({
    queryKey: ['actor', identity?.getPrincipal().toString()],
    queryFn: async () => {
      const isAuthenticated = !!identity;
      
      if (!isAuthenticated) {
        // Return anonymous actor
        return await createActorWithConfig();
      }
      
      // Return authenticated actor with user's identity
      const actorOptions = {
        agentOptions: { identity }
      };
      
      return await createActorWithConfig(actorOptions);
    },
    staleTime: Infinity,
    enabled: true
  });

  return {
    actor: actorQuery.data || null,
    isFetching: actorQuery.isFetching
  };
}