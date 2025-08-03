"use client";

import * as React from "react";
import { format, parse, isValid } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar, type CalendarProps } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DateInputProps {
  value?: Date;
  onChange: (date?: Date) => void;
  placeholder?: string;
  calendarProps?: Omit<
    CalendarProps,
    | "mode"
    | "selected"
    | "onSelect"
    | "initialFocus"
    | "captionLayout"
    | "fromYear"
    | "toYear"
  >;
}

export const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
  ({ value, onChange, placeholder = "DD-MM-YYYY", calendarProps }, ref) => {
    const [inputValue, setInputValue] = React.useState<string>(
      value ? format(value, "dd-MM-yyyy") : ""
    );
    const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);

    React.useEffect(() => {
      setInputValue(value ? format(value, "dd-MM-yyyy") : "");
    }, [value]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const typedValue = e.target.value;
      setInputValue(typedValue);

      if (typedValue.length === 10) {
        // Basic check for DD-MM-YYYY format
        const parsedDate = parse(typedValue, "dd-MM-yyyy", new Date());
        if (isValid(parsedDate)) {
          onChange(parsedDate);
        }
      }
    };

    const handleDateSelect = (date: Date | undefined) => {
      if (date) {
        onChange(date);
        setInputValue(format(date, "dd-MM-yyyy"));
      } else {
        onChange(undefined);
        setInputValue("");
      }
      setIsPopoverOpen(false);
    };

    return (
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <div className="relative">
          <Input
            ref={ref}
            value={inputValue}
            onChange={handleInputChange}
            onFocus={() => setIsPopoverOpen(true)}
            placeholder={placeholder}
            className="pr-10"
          />
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
              aria-label="Open calendar"
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
        </div>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={handleDateSelect}
            initialFocus
            captionLayout="dropdown-buttons"
            fromYear={1900}
            toYear={new Date().getFullYear() + 10}
            {...calendarProps}
          />
        </PopoverContent>
      </Popover>
    );
  }
);
DateInput.displayName = "DateInput";
