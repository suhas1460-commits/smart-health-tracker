import { useState, useEffect, useRef } from 'react';

const useSensors = () => {
  const [motionData, setMotionData] = useState({
    acceleration: { x: 0, y: 0, z: 0 },
    rotationRate: { alpha: 0, beta: 0, gamma: 0 }
  });
  const [steps, setSteps] = useState(0);
  const [activityState, setActivityState] = useState('still'); // still, walking, running
  const [isSupported, setIsSupported] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const prevMagnitudeRef = useRef(0);
  const stepThresholdRef = useRef(12);
  const lastStepTimeRef = useRef(0);
  const simulationRef = useRef(null);

  useEffect(() => {
    const hasMotion = 'DeviceMotionEvent' in window;
    setIsSupported(hasMotion);

    if (!hasMotion) {
      // Desktop fallback: simulate sensor data
      startSimulation();
      return () => {
        if (simulationRef.current) clearInterval(simulationRef.current);
      };
    }

    return () => {};
  }, []);

  const startSimulation = () => {
    let simSteps = 0;
    simulationRef.current = setInterval(() => {
      const ax = (Math.random() - 0.5) * 4;
      const ay = (Math.random() - 0.5) * 4;
      const az = 9.8 + (Math.random() - 0.5) * 3;
      
      const magnitude = Math.sqrt(ax * ax + ay * ay + az * az);
      
      setMotionData({
        acceleration: {
          x: parseFloat(ax.toFixed(2)),
          y: parseFloat(ay.toFixed(2)),
          z: parseFloat(az.toFixed(2))
        },
        rotationRate: {
          alpha: parseFloat(((Math.random() - 0.5) * 10).toFixed(2)),
          beta: parseFloat(((Math.random() - 0.5) * 10).toFixed(2)),
          gamma: parseFloat(((Math.random() - 0.5) * 10).toFixed(2))
        }
      });

      // Simulate occasional steps
      if (Math.random() > 0.7) {
        simSteps++;
        setSteps(simSteps);
      }

      if (magnitude > 12) setActivityState('running');
      else if (magnitude > 10.5) setActivityState('walking');
      else setActivityState('still');
    }, 500);
    
    setPermissionGranted(true);
  };

  const requestPermission = async () => {
    if (!isSupported) {
      startSimulation();
      return true;
    }

    // iOS 13+ requires explicit permission
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const permission = await DeviceMotionEvent.requestPermission();
        if (permission === 'granted') {
          setPermissionGranted(true);
          startListening();
          return true;
        }
        return false;
      } catch (err) {
        console.error('Permission error:', err);
        startSimulation();
        return false;
      }
    } else {
      // Android and non-iOS: just start listening
      setPermissionGranted(true);
      startListening();
      return true;
    }
  };

  const startListening = () => {
    window.addEventListener('devicemotion', handleMotion);
  };

  const handleMotion = (event) => {
    const acc = event.accelerationIncludingGravity || { x: 0, y: 0, z: 0 };
    const rot = event.rotationRate || { alpha: 0, beta: 0, gamma: 0 };

    setMotionData({
      acceleration: {
        x: parseFloat((acc.x || 0).toFixed(2)),
        y: parseFloat((acc.y || 0).toFixed(2)),
        z: parseFloat((acc.z || 0).toFixed(2))
      },
      rotationRate: {
        alpha: parseFloat((rot.alpha || 0).toFixed(2)),
        beta: parseFloat((rot.beta || 0).toFixed(2)),
        gamma: parseFloat((rot.gamma || 0).toFixed(2))
      }
    });

    // Step detection via magnitude change
    const magnitude = Math.sqrt(
      (acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2
    );

    const now = Date.now();
    const delta = Math.abs(magnitude - prevMagnitudeRef.current);

    if (delta > stepThresholdRef.current && (now - lastStepTimeRef.current) > 300) {
      setSteps(prev => prev + 1);
      lastStepTimeRef.current = now;
    }

    prevMagnitudeRef.current = magnitude;

    // Determine activity state
    if (delta > 6) setActivityState('running');
    else if (delta > 2) setActivityState('walking');
    else setActivityState('still');
  };

  return {
    motionData,
    steps,
    activityState,
    isSupported,
    permissionGranted,
    requestPermission
  };
};

export default useSensors;
