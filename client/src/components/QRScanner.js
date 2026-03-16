import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QrScanner from 'qr-scanner';
import { FaCamera, FaTimes, FaQrcode } from 'react-icons/fa';

export default function QRScanner({ onScan, onClose }) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const videoRef = useRef(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (scanning) {
      startScanner();
    }
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop();
      }
    };
  }, [scanning]);

  const startScanner = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      scannerRef.current = new QrScanner(
        videoRef.current,
        (result) => {
          handleScan(result);
        },
        {
          onDecodeError: (error) => {
            console.log('QR Scan error:', error);
          },
          highlightScanRegion: true,
          highlightCodeOutline: true,
        }
      );

      await scannerRef.current.start();
    } catch (err) {
      setError('Camera access denied or not available');
      console.error('Scanner error:', err);
    }
  };

  const handleScan = (result) => {
    if (result) {
      scannerRef.current?.stop();
      onScan(result.data);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const result = await QrScanner.scanImage(file);
      onScan(result);
    } catch (err) {
      setError('No QR code found in image');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
      >
        <div className="relative w-full max-w-md">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute -top-12 right-0 text-white hover:text-gray-300"
          >
            <FaTimes size={24} />
          </button>

          {/* Scanner */}
          <div className="bg-black rounded-2xl overflow-hidden">
            {!scanning ? (
              <div className="p-8 text-center">
                <FaQrcode className="text-white text-6xl mx-auto mb-4" />
                <h3 className="text-white text-xl font-bold mb-4">
                  Scan QR Code to Unlock Bike
                </h3>
                <button
                  onClick={() => setScanning(true)}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold mb-3"
                >
                  <FaCamera className="inline mr-2" />
                  Start Camera
                </button>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <button className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold">
                    Upload QR Code Image
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative">
                <video
                  ref={videoRef}
                  className="w-full h-96 object-cover"
                />
                <div className="absolute inset-0 border-4 border-green-500 rounded-2xl m-8 pointer-events-none" />
                
                {/* Scanning overlay */}
                <div className="absolute inset-x-0 bottom-4 text-center">
                  <p className="text-white text-sm bg-black/50 inline-block px-4 py-2 rounded-full">
                    Align QR code within the frame
                  </p>
                </div>

                {/* Cancel button */}
                <button
                  onClick={() => setScanning(false)}
                  className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                >
                  <FaTimes />
                </button>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-500/10 border-t border-red-500">
                <p className="text-red-500 text-sm">{error}</p>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-4 text-center text-gray-400 text-sm">
            <p>Find the QR code on the bike's handlebar or frame</p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}