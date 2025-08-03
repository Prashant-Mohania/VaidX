
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, User } from "lucide-react";
import { useSharedPatients } from "@/hooks/use-shared-data";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";

export function GlobalSearchInput() {
  const router = useRouter();
  const [patients] = useSharedPatients();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<Patient[]>([]);
  const [isFocused, setIsFocused] = React.useState(false);
  const searchContainerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = patients.filter(
        (p) =>
          `${p.firstName} ${p.lastName}`
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          p.contactNumber?.includes(searchQuery)
      ).slice(0, 5); // Limit to 5 suggestions
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [searchQuery, patients]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/patients?q=${encodeURIComponent(searchQuery.trim())}`);
      setSuggestions([]);
      setSearchQuery("");
      setIsFocused(false);
    }
  };

  const handleSuggestionClick = (patient: Patient) => {
    // Navigate directly to the patient list with the specific patient ID
    router.push(`/patients?id=${patient.id}`);
    setSuggestions([]);
    setSearchQuery("");
    setIsFocused(false);
  };

  return (
    <div className="relative w-full max-w-md" ref={searchContainerRef}>
      <form onSubmit={handleSearchSubmit} className="relative">
        <Input
          type="search"
          placeholder="Search patients (name, phone)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          className="pr-10 h-9" // Add padding for the icon button
        />
        <Button
          type="submit"
          size="icon"
          variant="ghost"
          className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </Button>
      </form>

      {isFocused && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 w-full rounded-md border bg-popover shadow-lg z-50">
          <ul className="py-1">
            {suggestions.map((patient) => (
              <li key={patient.id}>
                <button
                  onClick={() => handleSuggestionClick(patient)}
                  className="w-full text-left px-3 py-2 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                >
                  <User className="h-4 w-4" />
                  <div>
                    <p>{patient.firstName} {patient.lastName}</p>
                    <p className="text-xs text-muted-foreground">{patient.contactNumber}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
