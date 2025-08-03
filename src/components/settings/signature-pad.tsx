
'use client';

import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';

export interface SignaturePadRef {
  getSignatureDataUrl: () => string | undefined;
  clear: () => void;
  isCanvasEmpty: () => boolean;
}

interface SignaturePadProps {
  initialDataUrl?: string;
  width?: number;
  height?: number;
}

const SignaturePad = forwardRef<SignaturePadRef, SignaturePadProps>(
  ({ initialDataUrl, width = 300, height = 150 }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);

    useEffect(() => {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#000000'; // Black ink for readability on white bg
          ctx.lineWidth = 2;
          setContext(ctx);
          
          if (initialDataUrl) {
            const image = new Image();
            image.onload = () => {
              ctx.clearRect(0, 0, width, height);
              ctx.drawImage(image, 0, 0);
            };
            image.src = initialDataUrl;
          }
        }
      }
    }, [initialDataUrl, width, height]);
    
    const isCanvasBlank = (): boolean => {
        if (!canvasRef.current) return true;
        const blank = document.createElement('canvas');
        blank.width = canvasRef.current.width;
        blank.height = canvasRef.current.height;
        return canvasRef.current.toDataURL() === blank.toDataURL();
    };

    useImperativeHandle(ref, () => ({
      getSignatureDataUrl: () => {
        if (canvasRef.current) {
          if (isCanvasBlank()) {
              return undefined;
          }
          return canvasRef.current.toDataURL('image/png');
        }
        return undefined;
      },
      clear: () => {
        if (canvasRef.current && context) {
          context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
      },
      isCanvasEmpty: isCanvasBlank
    }));

    const getCoordinates = (event: React.MouseEvent | React.TouchEvent) => {
        if (!canvasRef.current) return null;
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();

        let clientX, clientY;
        if (event.nativeEvent instanceof MouseEvent) {
            clientX = event.nativeEvent.clientX;
            clientY = event.nativeEvent.clientY;
        } else if (event.nativeEvent instanceof TouchEvent) {
            if (event.nativeEvent.touches.length === 0) return null;
            clientX = event.nativeEvent.touches[0].clientX;
            clientY = event.nativeEvent.touches[0].clientY;
        } else {
            return null;
        }
        
        return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const startDrawing = (event: React.MouseEvent | React.TouchEvent) => {
      event.preventDefault();
      if (!context) return;
      const coords = getCoordinates(event);
      if (!coords) return;
      context.beginPath();
      context.moveTo(coords.x, coords.y);
      setIsDrawing(true);
    };

    const draw = (event: React.MouseEvent | React.TouchEvent) => {
      event.preventDefault();
      if (!isDrawing || !context) return;
      const coords = getCoordinates(event);
      if (!coords) return;
      context.lineTo(coords.x, coords.y);
      context.stroke();
    };

    const stopDrawing = (event: React.MouseEvent | React.TouchEvent) => {
      event.preventDefault();
      if (!context) return;
      context.closePath();
      setIsDrawing(false);
    };

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="border rounded-md bg-white touch-none"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
    );
  }
);

SignaturePad.displayName = 'SignaturePad';

export { SignaturePad };
