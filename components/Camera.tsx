import React, { useRef, useState, useEffect } from 'react';
import { Camera as CameraIcon, X, RefreshCw } from 'lucide-react';

interface CameraProps {
  onCapture: (imageSrc: string) => void;
  onCancel: () => void;
}

const Camera: React.FC<CameraProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access error:", err);
        setError("Unable to access camera.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        onCapture(canvas.toDataURL('image/jpeg', 0.8));
      }
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-academic-100 rounded-lg p-6">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={onCancel} className="px-4 py-2 bg-white border rounded">Cancel</button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black rounded-xl overflow-hidden flex flex-col">
      <div className="flex-1 relative overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="bg-academic-900 p-4 flex justify-between items-center">
        <button onClick={onCancel} className="p-2 text-white/70 hover:text-white">
          <span className="text-sm font-medium">Cancel</span>
        </button>
        <button 
          onClick={handleCapture}
          className="w-14 h-14 rounded-full border-4 border-white bg-white/20 hover:bg-white/40 transition flex items-center justify-center"
        >
          <div className="w-10 h-10 rounded-full bg-white"></div>
        </button>
        <div className="w-12"></div>
      </div>
    </div>
  );
};

export default Camera;
