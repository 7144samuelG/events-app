import { useNavigate } from '@tanstack/react-router';
import { Calendar, MapPin, Clock, Edit, Trash2, Users, LayoutDashboard, AlertCircle, CheckCircle2, XCircle, PauseCircle, Loader2 } from 'lucide-react';
import { useGetMyEvents, useDeleteEvent, useGetEventReservations, useChangeEventStatus } from '../../hooks/use-queries';
import { useInternetIdentity } from '../../hooks/use-internet-identity';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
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
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: myEvents, isLoading } = useGetMyEvents();
  const deleteEvent = useDeleteEvent();
  const changeStatus = useChangeEventStatus();

  const isAuthenticated = !!identity;

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch {
      return dateStr;
    }
  };

  const handleDelete = async (eventId, eventTitle) => {
    try {
      await deleteEvent.mutateAsync(eventId);
      toast.success(`"${eventTitle}" deleted successfully`);
    } catch (error) {
      toast.error(error.message || 'Failed to delete event');
    }
  };

  const handleStatusChange = async (eventId, status, eventTitle) => {
    try {
      await changeStatus.mutateAsync({ id: eventId, status });
      const statusText = status === 'ended' ? 'ended' : status === 'suspended' ? 'suspended' : 'activated';
      toast.success(`"${eventTitle}" ${statusText} successfully`);
    } catch (error) {
      toast.error(error.message || 'Failed to change event status');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Authentication Required</AlertTitle>
          <AlertDescription>
            You need to log in to access your dashboard.
          </AlertDescription>
        </Alert>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <LayoutDashboard className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Login Required</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-sm">
              Please log in to view and manage your events.
            </p>
            <Button onClick={() => navigate({ to: '/' })}>
              Back to Events
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const sortedEvents = [...(myEvents || [])].sort((a, b) => {
    const dateA = new Date(a.date + ' ' + a.time);
    const dateB = new Date(b.date + ' ' + b.time);
    return dateA.getTime() - dateB.getTime();
  });

  const getStatusBadge = (status) => {
    switch (status) {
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
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
            <LayoutDashboard className="h-10 w-10 text-primary" />
            My Events Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            {myEvents?.length === 0 ? 'No events created yet' : `Managing ${myEvents?.length} event${myEvents?.length === 1 ? '' : 's'}`}
          </p>
        </div>
        <Button onClick={() => navigate({ to: '/create' })} size="lg">
          Create Event
        </Button>
      </div>

      {!myEvents || myEvents.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-primary/10 p-6 mb-4">
              <Calendar className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No events yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-sm">
              You haven't created any events yet. Start by creating your first event!
            </p>
            <Button onClick={() => navigate({ to: '/create' })} size="lg">
              Create Your First Event
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedEvents.map((event) => (
            <EventCard
              key={event.id.toString()}
              event={event}
              formatDate={formatDate}
              getStatusBadge={getStatusBadge}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
              navigate={navigate}
              isDeleting={deleteEvent.isPending}
              isChangingStatus={changeStatus.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function EventCard({
  event,
  formatDate,
  getStatusBadge,
  onDelete,
  onStatusChange,
  navigate,
  isDeleting,
  isChangingStatus,
}) {
  const { data: reservations, isLoading: reservationsLoading } = useGetEventReservations(event.id);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle
                className="text-2xl cursor-pointer hover:text-primary transition-colors"
                onClick={() => navigate({ to: '/event/$eventId', params: { eventId: event.id.toString() } })}
              >
                {event.title}
              </CardTitle>
              {getStatusBadge(event.status)}
            </div>
            <CardDescription className="text-base">{event.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-primary" />
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-primary" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
        </div>

        {!reservationsLoading && reservations && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4 text-primary" />
            <span>{reservations.length} {reservations.length === 1 ? 'reservation' : 'reservations'}</span>
          </div>
        )}

        <Separator />

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: '/event/$eventId', params: { eventId: event.id.toString() } })}
          >
            View Details
          </Button>

          {event.status === 'active' && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate({ to: '/edit/$eventId', params: { eventId: event.id.toString() } })}
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <PauseCircle className="h-4 w-4 mr-1" />
                    Suspend
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Suspend Event?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will mark "{event.title}" as suspended.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onStatusChange(event.id, EventStatus.suspended, event.title)}
                      disabled={isChangingStatus}
                    >
                      {isChangingStatus && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Suspend
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <XCircle className="h-4 w-4 mr-1" />
                    End
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>End Event?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will mark "{event.title}" as ended.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onStatusChange(event.id, EventStatus.ended, event.title)}
                      disabled={isChangingStatus}
                    >
                      {isChangingStatus && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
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
                <Button variant="outline" size="sm">
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Reactivate
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reactivate Event?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will mark "{event.title}" as active again.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onStatusChange(event.id, EventStatus.active, event.title)}
                    disabled={isChangingStatus}
                  >
                    {isChangingStatus && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Reactivate
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Event?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete "{event.title}".
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete(event.id, event.title)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  disabled={isDeleting}
                >
                  {isDeleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}
