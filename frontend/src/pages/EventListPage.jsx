import { useNavigate } from '@tanstack/react-router';
import { Calendar, MapPin, Clock, Plus, Loader2 } from 'lucide-react';
import { useGetActiveEvents, useGetEndedEvents } from '../../hooks/use-queries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function EventListPage() {
  const navigate = useNavigate();
  const { data: activeEvents, isLoading: activeLoading } = useGetActiveEvents();
  const { data: endedEvents, isLoading: endedLoading } = useGetEndedEvents();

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

  const renderEventCard = (event) => (
    <Card
      key={event.id.toString()}
      className="group hover:shadow-lg transition-all duration-300 cursor-pointer hover:border-primary/50"
      onClick={() => navigate({ to: '/event/$eventId', params: { eventId: event.id.toString() } })}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-xl group-hover:text-primary transition-colors line-clamp-2">
            {event.title}
          </CardTitle>
          <Badge variant={event.status === 'suspended' ? 'destructive' : 'secondary'} className="shrink-0">
            {event.status === 'suspended' ? 'Suspended' : formatDate(event.date).split(',')[0]}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2">{event.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4 text-primary" />
          <span>{formatDate(event.date)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4 text-primary" />
          <span>{event.time}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 text-primary" />
          <span className="line-clamp-1">{event.location}</span>
        </div>
      </CardContent>
    </Card>
  );

  const renderLoadingSkeleton = () => (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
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
  );

  const renderEmptyState = (title, description) => (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-16">
        <div className="rounded-full bg-primary/10 p-6 mb-4">
          <Calendar className="h-12 w-12 text-primary" />
        </div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground text-center mb-6 max-w-sm">
          {description}
        </p>
      </CardContent>
    </Card>
  );

  const sortedActiveEvents = [...(activeEvents || [])].sort((a, b) => {
    const dateA = new Date(a.date + ' ' + a.time);
    const dateB = new Date(b.date + ' ' + b.time);
    return dateA.getTime() - dateB.getTime();
  });

  const sortedEndedEvents = [...(endedEvents || [])].sort((a, b) => {
    const dateA = new Date(a.date + ' ' + a.time);
    const dateB = new Date(b.date + ' ' + b.time);
    return dateB.getTime() - dateA.getTime();
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Events</h1>
          <p className="text-muted-foreground mt-2">
            Browse and discover upcoming events
          </p>
        </div>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="active">
            Active Events {activeEvents && `(${activeEvents.length})`}
          </TabsTrigger>
          <TabsTrigger value="ended">
            Ended Events {endedEvents && `(${endedEvents.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6">
          {activeLoading ? (
            renderLoadingSkeleton()
          ) : !activeEvents || activeEvents.length === 0 ? (
            renderEmptyState(
              'No active events',
              'There are no active events at the moment. Check back later or create your own event!'
            )
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {sortedActiveEvents.map(renderEventCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="ended" className="mt-6">
          {endedLoading ? (
            renderLoadingSkeleton()
          ) : !endedEvents || endedEvents.length === 0 ? (
            renderEmptyState(
              'No ended events',
              'There are no ended events yet.'
            )
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {sortedEndedEvents.map(renderEventCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
