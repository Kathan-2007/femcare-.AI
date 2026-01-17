/**
 * Camera Component - Capture food photos for ML analysis
 * Supports both web camera and file upload
 */

import React, { useRef, useState, useEffect } from 'react';
import { X, Camera, Upload } from 'lucide-react';
import { detectFoodFromImage, type FoodDetectionResult } from '../../utils/foodAnalysis';
import '../styles/Camera.css';

interface CameraModalProps {
    isOpen: boolean;
    onClose: () => void;
    onFoodDetected: (food: FoodDetectionResult) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({ isOpen, onClose, onFoodDetected }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [cameraActive, setCameraActive] = useState(false);
    const [isCaptured, setIsCaptured] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [cameraError, setCameraError] = useState('');

    useEffect(() => {
        if (isOpen && cameraActive) {
            startCamera();
        }
        return () => {
            if (videoRef.current?.srcObject) {
                const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
                tracks.forEach(track => track.stop());
            }
        };
    }, [isOpen, cameraActive]);

    const startCamera = async () => {
        try {
            setCameraError('');
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (error) {
            setCameraError('Unable to access camera. Please check permissions.');
            setCameraActive(false);
        }
    };

    const capturePhoto = async () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            if (context) {
                context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
                setIsCaptured(true);
            }
        }
    };

    const retakePhoto = () => {
        setIsCaptured(false);
    };

    const analyzePhoto = async () => {
        if (canvasRef.current) {
            setIsAnalyzing(true);
            try {
                const blob = await new Promise<Blob>((resolve) => {
                    canvasRef.current?.toBlob((blob) => resolve(blob!), 'image/jpeg');
                });

                const result = await detectFoodFromImage(blob);
                onFoodDetected(result);
                onClose();
            } catch (error) {
                console.error('Error analyzing food image:', error);
            } finally {
                setIsAnalyzing(false);
            }
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && canvasRef.current) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const img = new Image();
                img.onload = async () => {
                    const context = canvasRef.current?.getContext('2d');
                    if (context && canvasRef.current) {
                        canvasRef.current.width = img.width;
                        canvasRef.current.height = img.height;
                        context.drawImage(img, 0, 0);
                        setIsCaptured(true);
                    }
                };
                img.src = e.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="camera-modal-overlay">
            <div className="camera-modal-content">
                <div className="camera-header">
                    <h2>📸 Capture Your Meal</h2>
                    <button onClick={onClose} className="close-button">
                        <X size={24} />
                    </button>
                </div>

                <div className="camera-body">
                    {!cameraActive ? (
                        <div className="camera-options">
                            <button
                                className="camera-option-btn camera-btn"
                                onClick={() => setCameraActive(true)}
                            >
                                <Camera size={40} />
                                <span>Use Camera</span>
                            </button>
                            <button
                                className="camera-option-btn upload-btn"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload size={40} />
                                <span>Upload Photo</span>
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                style={{ display: 'none' }}
                            />
                        </div>
                    ) : (
                        <>
                            {cameraError && <div className="camera-error">{cameraError}</div>}
                            {!isCaptured ? (
                                <div className="camera-capture">
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        className="video-stream"
                                    />
                                    <button
                                        className="capture-btn"
                                        onClick={capturePhoto}
                                    >
                                        <Camera size={24} /> Capture
                                    </button>
                                </div>
                            ) : (
                                <div className="photo-preview">
                                    <canvas
                                        ref={canvasRef}
                                        className="preview-canvas"
                                    />
                                    <div className="photo-actions">
                                        <button
                                            className="action-btn retake-btn"
                                            onClick={retakePhoto}
                                            disabled={isAnalyzing}
                                        >
                                            Retake
                                        </button>
                                        <button
                                            className="action-btn analyze-btn"
                                            onClick={analyzePhoto}
                                            disabled={isAnalyzing}
                                        >
                                            {isAnalyzing ? 'Analyzing...' : 'Analyze Food'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
