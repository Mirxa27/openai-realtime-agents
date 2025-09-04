'use client';

import { useState, useEffect } from 'react';
import { Save, RefreshCw, Plus, Trash2, Eye, EyeOff, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/client';

interface EnvVariable {
  key: string;
  value: string;
  category: string;
  description: string;
  isEncrypted: boolean;
  isNew?: boolean;
}

const categories = [
  { id: 'database', name: 'Database', icon: '🗄️' },
  { id: 'ai', name: 'AI Providers', icon: '🤖' },
  { id: 'payments', name: 'Payments', icon: '💳' },
  { id: 'email', name: 'Email', icon: '📧' },
  { id: 'branding', name: 'Site Branding', icon: '🎨' },
  { id: 'other', name: 'Other Services', icon: '⚙️' },
];

const defaultVariables: EnvVariable[] = [
  // Database
  { key: 'NEXT_PUBLIC_SUPABASE_URL', value: '', category: 'database', description: 'Supabase project URL', isEncrypted: false },
  { key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', value: '', category: 'database', description: 'Supabase anonymous key', isEncrypted: false },
  { key: 'SUPABASE_SERVICE_ROLE_KEY', value: '', category: 'database', description: 'Supabase service role key', isEncrypted: true },
  
  // AI Providers
  { key: 'OPENAI_API_KEY', value: '', category: 'ai', description: 'OpenAI API key for GPT and Realtime API', isEncrypted: true },
  { key: 'GEMINI_API_KEY', value: '', category: 'ai', description: 'Google Gemini API key', isEncrypted: true },
  { key: 'ELEVENLABS_API_KEY', value: '', category: 'ai', description: 'ElevenLabs API key for voice synthesis', isEncrypted: true },
  { key: 'DEEPGRAM_API_KEY', value: '', category: 'ai', description: 'Deepgram API key for speech recognition', isEncrypted: true },
  { key: 'HUME_API_KEY', value: '', category: 'ai', description: 'Hume AI API key for emotion detection', isEncrypted: true },
  { key: 'LIVEKIT_API_KEY', value: '', category: 'ai', description: 'LiveKit API key for WebRTC', isEncrypted: true },
  
  // Payments
  { key: 'NEXT_PUBLIC_PAYPAL_CLIENT_ID', value: '', category: 'payments', description: 'PayPal client ID', isEncrypted: false },
  { key: 'PAYPAL_CLIENT_SECRET', value: '', category: 'payments', description: 'PayPal client secret', isEncrypted: true },
  
  // Email
  { key: 'SMTP_HOST', value: '', category: 'email', description: 'SMTP server host', isEncrypted: false },
  { key: 'SMTP_PORT', value: '', category: 'email', description: 'SMTP server port', isEncrypted: false },
  { key: 'SMTP_USER', value: '', category: 'email', description: 'SMTP username', isEncrypted: false },
  { key: 'SMTP_PASS', value: '', category: 'email', description: 'SMTP password', isEncrypted: true },
  
  // Branding
  { key: 'NEXT_PUBLIC_APP_NAME', value: 'Newomen', category: 'branding', description: 'Application name', isEncrypted: false },
  { key: 'NEXT_PUBLIC_APP_URL', value: '', category: 'branding', description: 'Application URL', isEncrypted: false },
];

export function EnvironmentConfig() {
  const [variables, setVariables] = useState<EnvVariable[]>(defaultVariables);
  const [showValues, setShowValues] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from('admin_config')
        .select('*')
        .order('category', { ascending: true });

      if (data) {
        const configMap = new Map(data.map(item => [item.key, item]));
        const updatedVars = variables.map(v => {
          const config = configMap.get(v.key);
          if (config) {
            return {
              ...v,
              value: config.value || '',
              description: config.description || v.description,
              isEncrypted: config.is_encrypted,
            };
          }
          return v;
        });
        setVariables(updatedVars);
      }
    } catch (error) {
      console.error('Failed to load config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVariableChange = (key: string, value: string) => {
    setVariables(vars => vars.map(v => v.key === key ? { ...v, value } : v));
    setHasChanges(true);
  };

  const handleAddVariable = (category: string) => {
    const newVar: EnvVariable = {
      key: '',
      value: '',
      category,
      description: '',
      isEncrypted: true,
      isNew: true,
    };
    setVariables([...variables, newVar]);
    setHasChanges(true);
  };

  const handleRemoveVariable = (key: string) => {
    setVariables(vars => vars.filter(v => v.key !== key));
    setHasChanges(true);
  };

  const saveConfig = async () => {
    setIsSaving(true);
    try {
      // Save to database
      for (const variable of variables) {
        if (variable.key) {
          await supabase.from('admin_config').upsert({
            key: variable.key,
            value: variable.value,
            category: variable.category,
            description: variable.description,
            is_encrypted: variable.isEncrypted,
          });
        }
      }

      // Create backup
      await supabase.from('env_backups').insert({
        snapshot: variables.reduce((acc, v) => ({ ...acc, [v.key]: v.value }), {}),
      });

      // If we have Vercel integration, update there too
      // This would require Vercel API token and project details
      // await updateVercelEnv(variables);

      setHasChanges(false);
      alert('Configuration saved successfully!');
    } catch (error) {
      console.error('Failed to save config:', error);
      alert('Failed to save configuration');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleShowValue = (key: string) => {
    setShowValues(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span className="ml-2">Loading configuration...</span>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-6 h-6" />
            Environment Variables
          </CardTitle>
          <CardDescription>
            Manage your application environment variables. Changes will be applied after redeployment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {categories.map(category => {
              const categoryVars = variables.filter(v => v.category === category.id);
              
              return (
                <div key={category.id} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <span>{category.icon}</span>
                      {category.name}
                    </h3>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAddVariable(category.id)}
                      className="gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Variable
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {categoryVars.map((variable) => (
                      <div key={variable.key} className="glass rounded-lg p-4 space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={variable.key}
                                onChange={(e) => {
                                  if (variable.isNew) {
                                    const oldKey = variable.key;
                                    setVariables(vars => vars.map(v => 
                                      v.key === oldKey ? { ...v, key: e.target.value } : v
                                    ));
                                    setHasChanges(true);
                                  }
                                }}
                                placeholder="VARIABLE_NAME"
                                className="font-mono text-sm bg-transparent border-none focus:outline-none"
                                readOnly={!variable.isNew}
                              />
                              {variable.isEncrypted && (
                                <Shield className="w-4 h-4 text-primary" />
                              )}
                            </div>
                            <p className="text-sm text-white/60 mt-1">{variable.description}</p>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleRemoveVariable(variable.key)}
                            className="ml-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <input
                            type={showValues[variable.key] ? 'text' : 'password'}
                            value={variable.value}
                            onChange={(e) => handleVariableChange(variable.key, e.target.value)}
                            placeholder={variable.isEncrypted ? '••••••••' : 'Enter value'}
                            className="glass-input flex-1 font-mono text-sm"
                          />
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => toggleShowValue(variable.key)}
                          >
                            {showValues[variable.key] ? 
                              <EyeOff className="w-4 h-4" /> : 
                              <Eye className="w-4 h-4" />
                            }
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="mt-8 flex items-center justify-between">
            <div className="text-sm text-white/60">
              {hasChanges && 'You have unsaved changes'}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={loadConfig}
                disabled={isSaving}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Reload
              </Button>
              <Button
                onClick={saveConfig}
                disabled={!hasChanges || isSaving}
                className="gap-2"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Deployment</CardTitle>
          <CardDescription>
            After saving changes, you may need to redeploy your application for them to take effect.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" disabled>
            Trigger Redeployment (Coming Soon)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}