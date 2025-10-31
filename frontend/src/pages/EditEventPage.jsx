import { useNavigate, useParams } from '@tanstack/react-router';
import { ArrowLeft, Loader2, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { useGetEvent, useUpdateEvent } from '../../hooks/use-queries';
import { useInternetIdentity } from '../../hooks/use-internet-identity';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Skeleton } from '../components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { toast } from 'sonner';



export default function EditEventPage() {
  const navigate = useNavigate();
  const { eventId } = useParams({ from: '/edit/$eventId' });
  const { data: event, isLoading } = useGetEvent(BigInt(eventId));
  const { identity } = useInternetIdentity();
  const updateEvent = useUpdateEvent();
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const isAuthenticated = !!identity;
  const isOwner = event && identity ? event.owner.toString() === identity.getPrincipal().toString() : false;

  useEffect(() => {
    if (event) {
      reset({
        title: event.title,
        description: event.description,
        date: event.date,
        time: event.time,
        location: event.location,
      });
    }
  }, [event, reset]);

  const onSubmit = async (data) => {
    if (!isOwner) {
      toast.error('You are not authorized to edit this event');
      return;
    }

    try {
      await updateEvent.mutateAsync({
        id: BigInt(eventId),
        ...data,
      });
      toast.success('Event updated successfully');
      navigate({ to: '/event/$eventId', params: { eventId } });
    } catch (error) {
      toast.error(error.message || 'Failed to update event');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Skeleton className="h-10 w-32" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CalendarIcon className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Event not found</h3>
            <p className="text-muted-foreground mb-6">The event you're trying to edit doesn't exist.</p>
            <Button onClick={() => navigate({ to: '/' })}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Events
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated || !isOwner) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate({ to: '/event/$eventId', params: { eventId } })}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Event
        </Button>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You are not authorized to edit this event. Only the event owner can make changes.
          </AlertDescription>
        </Alert>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CalendarIcon className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Unauthorized</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-sm">
              You don't have permission to edit this event.
            </p>
            <Button onClick={() => navigate({ to: '/event/$eventId', params: { eventId } })}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Event
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/event/$eventId', params: { eventId } })}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Event
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="rounded-lg bg-primary/10 p-2">
              <CalendarIcon className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-3xl">Edit Event</CardTitle>
          </div>
          <CardDescription>Update the event details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Event Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Team Building Workshop"
                {...register('title', { required: 'Title is required' })}
                className={errors.title ? 'border-destructive' : ''}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe your event..."
                rows={4}
                {...register('description', { required: 'Description is required' })}
                className={errors.description ? 'border-destructive' : ''}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  {...register('date', { required: 'Date is required' })}
                  className={errors.date ? 'border-destructive' : ''}
                />
                {errors.date && (
                  <p className="text-sm text-destructive">{errors.date.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="time">Time *</Label>
                <Input
                  id="time"
                  type="time"
                  {...register('time', { required: 'Time is required' })}
                  className={errors.time ? 'border-destructive' : ''}
                />
                {errors.time && (
                  <p className="text-sm text-destructive">{errors.time.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                placeholder="e.g., Conference Room A, 123 Main St"
                {...register('location', { required: 'Location is required' })}
                className={errors.location ? 'border-destructive' : ''}
              />
              {errors.location && (
                <p className="text-sm text-destructive">{errors.location.message}</p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: '/event/$eventId', params: { eventId } })}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateEvent.isPending}
                className="flex-1"
              >
                {updateEvent.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
