import React, { useRef } from "react";
import { HandHeart, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImmichKioskBackground } from "@/components/ImmichKioskBackground";
import { RotatingEventName } from "@/components/RotatingEventName";
import { applyCtaMode } from "@/components/volunteer/talentPool";
import { useHeroIntro } from "@/lib/use-gsap-reveal";

interface VolunteerHeroProps {
  kioskUrl?: string;
  openCount?: number;
  totalCount?: number;
  onApplyClick?: () => void;
}

export function VolunteerHero({
  kioskUrl,
  openCount,
  totalCount,
  onApplyClick,
}: VolunteerHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  useHeroIntro(heroRef);
  const ctaMode = applyCtaMode(openCount ?? 0, totalCount ?? 0);
  return (
    <section ref={heroRef} className="relative overflow-hidden min-h-[85vh] flex items-center justify-center pt-24 sm:pt-28 pb-16 px-4 bg-background">
      <div className="container mx-auto relative z-10 flex flex-col items-center text-center px-4 md:px-6">
        <div data-gsap="hero-item">
          <Badge
            variant="outline"
            className="mb-6 py-1.5 px-4 text-sm backdrop-blur-sm bg-background/50 border-muted-foreground/20"
          >
            <span
              className={`flex h-2 w-2 rounded-full mr-2 animate-pulse ${openCount && openCount > 0 ? "bg-green-500" : "bg-primary"}`}
            ></span>
            {openCount && openCount > 0
              ? `${openCount} Community Day & Meetup Division(s) Open — Apply Now!`
              : "AWS Community Day & Meetup Volunteer Opportunities"}
          </Badge>
        </div>

        <h1 data-gsap="hero-item" className="min-h-20 sm:min-h-0 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 text-foreground">
          <span className="sr-only">Volunteer at AWS User Group Jakarta</span>
          <span aria-hidden="true">
            Volunteer at <span className="text-primary">AWS </span>
            <RotatingEventName
              names={["User Group Jakarta", "Monthly Meetups", "Community Day"]}
            />
          </span>
        </h1>

        <p data-gsap="hero-item" className="max-w-2xl text-lg sm:text-xl text-muted-foreground mb-10 leading-relaxed">
          Help deliver great AWS community events. Build event skills, meet
          fellow AWS enthusiasts, and make each event run smoothly.
        </p>

        <div data-gsap="hero-item" className="mb-8 flex flex-col sm:flex-row gap-4 justify-center">
          {(ctaMode === "apply" || ctaMode === "pool") && (
            <Button
              size="lg"
              onClick={onApplyClick}
              className="h-12 w-full sm:w-56 px-8 text-base font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/95 shadow-lg shadow-orange-500/20 cursor-pointer"
            >
              {ctaMode === "pool" ? (
                <Users className="mr-2 h-5 w-5" />
              ) : (
                <HandHeart className="mr-2 h-5 w-5" />
              )}
              {ctaMode === "pool" ? "Join Talent Pool" : "Apply to Volunteer"}
            </Button>
          )}
          <a href="/blog/volunteer">
            <Button
              size="lg"
              variant="outline"
              className="h-12 w-full sm:w-56 px-8 text-base font-medium rounded-md border-border/80 hover:bg-muted cursor-pointer"
            >
              Learn More
            </Button>
          </a>
        </div>

        {!(openCount && openCount > 0) && (
          <div data-gsap="hero-item" className="flex items-center gap-2 text-muted-foreground">
            <HandHeart className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">
              Subscribe below for Community Day and meetup volunteer updates
            </span>
          </div>
        )}
      </div>

      {/* Dynamic Immich Photo Carousel Background */}
      <ImmichKioskBackground
        kioskUrl={kioskUrl}
        randomizeAlbumOnVisit={true}
      />
    </section>
  );
}
