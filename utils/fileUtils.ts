
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert file to base64'));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

export const getBase64Data = (base64String: string): string => {
  return base64String.split(',')[1];
};

export const extractLastFrameFromBlob = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(blob);
    
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous"; // Crucial for some contexts, though blob is local

    video.onloadedmetadata = () => {
      // Seek to almost the end (e.g., 0.1s before end to ensure we get a frame)
      // Sometimes seeking to exact duration fails if precision is off
      video.currentTime = Math.max(0, video.duration - 0.1);
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            reject(new Error("Could not get canvas context"));
            return;
        }
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const base64 = canvas.toDataURL('image/jpeg', 0.9);
        
        // Cleanup
        URL.revokeObjectURL(url);
        video.remove();
        canvas.remove();
        
        resolve(base64);
      } catch (e) {
        reject(e);
      }
    };

    video.onerror = (e) => {
      reject(new Error("Error loading video for frame extraction"));
    };
  });
};