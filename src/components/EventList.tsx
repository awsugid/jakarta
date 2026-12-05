import React, { useRef } from "react";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useScrollReveal } from "@/lib/use-gsap-reveal";

interface Event {
  id: string;
  data: {
    title: string;
    date: Date;
    location: string;
    description: string;
    type: string;
    registrationUrl?: string;
    image?: string;
  };
}

interface EventListProps {
  events: Event[];
  hideHeader?: boolean;
}

export function EventList({ events, hideHeader = false }: EventListProps) {
  const rootRef = useRef<HTMLElement>(null);
  useScrollReveal(rootRef);

  return (
    <section
      ref={rootRef}
      className={hideHeader ? "" : "py-24 bg-muted/30"}
      id="events"
    >
      <div
        className={
          hideHeader
            ? "container mx-auto max-w-7xl px-4 md:px-6 py-12"
            : "container mx-auto px-4 md:px-6"
        }
      >
        {!hideHeader && (
          <div
            data-gsap="reveal"
            className="flex flex-col items-center justify-between gap-4 md:flex-row mb-12"
          >
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-bold tracking-tight lg:text-4xl text-foreground">
                Upcoming Events
              </h2>
              <p className="text-muted-foreground mt-2 text-lg">
                Check out what's happening next in our community.
              </p>
            </div>
            <Button
              variant="ghost"
              className="hidden md:inline-flex text-primary hover:text-primary/80"
              asChild
            >
              <a href="/events">
                View all events
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const isPast = new Date(event.data.date) < new Date();
            return (
              // Reveal targets a plain wrapper: the card's transition-all would lag GSAP's per-frame transform/opacity writes.
              <div key={event.id} data-gsap="reveal" className="h-full">
              <Card
                className="group relative h-full flex flex-col justify-between border-border/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/20 bg-card"
              >
                {event.data.image ? (
                  <div className="aspect-video w-full overflow-hidden rounded-t-xl">
                    <img
                      src={event.data.image}
                      alt={event.data.title}
                      className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="aspect-video w-full rounded-t-xl bg-muted/30 flex items-center justify-center">
                    <Calendar className="h-8 w-8 text-muted-foreground/30" />
                  </div>
                )}
                <CardHeader className="pt-3 space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge
                      variant="secondary"
                      className="bg-primary/10 text-primary hover:bg-primary/20 border-none transition-colors"
                    >
                      {event.data.type}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors duration-200">
                    <a
                      href={`/events/${event.id}`}
                      className="focus:outline-none"
                    >
                      <span className="absolute inset-0" aria-hidden="true" />
                      {event.data.title}
                    </a>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Calendar className="mr-2 h-4 w-4 text-primary/70" />
                      {new Date(event.data.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                    <div className="flex items-center">
                      <MapPin className="mr-2 h-4 w-4 text-primary/70" />
                      {event.data.location}
                    </div>
                  </div>
                  <CardDescription className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {event.data.description}
                  </CardDescription>
                </CardContent>
                {!isPast && (
                  <CardFooter className="pt-4 border-t border-border/50 flex items-center justify-between">
                    <span className="text-sm font-medium text-primary group-hover:underline underline-offset-4">
                      Register Now
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 duration-300" />
                  </CardFooter>
                )}
              </Card>
              </div>
            );
          })}
        </div>

        {!hideHeader && (
          <div className="mt-10 text-center md:hidden">
            <Button variant="link" className="text-primary" asChild>
              <a href="/events">
                View all events <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
