import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision';
import { GestureType, HandPosition } from '../types';

interface HandControllerProps {
  onGestureChange: (gesture: GestureType) => void;
  onPositionChange: (pos: HandPosition) => void;
  onCameraStatus: (ready: boolean) => void;
}

const HandController: React.FC<HandControllerProps> = ({ 
  onGestureChange, 
  onPositionChange,
  onCameraStatus 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [recognizer, setRecognizer] = useState<GestureRecognizer | null>(null);
  const requestRef = useRef<number>();

  useEffect(() => {
    const initMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        const gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setRecognizer(gestureRecognizer);
      } catch (error) {
        console.error("Error initializing MediaPipe:", error);
      }
    };

    initMediaPipe();
  }, []);

  useEffect(() => {
    if (!recognizer || !videoRef.current) return;

    const enableCam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener('loadeddata', predict);
          onCameraStatus(true);
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        onCameraStatus(false);
      }
    };

    enableCam();

    let lastVideoTime = -1;
    let lastTimestamp = 0; // Monotonic timestamp tracker

    const predict = async () => {
      if (videoRef.current && recognizer) {
        const video = videoRef.current;
        
        // Ensure video is ready and playing before attempting recognition
        if (video.readyState >= 2 && 
            video.currentTime !== lastVideoTime && 
            !video.paused && 
            !video.ended) {
          
          lastVideoTime = video.currentTime;

          // Ensure strictly increasing timestamp to satisfy MediaPipe VIDEO mode requirements
          const nowInMs = Date.now();
          const timestamp = nowInMs > lastTimestamp ? nowInMs : lastTimestamp + 1;
          lastTimestamp = timestamp;

          try {
            const gestureRecognitionResult = recognizer.recognizeForVideo(video, timestamp);

            // Process Gesture
            if (gestureRecognitionResult.gestures.length > 0) {
              const categoryName = gestureRecognitionResult.gestures[0][0].categoryName;
              
              let detectedGesture: GestureType = 'None';
              
              if (categoryName === 'Closed_Fist') detectedGesture = 'Closed_Fist';
              else if (categoryName === 'Open_Palm') detectedGesture = 'Open_Palm';
              else if (categoryName === 'Victory') detectedGesture = 'Victory';
              else if (categoryName === 'ILoveYou' || categoryName === 'Thumb_Up') detectedGesture = 'Il_V';
              
              onGestureChange(detectedGesture);
            } else {
               onGestureChange('None');
            }

            // Process Position
            if (gestureRecognitionResult.landmarks.length > 0) {
              const landmarks = gestureRecognitionResult.landmarks[0];
              // Normalize coordinates
              const x = (1 - landmarks[9].x) * 2 - 1; 
              const y = -(landmarks[9].y * 2 - 1); 
              const z = landmarks[9].z * 5; 

              onPositionChange({ x, y, z });
            }
          } catch (error) {
            // Catch MediaPipe graph errors (like timestamp mismatch) to prevent app crash
            // These can happen occasionally due to timing jitters
            // console.warn("MediaPipe Frame Error", error);
          }
        }
        requestRef.current = requestAnimationFrame(predict);
      }
    };

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [recognizer, onGestureChange, onPositionChange]);

  return (
    <video 
      ref={videoRef} 
      autoPlay 
      playsInline 
      muted
      className="fixed bottom-4 right-4 w-32 h-24 object-cover opacity-30 rounded-lg z-50 pointer-events-none transform scale-x-[-1]"
      style={{ display: 'block' }} 
    />
  );
};

export default HandController;