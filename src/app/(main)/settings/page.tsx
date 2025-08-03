
import { PageHeader } from "@/components/page-header";
import { FacilityDetailsForm } from "@/components/settings/facility-details-form";
import { ThemeSelector } from "@/components/settings/theme-selector";
import { Settings as SettingsIcon } from "lucide-react";
import { ServicesForm } from "@/components/settings/services-form";


export default function SettingsPage() {
  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="Settings"
        description="Manage your application settings and preferences."
        icon={SettingsIcon}
      />
      <div className="space-y-6">
        <FacilityDetailsForm />
        <ServicesForm />
        <ThemeSelector />
      </div>
    </div>
  );
}
