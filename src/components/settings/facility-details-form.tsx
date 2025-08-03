"use client";

import * as React from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FacilityDetailsSchema,
  type FacilityDetails,
  FACILITY_DETAILS_STORAGE_KEY,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { XCircle, Eraser } from "lucide-react";
import { SignaturePad, type SignaturePadRef } from "./signature-pad";

const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export function FacilityDetailsForm() {
  const { toast } = useToast();
  const signaturePadRef = React.useRef<SignaturePadRef>(null);
  const [defaultValues, setDefaultValues] = React.useState<FacilityDetails>({
    facilityName: "",
    address: "",
    phoneNumber: "",
    leadDoctorName: "",
    logoDataUrl: undefined,
    signatureDataUrl: undefined,
  });

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const storedDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
      if (storedDetails) {
        try {
          const parsed = JSON.parse(storedDetails);
          setDefaultValues({
            facilityName: parsed.facilityName ?? "",
            address: parsed.address ?? "",
            phoneNumber: parsed.phoneNumber ?? "",
            leadDoctorName: parsed.leadDoctorName ?? "",
            logoDataUrl: parsed.logoDataUrl,
            signatureDataUrl: parsed.signatureDataUrl,
          });
        } catch (error) {
          console.error(
            "Failed to parse facility details from localStorage",
            error
          );
          toast({
            title: "Error",
            description:
              "Could not load saved facility details. Data might be corrupted.",
            variant: "destructive",
          });
        }
      }
    }
  }, [toast]);

  const form = useForm<FacilityDetails>({
    resolver: zodResolver(FacilityDetailsSchema),
    values: defaultValues,
    mode: "onChange",
  });

  React.useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  function onSubmit(data: FacilityDetails) {
    if (typeof window !== "undefined") {
      try {
        const signatureFromPad = signaturePadRef.current?.getSignatureDataUrl();
        const finalData: FacilityDetails = {
          ...data,
          signatureDataUrl:
            signatureFromPad !== undefined
              ? signatureFromPad
              : data.signatureDataUrl,
        };

        localStorage.setItem(
          FACILITY_DETAILS_STORAGE_KEY,
          JSON.stringify(finalData)
        );
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: FACILITY_DETAILS_STORAGE_KEY,
            newValue: JSON.stringify(finalData),
            storageArea: localStorage,
          })
        );

        toast({
          title: "Settings Updated",
          description: "Facility details have been saved successfully.",
        });
      } catch (error) {
        console.error("Failed to save facility details to localStorage", error);
        toast({
          title: "Error",
          description: "Could not save facility details.",
          variant: "destructive",
        });
      }
    }
  }

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
    fieldName: "logoDataUrl"
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        // 2MB limit
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 2MB.",
          variant: "destructive",
        });
        return;
      }
      try {
        const dataUrl = await fileToDataUrl(file);
        form.setValue(fieldName, dataUrl, { shouldDirty: true });
      } catch (error) {
        toast({
          title: "Error",
          description: `Could not read the logo file.`,
          variant: "destructive",
        });
      }
    }
  };

  const logoDataUrl = form.watch("logoDataUrl");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Facility Information</CardTitle>
        <CardDescription>
          Manage the core details, logo, and signature for your medical
          facility.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="facilityName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Facility Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., MediNexus Central Clinic"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="123 Health St, Wellness City, State 12345"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="(555) 123-4567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start pt-4 border-t">
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="leadDoctorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lead Doctor's Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Dr. Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="signatureDataUrl"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between items-center">
                        <FormLabel>Doctor's Signature</FormLabel>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            signaturePadRef.current?.clear();
                            form.setValue("signatureDataUrl", undefined, {
                              shouldDirty: true,
                            });
                          }}
                        >
                          <Eraser className="mr-2 h-4 w-4" />
                          Clear
                        </Button>
                      </div>
                      <FormControl>
                        <SignaturePad
                          ref={signaturePadRef}
                          initialDataUrl={field.value}
                          width={300}
                          height={150}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormItem>
                <FormLabel>Facility Logo</FormLabel>
                {logoDataUrl ? (
                  <div className="relative w-fit">
                    <Image
                      src={logoDataUrl}
                      alt="Logo Preview"
                      width={128}
                      height={128}
                      className="rounded-md border p-2 object-contain"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute -top-3 -right-3 h-7 w-7 rounded-full bg-background hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() =>
                        form.setValue("logoDataUrl", undefined, {
                          shouldDirty: true,
                        })
                      }
                    >
                      <XCircle className="h-5 w-5" />
                    </Button>
                  </div>
                ) : (
                  <FormControl>
                    <Input
                      type="file"
                      accept="image/png, image/jpeg"
                      onChange={(e) => handleFileChange(e, "logoDataUrl")}
                    />
                  </FormControl>
                )}
                <FormMessage />
              </FormItem>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Save Facility Details
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
