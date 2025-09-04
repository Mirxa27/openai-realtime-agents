'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@radix-ui/react-tabs';
import { Settings, Key, Database, Users, FileText, Palette } from 'lucide-react';
import { EnvironmentConfig } from '@/components/admin/environment-config';
import { AIProviderConfig } from '@/components/admin/ai-provider-config';
import { Card } from '@/components/ui/card';

const tabs = [
  { value: 'env', label: 'Environment', icon: Settings },
  { value: 'ai', label: 'AI Providers', icon: Key },
  { value: 'database', label: 'Database', icon: Database },
  { value: 'users', label: 'Users', icon: Users },
  { value: 'content', label: 'Content', icon: FileText },
  { value: 'branding', label: 'Branding', icon: Palette },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('env');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">System Administration</h2>
        <p className="text-white/70">Manage your Newomen platform configuration</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="glass rounded-lg p-1 flex gap-1">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="flex items-center gap-2 px-4 py-2 rounded-md transition-all data-[state=active]:bg-white/20"
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="mt-6">
          <TabsContent value="env">
            <EnvironmentConfig />
          </TabsContent>

          <TabsContent value="ai">
            <AIProviderConfig />
          </TabsContent>

          <TabsContent value="database">
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">Database Management</h3>
              <p className="text-white/70">Database backup and migration tools coming soon...</p>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">User Management</h3>
              <p className="text-white/70">User administration features coming soon...</p>
            </Card>
          </TabsContent>

          <TabsContent value="content">
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">Content Management</h3>
              <p className="text-white/70">Assessment and content creation tools coming soon...</p>
            </Card>
          </TabsContent>

          <TabsContent value="branding">
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">Branding & Customization</h3>
              <p className="text-white/70">Logo and branding customization coming soon...</p>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}