import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './use-actor';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetUserProfile(principalString) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['userProfile', principalString],
    queryFn: async () => {
      if (!actor) return null;
      const { Principal } = await import('@dfinity/principal');
      const principal = Principal.fromText(principalString);
      return actor.getUserProfile(principal);
    },
    enabled: !!actor && !isFetching && !!principalString,
  });
}

export function useGetActiveEvents() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['activeEvents'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetEndedEvents() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['endedEvents'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEndedEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMyEvents() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['myEvents'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetEvent(id) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['event', id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getEvent(id);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetEventReservations(eventId) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['eventReservations', eventId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEventReservations(eventId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMyReservations() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['myReservations'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyReservations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createEvent(
        data.title,
        data.description,
        data.date,
        data.time,
        data.location
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeEvents'] });
      queryClient.invalidateQueries({ queryKey: ['myEvents'] });
    },
  });
}

export function useUpdateEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateEvent(
        data.id,
        data.title,
        data.description,
        data.date,
        data.time,
        data.location
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['activeEvents'] });
      queryClient.invalidateQueries({ queryKey: ['endedEvents'] });
      queryClient.invalidateQueries({ queryKey: ['myEvents'] });
      queryClient.invalidateQueries({ queryKey: ['event', variables.id.toString()] });
    },
  });
}

export function useDeleteEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteEvent(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeEvents'] });
      queryClient.invalidateQueries({ queryKey: ['endedEvents'] });
      queryClient.invalidateQueries({ queryKey: ['myEvents'] });
    },
  });
}

export function useChangeEventStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.changeEventStatus(data.id, data.status);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['activeEvents'] });
      queryClient.invalidateQueries({ queryKey: ['endedEvents'] });
      queryClient.invalidateQueries({ queryKey: ['myEvents'] });
      queryClient.invalidateQueries({ queryKey: ['event', variables.id.toString()] });
    },
  });
}

export function useReserveSeat() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (eventId) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.reserveSeat(eventId);
    },
    onSuccess: (_, eventId) => {
      queryClient.invalidateQueries({ queryKey: ['eventReservations', eventId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['myReservations'] });
    },
  });
}
