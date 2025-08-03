
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { ADMIN_PASSCODE, ADMIN_PASSCODE_SESSION_KEY, ADMIN_CREATED_USERS_KEY, AdminPasscodeSchema, type AdminCreatedUser, NewUserFormSchema, type NewUserFormData } from "@/lib/types";
import { UserCog, AlertTriangle, ShieldCheck, PlusCircle, Trash2, UploadCloud, FileUp, ClipboardPaste } from "lucide-react";
import { format } from "date-fns";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [passcodeAttempt, setPasscodeAttempt] = React.useState("");
  const [authError, setAuthError] = React.useState<string | null>(null);
  const [createdUsers, setCreatedUsers] = React.useState<AdminCreatedUser[]>([]);
  const { toast } = useToast();
  const [selectedFileName, setSelectedFileName] = React.useState<string | null>(null);
  const [pastedData, setPastedData] = React.useState("");
  const [isWizardOpen, setIsWizardOpen] = React.useState(false);


  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const savedAuth = sessionStorage.getItem(ADMIN_PASSCODE_SESSION_KEY);
      if (savedAuth === "true") {
        setIsAuthenticated(true);
      }
      loadUsers();
    }
  }, []);

  const loadUsers = () => {
    if (typeof window !== "undefined") {
      const usersJson = localStorage.getItem(ADMIN_CREATED_USERS_KEY);
      if (usersJson) {
        try {
          setCreatedUsers(JSON.parse(usersJson).map((user: any) => ({...user, createdAt: new Date(user.createdAt)})));
        } catch (e) {
          console.error("Failed to parse users from localStorage", e);
          setCreatedUsers([]);
        }
      }
    }
  };

  const saveUsers = (users: AdminCreatedUser[]) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(ADMIN_CREATED_USERS_KEY, JSON.stringify(users));
    }
  };

  const handlePasscodeSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      AdminPasscodeSchema.parse({ passcode: passcodeAttempt });
      if (passcodeAttempt === ADMIN_PASSCODE) {
        setIsAuthenticated(true);
        if (typeof window !== "undefined") {
          sessionStorage.setItem(ADMIN_PASSCODE_SESSION_KEY, "true");
        }
        setAuthError(null);
      } else {
        setAuthError("Incorrect passcode. Please try again.");
      }
    } catch (error) {
       if (error instanceof z.ZodError) {
        setAuthError(error.errors[0].message);
      } else {
        setAuthError("An unexpected error occurred.");
      }
    }
  };

  const newUserForm = useForm<NewUserFormData>({
    resolver: zodResolver(NewUserFormSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleCreateUser = (data: NewUserFormData) => {
    const newUser: AdminCreatedUser = {
      id: crypto.randomUUID(),
      email: data.email,
      password: data.password, // IMPORTANT: In a real app, hash this password!
      createdAt: new Date(),
    };
    const updatedUsers = [...createdUsers, newUser];
    setCreatedUsers(updatedUsers);
    saveUsers(updatedUsers);
    toast({
      title: "User Created",
      description: `User account for ${newUser.email} has been created.`,
    });
    newUserForm.reset();
  };
  
  const handleDeleteUser = (userId: string) => {
    const updatedUsers = createdUsers.filter(user => user.id !== userId);
    setCreatedUsers(updatedUsers);
    saveUsers(updatedUsers);
    toast({
      title: "User Deleted",
      description: `User account has been deleted.`,
      variant: "destructive"
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
    } else {
      setSelectedFileName(null);
    }
  };
  
  const handleImport = () => {
    if (!selectedFileName) {
        toast({ title: "No File Selected", description: "Please select a CSV file to import.", variant: "destructive" });
        return;
    }
    // Prototype action: Show a toast message.
    toast({
        title: "Import Started (Prototype)",
        description: `Simulating import for ${selectedFileName}. In a real app, this would be processed on the backend.`
    });
  };

  const handlePastedDataImport = () => {
      if (!pastedData.trim()) {
          toast({ title: "No Data", description: "Please paste data into the text area.", variant: "destructive" });
          return;
      }
      toast({
          title: "Import Started (Prototype)",
          description: "Simulating import for pasted data. This would be processed on the backend in a real application."
      });
      setPastedData("");
      setIsWizardOpen(false);
  };


  if (!isAuthenticated) {
    return (
      <div className="container mx-auto py-8">
        <PageHeader
          title="Admin Access"
          description="Enter the passcode to access administrative functions."
          icon={ShieldCheck}
        />
        <div className="flex justify-center items-center py-12">
          <Card className="w-full max-w-md shadow-xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl">Enter Admin Passcode</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasscodeSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="passcode">Admin Passcode</Label>
                  <Input
                    id="passcode"
                    type="password"
                    value={passcodeAttempt}
                    onChange={(e) => setPasscodeAttempt(e.target.value)}
                    maxLength={4}
                    placeholder="••••"
                    className="mt-1 text-center text-lg tracking-widest"
                  />
                </div>
                {authError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Authentication Failed</AlertTitle>
                    <AlertDescription>{authError}</AlertDescription>
                  </Alert>
                )}
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                  Unlock Admin Panel
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="Admin Panel"
        description="Manage users, data migration, and other administrative settings."
        icon={UserCog}
      />
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
                <UploadCloud className="mr-2 h-5 w-5" /> Data Migration & Bulk Import
            </CardTitle>
            <CardDescription>
                Import data from previous software. Use the CSV uploader for structured files or the data wizard for copy-paste operations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 border-2 border-dashed border-border rounded-lg space-y-4">
                <h3 className="font-semibold text-lg flex items-center"><FileUp className="mr-2 h-5 w-5"/>CSV File Import</h3>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="flex-1 w-full">
                        <Label htmlFor="import-file">Select CSV File</Label>
                        <Input id="import-file" type="file" accept=".csv" onChange={handleFileChange} className="mt-1"/>
                        {selectedFileName && <p className="text-xs text-muted-foreground mt-2">Selected file: {selectedFileName}</p>}
                    </div>
                    <Button onClick={handleImport} className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground">
                        Import from CSV
                    </Button>
                </div>
            </div>
             <div className="p-4 border-2 border-dashed border-border rounded-lg space-y-4">
                <h3 className="font-semibold text-lg flex items-center"><ClipboardPaste className="mr-2 h-5 w-5"/>Import Data Wizard</h3>
                 <p className="text-sm text-muted-foreground">
                    Copy data from your source (like a spreadsheet) and paste it into the wizard. Ensure the data is well-formatted.
                </p>
                <Dialog open={isWizardOpen} onOpenChange={setIsWizardOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="w-full sm:w-auto">
                            Launch Data Wizard
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-xl">
                        <DialogHeader>
                            <DialogTitle>Import Data Wizard</DialogTitle>
                            <DialogDescription>
                                Paste your data into the text box below. This tool is best for unstructured or semi-structured data that you can copy from another source.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                            <Textarea
                                placeholder="Paste your data here..."
                                value={pastedData}
                                onChange={(e) => setPastedData(e.target.value)}
                                className="h-64"
                            />
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsWizardOpen(false)}>Cancel</Button>
                            <Button onClick={handlePastedDataImport} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                                Import Pasted Data
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted-foreground">
                Note: This is a prototype feature. The import process is simulated and no data will be permanently stored.
            </p>
          </CardFooter>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1">
            <CardHeader>
                <CardTitle className="flex items-center">
                <PlusCircle className="mr-2 h-5 w-5" /> Create New User
                </CardTitle>
                <CardDescription>Add login credentials for a new user.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...newUserForm}>
                <form onSubmit={newUserForm.handleSubmit(handleCreateUser)} className="space-y-4">
                    <FormField
                    control={newUserForm.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>User Email</FormLabel>
                        <FormControl>
                            <Input type="email" placeholder="user@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={newUserForm.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={newUserForm.control}
                    name="confirmPassword"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Confirm Password</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                    Create User Account
                    </Button>
                </form>
                </Form>
                <Alert variant="destructive" className="mt-6 bg-destructive/10 border-destructive/30 text-destructive-foreground">
                    <AlertTriangle className="h-5 w-5"/>
                    <AlertTitle className="font-semibold">Security Warning</AlertTitle>
                    <AlertDescription className="text-xs">
                        This is a prototype. Passwords are stored in plain text in localStorage and are NOT secure. Do not use real credentials.
                    </AlertDescription>
                </Alert>
            </CardContent>
            </Card>

            <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle>Created Users</CardTitle>
                <CardDescription>List of user accounts created by the admin.</CardDescription>
            </CardHeader>
            <CardContent>
                {createdUsers.length === 0 ? (
                <p className="text-muted-foreground text-center py-6">No users created yet.</p>
                ) : (
                <div className="rounded-md border">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Password (Prototype)</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {createdUsers.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.email}</TableCell>
                            <TableCell className="text-muted-foreground italic">{user.password}</TableCell>
                            <TableCell>{format(user.createdAt, "PPP p")}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" className="hover:text-destructive" onClick={() => handleDeleteUser(user.id)}>
                                    <Trash2 className="h-4 w-4" />
                                    <span className="sr-only">Delete User</span>
                                </Button>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </div>
                )}
            </CardContent>
            <CardFooter>
                    <p className="text-xs text-muted-foreground">
                        Note: User management is currently stored in browser localStorage for prototype purposes only.
                    </p>
            </CardFooter>
            </Card>
        </div>
      </div>
    </div>
  );
}
