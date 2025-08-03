
"use client";

import * as React from "react";
import { format, setHours, setMinutes, isBefore } from 'date-fns';
import type { Patient } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface TimeSlotsProps {
  selectedDate: Date;
  patients: Patient[];
  onTimeSelect: (time: string) => void;
}

export function TimeSlots({ selectedDate, patients, onTimeSelect }: TimeSlotsProps) {
  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    // Set the time only on the client, after the initial render
    setNow(new Date()); 
    const timer = setInterval(() => setNow(new Date()), 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  const generateTimeSlots = () => {
    const slots = [];
    const startTime = setMinutes(setHours(new Date(selectedDate), 9), 0); // 9:00 AM
    const endTime = setMinutes(setHours(new Date(selectedDate), 17), 0); // 5:00 PM
    let currentTime = startTime;

    while (currentTime < endTime) {
      slots.push(new Date(currentTime));
      currentTime.setMinutes(currentTime.getMinutes() + 15);
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const getPatientForSlot = (slot: Date) => {
    return patients.find(p => {
      if (!p.appointmentDateTime) return false;
      const apptTime = new Date(p.appointmentDateTime);
      return apptTime.getHours() === slot.getHours() && apptTime.getMinutes() === slot.getMinutes();
    });
  };

  const timeFormat = "hh:mm a";

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Time Slots for {format(selectedDate, "PPP")}</CardTitle>
        <CardDescription>Click an available slot to book an appointment.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(100vh-22rem)]">
          <div className="space-y-2">
            {timeSlots.map((slot, index) => {
              const patientInSlot = getPatientForSlot(slot);
              // isPast is only true if 'now' has been set on the client
              const isPast = now ? isBefore(slot, now) && format(slot, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd') : false;

              return (
                <div key={index} className="flex items-center gap-4">
                  <span className={cn("w-20 text-sm text-right", isPast ? "text-muted-foreground/50" : "text-muted-foreground")}>
                    {format(slot, timeFormat)}
                  </span>
                  {patientInSlot ? (
                    <Button
                      variant="secondary"
                      className="w-full justify-start h-10 cursor-not-allowed bg-secondary/60 hover:bg-secondary/60"
                      disabled
                    >
                      <span className="font-semibold">{patientInSlot.firstName} {patientInSlot.lastName}</span>
                    </Button>
                  ) : (
                    <Button
                      variant={isPast ? "outline" : "default"}
                      className={cn("w-full justify-start h-10", isPast && "border-dashed")}
                      onClick={() => onTimeSelect(format(slot, 'HH:mm'))}
                      disabled={isPast}
                    >
                      {now === null ? "Loading..." : (isPast ? "Past Slot" : "Available")}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
