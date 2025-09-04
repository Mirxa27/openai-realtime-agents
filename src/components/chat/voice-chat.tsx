'use client';

import { useState, useEffect, useRef } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { NewomenRealtimeAgent } from '@/lib/ai/realtime-agent';
import { cn } from '@/lib/utils/cn';
import { motion, AnimatePresence } from 'framer-motion';

interface VoiceChatProps {
  userId: string;
  userProfile: any;
  onSessionEnd?: (duration: number) => void;
}

export function VoiceChat({ userId, userProfile, onSessionEnd }: VoiceChatProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const agentRef = useRef<NewomenRealtimeAgent | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      disconnectSession();
    };
  }, []);

  const startSession = async () => {
    try {
      setIsConnecting(true);
      setError(null);

      // Get ephemeral token
      const response = await fetch('/api/realtime/token', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to get session token');
      }

      const { token } = await response.json();

      // Create and connect agent
      const agent = new NewomenRealtimeAgent({
        userId,
        userProfile,
        language: userProfile?.language_preference || 'en',
        culturalContext: userProfile?.cultural_preference || 'global',
      });

      await agent.connect(token);
      
      agentRef.current = agent;
      setIsConnected(true);
      setIsConnecting(false);

      // Start duration timer
      const startTime = Date.now();
      timerRef.current = setInterval(() => {
        setSessionDuration(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);

    } catch (err) {
      console.error('Failed to start voice session:', err);
      setError('Failed to connect. Please try again.');
      setIsConnecting(false);
    }
  };

  const disconnectSession = async () => {
    if (agentRef.current) {
      await agentRef.current.disconnect();
      agentRef.current = null;
    }
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setIsConnected(false);
    
    if (sessionDuration > 0 && onSessionEnd) {
      onSessionEnd(sessionDuration);
    }
  };

  const toggleMute = () => {
    if (agentRef.current?.getSession()) {
      // Toggle mute in the session
      setIsMuted(!isMuted);
      // Implementation would depend on the actual RealtimeSession API
    }
  };

  const toggleSpeaker = () => {
    if (agentRef.current?.getSession()) {
      // Toggle speaker in the session
      setSpeakerEnabled(!speakerEnabled);
      // Implementation would depend on the actual RealtimeSession API
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="relative overflow-hidden">
      <div className="p-8 space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Voice Conversation</h2>
          <p className="text-muted-foreground">
            {isConnected 
              ? "NewMe is listening..." 
              : "Start a voice conversation with NewMe"}
          </p>
        </div>

        {/* Voice Visualizer */}
        <div className="relative h-32 flex items-center justify-center">
          <AnimatePresence>
            {isConnected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="relative">
                  {/* Pulsing circles for voice activity */}
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 0.2, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute inset-0 w-24 h-24 rounded-full bg-primary"
                  />
                  <motion.div
                    animate={{
                      scale: [1, 1.4, 1],
                      opacity: [0.3, 0.1, 0.3],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.2
                    }}
                    className="absolute inset-0 w-24 h-24 rounded-full bg-primary"
                  />
                  <div className="relative w-24 h-24 rounded-full glass flex items-center justify-center">
                    <Mic className="w-8 h-8" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Duration Display */}
        {isConnected && (
          <div className="text-center">
            <p className="text-3xl font-mono">{formatDuration(sessionDuration)}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="text-center text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex justify-center gap-4">
          {!isConnected ? (
            <Button
              size="lg"
              onClick={startSession}
              disabled={isConnecting}
              className="gap-2"
            >
              <Phone className="w-5 h-5" />
              {isConnecting ? 'Connecting...' : 'Start Voice Chat'}
            </Button>
          ) : (
            <>
              <Button
                size="icon"
                variant="outline"
                onClick={toggleMute}
                className={cn(isMuted && "bg-destructive/20")}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </Button>
              
              <Button
                size="lg"
                variant="destructive"
                onClick={disconnectSession}
                className="gap-2"
              >
                <PhoneOff className="w-5 h-5" />
                End Call
              </Button>
              
              <Button
                size="icon"
                variant="outline"
                onClick={toggleSpeaker}
                className={cn(!speakerEnabled && "bg-destructive/20")}
              >
                {speakerEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}