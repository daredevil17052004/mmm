"use client"
import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useProfile } from "@/_providers/profile-provider";
import { updateProfile } from "@/_lib/profile-api";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import { toast } from 'sonner';

import {
  User,
  Building2,
  Settings,
  Camera,
  CreditCard,
  Crown,
  Zap,
  Users,
  Shield
} from "lucide-react";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("account");
  const { profile, isLoading, setProfile } = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: ""
  });
  const [isUpdating, setIsUpdating] = useState(false);

  // Initialize form data when profile loads
  useEffect(() => {
    if (profile) {
      setFormData({ name: profile.name || "" });
    }
  }, [profile]);

  // Use profile data from context
  const userData = {
    name: profile?.name || "User",
    email: profile?.email || "",
    plan_type: profile?.plan_type || "Free",
    credits: profile?.credits || 0,
    global_role: profile?.global_role || "User",
    birthdate: profile?.birthdate || "00-00-0000",
    gender: profile?.gender || "NA",
  };

  // Compute disabled state once (after userData is defined)
  const isSaveDisabled =
    isUpdating ||
    !formData.name.trim() ||
    formData.name === userData.name;

  const handleEdit = () => {
    setIsEditing(true);
    setFormData({ name: profile?.name || "" });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({ name: profile?.name || "" });
  };

  const handleSave = async () => {
    if (!formData.name.trim()) return;

    try {
      setIsUpdating(true);
      await updateProfile({ name: formData.name });

      // Update local state immediately for instant UI update
      setIsEditing(false);
      setProfile((prev) => ({
        ...prev!,
        name: formData.name,
      }));


      // Show success toast
      toast.success("Profile updated");
    } catch (error) {
      console.error("Failed to update profile:", error);

      // Show error toast
      toast.error("Update failed", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="min-h-full bg-black">
      {/* Brand gradient bottom border */}
      <div
        className="fixed bottom-0 left-0 right-0 h-1 z-50"
        style={{
          background: "linear-gradient(to right, #CC3B3B, #AA378C, #65ADE0)"
        }}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList
            className="
    grid w-full grid-cols-3 
    bg-zinc-800/60 border border-zinc-700/50 
    h-auto rounded-full 
    backdrop-blur-sm
    space-x-1
  "
          >
            <TabsTrigger
              value="account"
              className="
      cursor-pointer 
      data-[state=active]:bg-black 
      data-[state=active]:text-white
      hover:bg-white/10
      text-white/70 
      rounded-full 
      flex items-center justify-center 
      gap-2 
      transition-all 
      py-3 px-4
    "
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Account</span>
            </TabsTrigger>

            <TabsTrigger
              value="organization"
              className="
      cursor-pointer 
      data-[state=active]:bg-black 
      data-[state=active]:text-white
      hover:bg-white/10
      text-white/70 
      rounded-full 
      flex items-center justify-center 
      gap-2 
      transition-all 
      py-3 px-4
    "
            >
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Organization</span>
            </TabsTrigger>

            <TabsTrigger
              value="settings"
              className="
      cursor-pointer 
      data-[state=active]:bg-black 
      data-[state=active]:text-white
      hover:bg-white/10
      text-white/70 
      rounded-full 
      flex items-center justify-center 
      gap-2 
      transition-all 
      py-3 px-4
    "
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>


          {/* Tab Content Container */}
          {/* outer relative keeps absolute panels constrained to this box */}
          <div className="relative min-h-[600px]">
            {/* Account Tab */}
            <div
              className={`absolute inset-0 w-full ${activeTab === "account"
                ? "transition-all duration-300 ease-out transform-gpu will-change-transform opacity-100 translate-y-0 scale-100 z-20 pointer-events-auto"
                : "opacity-0 translate-y-4 scale-100 z-10 pointer-events-none"
                } space-y-6`}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Information Card */}
                <Card className="bg-zinc-900/60 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2 text-white">
                      <User className="h-5 w-5 text-[#AA378C]" />
                      Personal Information
                    </CardTitle>
                    <CardDescription className="text-zinc-400">Update your personal details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Avatar Section */}
                    <div className="flex items-center gap-4">
                      <div className="relative group">
                        <Avatar className="h-16 w-16 border-2 border-border/40">
                          <AvatarImage src="/avatar-placeholder.png" />
                          <AvatarFallback className="bg-gradient-to-br from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] text-white text-lg">
                            {userData.name?.charAt(0)?.toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <button className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                          <Camera className="h-4 w-4 text-white" />
                        </button>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Profile Photo</p>
                        <p className="text-xs text-muted-foreground">JPG, PNG. Max 2MB</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-zinc-300">Full Name</Label>
                      <Input
                        id="name"
                        value={isEditing ? formData.name : userData.name}
                        onChange={(e) => setFormData({ name: e.target.value })}
                        placeholder="John Doe"
                        className="bg-zinc-800/80 border-zinc-700/50 text-white rounded-full px-4 h-11 focus:outline-none focus:ring-0 cursor-pointer"
                        disabled={!isEditing}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-zinc-300">Email Address</Label>
                      <div className="relative">
                        <Input
                          id="email"
                          type="email"
                          defaultValue={userData.email}
                          className="pl-11 bg-zinc-800/80 border-zinc-700/50 text-white rounded-full px-4 h-11 focus:outline-none focus:ring-0 cursor-pointer"
                          disabled
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="gender" className="text-zinc-300">Gender</Label>
                        <Input
                          id="gender"
                          defaultValue={userData.gender}
                          placeholder="Gender"
                          className="bg-zinc-800/80 border-zinc-700/50 text-white rounded-full px-4 h-11 focus:outline-none focus:ring-0 cursor-pointer"
                          disabled
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="birthdate" className="text-zinc-300">Birthdate</Label>
                        <Input
                          id="birthdate"
                          type="date"
                          defaultValue={userData.birthdate}
                          className="bg-zinc-800/80 border-zinc-700/50 text-white rounded-full px-4 h-11 focus:outline-none focus:ring-0 cursor-pointer"
                          disabled
                        />
                      </div>
                    </div>
                    <div className="w-full">
                      {isEditing ? (
                        <div className="flex gap-3">
                          {/* Cancel button */}
                          <div className="relative flex-1 group">


                            <Button
                              onClick={handleCancel}
                              disabled={isUpdating}
                              variant="outline" className="relative w-full h-11 border-zinc-600/50 text-white bg-none hover:bg-zinc-800/50 rounded-full cursor-pointer font-medium"
                            >
                              Cancel
                            </Button>
                          </div>

                          {/* Save button */}
                          <div
                            className={`relative flex-1 ${isSaveDisabled ? 'pointer-events-none opacity-50' : 'group'
                              }`}
                          >
                            <div
                              className={`absolute inset-0 rounded-full transition-all duration-300
            ${isSaveDisabled
                                  ? 'bg-zinc-700'
                                  : 'bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] opacity-0 group-hover:opacity-100'
                                }`}
                            />
                            <div
                              className={`absolute inset-[2px] rounded-full transition-all duration-300
            ${isSaveDisabled
                                  ? 'bg-zinc-800'
                                  : 'bg-white group-hover:bg-black'
                                }`}
                            />

                            <Button
                              onClick={handleSave}
                              disabled={isSaveDisabled}
                              className={`
            relative w-full h-11 font-medium rounded-full z-10
            ${isSaveDisabled
                                  ? 'bg-transparent text-white/40 cursor-not-allowed'
                                  : 'bg-transparent text-black hover:bg-transparent group-hover:text-white cursor-pointer'
                                }
          `}
                            >
                              {isUpdating ? 'Saving...' : 'Save Changes'}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        /* Single button → keep gradient wrapper */
                        <div className="relative w-full group">
                          <div className="absolute inset-0 bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300" />
                          <div className="absolute inset-[2px] bg-white rounded-full group-hover:bg-black transition-all duration-300" />

                          <Button
                            onClick={handleEdit}
                            className="relative w-full h-11 bg-transparent text-black font-medium hover:bg-transparent z-10 rounded-full group-hover:text-white cursor-pointer"
                          >
                            Edit Profile
                          </Button>
                        </div>
                      )}
                    </div>

                  </CardContent>
                </Card>

                {/* Subscription & Credits Card */}
                <Card className="bg-zinc-900/60 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-lg text-white flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-[#AA378C]" />
                      Subscription & Credits
                    </CardTitle>
                    <CardDescription className="text-zinc-400">Manage your plan and credits</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-zinc-700/30 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Current Plan</p>
                        <p className="text-zinc-400 text-sm">{userData.plan_type}</p>
                      </div>
                      <Badge className="bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] text-white border-0">
                        {userData.plan_type === "Pro" ? (
                          <Crown className="h-3 w-3 mr-1" />
                        ) : (
                          <Zap className="h-3 w-3 mr-1" />
                        )}
                        {userData.plan_type}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-zinc-700/30 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Available Credits</p>
                        <p className="text-zinc-400 text-sm">Use for AI features</p>
                      </div>
                      <span className="text- font-bold text-white">{userData.credits}</span>
                    </div>

                    <div className="relative w-full group">
                      <div className="absolute inset-0 bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] rounded-full transition-all duration-300"></div>
                      <div className="absolute inset-[2px] bg-black rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                      <Button
                        className="relative w-full h-11 bg-transparent text-white font-medium cursor-pointer transition-all duration-300 border-0 hover:bg-transparent group-hover:text-white z-10"
                      >
                        Upgrade Plan
                      </Button>
                    </div>
                    <Button variant="outline" className="w-full h-11 border-zinc-600/50 text-white hover:bg-zinc-800/50 rounded-full cursor-pointer font-medium">
                      Purchase Credits
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Organization Tab */}
            <div
              className={`absolute inset-0 w-full ${activeTab === "organization"
                ? "transition-all duration-300 ease-out transform-gpu will-change-transform opacity-100 translate-y-0 scale-100 z-20 pointer-events-auto"
                : "opacity-0 translate-y-4 scale-100 z-10 pointer-events-none"
                } space-y-6`}
            >
              {/* Organization Details Card */}
              <Card className="bg-zinc-900/60 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-[#AA378C]" />
                    Organization Details
                  </CardTitle>
                  <CardDescription className="text-zinc-400">Manage your organization information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="org-name" className="text-zinc-300">Organization Name</Label>
                      <Input
                        id="org-name"
                        defaultValue="testing"
                        placeholder="Your Company"
                        className="bg-zinc-800/80 border-zinc-700/50 text-white rounded-full px-4 h-11 focus:outline-none focus:ring-0 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="org-role" className="text-zinc-300">Your Role</Label>
                      <Input
                        id="org-role"
                        defaultValue={userData.global_role}
                        placeholder="Admin, Member, etc."
                        className="bg-zinc-800/80 border-zinc-700/50 text-white rounded-full px-4 h-11 focus:outline-none focus:ring-0 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="relative w-full group">
                    <div className="absolute inset-0 bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                    <div className="absolute inset-[2px] bg-white rounded-full group-hover:bg-black transition-all duration-300"></div>
                    <Button
                      className="relative w-full h-11 bg-transparent text-black font-medium cursor-pointer transition-all duration-300 border-0 hover:bg-transparent group-hover:text-white z-10"
                    >
                      Update Organization
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Team Members Card */}
              <Card className="bg-zinc-900/60 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#AA378C]" />
                    Team Members
                  </CardTitle>
                  <CardDescription className="text-zinc-400">Invite and manage team members</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Enter email address"
                      className="flex-1 bg-zinc-800/80 border-zinc-700/50 text-white rounded-full px-4 h-11 focus:outline-none focus:ring-0 cursor-pointer"
                    />
                    <div className="relative group">
                      <div className="absolute inset-0 bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                      <div className="absolute inset-[2px] bg-white rounded-full group-hover:bg-black transition-all duration-300"></div>
                      <Button
                        className="relative h-11 bg-transparent text-black font-medium cursor-pointer transition-all duration-300 border-0 hover:bg-transparent group-hover:text-white z-10 px-6"
                      >
                        Invite
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-gradient-to-br from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] text-white text-sm">
                            {userData.name?.charAt(0)?.toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-foreground text-sm font-medium">{userData.name || "You"}</p>
                          <p className="text-muted-foreground text-xs">{userData.email}</p>
                        </div>
                      </div>
                      <Badge className="bg-[#AA378C] text-white border-0">Admin</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Settings Tab */}
            <div
              className={`absolute inset-0 w-full ${activeTab === "settings"
                ? "transition-all duration-300 ease-out transform-gpu will-change-transform opacity-100 translate-y-0 scale-100 z-20 pointer-events-auto"
                : "opacity-0 translate-y-4 scale-100 z-10 pointer-events-none"
                } space-y-6`}
            >
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                {/* Privacy & Security Card */}
                <Card className="bg-zinc-900/60 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-lg text-white flex items-center gap-2">
                      <Shield className="h-5 w-5 text-[#AA378C]" />
                      Privacy & Security
                    </CardTitle>
                    <CardDescription className="text-zinc-400">Manage your privacy settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium">Change Your Account Password</p>
                        <p className="text-xs text-zinc-400">Update your password for security</p>
                      </div>
                      <div className="relative group">
                        <div className="absolute inset-0 bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                        <div className="absolute inset-[2px] bg-white rounded-full group-hover:bg-black transition-all duration-300"></div>
                        <Button
                          className="relative h-11 bg-transparent text-black font-medium cursor-pointer transition-all duration-300 border-0 hover:bg-transparent group-hover:text-white z-10 px-6"
                        >
                          Change Password
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Danger Zone */}
              <Card className="bg-zinc-900/60 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg text-destructive">Danger Zone</CardTitle>
                  <CardDescription className="text-zinc-400">Irreversible actions for your account</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full h-11 bg-red-600 hover:bg-red-700 text-white rounded-full cursor-pointer font-medium">
                    Delete Account
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </Tabs>
      </main>
    </div>
  );
};

export default Profile;
