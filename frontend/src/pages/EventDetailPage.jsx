import { useNavigate, useParams } from '@tanstack/react-router';
import { Calendar, MapPin, Clock, Edit, Trash2, ArrowLeft, Loader2, Users, CheckCircle2, XCircle, PauseCircle } from 'lucide-react';
import { useGetEvent, useDeleteEvent, useGetEventReservations, useReserveSeat, useGetMyReservations, useChangeEventStatus } from '../../hooks/use-queries';
import { useInternetIdentity } from '../../hooks/use-internet-identity';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/ui/alert-dialog';
import { Skeleton } from '../components/ui/skeleton';
import { toast } from 'sonner';

export default function EventDetailPage() {
  const navigate = useNavigate();
  const { eventId } = useParams({ from: '/event/$eventId' });
  const { data: event, isLoading } = useGetEvent(BigInt(eventId));
  const { data: reservations, isLoading: reservationsLoading } = useGetEventReservations(BigInt(eventId));
  const { data: myReservations } = useGetMyReservations();
  const { identity } = useInternetIdentity();
  const deleteEvent = useDeleteEvent();
  const reserveSeat = useReserveSeat();
  const changeStatus = useChangeEventStatus();

  const isAuthenticated = !!identity;
  const isOwner = event && identity ? event.owner.toString() === identity.getPrincipal().toString() : false;
  const hasReserved = myReservations?.some(r => r.eventId.toString() === eventId) || false;
  const canReserve = isAuthenticated && event?.status === 'active' && !hasReserved && !isOwner;

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } catch {
      return dateStr;
    }
  };

  const handleDelete = async () => {
    try {
      await deleteEvent.mutateAsync(BigInt(eventId));
      toast.success('Event deleted successfully');
      navigate({ to: '/' });
    } catch (error) {
      toast.error(error.message || 'Failed to delete event');
    }
  };

  const handleReserve = async () => {
    try {
      await reserveSeat.mutateAsync(BigInt(eventId));
      toast.success('Seat reserved successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to reserve seat');
    }
  };

  const handleStatusChange = async (status) => {
    try {
      await changeStatus.mutateAsync({ id: BigInt(eventId), status });
      const statusText = status === 'ended' ? 'ended' : status === 'suspended' ? 'suspended' : 'activated';
      toast.success(`Event ${statusText} successfully`);
    } catch (error) {
      toast.error(error.message || 'Failed to change event status');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-10 w-32" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Calendar className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Event not found</h3>
            <p className="text-muted-foreground mb-6">The event you're looking for doesn't exist.</p>
            <Button onClick={() => navigate({ to: '/' })}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Events
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusBadge = () => {
    switch (event.status) {
      case 'active':
        return <Badge variant="secondary" className="bg-green-500/10 text-green-700 dark:text-green-400">Active</Badge>;
      case 'ended':
        return <Badge variant="secondary" className="bg-gray-500/10 text-gray-700 dark:text-gray-400">Ended</Badge>;
      case 'suspended':
        return <Badge variant="destructive">Suspended</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/' })}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Events
      </Button>

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-secondary/10 p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary">
                  {formatDate(event.date).split(',')[0]}
                </Badge>
                {getStatusBadge()}
              </div>
              <h1 className="text-4xl font-bold tracking-tight mb-2">{event.title}</h1>
              <p className="text-lg text-muted-foreground">{event.description}</p>
            </div>
          </div>
        </div>

        <CardContent className="p-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-3">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Date</p>
                <p className="font-semibold">{formatDate(event.date)}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-3">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Time</p>
                <p className="font-semibold">{event.time}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-3">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Location</p>
                <p className="font-semibold">{event.location}</p>
              </div>
            </div>
          </div>

          {!reservationsLoading && reservations && reservations.length > 0 && (
            <>
              <Separator />
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">Reservations</p>
                  <p className="font-semibold">{reservations.length} {reservations.length === 1 ? 'person' : 'people'} reserved</p>
                </div>
              </div>
            </>
          )}

          <Separator />

          {canReserve && (
            <Button
              onClick={handleReserve}
              disabled={reserveSeat.isPending}
              className="w-full"
              size="lg"
            >
              {reserveSeat.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Reserve a Seat
            </Button>
          )}

          {hasReserved && !isOwner && (
            <div className="flex items-center justify-center gap-2 p-4 bg-green-500/10 text-green-700 dark:text-green-400 rounded-lg">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-medium">You have reserved a seat for this event</span>
            </div>
          )}

          {!isAuthenticated && event.status === 'active' && (
            <div className="p-4 bg-muted rounded-lg text-center">
              <p className="text-muted-foreground">
                Please log in to reserve a seat for this event
              </p>
            </div>
          )}

          {isOwner && (
            <div className="space-y-3">
              <Separator />
              <p className="text-sm font-medium text-muted-foreground">Event Management</p>
              
              <div className="flex flex-wrap gap-3">
                {event.status === 'active' && (
                  <>
                    <Button
                      onClick={() => navigate({ to: '/edit/$eventId', params: { eventId: event.id.toString() } })}
                      variant="outline"
                      className="flex-1 min-w-[150px]"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Event
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" className="flex-1 min-w-[150px]">
                          <PauseCircle className="h-4 w-4 mr-2" />
                          Suspend
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Suspend Event?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will mark the event as suspended. You can reactivate it later.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleStatusChange(EventStatus.suspended)}
                            disabled={changeStatus.isPending}
                          >
                            {changeStatus.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                            Suspend
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" className="flex-1 min-w-[150px]">
                          <XCircle className="h-4 w-4 mr-2" />
                          End Event
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>End Event?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will mark the event as ended and move it to the ended events section.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleStatusChange(EventStatus.ended)}
                            disabled={changeStatus.isPending}
                          >
                            {changeStatus.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                            End Event
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </>
                )}

                {event.status === 'suspended' && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" className="flex-1 min-w-[150px]">
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Reactivate
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Reactivate Event?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will mark the event as active again.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleStatusChange(EventStatus.active)}
                          disabled={changeStatus.isPending}
                        >
                          {changeStatus.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                          Reactivate
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="flex-1 min-w-[150px]">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Event
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the event "{event.title}".
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        disabled={deleteEvent.isPending}
                      >
                        {deleteEvent.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
