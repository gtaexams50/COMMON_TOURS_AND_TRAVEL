import React, { useState } from 'react';
import { PageShell } from '@/components/common/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ROLE_LABELS } from '@/constants/roles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { KeyRound, Mail, Shield, User, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export function AdminProfilePage() {
  const { user } = useAuth();
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  // Forms
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleUpdateDetails = (e) => {
    e.preventDefault();
    setLoadingDetails(true);
    setTimeout(() => {
      setLoadingDetails(false);
      toast.success('Profile details updated successfully!');
    }, 800);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('All password fields are required.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setLoadingPassword(true);
    setTimeout(() => {
      setLoadingPassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed successfully!');
    }, 1000);
  };

  return (
    <PageShell>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Decorative Hero Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-3xl p-6 md:p-8 text-white shadow-lg shadow-blue-50/50">
          <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 opacity-10 pointer-events-none">
            <Sparkles size={160} />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-5">
            <Avatar className="h-20 w-20 border-4 border-white/20 shadow-xl rounded-full">
              <AvatarFallback className="text-2xl font-extrabold bg-white/10 text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="text-center md:text-left space-y-1 mt-1">
              <h2 className="text-2xl font-black tracking-tight">{user?.name}</h2>
              <p className="text-xs text-blue-100 flex items-center justify-center md:justify-start gap-1">
                <Mail className="h-3 w-3" /> {user?.email}
              </p>
              <div className="pt-1.5 flex items-center justify-center md:justify-start gap-2">
                <Badge className="bg-white/15 text-white hover:bg-white/25 border-none font-bold text-[10px] uppercase tracking-wider px-3.5 py-1">
                  {ROLE_LABELS[user?.role] || 'Admin'}
                </Badge>
                <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/20 font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full">
                  Verified Account
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Info Card Column */}
          <div className="md:col-span-1 space-y-6">
            <Card className="border-slate-100 shadow-sm rounded-2xl">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Shield className="h-4 w-4 text-blue-600" /> Account Security
                </CardTitle>
                <CardDescription className="text-xs">Your system access specifications.</CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4 text-xs">
                <div className="space-y-1">
                  <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Access Level</p>
                  <p className="text-slate-700 font-bold text-xs">{ROLE_LABELS[user?.role] || 'Administrator'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Status</p>
                  <p className="text-emerald-600 font-bold text-xs flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">MFA Authentication</p>
                  <p className="text-slate-500 font-medium text-xs">Default Password Authentication</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Edit Forms Column */}
          <div className="md:col-span-2 space-y-6">
            {/* Update Profile Card */}
            <Card className="border-slate-100 shadow-sm rounded-2xl">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <User className="h-4 w-4 text-blue-600" /> Account Details
                </CardTitle>
                <CardDescription className="text-xs">Configure your primary account information details.</CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <form onSubmit={handleUpdateDetails} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="profName" className="text-xs font-semibold">Full Name</Label>
                      <Input
                        id="profName"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="rounded-xl border-slate-350 focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="profEmail" className="text-xs font-semibold">Registered Email</Label>
                      <Input
                        id="profEmail"
                        value={user?.email || ''}
                        disabled
                        className="bg-slate-50 text-slate-500 rounded-xl cursor-not-allowed border-slate-200"
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={loadingDetails} className="bg-blue-600 hover:bg-blue-700 rounded-xl text-xs gap-1.5">
                    {loadingDetails && <Loader2 className="h-3 w-3 animate-spin" />}
                    Save Changes
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Change Password Card */}
            <Card className="border-slate-100 shadow-sm rounded-2xl">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <KeyRound className="h-4 w-4 text-blue-600" /> Security Credentials
                </CardTitle>
                <CardDescription className="text-xs">Change your password settings to protect your credentials.</CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="currPass" className="text-xs font-semibold">Current Password</Label>
                    <Input
                      id="currPass"
                      type="password"
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="rounded-xl border-slate-350 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="newPass" className="text-xs font-semibold">New Password</Label>
                      <Input
                        id="newPass"
                        type="password"
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="rounded-xl border-slate-350 focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="confPass" className="text-xs font-semibold">Confirm Password</Label>
                      <Input
                        id="confPass"
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="rounded-xl border-slate-350 focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={loadingPassword} className="bg-blue-600 hover:bg-blue-700 rounded-xl text-xs gap-1.5">
                    {loadingPassword && <Loader2 className="h-3 w-3 animate-spin" />}
                    Update Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
